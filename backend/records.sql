-- Create the database if it doesn't already exist.
CREATE DATABASE IF NOT EXISTS park
  CHARACTER SET utf8mb4;

-- Select it for the SQL statements that follow.
USE park;

-- Confirm which database is selected.
SELECT DATABASE();