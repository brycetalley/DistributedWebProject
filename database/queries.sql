-- EagleMarket: every query the app uses (same ones that are in server.js)
-- Each ? gets filled in by the server with the real value.

-- ============ USERS ============

-- 1. Sign up (password is the bcryptjs hash)
INSERT INTO users (name, email, password) VALUES (?, ?, ?);

-- 2. Log in (then the server checks the password with bcrypt.compare)
SELECT id, name, email, password FROM users WHERE email = ?;

-- ============ ITEMS ============

-- 3. Marketplace page: everything still for sale, newest first
SELECT items.*, users.name AS seller_name
FROM items
JOIN users ON users.id = items.seller_id
WHERE items.buyer_id IS NULL
ORDER BY items.created_at DESC, items.id DESC
LIMIT ? OFFSET ?;   -- pagination: 20 per page (page 2 = OFFSET 20)

-- 4. One item ("View item")
SELECT items.*, users.name AS seller_name
FROM items
JOIN users ON users.id = items.seller_id
WHERE items.id = ?;

-- 5. Sell an item
INSERT INTO items (seller_id, title, description, price, category, item_condition, location, image_url)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);

-- 6. Buy an item (only works if nobody bought it yet and it isn't your own)
UPDATE items SET buyer_id = ?, sold_at = NOW()
WHERE id = ? AND buyer_id IS NULL AND seller_id <> ?;

-- 6b. Delete a listing (only the seller, only if unsold)
DELETE FROM items WHERE id = ? AND seller_id = ? AND buyer_id IS NULL;

-- 7. Items a user is selling
SELECT * FROM items WHERE seller_id = ? ORDER BY created_at DESC;

-- 8. Items a user bought
SELECT * FROM items WHERE buyer_id = ? ORDER BY sold_at DESC;

-- ============ MESSAGES ============

-- 9. A user's list of chats (one per item + other person)
SELECT items.id AS item_id, items.title, items.price,
       other.id AS other_user_id, other.name AS other_user_name,
       MAX(messages.sent_at) AS last_message_at
FROM messages
JOIN items ON items.id = messages.item_id
JOIN users AS other
  ON other.id = IF(messages.sender_id = ?, messages.receiver_id, messages.sender_id)
WHERE messages.sender_id = ? OR messages.receiver_id = ?
GROUP BY items.id, items.title, items.price, other.id, other.name
ORDER BY last_message_at DESC;

-- 10. Messages in one chat (both directions between two users about one item)
SELECT messages.*, users.name AS sender_name
FROM messages
JOIN users ON users.id = messages.sender_id
WHERE messages.item_id = ?
  AND ((messages.sender_id = ? AND messages.receiver_id = ?)
    OR (messages.sender_id = ? AND messages.receiver_id = ?))
ORDER BY messages.sent_at, messages.id;

-- 11. Send a message
INSERT INTO messages (item_id, sender_id, receiver_id, body) VALUES (?, ?, ?, ?);

-- ============ REVIEWS ============

-- 12. A seller's average rating and review count ("4.9 · 12 reviews")
SELECT ROUND(AVG(rating), 1) AS average, COUNT(*) AS count
FROM reviews WHERE seller_id = ?;

-- 13. A seller's reviews with reviewer names
SELECT reviews.id, reviews.rating, reviews.comment, reviews.created_at,
       users.name AS reviewer_name
FROM reviews
JOIN users ON users.id = reviews.reviewer_id
WHERE reviews.seller_id = ?
ORDER BY reviews.created_at DESC;

-- 14. Leave a review
INSERT INTO reviews (seller_id, reviewer_id, rating, comment) VALUES (?, ?, ?, ?);
