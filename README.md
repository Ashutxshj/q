# QUICKEEE® · Objects & Studio Drop

A responsive 5-screen e-commerce shopping flow (`Catalogue → Bag → Coupons → Checkout → Payment Success`) built in **React + TypeScript + Vite + Tailwind CSS**.

## Stack Choice

- **React 19 + TypeScript**: Strict component contracts and predictable UI state.
- **Vite + Tailwind CSS v4**: Fast HMR, minimal bundle output, and responsive styling from `360px` mobile to `1440px` desktop.
- **React Router DOM**: Clean URLs for every screen (`/`, `/bag`, `/coupons`, `/checkout`, `/success`) with browser history support.
- **Vitest**: Unit tests covering Indian currency formatting, free delivery thresholds, coupon rules, Luhn/brand detection, and UPI/address validation.
- **Persistence**: `localStorage` (`quickeee_store_state_v1`) keeps the bag, wishlist, applied coupon, saved addresses, last payment method, and latest order receipt intact across refreshes.

## Setup & Scripts

```bash
npm install
npm run dev      # Start local dev server
npm run test     # Run Vitest unit tests
npm run build    # Type-check & build production bundle
npm run lint     # Run oxlint
```

## Deploy to Vercel

The repo includes [vercel.json](./vercel.json) with Vite build settings, asset caching headers, and SPA client-side routing rewrites for `/bag`, `/coupons`, `/checkout`, and `/success`.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FAshutxshj%2Fq)

1. **Dashboard**: Import `Ashutxshj/q` in [vercel.com/new](https://vercel.com/new). Vercel auto-detects **Vite**, runs `npm run build`, and serves `dist/`.
2. **CLI**:
   ```bash
   npx vercel --prod
   ```

## Implemented Screens & Features

1. **01 / Product Listing (`/`)**
   - 14 curated studio objects across 4 categories (`Audio`, `Desk & Tech`, `Apparel`, `Objects`).
   - Indian rupee formatting (`₹1,299`, `₹12,499`), struck-through MRP, and computed discount percentages.
   - Sort by Featured, Price (Low → High, High → Low), and Highest Discount; filter by Category, Price band, Wishlist, and live Search.
   - Variant Quick-Add Sheet (color swatches, sizes, editions) + skeleton loaders + empty state.
2. **02 / Bag (`/bag`)**
   - Item quantity stepper, inline variant switching (merges quantities cleanly if switching to a variant already in bag), Move to Saved, and Remove with 4.5s **Undo** toast.
   - Live price breakdown: Total MRP, MRP discount, Coupon discount, Delivery fee (`FREE` at `₹999+`, otherwise `₹49` with `"Add ₹X more for free delivery"` progress), and `"You're saving ₹X"` banner.
3. **03 / Coupons (`/coupons`)**
   - 7 coupons (mix of flat `₹100`–`₹500` off, capped percentage `10%`–`20%`, category-restricted `AUDIO10`, and archived `EARLYBIRD`).
   - Split into **Available** (with automatic **Best Offer** tag) and **Unavailable** (with exact unlock reason, e.g. `Add ₹450 more to unlock`).
   - Manual code entry with clear error states, Copy code, and expandable terms & conditions.
4. **04 / Checkout & Payment (`/checkout`)**
   - Saved Indian delivery addresses + switcher + validated **Add New Address** modal + delivery slot picker.
   - Sticky desktop side summary & sticky mobile thumb-zone bar with expandable summary drawer.
   - **UPI** (Google Pay, PhonePe, Paytm quick picks + VPA format validation), **Card** (saved masked cards + 4-digit grouped input, Visa/Mastercard/RuPay detection, Luhn check, MM/YY expiry, CVV toggle), **Net Banking** (5 popular banks + full list), and **Cash on Delivery** (automatically disabled at `₹5,000+`).
   - Double-tap-protected processing state.
5. **05 / Payment Success & Failure Recovery (`/success`)**
   - Animated SVG checkmark stamp, Order ID, amount paid, payment method, timestamp, delivery estimate, items summary, and `.txt` / print receipt download.
   - **Simulated failure path**: Enter UPI ID `fail@upi` (or a card ending in `0000`) to test the declined transaction screen with **Retry / Switch Payment** preserving bag & coupon state.

## Quick Sandbox Test Shortcuts

- **Coupons**: `FIRST100` (min ₹699), `STUDIO15` (15% up to ₹300, min ₹999), `QUICK200` (min ₹1,299), `AUDIO10` (Audio item + min ₹1,499), `DROP500` (min ₹2,999), `NIGHT20` (20% up to ₹800, min ₹3,499).
- **Failure simulation**: Enter `fail@upi` in UPI ID.
- **Test cards**: One-click `Fill Visa`, `Fill MC`, `Fill RuPay` buttons inside the Card tab.
