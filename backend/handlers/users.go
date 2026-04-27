package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"pulsechat/db"
	"pulsechat/models"
)

func ListUsers(c *gin.Context) {
	var users []models.User
	db.DB.Select("id, username, display_name, avatar_url, is_online, last_seen").Find(&users)
	c.JSON(http.StatusOK, users)
}

func GetUser(c *gin.Context) {
	id := c.Param("id")
	var user models.User
	if err := db.DB.Select("id, username, display_name, avatar_url, is_online, last_seen").First(&user, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "user not found"})
		return
	}
	c.JSON(http.StatusOK, user)
}

type updateProfileRequest struct {
	DisplayName string `json:"display_name"`
	AvatarURL   string `json:"avatar_url"`
}

func UpdateProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")
	var req updateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updates := map[string]interface{}{}
	if req.DisplayName != "" {
		updates["display_name"] = req.DisplayName
	}
	if req.AvatarURL != "" {
		updates["avatar_url"] = req.AvatarURL
	}

	db.DB.Model(&models.User{}).Where("id = ?", userID).Updates(updates)
	c.JSON(http.StatusOK, gin.H{"message": "profile updated"})
}
