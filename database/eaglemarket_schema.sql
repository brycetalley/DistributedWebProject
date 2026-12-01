-- EagleMarket database
-- Import in phpMyAdmin (Import tab) or run: mysql -u root < eaglemarket_schema.sql
-- WARNING: this deletes and recreates the eaglemarket database.

DROP DATABASE IF EXISTS eaglemarket;
CREATE DATABASE eaglemarket;
USE eaglemarket;

-- Accounts. Matches the class server.js: INSERT INTO users (name, email, password)
-- password holds the bcryptjs hash, never the real password.
CREATE TABLE users (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Items for sale.
-- seller_id = who posted it.
-- buyer_id  = who bought it. Stays NULL while the item is still for sale.
CREATE TABLE items (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  seller_id      INT NOT NULL,
  buyer_id       INT NULL,
  title          VARCHAR(150) NOT NULL,
  description    TEXT,
  price          DECIMAL(8,2) NOT NULL,
  category       VARCHAR(50),
  item_condition VARCHAR(50),
  location       VARCHAR(100),              -- where to pick it up, e.g. The Pointe
  image_url      VARCHAR(500),
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  sold_at        DATETIME NULL,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (buyer_id)  REFERENCES users(id) ON DELETE SET NULL
);

-- Chat messages between a buyer and seller about an item
CREATE TABLE messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  item_id     INT NOT NULL,
  sender_id   INT NOT NULL,
  receiver_id INT NOT NULL,
  body        TEXT NOT NULL,
  sent_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (item_id)     REFERENCES items(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id)   REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seller reviews on the Chats & Reviews page
CREATE TABLE reviews (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  seller_id   INT NOT NULL,
  reviewer_id INT NOT NULL,
  rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     VARCHAR(500),
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (seller_id)   REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ---------------- Demo data ----------------
-- All demo accounts use the password: password123 (hashed with bcryptjs, 10 rounds)
INSERT INTO users (name, email, password) VALUES
  ('Demo Seller', 'demo@example.com',  '$2b$10$gKsJIv97j.CeGYBpZVCH.Omdk02t.NojWONT6dvKwtLfSWqiO0yAy'),
  ('Maya R.',     'maya@example.com',  '$2b$10$gKsJIv97j.CeGYBpZVCH.Omdk02t.NojWONT6dvKwtLfSWqiO0yAy'),
  ('Chris T.',    'chris@example.com', '$2b$10$gKsJIv97j.CeGYBpZVCH.Omdk02t.NojWONT6dvKwtLfSWqiO0yAy');

INSERT INTO items (seller_id, title, price, category, item_condition, location) VALUES
  (1, 'Calculus: Early Transcendentals',  45.00, 'Textbooks',     'Like new',    'Statesboro Campus'),
  (1, 'Compact Mini Fridge',              60.00, 'Home & living', 'Good',        'The Pointe'),
  (1, 'MacBook Air M2',                  720.00, 'Electronics',   'Excellent',   'Statesboro Campus'),
  (1, 'Eagles Football Tickets',          25.00, 'Tickets',       'This season', 'Allen E. Paulson Stadium'),
  (1, 'Georgia Southern Hoodie',          18.00, 'Apparel',       'Gently used', 'Statesboro Campus'),
  (1, 'Classic Cruiser Bike',             90.00, 'Outdoors',      'Good',        'The Grove');

-- Example: Maya (user 2) already bought the hoodie
UPDATE items SET buyer_id = 2, sold_at = NOW() WHERE id = 5;

-- The chat from the Chats & Reviews page (Maya asking about the calculus book)
INSERT INTO messages (item_id, sender_id, receiver_id, body) VALUES
  (1, 2, 1, 'Hi! Is the calculus book still available?'),
  (1, 1, 2, 'Yes! It''s in great condition, just a few pages highlighted.'),
  (1, 2, 1, 'Would you take $40? I can meet on campus this week.');

INSERT INTO reviews (seller_id, reviewer_id, rating, comment) VALUES
  (1, 2, 5, 'Super friendly and the book was exactly as described. Easy meetup!'),
  (1, 3, 5, 'Quick to respond and very reliable. Would buy from again.');
