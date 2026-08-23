# RAWdeoDRIVE™ — Creative Health Culture & Luxury Digital Commerce Platform

> **"The Art of Health."**  
> *Beginning with one enduring truth: The greatest luxury is feeling faaabulous in your own body.*

---

## 🌟 Executive Overview

**RAWdeoDRIVE™** is an avant-garde digital commerce platform operating at the intersection of luxury fashion, premium fragrance, and creative health culture. The initial flagship product line features:
1. **S3X COPHEE™** — Sensual botanical elixir (100% Caffeine-Free Instant Tonic)
2. **PRIMUS COPHEE™ (SPC)** — Supreme cognitive & recovery performance blend (100% Caffeine-Free)
3. **Botanical Face Oils & Grooming Elixirs**

---

## 🛠️ Technology Stack & Architecture

- **Framework:** Next.js (App Router, Server Components + Interactive Client Islands)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Deep Void Black `#050505` & Lustrous Metallic Gold `#D4AF37`)
- **Database:** MySQL
- **ORM:** Prisma Client
- **Authentication:** Dual-Pipeline Secure JWT (Jose + bcryptjs) separating Customer & Admin contexts
- **Payments:** Stripe (PaymentIntents + Webhook) & PayPal (Orders v2 API + Webhook) — **NO Cash on Delivery (COD)**
- **Transactional Notifications:** Resend Email API with responsive branded HTML templates
- **Identity Verification:** Twilio Verify SMS (Phone OTP default) + Resend Email OTP
- **File Storage Engine:** Server Filesystem Storage (`/storage`) with zero Cloudinary/S3 lock-in
- **Deployment Target:** Hostinger Managed Node.js / Web App Hosting & MySQL

---

## 🚀 Quick Start & Local Development

### 1. Prerequisites
- Node.js `v18+` / `v20+` / `v24+`
- npm `v10+` / `v11+`
- MySQL 8.0+ (Optional for local offline demo with memory store)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/your-org/rawdeodrive.git
cd rawdeodrive

# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local
```

### 3. Database Initialization (Prisma + MySQL)
```bash
# Generate Prisma Client
npm run prisma:generate

# Push schema or run migrations
npm run prisma:push

# Seed development catalog & initial settings
npm run prisma:seed

# Provision Super Admin Account
npm run admin:init
```

### 4. Run Test Suite
```bash
npm run test:calculations
```

### 5. Launch Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🔐 Credentials & Default Accounts

### Customer Demo Account
- **URL:** `http://localhost:3000/login`
- **Email:** `v.sterling@luxurymail.com`
- **Password:** `Password123!`

### Super Admin Console
- **URL:** `http://localhost:3000/admin/login`
- **Email:** `admin@rawdeodrive.com`
- **Passphrase:** `RawDeoAdmin2026!`
- *(Note: Public admin registration is strictly disabled. Provisioning is controlled via `npm run admin:init`)*

---

## 📦 Hostinger Production Deployment Guide

### Deployment Architecture
The platform is specifically engineered to run in **Hostinger's Node.js Web App** managed environment without requiring a VPS, Docker, or Redis server.

1. **Hostinger Setup:**
   - In Hostinger hPanel, create a new **Node.js Web App**.
   - Select Node.js version (18.x or 20.x).
   - Set **Application root** to `/public_html` (or repository root).
   - Set **Startup file** to `node_modules/next/dist/bin/next` with argument `start`, or `npm start`.

2. **Environment Variables:**
   - In Hostinger hPanel -> Node.js -> Environment Variables, configure the values from `.env.example`:
     - `DATABASE_URL` (Hostinger Managed MySQL database credentials)
     - `AUTH_SECRET` & `ADMIN_SECRET`
     - `STORAGE_ROOT` (`./storage` or persistent home path)
     - `STRIPE_SECRET_KEY` & `STRIPE_WEBHOOK_SECRET`
     - `PAYPAL_CLIENT_ID` & `PAYPAL_CLIENT_SECRET`
     - `RESEND_API_KEY` & `RESEND_FROM_EMAIL`
     - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`
     - `NEXT_PUBLIC_SITE_URL` (`https://rawdeodrive.com`)

3. **Build & Migration on Hostinger:**
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run prisma:seed
   npm run build
   ```

4. **Persistent Media Storage:**
   Ensure `/storage/products`, `/storage/cms`, `/storage/documents`, and `/storage/lab-reports` directories exist and are retained across deployments.

---

## 💳 Payment & Notification Policies

- **Currency:** USD ($) exclusively.
- **Domestic Shipping:** United States only at launch.
  - Complimentary USA Priority Shipping on orders **$75.00 USD+**.
  - Flat rate **$7.95 USD** for orders below threshold.
- **Strictly NO Cash on Delivery (COD).**
- **SMS Policy:** SMS (Twilio Verify) is utilized **exclusively** for phone registration/login OTP security.
- **Email Policy:** All transactional updates (Order Confirmation, Payment Received, Packing, Shipment Tracking, Delivery, Refunds) are automatically delivered via **Resend Email**.

---

## 📜 License
© 2026 RAWdeoDRIVE™ LLC. All rights reserved. Registered Trademark.
