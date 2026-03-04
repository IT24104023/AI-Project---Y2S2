-- ============================================================
--  DentAI - MySQL Database Setup Script
--  Run this in MySQL Workbench before starting the server
-- ============================================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS dentai_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Step 2: Use it
USE dentai_db;

-- Step 3: Create a dedicated user (optional but recommended)
-- Skip this if you prefer to use root
-- CREATE USER 'dentai_user'@'localhost' IDENTIFIED BY 'dentai_pass';
-- GRANT ALL PRIVILEGES ON dentai_db.* TO 'dentai_user'@'localhost';
-- FLUSH PRIVILEGES;

-- ✅ Done — Flask will auto-create all tables when you run the server.
-- Run: python app.py   (or the bat file)
