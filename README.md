# VEGAM (வேகம்) — Full-Stack E-Commerce Store

**Vegam** means *speed* in Tamil — a bold e-commerce store for **Men, Women and Kids** selling **shoes, clothing and accessories**, built with React, Node.js and MongoDB.

An original athletic store built by **Ichshanackiyan R** as an interview project (due 29 Dec 2026). Bold black / white / volt design, scroll animations, login/signup accounts, cart + wishlist, customer reviews, order tracking, and an **admin dashboard** to manage shipping — all backed by a real Express + MongoDB API.

> **Honest demo note:** VEGAM is an original demo brand (not affiliated with any real shoe company). Product photos are from Unsplash, payment is mocked (no real money moves), and no real orders/emails are processed. MongoDB is fully wired via Mongoose, but the server also runs with **zero setup** using in-memory seed data when `MONGO_URI` is not set — so the demo never breaks waiting for Atlas.

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Customer | `demo@vegam.in` | `demo1234` |
| Admin | `admin@vegam.in` | `admin1234` |

Demo credentials are seeded automatically in both MongoDB and in-memory modes. Admin login opens the **Admin dashboard** (stats, orders, customers, shipping status). Customers must log in (or sign up) before checkout, and can track orders under **My Orders**.

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React.js (Vite), React Router, Framer Motion, custom CSS |
| Backend | Node.js, Express, CORS, dotenv |
| Auth | JWT (`jsonwebtoken`) + bcrypt password hashing (`bcryptjs`) |
| Database | MongoDB via Mongoose (with in-memory fallback) |
| State | React Context + `localStorage` (cart, wishlist, session) |

## Features

- **Catalogue:** 200 products — 80 shoes, 80 clothing/dress (t-shirts, hoodies, shorts, track pants, jackets, leggings, sports bras) and 40 accessories (wristbands, headbands, running caps, gym/running bags, socks, bottles, gloves, armbands) across **Men (82) / Women (78) / Kids (40)** sections, INR pricing with MRP strike-through. 30 curated products plus 170 deterministically generated ones (same catalogue every boot)
- **Sizes per product type:** shoes UK 6–11 (kids UK 10K–2), clothing XS–XXL (kids 4-5Y–12-13Y), accessories One Size
- **Shop:** Men/Women/Kids tabs, type filter (shoes/clothing/accessories), sport category filter, live search, sort (price, rating), product counts and Load More pagination (24 at a time) over the full 200-product catalogue
- **Accounts:** signup (name, email, password, phone, address, city, PIN), login, JWT session, protected checkout with details pre-filled from the account
- **Orders:** placed orders are linked to the customer account with a delivery-details snapshot; totals recomputed server-side; free shipping over ₹7,500 (₹199 below)
- **My Orders:** customer sees their orders and live status — Placed → Packed → Ready to Ship → Shipped → Delivered
- **Reviews:** product reviews with star ratings and average; logged-in customers can post reviews (seeded demo reviews included)
- **Admin dashboard:** stats (orders, revenue, customers, products, ready-to-ship count), orders table with customer details, click an order for items/address, change shipping status via dropdown or status-flow buttons, customers list with order counts and total spent
- Cart with free-shipping progress, wishlist, mock payment (UPI / Card / COD), newsletter, scroll animations

## Run on Mac (step by step)

Prerequisite: Node.js 18+ (`node -v` to check).

```bash
cd vegam-store          # this project folder
npm run install:all      # installs root + server + client dependencies
npm run dev              # starts BOTH servers together
```

Then open:

- **Store:** http://localhost:5173
- **API health:** http://localhost:5002/api/health

Stop with `Ctrl + C`. Demo flow: login as `demo@vegam.in` → add products → checkout → My Orders shows **Placed** → logout → login as `admin@vegam.in` → Admin → set status **Ready to Ship** → login as customer again → My Orders shows the new status.

```bash
npm run dev --prefix server   # API only, port 5002
npm run dev --prefix client   # frontend only, port 5173 (proxies /api to 5002)
npm run build                 # production build of the client
npm run seed                  # seed MongoDB (only needed if MONGO_URI is set)
npm run gen:fallback          # regenerate client offline catalogue from server seed
```

## Environment

Copy `server/.env.example` to `server/.env` (optional — defaults work):

```env
MONGO_URI=        # leave empty for in-memory demo data, or paste a MongoDB Atlas URI
PORT=5002
JWT_SECRET=vegam-demo-secret-change-in-production
```

If `MONGO_URI` is set and reachable, users/products/orders/reviews persist in MongoDB (catalogue, demo accounts and seed reviews auto-seed on first run). If it is empty or unreachable, the server logs that clearly and runs the same features from memory. Either way every API below works identically. **Never commit `server/.env` to GitHub** (it is gitignored).

## API

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | — | Status + database mode (`mongodb` / `memory`) |
| POST | `/api/auth/signup` | — | Create account (name, email, password, phone, address, city, pin) → JWT |
| POST | `/api/auth/login` | — | Login → JWT (admin role redirects to dashboard in UI) |
| GET | `/api/auth/me` | User | Current account from JWT |
| GET | `/api/products?gender=&type=&category=&search=&sort=&featured=` | — | List products. `gender`: men/women/kids · `type`: shoes/clothing/accessories |
| GET | `/api/products/:id` | — | One product + related products |
| GET | `/api/products/:id/reviews` | — | Reviews + average rating |
| POST | `/api/products/:id/reviews` | User | Post a review (rating 1–5 + comment) |
| POST | `/api/orders` | User | Place order linked to account; **total recomputed server-side** |
| GET | `/api/orders/mine` | User | Logged-in customer's orders + statuses |
| GET | `/api/orders/:id` | Owner/Admin | Fetch one order |
| GET | `/api/admin/stats` | Admin | Orders, revenue, customers, products, counts by status |
| GET | `/api/admin/orders?status=` | Admin | All orders (optional status filter) |
| PATCH | `/api/admin/orders/:id/status` | Admin | Set status: Placed / Packed / Ready to Ship / Shipped / Delivered / Cancelled |
| GET | `/api/admin/customers` | Admin | Registered users with order counts + total spent |

Example flow:

```bash
# Login as demo customer and place an order
TOKEN=$(curl -s -X POST http://localhost:5002/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"demo@vegam.in","password":"demo1234"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['token'])")
curl -X POST http://localhost:5002/api/orders -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
  -d '{"customer":{"name":"Demo Customer","email":"demo@vegam.in","phone":"9876543210","address":"12, MG Road","city":"Chennai","pin":"600001"},"paymentMethod":"upi","items":[{"productId":"p1","size":"UK 8","quantity":1}]}'
```

## Architecture

```
vegam-store/
├── package.json          # root scripts: dev (concurrently), install:all, seed, build
├── client/               # React + Vite frontend
│   └── src/
│       ├── pages/        # Home, Shop, ProductDetail, Cart, Checkout, Wishlist,
│       │                 # Login, Signup, MyOrders, Admin
│       ├── components/   # Navbar, Footer, ProductCard
│       ├── context/      # StoreContext (cart/wishlist), AuthContext (JWT session)
│       └── data/         # API client (+ offline fallback catalogue)
└── server/               # Express backend
    └── src/
        ├── index.js      # app entry (port 5002)
        ├── routes/api.js # auth, products, reviews, orders, admin endpoints
        ├── middleware/   # JWT auth + admin guard
        ├── models/       # Mongoose User, Product, Order, Review schemas
        ├── data/         # 30-product seed, seed reviews, demo users
        ├── store.js      # MongoDB-or-memory data layer
        └── seed.js       # `npm run seed`
```

Request flow: React pages call `/api/...` (Vite proxies to Express on 5002 in dev) with the JWT in the `Authorization` header for account routes → Express validates role/ownership and reads/writes through the store layer → Mongoose/MongoDB when configured, in-memory seed otherwise.

## MongoDB Atlas setup (you have an account)

1. In [MongoDB Atlas](https://cloud.mongodb.com), create a free **M0 cluster** (region Mumbai `ap-south-1` if available).
2. **Database Access** → add a database user with a strong password.
3. **Network Access** → add your current IP address (or `0.0.0.0/0` only for a short demo — remove it afterwards).
4. **Connect → Drivers** → copy the connection string, replace `<password>` and set database name `vegam`.
5. Create `server/.env` from `server/.env.example`:
   ```env
   MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vegam?retryWrites=true&w=majority
   PORT=5002
   JWT_SECRET=choose-a-long-random-secret
   ```
6. Seed and run:
   ```bash
   npm run seed
   npm run dev
   ```
   Seeding refreshes products + seed reviews and creates demo accounts if missing; real users and orders are not deleted.

If `MONGO_URI` is missing or Atlas is unreachable, the server automatically falls back to in-memory data so the live demo still works.

## Push to GitHub

Repo: https://github.com/Ichshanackiyan/vegam-store.git

```bash
cd vegam-store
git add .
git commit -m "Add auth, Men/Women/Kids catalogue, reviews and admin dashboard"
git push
```

First time only (empty repo created on github.com with no README):

```bash
git init -b main && git add . && git commit -m "Initial commit"
git remote add origin https://github.com/Ichshanackiyan/vegam-store.git
git push -u origin main
```

## Limitations / Next Steps

- Payment is a mock; a real build would integrate Razorpay/Stripe and verify webhooks server-side.
- Demo accounts/passwords are for the interview demo only — remove or change them before any real deployment, and set a strong `JWT_SECRET`.
- No password reset / email verification yet; admin is a single seeded role (no product CRUD UI yet).
- In-memory mode resets users/orders/reviews on server restart; set `MONGO_URI` (Atlas) for persistence.
- Product images are hot-linked Unsplash photos with an `onError` fallback graphic.
