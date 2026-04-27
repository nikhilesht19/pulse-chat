package db

import (
	"fmt"
	"log"
	"pulsechat/config"
	"pulsechat/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitPostgres(cfg *config.Config) {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s TimeZone=UTC",
		cfg.DBHost, cfg.DBPort, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBSSLMode,
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Failed to connect to PostgreSQL: %v", err)
	}
	
	db.Exec(`ALTER TABLE users DROP CONSTRAINT IF EXISTS uni_users_username`)
	db.Exec(`ALTER TABLE users DROP CONSTRAINT IF EXISTS uni_users_email`)
	db.Exec(`ALTER TABLE channels DROP CONSTRAINT IF EXISTS uni_channels_name`)

	if err := db.AutoMigrate(
		&models.User{},
		&models.Channel{},
		&models.Message{},
		&models.Notification{},
	); err != nil {
		log.Fatalf("AutoMigrate failed: %v", err)
	}

	// Seed a default general channel
	db.FirstOrCreate(&models.Channel{}, models.Channel{Name: "general", Description: "General discussion"})

	DB = db
	log.Println("PostgreSQL connected and migrated")
}
