-- Run this file to set up the database
-- mysql -u laundry_db -p laundry_db < setup.sql

CREATE DATABASE IF NOT EXISTS laundry_db;
USE laundry_db;

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(36) PRIMARY KEY,
  order_number VARCHAR(20) UNIQUE NOT NULL,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  email VARCHAR(100),
  address TEXT,
  status ENUM('RECEIVED','PROCESSING','READY','DELIVERED') DEFAULT 'RECEIVED',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  notes TEXT,
  estimated_delivery DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(36) NOT NULL,
  garment_type VARCHAR(50) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price_per_item DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Admin users table
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Status history table
CREATE TABLE IF NOT EXISTS status_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(36) NOT NULL,
  old_status VARCHAR(20),
  new_status VARCHAR(20) NOT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- Seed default admin (password: admin123)
INSERT IGNORE INTO admin_users (username, password, name)
VALUES ('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Super Admin');

-- Seed garment prices config
CREATE TABLE IF NOT EXISTS garment_prices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  garment_type VARCHAR(50) UNIQUE NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

INSERT IGNORE INTO garment_prices (garment_type, price) VALUES
  ('Shirt', 49.00),
  ('Pants', 59.00),
  ('Saree', 149.00),
  ('Suit', 299.00),
  ('Jacket', 199.00),
  ('Kurta', 79.00),
  ('Lehenga', 399.00),
  ('Blanket', 249.00),
  ('Curtain', 199.00),
  ('T-Shirt', 39.00),
  ('Jeans', 69.00),
  ('Dress', 129.00),
  ('Coat', 249.00),
  ('Sweater', 99.00),
  ('Bedsheet', 149.00);
