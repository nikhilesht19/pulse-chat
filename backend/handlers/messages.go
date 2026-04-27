package handlers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"

	"pulsechat/db"
	"pulsechat/models"
)

type messageRequest struct {
	Content string `json:"content" binding:"required,min=1"`
}

func ListMessages(c *gin.Context) {
	channelID := c.Param("channelId")
	limitStr := c.DefaultQuery("limit", "50")
	limit, _ := strconv.Atoi(limitStr)
	if limit > 200 {
		limit = 200
	}

	var messages []models.Message
	db.DB.Preload("User").
		Where("channel_id = ?", channelID).
		Order("created_at desc").
		Limit(limit).
		Find(&messages)

	// Reverse so oldest-first
	for i, j := 0, len(messages)-1; i < j; i, j = i+1, j-1 {
		messages[i], messages[j] = messages[j], messages[i]
	}
	c.JSON(http.StatusOK, messages)
}

func CreateMessage(c *gin.Context) {
	channelID := c.Param("channelId")
	chanIDUint, err := strconv.ParseUint(channelID, 10, 64)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid channel id"})
		return
	}

	var req messageRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("user_id")
	msg := models.Message{
		Content:   req.Content,
		UserID:    userID.(uint),
		ChannelID: uint(chanIDUint),
	}
	if err := db.DB.Create(&msg).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "could not save message"})
		return
	}
	db.DB.Preload("User").First(&msg, msg.ID)
	c.JSON(http.StatusCreated, msg)
}

func DeleteMessage(c *gin.Context) {
	msgID := c.Param("id")
	userID, _ := c.Get("user_id")

	var msg models.Message
	if err := db.DB.First(&msg, msgID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "message not found"})
		return
	}
	if msg.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "not your message"})
		return
	}
	db.DB.Delete(&msg)
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}
