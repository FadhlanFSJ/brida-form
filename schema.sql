-- Run this script to set up the database manually
-- Or let the server auto-create the table on first run.

CREATE DATABASE IF NOT EXISTS suggestion_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE suggestion_db;

CREATE TABLE IF NOT EXISTS suggestions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  institution VARCHAR(150)  NOT NULL,
  whatsapp    VARCHAR(20)   NOT NULL,
  suggestion  TEXT          NOT NULL,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
