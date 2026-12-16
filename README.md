# 🛒 InteliPro — Retail Chain Management System

Full-stack web application for a retail chain with **10 branches**. It combines an **online store** for customers, a **point of sale** for sellers, **analytics dashboards** for managers and a **corporate panel** to compare branches and manage staff — all on top of **MongoDB Atlas** with role-based access control.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20bcrypt-000000?logo=jsonwebtokens&logoColor=white)

> 🇲🇽 Versión en español: [README.es.md](README.es.md)

---

## ✨ Features by role

| Role | What they can do |
|---|---|
| 🧑 **Customer** | Pick a branch, browse a categorized catalog with images and live search, add to cart, pay with a simulated card checkout and download a printable receipt |
| 💼 **Seller** | Register in-store sales at the point of sale and earn commission based on their zone |
| 📊 **Store manager** | Sales analytics, inventory and sales of their own branch; save statistics snapshots; manage the sellers of their branch |
| 🏢 **Corporate admin** | Compare the performance of all 10 branches, audit sales, and create, deactivate or reset passwords for staff in any branch |

### Highlights
- **Role-based access control (RBAC):** JWT sessions, bcrypt-hashed passwords and a dedicated interface per role
- **Real inventory:** stock is checked and discounted atomically per branch; if any item in the cart is out of stock, the sale is rolled back
- **Simulated card payment:** format, expiration and CVV validation, plus a test card that gets declined — the full card number and CVV are never stored
- **Printable receipts** with collision-free sequential numbers (`INT-YYYY-NNNNNN`) generated with atomic counters
- **Analytics dashboard:** total sales, seller commissions by zone, taxes, number and average of sales, best/worst-selling products, sales by category and monthly trend — filterable by branch and date range
- **Custom-built charts** in React (no chart library)
- **MongoDB aggregation pipelines** (`$lookup`, grouping) for sales by category and product rankings, plus indexes on the main collections
- **Demo mode:** runs without a database using a local JSON store, so anyone can try it in seconds
- **Automated API tests** with Node's built-in test runner

---

## 📸 Screenshots

| Login | Online store | Checkout |
|:---:|:---:|:---:|
| ![Login](docs/screenshots/01-login.png) | ![Store](docs/screenshots/02-store.png) | ![Checkout](docs/screenshots/03-checkout.png) |

| Receipt | Store manager analytics | Staff management |
|:---:|:---:|:---:|
| ![Receipt](docs/screenshots/04-receipt.png) | ![Dashboard](docs/screenshots/05-dashboard.png) | ![Staff](docs/screenshots/06-staff.png) |

**Corporate view — performance of the 10 branches**

![Branches](docs/screenshots/07-branches.png)

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 6, React Context (auth & cart) |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (official `mongodb` driver) — or local JSON demo store |
| Security | JWT, bcryptjs, role-based route protection |
| Testing | `node:test` integration tests against a real Express instance |

## 🏗️ Architecture

```
GestorTienda/
├── client/                 # React + Vite SPA
│   └── src/
│       ├── shells/         # One layout per role: Customer, Seller, Manager, Admin
│       ├── pages/          # Store, Orders, Dashboard, Staff, Profile, Login
│       ├── components/     # Cart drawer, checkout modal, receipt, charts...
│       └── context/        # AuthContext, CartContext
├── server/
│   └── src/
│       ├── routes/         # auth, stores, sales, customers, staff, statistics
│       ├── middleware/     # JWT authentication + role checks
│       ├── repositories/   # Repository pattern: MongoDB or demo JSON store
│       └── db/             # Schemas, seed data, catalogs
└── database/               # Data model documentation and mongosh scripts
```

The **repository pattern** lets the same API run on MongoDB Atlas or on the local demo store without changing any route.

### Data model (MongoDB)
10 collections: `tiendas` (branches), `productos`, `proveedores`, `inventario` (stock per branch), `ventas` (sales with embedded items), `clientes`, `empleados`, `usuarios`, `estadisticasTiendas` (saved snapshots) and `contadores` (sequences). Full design in [`database/DISENO_BASE_DE_DATOS.md`](database/DISENO_BASE_DE_DATOS.md).

---

## 🚀 Getting started

**Requirements:** Node.js 18+

```bash
git clone https://github.com/Fernando-447/GestorTienda.git
cd GestorTienda
npm run install:all     # installs server and client dependencies
```

### Option A — Demo mode (no database needed)
```bash
npm run build
npm start
```
Open `http://localhost:4000`.

### Option B — MongoDB Atlas
1. Copy `.env.example` to `.env` and set `MONGO_URI` with your connection string.
2. Seed the database: `npm run seed`
3. Start the app: `npm start`

**Development:** run `npm run dev:server` and `npm run dev:client` in two terminals, then open `http://localhost:5173`.

**Tests:** `npm test`

### Demo accounts (password: `InteliPro2026!`)
| Role | Email |
|---|---|
| Customer | `cliente@intelipro.mx` |
| Seller | `vendedor.mty@intelipro.mx` |
| Store manager | `gerente.mty@intelipro.mx` |
| Corporate admin | `admin@intelipro.mx` |

---

## 👨‍💻 Author

**Fernando Vega Negrete** — full-stack developer (frontend, API, data model and MongoDB integration).
Built for the Cloud Databases course at Universidad Tecnológica del Norte de Guanajuato (UTNG).

[GitHub](https://github.com/Fernando-447) · [LinkedIn](https://www.linkedin.com/in/fernando-vega-negrete)
