package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"github.com/gorilla/websocket"

	"pulsechat/db"
	"pulsechat/middleware"
	"pulsechat/models"
)

var upgrader = websocket.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true // restrict in production
	},
}

type WSMessage struct {
	Type      string `json:"type"`
	ChannelID uint   `json:"channel_id,omitempty"`
	Content   string `json:"content,omitempty"`
	UserID    uint   `json:"user_id,omitempty"`
	Username  string `json:"username,omitempty"`
	MessageID uint   `json:"message_id,omitempty"`
	Timestamp string `json:"timestamp,omitempty"`
}

type client struct {
	conn     *websocket.Conn
	userID   uint
	username string
	send     chan []byte
}

var (
	clients   = make(map[*client]bool)
	clientsMu sync.RWMutex
)

func broadcast(msg []byte) {
	clientsMu.RLock()
	defer clientsMu.RUnlock()
	for c := range clients {
		select {
		case c.send <- msg:
		default:
			close(c.send)
			delete(clients, c)
		}
	}
}

func WebSocketHandler(c *gin.Context) {
	// Auth via query token (ws doesn't support headers well)
	tokenStr := c.Query("token")
	claims := &middleware.Claims{}
	token, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
		return []byte(os.Getenv("JWT_SECRET")), nil
	})
	if err != nil || !token.Valid {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "invalid token"})
		return
	}

	conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		log.Println("WebSocket upgrade error:", err)
		return
	}

	cl := &client{
		conn:     conn,
		userID:   claims.UserID,
		username: claims.Username,
		send:     make(chan []byte, 256),
	}

	clientsMu.Lock()
	clients[cl] = true
	clientsMu.Unlock()

	// Announce presence
	announce, _ := json.Marshal(WSMessage{
		Type:      "user_online",
		UserID:    cl.userID,
		Username:  cl.username,
		Timestamp: time.Now().Format(time.RFC3339),
	})
	broadcast(announce)

	// Write pump
	go func() {
		defer conn.Close()
		for msg := range cl.send {
			if err := conn.WriteMessage(websocket.TextMessage, msg); err != nil {
				break
			}
		}
	}()

	// Read pump
	defer func() {
		clientsMu.Lock()
		delete(clients, cl)
		clientsMu.Unlock()
		close(cl.send)
		conn.Close()

		db.DB.Model(&models.User{}).Where("id = ?", cl.userID).Updates(map[string]interface{}{
			"is_online": false,
			"last_seen": time.Now(),
		})
		offline, _ := json.Marshal(WSMessage{
			Type:      "user_offline",
			UserID:    cl.userID,
			Username:  cl.username,
			Timestamp: time.Now().Format(time.RFC3339),
		})
		broadcast(offline)
	}()

	for {
		_, rawMsg, err := conn.ReadMessage()
		if err != nil {
			break
		}

		var wsMsg WSMessage
		if err := json.Unmarshal(rawMsg, &wsMsg); err != nil {
			continue
		}

		switch wsMsg.Type {
		case "message":
			msg := models.Message{
				Content:   wsMsg.Content,
				UserID:    cl.userID,
				ChannelID: wsMsg.ChannelID,
			}
			db.DB.Create(&msg)
			db.DB.Preload("User").First(&msg, msg.ID)

			out, _ := json.Marshal(WSMessage{
				Type:      "new_message",
				ChannelID: msg.ChannelID,
				Content:   msg.Content,
				UserID:    msg.UserID,
				Username:  msg.User.Username,
				MessageID: msg.ID,
				Timestamp: msg.CreatedAt.Format(time.RFC3339),
			})
			broadcast(out)
		}
	}
}
