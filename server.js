const express = require("express");
const path = require("node:path");

const app = express();
const PORT = 3001;

// Importing the mysql2 package to connect to the MySQL database
const mysql = require("mysql2");
// Hashing is a one way process to turn text to unique string.
const bcrypt = require("bcryptjs");

// SCALABILITY: connection pool. Keeps up to 10 database connections open and
// reuses them, instead of opening a brand new connection for every request.
const db = mysql.createPool({
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",
  database: "eaglemarket",
  connectionLimit: 10,
});

db.getConnection((err, connection) => {
  if (err) {
    console.error("Connection to db failed due to:", err.message);
    return;
  }
  console.log("Connected to the database successfully!");
  connection.release(); // Giving connection back to the pool after successful connection
});

// Telling my Express application to read JSON data sent via fetch
app.use(express.json());

// CORS: lets the React app (running on its own port, like localhost:5173)
// call this server on port 3001. Without this, the browser blocks the requests.
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// After "npm run build" in GSU-Marketplace-App, this serves the React app from the same server
app.use(express.static(path.join(__dirname, "GSU-Marketplace-App", "dist")));

// SECURITY: every query uses ? placeholders. mysql2 fills them in safely,
// so a ' in someone's input can't break the SQL (no SQL injection).

// Small helper: sends a 500 error and logs it
function serverError(res, err, message) {
  console.error(message, err.message);
  return res.status(500).json({ error: message });
}

/* =========================== USERS =========================== */

// Create an account
app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body || {};

  // Basic server-side validation because we do not directly trust what the user sends.
  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string" ||
    password.length < 7
  ) {
    return res.status(400).json({
      error: "Please provide a name, email, and a password of at least 7 characters",
    });
  }

  const nameValue = name.trim();
  const emailValue = email.trim().toLowerCase();

  try {
    // SECURITY: passwords are hashed with bcrypt, never stored as plain text
    const passwordHash = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [nameValue, emailValue, passwordHash],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "That email is already registered" });
          }
          return serverError(res, err, "Could not create account");
        }
        return res.status(201).json({ id: result.insertId, name: nameValue, email: emailValue });
      },
    );
  } catch (error) {
    return serverError(res, error, "Could not create account");
  }
});

// Log in: find the user by email, then compare the password to the stored hash
app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  db.query(
    "SELECT id, name, email, password FROM users WHERE email = ?",
    [email.trim().toLowerCase()],
    async (err, rows) => {
      if (err) return serverError(res, err, "Could not log in");

      // Same message for "no account" and "wrong password" so people can't guess emails
      if (rows.length === 0) {
        return res.status(401).json({ error: "Wrong email or password" });
      }

      const user = rows[0];
      const passwordMatches = await bcrypt.compare(password, user.password);
      if (!passwordMatches) {
        return res.status(401).json({ error: "Wrong email or password" });
      }

      // Never send the password hash back to the browser
      return res.json({ id: user.id, name: user.name, email: user.email });
    },
  );
});

/* =========================== ITEMS =========================== */

// All items still for sale (Marketplace page), newest first.
// SCALABILITY: pagination. Sends 20 items at a time instead of the whole table.
//   /api/items          -> page 1 (items 1-20)
//   /api/items?page=2   -> page 2 (items 21-40)
app.get("/api/items", (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const pageSize = 20;
  const offset = (page - 1) * pageSize;

  const sql = `
    SELECT items.*, users.name AS seller_name
    FROM items
    JOIN users ON users.id = items.seller_id
    WHERE items.buyer_id IS NULL
    ORDER BY items.created_at DESC, items.id DESC
    LIMIT ? OFFSET ?`;

  db.query(sql, [pageSize, offset], (err, rows) => {
    if (err) return serverError(res, err, "Could not load items");
    return res.json(rows);
  });
});

// One item ("View item" button)
app.get("/api/items/:id", (req, res) => {
  const sql = `
    SELECT items.*, users.name AS seller_name
    FROM items
    JOIN users ON users.id = items.seller_id
    WHERE items.id = ?`;

  db.query(sql, [req.params.id], (err, rows) => {
    if (err) return serverError(res, err, "Could not load item");
    if (rows.length === 0) return res.status(404).json({ error: "Item not found" });
    return res.json(rows[0]);
  });
});

// Post a new item ("Sell an item" button)
app.post("/api/items", (req, res) => {
  const { sellerId, title, description, price, category, itemCondition, location, imageUrl } =
    req.body || {};

  if (!sellerId || typeof title !== "string" || title.trim() === "" || !(Number(price) >= 0)) {
    return res.status(400).json({ error: "Seller, title, and a valid price are required" });
  }

  const sql = `
    INSERT INTO items (seller_id, title, description, price, category, item_condition, location, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

  db.query(
    sql,
    [sellerId, title.trim(), description || null, price, category || null,
      itemCondition || null, location || null, imageUrl || null],
    (err, result) => {
      if (err) return serverError(res, err, "Could not post item");
      return res.status(201).json({ id: result.insertId });
    },
  );
});

// Buy an item. "buyer_id IS NULL" makes sure two people can't buy the same thing.
app.post("/api/items/:id/buy", (req, res) => {
  const { buyerId } = req.body || {};
  if (!buyerId) return res.status(400).json({ error: "buyerId is required" });

  const sql = `
    UPDATE items SET buyer_id = ?, sold_at = NOW()
    WHERE id = ? AND buyer_id IS NULL AND seller_id <> ?`;

  db.query(sql, [buyerId, req.params.id, buyerId], (err, result) => {
    if (err) return serverError(res, err, "Could not buy item");
    if (result.affectedRows === 0) {
      return res.status(409).json({ error: "Item is already sold, doesn't exist, or is your own" });
    }
    return res.json({ message: "Item bought!" });
  });
});

// Delete a listing. Only the seller can delete it, and only while it's unsold.
app.delete("/api/items/:id", (req, res) => {
  const { sellerId } = req.body || {};
  if (!sellerId) return res.status(400).json({ error: "sellerId is required" });

  db.query(
    "DELETE FROM items WHERE id = ? AND seller_id = ? AND buyer_id IS NULL",
    [req.params.id, sellerId],
    (err, result) => {
      if (err) return serverError(res, err, "Could not delete item");
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Item not found, already sold, or not yours" });
      }
      return res.json({ message: "Item deleted" });
    },
  );
});

// Items a user is selling
app.get("/api/users/:id/items", (req, res) => {
  db.query(
    "SELECT * FROM items WHERE seller_id = ? ORDER BY created_at DESC",
    [req.params.id],
    (err, rows) => {
      if (err) return serverError(res, err, "Could not load items");
      return res.json(rows);
    },
  );
});

// Items a user has bought
app.get("/api/users/:id/purchases", (req, res) => {
  db.query(
    "SELECT * FROM items WHERE buyer_id = ? ORDER BY sold_at DESC",
    [req.params.id],
    (err, rows) => {
      if (err) return serverError(res, err, "Could not load purchases");
      return res.json(rows);
    },
  );
});

/* ========================== MESSAGES ========================= */

// List of a user's chats (one row per item + other person), most recent first
app.get("/api/users/:id/chats", (req, res) => {
  const userId = req.params.id;
  const sql = `
    SELECT items.id AS item_id, items.title, items.price,
           other.id AS other_user_id, other.name AS other_user_name,
           MAX(messages.sent_at) AS last_message_at
    FROM messages
    JOIN items ON items.id = messages.item_id
    JOIN users AS other
      ON other.id = IF(messages.sender_id = ?, messages.receiver_id, messages.sender_id)
    WHERE messages.sender_id = ? OR messages.receiver_id = ?
    GROUP BY items.id, items.title, items.price, other.id, other.name
    ORDER BY last_message_at DESC`;

  db.query(sql, [userId, userId, userId], (err, rows) => {
    if (err) return serverError(res, err, "Could not load chats");
    return res.json(rows);
  });
});

// Messages in one chat: /api/messages?itemId=1&userId=2&otherId=1
app.get("/api/messages", (req, res) => {
  const { itemId, userId, otherId } = req.query;
  if (!itemId || !userId || !otherId) {
    return res.status(400).json({ error: "itemId, userId, and otherId are required" });
  }

  const sql = `
    SELECT messages.*, users.name AS sender_name
    FROM messages
    JOIN users ON users.id = messages.sender_id
    WHERE messages.item_id = ?
      AND ((messages.sender_id = ? AND messages.receiver_id = ?)
        OR (messages.sender_id = ? AND messages.receiver_id = ?))
    ORDER BY messages.sent_at, messages.id`;

  db.query(sql, [itemId, userId, otherId, otherId, userId], (err, rows) => {
    if (err) return serverError(res, err, "Could not load messages");
    return res.json(rows);
  });
});

// Send a message
app.post("/api/messages", (req, res) => {
  const { itemId, senderId, receiverId, body } = req.body || {};
  if (!itemId || !senderId || !receiverId || typeof body !== "string" || body.trim() === "") {
    return res.status(400).json({ error: "itemId, senderId, receiverId, and body are required" });
  }

  db.query(
    "INSERT INTO messages (item_id, sender_id, receiver_id, body) VALUES (?, ?, ?, ?)",
    [itemId, senderId, receiverId, body.trim()],
    (err, result) => {
      if (err) return serverError(res, err, "Could not send message");
      return res.status(201).json({ id: result.insertId });
    },
  );
});

/* =========================== REVIEWS ========================= */

// A seller's reviews plus their average rating ("4.9 · 12 reviews")
app.get("/api/users/:id/reviews", (req, res) => {
  const sellerId = req.params.id;

  const summarySql = `
    SELECT ROUND(AVG(rating), 1) AS average, COUNT(*) AS count
    FROM reviews WHERE seller_id = ?`;

  const listSql = `
    SELECT reviews.id, reviews.rating, reviews.comment, reviews.created_at,
           users.name AS reviewer_name
    FROM reviews
    JOIN users ON users.id = reviews.reviewer_id
    WHERE reviews.seller_id = ?
    ORDER BY reviews.created_at DESC`;

  db.query(summarySql, [sellerId], (err, summaryRows) => {
    if (err) return serverError(res, err, "Could not load reviews");

    db.query(listSql, [sellerId], (err2, reviewRows) => {
      if (err2) return serverError(res, err2, "Could not load reviews");
      return res.json({
        average: summaryRows[0].average,
        count: summaryRows[0].count,
        reviews: reviewRows,
      });
    });
  });
});

// Leave a review for a seller
app.post("/api/reviews", (req, res) => {
  const { sellerId, reviewerId, rating, comment } = req.body || {};
  const ratingNumber = Number(rating);

  if (!sellerId || !reviewerId || !(ratingNumber >= 1 && ratingNumber <= 5)) {
    return res.status(400).json({ error: "sellerId, reviewerId, and a 1 to 5 rating are required" });
  }
  if (Number(sellerId) === Number(reviewerId)) {
    return res.status(400).json({ error: "You can't review yourself" });
  }

  db.query(
    "INSERT INTO reviews (seller_id, reviewer_id, rating, comment) VALUES (?, ?, ?, ?)",
    [sellerId, reviewerId, ratingNumber, comment || null],
    (err, result) => {
      if (err) return serverError(res, err, "Could not save review");
      return res.status(201).json({ id: result.insertId });
    },
  );
});

app.listen(PORT, () => console.log(`Server running successfully on port ${PORT}`));
