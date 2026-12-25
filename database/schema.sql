-- ProductiveFlow database schema (MySQL / MariaDB)
-- Matches the queries in php/api.php. Import in phpMyAdmin or run:
--   mysql -u root < database/schema.sql

CREATE DATABASE IF NOT EXISTS task_tracker
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE task_tracker;

CREATE TABLE IF NOT EXISTS users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  username   VARCHAR(50)  NOT NULL UNIQUE,
  phone      VARCHAR(20),
  avatar     VARCHAR(255) NULL,              -- optional; js/app.js falls back to a generated avatar
  password   VARCHAR(255) NOT NULL,          -- password_hash() output
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  name       VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS task_logs (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id  INT NOT NULL,
  task_id  INT NOT NULL,
  log_key  VARCHAR(64) NOT NULL UNIQUE,      -- "YYYY-M-D-<taskId>", built in js/app.js
  log_date DATE NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);
