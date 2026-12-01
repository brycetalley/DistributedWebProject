# EagleMarket

A marketplace for Georgia Southern students to buy and sell items.

## What's in this repo

```
DistributedWebProject/
├── GSU-Marketplace-App/        React front end (Vite)
├── database/
│   ├── eaglemarket_schema.sql  Creates the database, tables, and demo data
│   └── queries.sql             Every SQL query the server uses
├── server.js                   Express server (the API)
├── package.json                Server packages: express, mysql2, bcryptjs
└── UI Front End GSU Markeplace/  Design mockups (PDF)
```

## Setup (first time)

You need XAMPP, Node.js, and this repo.

**1. Create the database**
1. Open XAMPP and start **MySQL** (and **Apache** for phpMyAdmin)
2. Go to http://localhost/phpmyadmin
3. Click the **Import** tab, choose `database/eaglemarket_schema.sql`, click **Go**

Importing again deletes the `eaglemarket` database and starts it fresh.

**2. Install packages**
```
npm install
cd GSU-Marketplace-App
npm install
```

## Running it

Use two terminals, with MySQL running in XAMPP.

**Terminal 1, in the main folder** (the server):
```
node server.js
```
You should see `Connected to the database successfully!`

**Terminal 2, in GSU-Marketplace-App** (the website):
```
npm run dev
```
Open the link it prints (usually http://localhost:5173).

## Database

4 tables:

| Table | What it holds |
|---|---|
| `users` | Accounts: name, email, hashed password |
| `items` | Things for sale. `buyer_id` stays empty until someone buys it |
| `messages` | Chats between a buyer and seller about an item |
| `reviews` | 1 to 5 star ratings and comments for sellers |

Demo accounts (all use the password `password123`):
`demo@example.com`, `maya@example.com`, `chris@example.com`

## API routes

The server runs at http://localhost:3001. Send and receive JSON.

| Method | Route | What it does | Send |
|---|---|---|---|
| POST | `/api/signup` | Create an account | `name, email, password` |
| POST | `/api/login` | Log in, returns `id, name, email` | `email, password` |
| GET | `/api/items` | All items for sale | |
| GET | `/api/items/:id` | One item | |
| POST | `/api/items` | Sell an item | `sellerId, title, price, description, category, itemCondition, location, imageUrl` |
| POST | `/api/items/:id/buy` | Buy an item | `buyerId` |
| GET | `/api/users/:id/items` | Items a user is selling | |
| GET | `/api/users/:id/purchases` | Items a user bought | |
| GET | `/api/users/:id/chats` | A user's list of chats | |
| GET | `/api/messages?itemId=&userId=&otherId=` | Messages in one chat | |
| POST | `/api/messages` | Send a message | `itemId, senderId, receiverId, body` |
| GET | `/api/users/:id/reviews` | A seller's reviews and average rating | |
| POST | `/api/reviews` | Leave a review | `sellerId, reviewerId, rating, comment` |

Example call from React:
```js
const res = await fetch("http://localhost:3001/api/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const data = await res.json();
```

Passwords are hashed with bcryptjs (10 rounds) and every query uses `?` placeholders to block SQL injection.
