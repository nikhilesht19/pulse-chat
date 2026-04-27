package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"pulsechat/db"
	"pulsechat/models"
)

func ListNotifications(c *gin.Context) {
	userID, _ := c.Get("user_id")
	var notifs []models.Notification
	db.DB.Where("user_id = ?", userID).Order("created_at desc").Limit(50).Find(&notifs)
	c.JSON(http.StatusOK, notifs)
}

func MarkNotificationRead(c *gin.Context) {
	userID, _ := c.Get("user_id")
	id := c.Param("id")

	result := db.DB.Model(&models.Notification{}).
		Where("id = ? AND user_id = ?", id, userID).
		Update("read", true)
	if result.RowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "notification not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "marked as read"})
}

func MarkAllNotificationsRead(c *gin.Context) {
	userID, _ := c.Get("user_id")
	db.DB.Model(&models.Notification{}).Where("user_id = ? AND read = false", userID).Update("read", true)
	c.JSON(http.StatusOK, gin.H{"message": "all marked as read"})
}

func UnreadCount(c *gin.Context) {
	userID, _ := c.Get("user_id")
	var count int64
	db.DB.Model(&models.Notification{}).Where("user_id = ? AND read = false", userID).Count(&count)
	c.JSON(http.StatusOK, gin.H{"count": count})
}
