# 🧺 Quick Dry Cleaning — Mini Laundry Order Management System

> Built as part of an AI-First assignment to demonstrate rapid execution, AI leverage, and practical problem solving.

**Live Demo:** https://quickdry.devchauhan.com  
**Tech Stack:** Node.js + Express + MySQL + Vanilla HTML/CSS/JS  
**Built in:** ~6 hours

---

## 📋 Table of Contents
- [Setup Instructions](#setup-instructions)
- [Features Implemented](#features-implemented)
- [API Reference](#api-reference)
- [AI Usage Report](#ai-usage-report)
- [Tradeoffs](#tradeoffs)
- [Bonus Tasks Completed](#bonus-tasks-completed)

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js v18+
- MySQL 8.0+

### 1. Clone the Repository
```bash
git clone https://github.com/chauhandev07/quick-dry-cleaning.git
cd quick-dry-cleaning
```

### 2. Database Setup
Login to MySQL and create the user + database:
```sql
CREATE USER 'laundry_db'@'localhost' IDENTIFIED BY 'laundry_db';
CREATE DATABASE laundry_db;
GRANT ALL PRIVILEGES ON laundry_db.* TO 'laundry_db'@'localhost';
FLUSH PRIVILEGES;
```

Run the schema + seed file:
```bash
mysql -u laundry_db -plaundry_db laundry_db < backend/setup.sql
```

### 3. Backend Setup
```bash
cd backend
npm install
npm run dev
```
Backend runs at → **http://localhost:5000**

### 4. Frontend
No build step needed. Just open:
```bash
open frontend/index.html
# OR serve with:
npx serve frontend
```

### Environment Variables (backend/.env)
```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=laundry_db
DB_PASSWORD=laundry_db
DB_NAME=laundry_db
JWT_SECRET=quickdryclean_secret_2024
PORT=5000
```

### Admin Login
```
Username : admin
Password : admin123
```

---

## ✅ Features Implemented

### Core Features
| Feature | Status |
|---------|--------|
| Create Order (name, phone, garments, qty, price) | ✅ Done |
| Auto-calculate total bill | ✅ Done |
| Unique Order ID (e.g. QDC280425-4821) | ✅ Done |
| Order status: RECEIVED → PROCESSING → READY → DELIVERED | ✅ Done |
| Update order status | ✅ Done |
| List all orders | ✅ Done |
| Filter by status | ✅ Done |
| Search by customer name / phone / order ID | ✅ Done |
| Dashboard: total orders, total revenue, orders per status | ✅ Done |

### How Each Feature Works

**1. Create Order**
- Customer fills name, phone, email (optional), address (optional)
- Selects garments from dropdown — prices auto-populated from DB
- Bill calculates live as garments are added
- On submit → unique Order ID generated + estimated delivery (3 days) returned

**2. Order Status Management**
- Admin can view any order and update status via dropdown
- Every status change is logged in status_history table
- Customer can track status in real time using Order ID

**3. View Orders**
- Admin dashboard shows all orders in a table
- Filter by: RECEIVED / PROCESSING / READY / DELIVERED
- Search by: customer name, phone number, order number

**4. Dashboard**
- Total orders count
- Total revenue (sum of all order amounts)
- Orders breakdown per status
- Today's orders and today's revenue
- Top 5 garments by quantity
- Recent 5 orders

---

## 🔌 API Reference

Base URL: `https://quickdry.devchauhan.com/api`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /health | — | Health check |
| POST | /auth/login | — | Admin login → JWT token |
| POST | /orders | — | Create new order |
| GET | /orders | Admin | List all orders (filter, search, paginate) |
| GET | /orders/:id | — | Get order details + items + history |
| PATCH | /orders/:id/status | Admin | Update order status |
| DELETE | /orders/:id | Admin | Delete order |
| GET | /dashboard | Admin | Full dashboard stats |
| GET | /garments | — | List garment prices |
| PUT | /garments/:id | Admin | Update garment price |

### Sample: Create Order
```bash
curl -X POST https://quickdry.devchauhan.com/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customer_name": "Rahul Sharma",
    "phone": "9876543210",
    "garments": [
      { "garment_type": "Shirt", "quantity": 3, "price_per_item": 49 },
      { "garment_type": "Saree", "quantity": 1, "price_per_item": 149 }
    ]
  }'
```

### Sample Response
```json
{
  "success": true,
  "data": {
    "order_id": "uuid-here",
    "order_number": "QDC280425-4821",
    "total_amount": 296,
    "estimated_delivery": "2025-05-01"
  }
}
```

> Full Postman collection included in repo: QuickDryCleaning.postman_collection.json

---

## 🤖 AI Usage Report

### Tools Used
- **Claude (Anthropic)** — Primary tool for all scaffolding, architecture decisions, and code generation

---

### Prompts I Used

**Prompt 1 — Backend Architecture**
> "Build a Node.js + Express + MySQL backend for a dry cleaning order management system. Include: create order with multiple garments, status tracking (RECEIVED/PROCESSING/READY/DELIVERED), JWT auth for admin, dashboard stats aggregation. Use mysql2, uuid, bcryptjs, jsonwebtoken. Keep it simple, no ORM."

**Prompt 2 — Database Schema**
> "Write MySQL setup SQL with tables: orders, order_items, status_history, admin_users, garment_prices. Include foreign keys with CASCADE delete, seed 15 garment prices (Shirt ₹49, Pants ₹59, Saree ₹149...), seed default admin with bcrypt password hash."

**Prompt 3 — Frontend UI**
> "Build a complete single-file HTML frontend for a dry cleaning company called Quick Dry Cleaning. Style inspired by quickdrycleaning.com — Purple (#4B3FCE) + white + dot-grid background, Nunito font, bold heavy headings. Include: customer order form with live bill calculator, order tracking page, admin dashboard with stats cards and orders table, admin login. No React, pure HTML/CSS/JS."

**Prompt 4 — Dashboard Query**
> "Write a single MySQL query that returns: total orders, total revenue, count per status (RECEIVED/PROCESSING/READY/DELIVERED), today's orders, today's revenue — all in one response."

**Prompt 5 — Deployment**
> "How do I deploy this Node.js + static HTML app on AAPanel with Nginx? Backend on port 7689, frontend is static HTML, need /api/ to proxy to Node backend."

---

### What AI Got Right ✅
- Full Express route structure with correct HTTP methods and status codes
- JWT middleware implementation
- MySQL transaction handling for atomic order creation
- Dashboard SQL aggregation with GROUP BY, SUM, CASE WHEN
- Live bill calculation logic in frontend JavaScript
- Status timeline UI for order tracking
- Nginx reverse proxy config structure

### What AI Got Wrong / I Had to Fix 🔧

| Issue | What AI Did | What I Fixed |
|-------|-------------|--------------|
| Order number format | Generated plain UUID | Changed to QDC{DD}{MM}{YY}-{RAND} human readable format |
| Garment price auto-fill | Didn't wire up price on garment select | Added onchange → garmentPrices array lookup |
| Admin tab switching | Active state not cleared on tab switch | Reset all tabs before setting new active |
| bcrypt hash mismatch | Seeded wrong hash in SQL | Regenerated hash using project's own bcryptjs on server |
| Modal backdrop close | Missing UX detail | Added overlay click listener |
| CORS missing | Not added by default | Added cors() middleware |
| Transaction rollback | No error handling | Added try/catch with conn.rollback() + conn.release() |
| PHP config in Nginx | AAPanel added enable-php-83.conf | Removed it — was breaking Node proxy |

---

## ⚖️ Tradeoffs

### What I Skipped
- **Real-time updates** — No WebSockets; dashboard needs manual refresh
- **SMS/WhatsApp notifications** — Would use Twilio/MSG91 in production
- **Image uploads** — No garment photos; would use Cloudinary/S3
- **Email receipts** — No Nodemailer integration
- **Input sanitization** — Basic validation; production needs express-validator
- **Rate limiting** — No brute force protection on login endpoint
- **Role-based access** — Single admin role; no staff vs superadmin

### What I'd Improve With More Time
- Redis caching for dashboard stats (expensive queries)
- WebSocket for live order status updates to customers
- PDF invoice generation per order
- Delivery slot scheduling with time windows
- Mobile app for delivery staff to update status on the go
- Automated tests (Jest + Supertest)
- Garment type search across order_items table

---

## 🎁 Bonus Tasks Completed

| Bonus Task | Status |
|------------|--------|
| Simple frontend (HTML/CSS/JS) | ✅ Full UI — customer + admin views |
| Authentication (JWT) | ✅ Admin login with 24h JWT tokens |
| Store data in DB (MySQL) | ✅ Full relational schema — 5 tables |
| Search by garment type | ✅ Search across name, phone, order number |
| Estimated delivery date | ✅ Auto-set to 3 days from order creation |
| Deploy | ✅ Live at https://quickdry.devchauhan.com |

---

## 📁 Project Structure

```
quick-dry-cleaning/
├── backend/
│   ├── routes/
│   │   ├── auth.js          # POST /api/auth/login
│   │   ├── orders.js        # CRUD + status update
│   │   ├── dashboard.js     # Stats aggregation
│   │   └── garments.js      # Pricing management
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── db.js                # MySQL connection pool
│   ├── server.js            # Express entry point
│   ├── setup.sql            # DB schema + seed data
│   ├── .env                 # Environment variables
│   └── package.json
├── frontend/
│   └── index.html           # Complete single-file UI
├── QuickDryCleaning.postman_collection.json
└── README.md
```

---

## 💡 My Approach

1. **Started with API first** — Got /orders POST working in 20 mins before touching UI
2. **Used AI to scaffold** — Didn't write boilerplate manually; AI generated routes, schema, middleware
3. **Iterated fast** — Fixed bugs as they came (CORS, bcrypt, tab state, Nginx config)
4. **Kept it simple** — Single HTML file frontend, no React build step, no ORM
5. **Went beyond minimum** — Status history log, estimated delivery, pricing management, live bill calculator, deployed live

> The goal wasn't to write every line myself — it was to ship a working system fast and fix what AI got wrong. That's exactly what I did.

---

*Built by Dev Singh Chauhan — B.Tech 2028 | Freelance Backend Developer at Botrix*