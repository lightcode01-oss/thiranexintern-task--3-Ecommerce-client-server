# NEXORA — Production-Grade Full-Stack E-Commerce Platform

> **"Technology designed for the way you live."**

NEXORA is a complete, modern, production-quality full-stack E-Commerce web application featuring a customer storefront, search & multi-filtering catalog, shopping cart, multi-step checkout, JWT authentication, role-based access control (RBAC), interactive order tracking timeline, server-validated pricing, and an admin analytics dashboard.

---

## 🏗 System Architecture Diagram

```mermaid
graph TD
    Client["React 18 + Vite + TypeScript (Tailwind CSS, Framer Motion)"]
    API["REST API Router (Node.js + Express + TypeScript)"]
    Auth["JWT Auth & Role Authorization Middleware"]
    Services["Commerce Business Services (Price & Stock Recalculation)"]
    Prisma["Prisma ORM Client"]
    DB[("PostgreSQL / SQLite Database")]

    Client -->|HTTP Requests / Bearer Token| API
    API --> Auth
    Auth --> Services
    Services --> Prisma
    Prisma --> DB
```

---

## 🚀 Key Features

### 🛍 Customer Storefront
- **Landing Page**: Ambient glowing hero section, curated categories, handpicked featured products, value proposition highlights, customer testimonials, and newsletter subscription.
- **Product Catalog (`/shop`)**: Global product search (by name, description, SKU), category filtering, price range sliders, minimum rating filter, in-stock toggle, and sorting options (Featured, Newest, Price Low/High, Rating).
- **Product Details (`/products/:slug`)**: Multi-image thumbnail gallery, specifications accordion, stock availability badge, quantity selector, customer review list, review submission form, and related products grid.
- **Shopping Cart (`/cart`)**: Interactive slide-over cart drawer and detailed cart page. Maintains local storage for guests and synchronizes with server database upon user login.
- **Saved Wishlist (`/wishlist`)**: Instant saved items toggle and one-click move to shopping cart.
- **Multi-Step Checkout (`/checkout`)**:
  - Step 1: Shipping Address Information
  - Step 2: Server-Calculated Order Summary (recomputes tax, shipping, and total)
  - Step 3: Payment Gateway (Test Sandbox / Cash on Delivery)
- **Order Tracking Timeline (`/orders/:id`)**: Step-by-step interactive status tracker (`Order Placed` ➔ `Confirmed` ➔ `Processing` ➔ `Shipped` ➔ `Out for Delivery` ➔ `Delivered`).

### 🛡 Admin Console (`/admin`)
- **Analytics Dashboard**: Real-time sales metrics (Total Revenue, Orders, Active Products, Low Stock Alerts) and Recharts visual charts for monthly revenue trends and category distribution.
- **Product Management (`/admin/products`)**: Create, edit, delete, activate/disable products, and manage stock & price points.
- **Order Management (`/admin/orders`)**: View all customer transactions and update order status in real time.
- **User Management (`/admin/users`)**: Inspect registered accounts, switch user roles (`USER` vs `ADMIN`), and disable accounts.
- **Category Management (`/admin/categories`)**: Create new storefront categories.

---

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18 with Vite & TypeScript
- **Styling**: Tailwind CSS, custom glassmorphism tokens,Outfit & Inter fonts
- **State & Data Fetching**: TanStack Query (React Query) & Context API
- **Animations**: Framer Motion
- **Icons & Charts**: Lucide React & Recharts

### Backend
- **Runtime**: Node.js & Express.js with TypeScript
- **Database ORM**: Prisma ORM
- **Database**: SQLite for local execution, PostgreSQL (Neon / Supabase) for production
- **Security**: JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`), Helmet, CORS, Express Rate Limiting

---

## 🔑 Demo Credentials

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@nexora.com` | `Admin123!` | Full Admin Console & Storefront |
| **Customer** | `user@nexora.com` | `User123!` | Customer Shopping & Checkout |

---

## 💻 Local Installation & Setup

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher

### Step 1: Clone Repository
```bash
cd "nexora-ecommerce"
```

### Step 2: Install Dependencies
```bash
# Install root, server, and client dependencies
npm install
npm --prefix server install
npm --prefix client install
```

### Step 3: Configure Environment Variables
Copy `.env.example` into `server/.env` and `client/.env`:

```env
# server/.env
PORT=5000
NODE_ENV=development
JWT_SECRET=nexora_super_secret_jwt_key_2026_production_grade
CLIENT_URL=http://localhost:5173
DATABASE_URL="file:./dev.db"

# client/.env
VITE_API_URL=/api
```

### Step 4: Setup Database & Seed Data
```bash
# Push database schema & generate Prisma Client
npm run db:push

# Seed database with Categories, Products, Users, Reviews & Orders
npm run db:seed
```

### Step 5: Start Local Development Server
```bash
# Launches both express backend (port 5000) and Vite frontend (port 5173)
npm run dev
```

Visit `http://localhost:5173` in your browser.

---

## 🧪 Testing

Run the automated integration test suite covering API authentication, role authorization boundaries, stock deduction, and pricing security:

```bash
npm test
```

---

## 📡 API Reference

### Auth Routes (`/api/auth`)
- `POST /api/auth/register` — Register a new account
- `POST /api/auth/login` — Sign in & receive JWT
- `POST /api/auth/logout` — End user session
- `GET /api/auth/me` — Fetch current authenticated user

### Product Routes (`/api/products`)
- `GET /api/products` — List products (supports `search`, `category`, `minPrice`, `maxPrice`, `rating`, `inStock`, `featured`, `sort`, `page`)
- `GET /api/products/:identifier` — Get single product details by ID or slug
- `POST /api/products` — *(Admin)* Create new product
- `PUT /api/products/:id` — *(Admin)* Update product details
- `DELETE /api/products/:id` — *(Admin)* Delete product

### Order Routes (`/api/orders`)
- `POST /api/orders` — Submit checkout order (recalculates pricing & stock on server)
- `GET /api/orders` — List user orders (or all orders for Admin)
- `GET /api/orders/:id` — Get single order tracking timeline & line items
- `PATCH /api/orders/:id/status` — *(Admin)* Update order status

---

## 🌐 Deployment Guide

### Database (Neon / Supabase PostgreSQL)
1. Create a PostgreSQL project on Neon or Supabase.
2. In `server/prisma/schema.prisma`, update provider to `postgresql` and set `DATABASE_URL` in production environment variables.

### Backend (Render / Railway)
1. Push project to GitHub.
2. Create a Node.js Web Service on Render / Railway with root directory set to `server`.
3. Build Command: `npm install && npm run db:push && npm run build`
4. Start Command: `npm start`
5. Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`.

### Frontend (Vercel)
1. Create a new project on Vercel pointing to the `client` directory.
2. Framework Preset: `Vite`
3. Set environment variable: `VITE_API_URL=https://your-backend-render-url.com/api`
