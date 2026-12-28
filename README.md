# GreenBasket — Client (Frontend)

**Project Name:** GreenBasket — Smart Grocery Marketplace & Delivery System  
**Live Site URL:** https://greenbasket-client-ashen.vercel.app  
**Client GitHub Repository:** https://github.com/abirhosen30/greenbasket-client  
**Server GitHub Repository:** https://github.com/abirhosen30/greenbasket-server

## Purpose
GreenBasket connects customers with local grocery stores for seamless browsing, cart management, checkout (SSLCommerz & Cash on Delivery), order tracking, and AI-assisted grocery shopping, while providing Store Managers and Platform Admins with real-time operational dashboards.

## Requirements
- **Node.js:** `18+` (verified on `v24.20.0`)
- **npm:** `9+`
- **Running Backend:** GreenBasket Express API (`greenbasket-server`) running locally on `http://localhost:4000/api/v1` (or your deployed backend URL)

## Key Features
- Editorial storefront: 3-slide Hero Carousel, `Shop by Aisle`, `Featured Products`, `Special Offers`, `Why Choose GreenBasket?`, `How GreenBasket Works`, and `AI Grocery Assistant` promo.
- Shop page with live keyword search, category pills, max price & stock/sale filters, sorting, and pagination.
- Auth-gated Product Details page with automatic redirect back after login.
- Role-based dashboards for **Customer**, **Store Manager**, and **Admin** with Recharts visualizations.
- Secure authentication (Email/Password with strict validation, Google OAuth, Forgot Password, persistent HttpOnly sessions).
- Multi-store shopping cart, delivery address validation, and SSLCommerz / Cash on Delivery checkout (`/payment/success`, `/payment/fail`, `/payment/cancel`).
- Gemini AI Grocery Assistant drawer for meal plans, weekly lists, and in-stock recommendations.
- Responsive layouts for desktop, tablet, and mobile with loading skeletons, empty states, and custom `404` / error boundaries.

## Key npm Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `@tailwindcss/postcss`, `clsx`, `tailwind-merge`
- `@tanstack/react-query`, `zustand`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `framer-motion`, `lucide-react`, `recharts`, `sonner`

## Installation
```bash
npm install
```

## Environment Setup
Copy `.env.example` to `.env.local` and configure the variables:
```bash
cp .env.example .env.local
```
- `NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1` — Base URL of the GreenBasket backend API
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id` — Google OAuth 2.0 Client ID (must match backend `GOOGLE_CLIENT_ID`)
- `NEXT_PUBLIC_APP_NAME=GreenBasket` — Display brand name

> **Note:** Never commit `.env.local`. Only `.env.example` with safe placeholders is tracked in Git.

## Development & Production Commands
```bash
# Development server (runs on http://localhost:3000)
npm run dev

# Linting
npm run lint

# Production build & start (runs on http://localhost:3000)
npm run build
npm run start
```

## Backend API Configuration & Deployment (Vercel)
1. Ensure the backend `CLIENT_URL` allows `http://localhost:3000` locally (or your Vercel URL in production) with `credentials: true` for `HttpOnly` auth cookies.
2. Push this repository (`greenbasket-client`) to GitHub and import it into **Vercel**.
3. Configure Production Environment Variables in Vercel:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com/api/v1`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id`
   - `NEXT_PUBLIC_APP_NAME=GreenBasket`
4. Deploy and verify direct route reloads, CORS credentials, Google Sign-In authorized origins, and SSLCommerz callbacks (`/payment/success`, `/payment/fail`, `/payment/cancel`).
