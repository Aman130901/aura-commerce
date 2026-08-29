# 🛍️ Aura Commerce

A full-stack, modern e-commerce platform built with React, TypeScript, and Express — featuring an AI-powered style consultant, multi-variant products, coupon and loyalty systems, and a soft-delete-aware admin back office.

## 📖 Overview

Aura Commerce is an end-to-end online storefront and admin control panel in a single codebase. It covers the full customer journey — browsing, filtering, comparing, and buying, as guest or registered — alongside an operations-grade admin dashboard for managing inventory, orders, coupons, and audit history. A Gemini-powered assistant offers personalized styling recommendations and reviews sentiment analysis, both with graceful offline fallbacks if no API key is configured.

## ✨ Features

**Customer Experience**
- Product catalog with search, category, price, and rating filters
- Product variants (size/color) with per-variant stock tracking
- Product comparison view
- Wishlist and cart drawers
- AI Style Consultant — natural-language outfit/setup recommendations, with a curated offline fallback
- Guest and registered checkout, with saved shipping addresses
- Coupon codes (percentage or flat discount, minimum order value, usage limits, expiry)
- Loyalty points, earned on purchase and redeemable at checkout
- Order history, pre-dispatch order cancellation, and return/refund requests
- Flash-sale countdown timers
- Order and abandoned-cart notifications

**Admin Back Office**
- Sales dashboard with revenue and order-volume charts
- Product CRUD with multi-variant management and stock restocking
- Soft-delete impact report — before removing a product, see exactly which orders reference it, so order history is never silently orphaned
- Bulk product import via CSV, plus CSV export for products and orders
- Coupon management
- Order status/fulfilment management with tracking numbers
- Full audit log of admin actions
- AI-powered sentiment analysis over product reviews

**Platform**
- Tiered rate limiting (checkout, catalog mutations, exports, etc.) with standard `X-RateLimit-*` / `Retry-After` headers
- SEO metadata (Open Graph, Twitter Card, per-page `<title>`/`<meta>`)

## 🧑‍💻 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide icons |
| Backend | Express (TypeScript), run via `tsx` in dev, bundled with `esbuild` for production |
| AI | Google Gemini (`@google/genai`), with offline fallback logic |
| Data | In-memory store, seeded on server start |

## 📁 Project Structure

```
├── server.ts               # Express API: products, orders, coupons, admin, AI routes
├── src/
│   ├── App.tsx              # Root app shell and routing state
│   ├── components/          # UI components (catalog, cart, admin dashboard, etc.)
│   ├── data/                # Seed data and product generator
│   ├── hooks/                # Custom hooks (e.g. useSEO)
│   ├── services/             # API client, audio synth
│   ├── utils/                 # SEO helpers
│   └── types.ts               # Shared TypeScript types
├── index.html
└── vite.config.ts
```

## ⚙️ Installation

**Prerequisites:** Node.js 18+ and npm (or bun — a `bun.lock` is included).

```bash
git clone https://github.com/Aman130901/aura-commerce.git
cd aura-commerce
npm install
```

## 🔐 Environment Variables

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables the AI Style Consultant and sentiment analysis. Get a Gemini API key from Google. Without it, both features fall back to a curated offline response. |
| `NODE_ENV` | No | `production` serves the built `dist/` folder; anything else runs Vite's dev middleware. |

## 🚀 Running Locally

```bash
npm run dev
```

The app runs on **http://localhost:3000**.

**Build for production:**

```bash
npm run build
npm start
```

**Type-check:**

```bash
npm run lint
```

## 🌐 Deployment

The `npm run build` script builds the frontend with Vite and bundles `server.ts` into `dist/server.cjs` with esbuild. Any Node-capable host (Render, Railway, a VPS, etc.) can run it with:

```bash
npm install
npm run build
npm start
```

Set `GEMINI_API_KEY` and `NODE_ENV=production` in the host's environment variables. Since data is currently held in memory (see [Architecture](#-architecture)), a redeploy or restart resets products/orders back to the seed data — worth keeping in mind when choosing a host.

## 🔌 API / Features

Selected endpoints exposed by `server.ts`:

| Endpoint | Description |
|---|---|
| `GET /api/products` | List products with filtering, search, and soft-delete toggle |
| `GET /api/products/:id/soft-delete-impact` | Order-reference impact report before deleting a product |
| `POST /api/orders` | Create an order (guest or registered) |
| `POST /api/orders/:id/cancel` | Customer-initiated pre-dispatch cancellation |
| `POST /api/orders/:id/request-return` | Return/refund request on a delivered order |
| `POST /api/coupons/validate` | Validate a coupon code against a cart subtotal |
| `POST /api/products/bulk-upload` | Bulk product import via CSV |
| `GET /api/export/products/csv` / `GET /api/export/orders/csv` | CSV export |
| `POST /api/stylist/recommend` | AI styling recommendation |
| `POST /api/admin/sentiment-analysis` | AI sentiment analysis over product reviews |
| `GET /api/audit-logs` | Admin action history |

## 🏗️ Architecture

- **In-memory data store**: products, orders, coupons, audit logs, and notifications live as plain arrays in `server.ts`, seeded from `src/data/seedData.ts` on every server start. This keeps the project dependency-free to run, but nothing persists across restarts — a real deployment would swap this for a database (e.g. PostgreSQL).
- **Rate limiting**: tiered, in-memory, per-policy (global, checkout, catalog mutations, exports) with standard rate-limit response headers. Buckets reset on restart and aren't shared across instances, so a multi-instance deployment would need a shared store (e.g. Redis).
- **AI fallback design**: both AI-powered routes (style consultant, sentiment analysis) work fully offline with curated responses when `GEMINI_API_KEY` isn't set, so the app is never broken by a missing key.
- **Soft-delete integrity**: products referenced by existing orders can't be hard-deleted; the impact-report endpoint surfaces exactly which orders would be affected before an admin archives a product.

## 🔮 Future Improvements

- Persist data with a real database (e.g. PostgreSQL via an ORM) instead of the in-memory store
- Move rate-limit buckets to a shared store (e.g. Redis) for multi-instance deployments
- Real payment gateway integration
- Automated tests for checkout, coupon, and soft-delete logic
- Image upload instead of URL-only product images

## 👨‍💻 Author

**Aman Sonkar**
- GitHub: [github.com/Aman130901](https://github.com/Aman130901)
- LinkedIn: [linkedin.com/in/aman-sonkar-](https://linkedin.com/in/aman-sonkar-)
- Email: asonkar037@gmail.com
