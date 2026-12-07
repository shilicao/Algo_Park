-- Create the database if it doesn't already exist.
CREATE DATABASE IF NOT EXISTS park
  CHARACTER SET utf8mb4;

-- Select it for the SQL statements that follow.
USE park;

-- Confirm which database is selected.
SELECT DATABASE();

-- store the account info
CREATE TABLE IF NOT EXISTS users (
	id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

describe park.users;