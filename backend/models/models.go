package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	gorm.Model
	Username     string    `gorm:"uniqueIndex;not null" json:"username"`
	Email        string    `gorm:"uniqueIndex;not null" json:"email"`
	PasswordHash string    `gorm:"not null" json:"-"`
	DisplayName  string    `json:"display_name"`
	AvatarURL    string    `json:"avatar_url"`
	IsOnline     bool      `json:"is_online"`
	LastSeen     time.Time `json:"last_seen"`
}

type Channel struct {
	gorm.Model
	Name        string    `gorm:"uniqueIndex;not null" json:"name"`
	Description string    `json:"description"`
	IsPrivate   bool      `gorm:"default:false" json:"is_private"`
	CreatedByID *uint     `json:"created_by_id"`
	CreatedBy   User      `gorm:"foreignKey:CreatedByID" json:"created_by,omitempty"`
	Messages    []Message `gorm:"foreignKey:ChannelID" json:"messages,omitempty"`
}

type Message struct {
	gorm.Model
	Content   string  `gorm:"not null" json:"content"`
	UserID    uint    `json:"user_id"`
	User      User    `gorm:"foreignKey:UserID" json:"user,omitempty"`
	ChannelID uint    `json:"channel_id"`
	Channel   Channel `gorm:"foreignKey:ChannelID" json:"channel,omitempty"`
	Edited    bool    `gorm:"default:false" json:"edited"`
}

type Notification struct {
	gorm.Model
	UserID  uint   `json:"user_id"`
	User    User   `gorm:"foreignKey:UserID" json:"user,omitempty"`
	Type    string `json:"type"` // mention, reply, system
	Content string `json:"content"`
	Read    bool   `gorm:"default:false" json:"read"`
	RefID   uint   `json:"ref_id,omitempty"` // message or channel id
}
