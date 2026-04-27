package main

import (
	"fmt"
	"log"
	"os"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"

	"pulsechat/config"
	"pulsechat/db"
	"pulsechat/handlers"
	"pulsechat/middleware"
)

func main() {
	// Load config.env from parent directory when running from backend/
	if err := godotenv.Load("../config.env"); err != nil {
		// Try current directory as fallback
		_ = godotenv.Load("config.env")
	}

	cfg := config.Load()

	if cfg.ServerEnv == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	db.InitPostgres(cfg)
	db.InitRedis(cfg)

	r := gin.Default()
	r.Use(middleware.CORS())

	// System
	r.GET("/health", handlers.HealthCheck)

	// WebSocket
	r.GET("/ws", handlers.WebSocketHandler)

	// Auth
	auth := r.Group("/api/auth")
	{
		auth.POST("/register", handlers.Register)
		auth.POST("/login", handlers.Login)
		auth.POST("/logout", middleware.Auth(), handlers.Logout)
		auth.GET("/me", middleware.Auth(), handlers.Me)
	}

	// Channels
	channels := r.Group("/api/channels", middleware.Auth())
	{
		channels.GET("", handlers.ListChannels)
		channels.POST("", handlers.CreateChannel)
		channels.GET("/:id", handlers.GetChannel)
		channels.DELETE("/:id", handlers.DeleteChannel)
		channels.GET("/:id/messages", handlers.ListMessages)
        channels.POST("/:id/messages", handlers.CreateMessage)
	}

	// Messages
	messages := r.Group("/api/messages", middleware.Auth())
	{
		messages.DELETE("/:id", handlers.DeleteMessage)
	}

	// Users
	users := r.Group("/api/users", middleware.Auth())
	{
		users.GET("", handlers.ListUsers)
		users.GET("/:id", handlers.GetUser)
		users.PUT("/me", handlers.UpdateProfile)
	}

	// Notifications
	notifs := r.Group("/api/notifications", middleware.Auth())
	{
		notifs.GET("", handlers.ListNotifications)
		notifs.GET("/unread-count", handlers.UnreadCount)
		notifs.PUT("/:id/read", handlers.MarkNotificationRead)
		notifs.PUT("/read-all", handlers.MarkAllNotificationsRead)
	}

	port := cfg.ServerPort
	if p := os.Getenv("PORT"); p != "" {
		port = p
	}
	log.Printf("PulseChat backend listening on :%s\n", port)
	if err := r.Run(fmt.Sprintf(":%s", port)); err != nil {
		log.Fatal(err)
	}
}
