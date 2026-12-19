# GreenBasket — Client (Frontend)

**Project Name:** GreenBasket — Smart Grocery Marketplace & Delivery System  
**Live Site URL:** _Pending Phase 9 Vercel Deployment_  
**Backend Repository:** `../server`

## Purpose
GreenBasket connects customers with local grocery stores for seamless browsing, cart management, checkout (SSLCommerz & Cash on Delivery), order tracking, and AI-assisted grocery shopping, while providing Store Managers and Platform Admins with real-time operational dashboards.

## Key Features
- Editorial Figma-aligned storefront (Home hero slider, Shop with advanced search/filter/pagination, Auth-gated Product Details).
- Role-based dashboards for **Customer**, **Store Manager**, and **Admin** with Recharts visualizations.
- Secure authentication (Email/Password, Google OAuth, Forgot Password, persistent HttpOnly sessions).
- Multi-store shopping cart, delivery validation, and SSLCommerz / Cash on Delivery checkout.
- Gemini AI Grocery Assistant drawer for product recommendations, alternatives, meal ideas, and weekly lists.
- Responsive layouts for desktop, tablet, and mobile with loading skeletons, empty states, and error boundaries.

## Key npm Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `clsx`, `tailwind-merge`
- `@tanstack/react-query`, `zustand`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `framer-motion`, `lucide-react`, `recharts`, `sonner`

## Environment Variables (`.env.local`)
Copy `.env.example` to `.env.local` and configure:
- `NEXT_PUBLIC_API_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_APP_NAME`

## Development Commands
```bash
npm install
npm run dev
npm run lint
npm run build
```
