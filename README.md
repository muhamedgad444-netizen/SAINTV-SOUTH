# SAINTV&SOUTH — Cairo Atelier Streetwear Storefront

Full-stack minimalist Egyptian streetwear storefront featuring a **React + Vite** frontend (`frontend/`) and a **Node.js + Express + SQLite (`node:sqlite`)** backend API (`backend/`).

Designed for a contemporary Egyptian streetwear house (**100% Extra-Long Staple Egyptian Cotton**, 295–520 GSM studio knitwear and tailoring crafted in Egypt) with `EGP` (`USD` / `EUR` live switcher), domestic & international courier calculation, **Cash on Delivery (COD) / InstaPay / POS Card** checkout, live order tracking, and full-viewport `10 × 6` mosaic block page transitions.

---

## Project Structure

```text
reel-design-clone/
├── backend/                     # Express + Node built-in SQLite REST API
│   ├── src/
│   │   ├── routes/api.js        # /api/storefront, /products, /orders, /newsletter, /inquiries
│   │   ├── db.js                # SQLite schema & auto-seeding (node:sqlite DatabaseSync)
│   │   ├── seedData.js          # 12 SAINTV&SOUTH Cairo pieces, governorates & craft specs
│   │   ├── seed.js              # CLI script to re-seed SQLite database
│   │   └── server.js            # Express app, CORS, security headers & optional static host
│   ├── .env.example             # Backend environment variable template
│   ├── .gitignore
│   └── package.json
├── frontend/                    # React 19 + Vite 6 single-page storefront
│   ├── public/assets/           # Local studio & lookbook photography (zero external hotlinks)
│   ├── src/
│   │   ├── components/          # Header, PageCurtain, HomeView, CatalogView, ArchiveView,
│   │   │                        # ProductDetailView, CartDrawer, CheckoutModal, OrderTrackerModal,
│   │   │                        # SizeGuideModal, LookbookStrip, ProductCard, Footer
│   │   ├── utils/format.js      # EGP / USD / EUR currency formatting helpers
│   │   ├── api.js               # Typed fetch wrapper using VITE_API_BASE_URL
│   │   ├── App.jsx              # Application state & 10x6 full-page block transition engine
│   │   ├── main.jsx
│   │   └── styles.css           # Minimal editorial design system & responsive layout
│   ├── .env.example             # Frontend environment variable template
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js           # Dev server (port 8765) + /api proxy to backend
├── .env.example                 # Root environment overview
├── .gitignore                   # Excludes .env, node_modules, dist/build, and *.sqlite files
├── package.json                 # Workspace helper scripts
└── README.md
```

---

## Prerequisites

- **Node.js `>= 22.5.0`** (tested on `v24.21.0` — required for Node's built-in `node:sqlite` module with zero native C++ build tools)
- **npm `>= 10.0.0`**

---

## Exact Setup Steps

### 1. Install Dependencies

From the `reel-design-clone/` directory, install both backend and frontend packages:

```bash
npm run install:all
```

*(Or individually: `cd backend && npm install` and `cd ../frontend && npm install`.)*

### 2. Configure Environment Variables

Copy the example environment templates (no secret API keys are required to run locally):

**PowerShell (Windows):**
```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

**Bash (macOS / Linux):**
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

> Note: `.env` files, `node_modules/`, `frontend/dist/`, and `backend/data/*.sqlite*` are excluded by `.gitignore` and are never committed to version control.

### 3. Run in Development Mode (Two Terminals)

**Terminal 1 — Start the Express + SQLite API (`http://localhost:4000`):**
```bash
npm run dev:backend
```
*(On first startup, `backend/data/saintv_south.sqlite` is automatically created and seeded with all 12 SAINTV&SOUTH Cairo pieces and lookbook plates.)*

**Terminal 2 — Start the React + Vite Storefront (`http://localhost:8765`):**
```bash
npm run dev:frontend
```

Open **`http://localhost:8765`** in your browser. Vite proxies all `/api/*` requests directly to `http://localhost:4000`.

---

## Clean Production Build & Single-Server Deployment

1. **Build the optimized React production bundle (`frontend/dist/`):**
   ```bash
   npm run build
   ```

2. **Serve both the API and the compiled React SPA from Express:**

   **PowerShell:**
   ```powershell
   $env:NODE_ENV="production"; $env:SERVE_FRONTEND_DIST="true"; npm --prefix backend start
   ```

   **Bash:**
   ```bash
   NODE_ENV=production SERVE_FRONTEND_DIST=true npm --prefix backend start
   ```

   Then visit **`http://localhost:4000`** (or your configured `PORT`).

### Deploy to Vercel

The project includes `vercel.json` and `api/index.js` so the Vite static storefront (`frontend/dist`) and the Express API (`/api/*`) deploy together on Vercel:

```bash
vercel --prod
```

Or connect the GitHub repository (`https://github.com/muhamedgad444-netizen/SAINTV-SOUTH`) directly in the Vercel Dashboard with Root Directory set to the project root. Set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `ORDER_NOTIFY_EMAIL` in Vercel to enable automated order confirmation receipts, dispatch updates, and studio alert emails.

---

## Backend REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service, storage engine (`supabase` \| `sqlite`), & product count health check |
| `GET` | `/api/storefront` | Brand metadata, EGP/USD/EUR rates, Egyptian governorates, size matrix, lookbook, & 12 products |
| `GET` | `/api/products` | Filterable product catalog (`?category=Knitwear&q=cotton`) |
| `GET` | `/api/products/:id` | Single product lookup by `id` or `sku` (`SVS-04-K01`) |
| `POST` | `/api/orders` | Validates & creates an Egyptian / international order (`cod`, `instapay`, `card`), returns `SVS-CAI-XXXX` |
| `GET` | `/api/orders/:orderNumber` | Live order status (`confirmed` → `packed` → `shipped` → `delivered`) & line-item tracking |
| `POST` | `/api/newsletter` | Registers email for Cairo Archive private drop notifications |
| `POST` | `/api/inquiries` | Logs private styling appointment requests for Cairo flagship studios |
| `POST` | `/api/payments/paymob/webhook` | Paymob SHA-512 HMAC Transaction Processed webhook (marks card orders paid & triggers receipts) |
| `GET` | `/api/payments/paymob/return` | Verifies Paymob Unified Checkout redirect HMAC & returns order confirmation |
| `GET` | `/api/admin/overview` | Protected (`x-admin-passcode`) Studio Admin summary, orders, showroom inquiries, & waitlist |
| `PATCH` | `/api/admin/orders/:orderNumber` | Protected (`x-admin-passcode`) order dispatch status update |

### Re-Seeding the Catalog

To reset or update product seed data after editing `backend/src/seedData.js`:

```bash
npm --prefix backend run seed
```

---

## Client Handoff Audit Summary

- **Secrets & Env Safety:** Zero hardcoded secrets, tokens, or private keys in source or client bundles. All runtime settings read from environment variables with safe fallbacks.
- **Git Hygiene:** `.gitignore` at root, `frontend/`, and `backend/` excludes `.env`, `.env.*` (preserving `.env.example`), `node_modules/`, `dist/`, `build/`, and `*.sqlite*` database files.
- **Asset Integrity:** All 20 hero, studio colorway, flat-lay, and editorial lookbook images are self-hosted in `frontend/public/assets/` with zero external hotlink dependencies.
- **Production Verification:** Clean `vite build` output and verified zero console/network errors across Home, 12-item Catalog, Cairo Archive, Product Detail Pages, Checkout, and Order Tracking.
