# Tidings — Smart Restaurant & Hotel Management System

A full-stack restaurant and hotel POS/management platform built for Kenyan hospitality businesses. Covers everything from order taking and kitchen display to room bookings, billing, and receipt printing.

---

## Features

| Module | Description |
|---|---|
| **Menu Management** | Manage dishes with images, pricing, categories (Somali & Kenyan cuisine), availability |
| **Order Management** | Place dine-in / takeaway / delivery orders, track status through kitchen workflow |
| **Kitchen Display** | Real-time order queue for kitchen staff |
| **Billing & Invoicing** | Generate bills with tax/discount, accept Cash / M-Pesa / Card payments |
| **Receipt Printing** | Print-ready thermal receipts from any bill or order |
| **Tables** | Table layout, assignment, and occupancy tracking |
| **Rooms** | Hotel room inventory, pricing, and booking management |
| **Housekeeping** | Task assignment and status tracking per room |
| **Customers** | Customer profiles and history |
| **Staff** | Staff roles (waiter, cashier, chef, manager), shift management |
| **Inventory** | Stock tracking and low-stock alerts |
| **Analytics** | Revenue, order volume, and performance dashboards |

---

## Tech Stack

- **Runtime**: [Bun](https://bun.sh)
- **API**: [Hono](https://hono.dev) — type-safe routes, `AppType` exported for client inference
- **Frontend**: React 19 + [Vite 7](https://vitejs.dev) + [Wouter](https://github.com/molefrog/wouter) routing
- **Database**: [Turso](https://turso.tech) (LibSQL / SQLite) via [Drizzle ORM](https://orm.drizzle.team)
- **State**: [TanStack Query](https://tanstack.com/query)
- **Monorepo**: Bun workspaces + [Turborepo](https://turbo.build)
- **Currency**: KES (Kenyan Shillings) throughout

---

## Project Structure

```
tidings-smart-restaurant/
├── .env                          # Secrets — DATABASE_URL, tokens (gitignored)
├── ecosystem.config.cjs          # PM2 config for production
├── packages/
│   ├── web/                      # Main app (API + frontend)
│   │   ├── src/
│   │   │   ├── api/
│   │   │   │   ├── index.ts      # Hono app — mounts all route groups
│   │   │   │   ├── database/
│   │   │   │   │   ├── index.ts  # Turso/LibSQL client
│   │   │   │   │   └── schema.ts # Drizzle schema (all 13 tables)
│   │   │   │   └── routes/
│   │   │   │       ├── menu.ts
│   │   │   │       ├── orders.ts
│   │   │   │       ├── bills.ts
│   │   │   │       ├── tables.ts
│   │   │   │       ├── rooms.ts
│   │   │   │       ├── staff.ts
│   │   │   │       ├── customers.ts
│   │   │   │       ├── inventory.ts
│   │   │   │       ├── analytics.ts
│   │   │   │       └── seed.ts
│   │   │   ├── server.ts         # Production server entry
│   │   │   └── web/
│   │   │       ├── app.tsx       # Root component + routing
│   │   │       ├── pages/        # One file per module (12 pages)
│   │   │       ├── components/
│   │   │       │   ├── Layout.tsx
│   │   │       │   ├── Sidebar.tsx
│   │   │       │   ├── ReceiptModal.tsx   # Print-ready receipt
│   │   │       │   └── ThemeContext.tsx
│   │   │       └── lib/
│   │   │           └── api.ts    # Typed Hono client
│   ├── mobile/                   # Expo + React Native
│   └── desktop/                  # Electron shell
```

---

## Database Schema

| Table | Purpose |
|---|---|
| `staff` | Staff profiles, roles, shifts |
| `menu_categories` | Dish groupings (Somali Mains, Kenyan Dishes, Beverages…) |
| `menu_items` | Dishes with name, Arabic name, price, cost, image (base64), prep time |
| `tables` | Restaurant table layout |
| `reservations` | Table reservations |
| `orders` | Order header — type, status, total |
| `order_items` | Line items per order — dish, qty, unit price |
| `bills` | Payment record — subtotal, tax, discount, method, M-Pesa ref |
| `rooms` | Hotel rooms — type, floor, price per night, status |
| `room_bookings` | Guest room bookings |
| `housekeeping_tasks` | Cleaning/maintenance tasks per room |
| `customers` | Guest/customer profiles |
| `inventory_items` | Stock items with quantity and reorder thresholds |

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) ≥ 1.1
- A [Turso](https://turso.tech) database (free tier works)

### Setup

```bash
# Install dependencies
bun install

# Copy environment template and fill in your values
cp .env.example .env
```

**.env**
```
DATABASE_URL=libsql://your-db.turso.io
DATABASE_AUTH_TOKEN=your-token
NODE_ENV=development
```

### Development

```bash
bun run dev        # Starts Vite dev server + Hono API at http://localhost:4200
```

### Production

```bash
bun run build      # TypeScript check + Vite production build
bun run start      # Starts via PM2 on port 4200
```

### Database

```bash
cd packages/web

bun run db:push        # Push schema changes to Turso
bun run db:generate    # Generate migration files
bun run db:migrate     # Run migrations
bun run db:studio      # Open Drizzle Studio UI
```

---

## API Routes

All routes are prefixed `/api`.

| Method | Path | Description |
|---|---|---|
| GET/POST | `/menu/categories` | List / create categories |
| GET/POST/PUT | `/menu/items` | List / create / update menu items |
| GET/POST/PUT/DELETE | `/orders` | Order CRUD |
| GET | `/orders/:id/items` | Get items for an order |
| GET/POST/PUT | `/bills` | Bill CRUD |
| GET/POST/PUT | `/tables` | Table management |
| GET/POST/PUT | `/rooms` | Room management |
| GET/POST/PUT | `/staff` | Staff management |
| GET/POST/PUT | `/customers` | Customer management |
| GET/POST/PUT | `/inventory` | Inventory management |
| GET | `/analytics` | Revenue & performance metrics |

---

## Receipt Printing

Receipts are available from both **Billing** and **Orders** pages. Clicking "Receipt" on any row opens a formatted modal showing itemised order details, totals, payment method, and M-Pesa reference. The **Print Receipt** button opens a browser print dialog optimised for thermal/A4 printers.

---

## Menu Content

The system ships with pre-loaded menus covering:

- **Somali Mains** — Bariis Iskukaris, Hilib Ari, Suugo Suqaar, Maraq, and more (19 dishes with images)
- **Kenyan Dishes** — Nyama Choma, Ugali, Pilau, Chapati, Tilapia Dry Fry, and more (15 dishes with images)
- **Breakfast, Soups, Grills, Beverages, Desserts**

All images are stored as base64 in the database (no external CDN dependency).

---

## License

Private — all rights reserved.
