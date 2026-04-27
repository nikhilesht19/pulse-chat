package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"pulsechat/db"
	"pulsechat/models"
)

type channelRequest struct {
	Name        string `json:"name" binding:"required,min=2,max=64"`
	Description string `json:"description"`
	IsPrivate   bool   `json:"is_private"`
}

func ListChannels(c *gin.Context) {
	var channels []models.Channel
	db.DB.Preload("CreatedBy").Find(&channels)
	c.JSON(http.StatusOK, channels)
}

func CreateChannel(c *gin.Context) {
	var req channelRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID, _ := c.Get("user_id")
	uid := userID.(uint)
	channel := models.Channel{
		Name:        req.Name,
		Description: req.Description,
		IsPrivate:   req.IsPrivate,
		CreatedByID: &uid,
	}
	if err := db.DB.Create(&channel).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "channel name already taken"})
		return
	}
	c.JSON(http.StatusCreated, channel)
}

func GetChannel(c *gin.Context) {
	id := c.Param("id")
	var channel models.Channel
	if err := db.DB.Preload("CreatedBy").First(&channel, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "channel not found"})
		return
	}
	c.JSON(http.StatusOK, channel)
}

func DeleteChannel(c *gin.Context) {
	id := c.Param("id")
	userID, _ := c.Get("user_id")

	var channel models.Channel
	if err := db.DB.First(&channel, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "channel not found"})
		return
	}
	if channel.CreatedByID == nil || *channel.CreatedByID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "not the channel owner"})
		return
	}
	db.DB.Delete(&channel)
	c.JSON(http.StatusOK, gin.H{"message": "channel deleted"})
}
