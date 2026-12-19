# GreenBasket — Client (Frontend)

**Project Name:** GreenBasket — Smart Grocery Marketplace & Delivery System  
**Live Site URL:** _Add your deployed Vercel URL here after deployment_  
**Client GitHub Repository:** _Add Client GitHub URL_  
**Server GitHub Repository:** _Add Server GitHub URL_

## Purpose
GreenBasket connects customers with local grocery stores for seamless browsing, cart management, checkout (SSLCommerz & Cash on Delivery), order tracking, and AI-assisted grocery shopping, while providing Store Managers and Platform Admins with real-time operational dashboards.

## Key Features
- Figma-aligned editorial storefront: 3-slide Hero Carousel, `Shop by Aisle`, `Featured Products`, `Special Offers`, `Why Choose GreenBasket?`, `How GreenBasket Works`, and `AI Grocery Assistant` promo.
- Shop page with live keyword search, category pills, max price & stock/sale filters, sorting, and pagination.
- Auth-gated Product Details page with automatic redirect back after login.
- Role-based dashboards for **Customer**, **Store Manager**, and **Admin** with Recharts visualizations.
- Secure authentication (Email/Password with strict validation, Google OAuth, Forgot Password, persistent HttpOnly sessions).
- Multi-store shopping cart, delivery address validation, and SSLCommerz / Cash on Delivery checkout.
- Gemini AI Grocery Assistant drawer for meal plans, weekly lists, and in-stock recommendations.
- Responsive layouts for desktop, tablet, and mobile with loading skeletons, empty states, and custom `404` / error boundaries.

## Key npm Packages Used
- `next`, `react`, `react-dom`, `typescript`
- `tailwindcss`, `@tailwindcss/postcss`, `clsx`, `tailwind-merge`
- `@tanstack/react-query`, `zustand`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `framer-motion`, `lucide-react`, `recharts`, `sonner`

## Installation & Development
```bash
npm install
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1 and NEXT_PUBLIC_GOOGLE_CLIENT_ID
npm run dev
```

## Production Deployment (Vercel)
1. Push `client/` to its GitHub repository and import the project into **Vercel**.
2. Set Environment Variables in Vercel:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.onrender.com/api/v1`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_oauth_client_id`
   - `NEXT_PUBLIC_APP_NAME=GreenBasket`
3. Deploy and verify direct route reloads, CORS credentials, Google Sign-In authorized origins, and SSLCommerz callbacks (`/success`, `/fail`, `/cancel`).
