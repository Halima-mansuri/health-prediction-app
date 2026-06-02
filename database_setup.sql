-- Database Setup Script for Health Prediction Application
-- Run this script in MySQL to create the database

-- Create database
CREATE DATABASE IF NOT EXISTS health_prediction;

-- Use the database
USE health_prediction;

-- Note: The tables will be automatically created by Flask-SQLAlchemy
-- when you run the init_db.py script or start the Flask application

-- If you want to create the table manually, use this:
/*
CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    glucose FLOAT NOT NULL,
    haemoglobin FLOAT NOT NULL,
    cholesterol FLOAT NOT NULL,
    remarks TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
*/

-- Grant privileges (adjust username and password as needed)
-- GRANT ALL PRIVILEGES ON health_prediction.* TO 'your_username'@'localhost';
-- FLUSH PRIVILEGES;
