# Design & Engineering Thought Process — QUICKEEE®

## 1. Design Direction

Instead of a generic purple-gradient SaaS template, QUICKEEE® uses an **editorial zine & neo-brutalist studio aesthetic**:
- **Palette**: Warm paper canvas (`#f3f0e8`) and charcoal ink (`#121210`) form the neutral foundation, paired intentionally with electric cobalt (`#2449d8`) for primary conversion actions and acid chartreuse (`#e8ff42`) strictly for high-signal highlights (discount badges, best-offer tags, tilted stamps, active step pills).
- **Typography**: Tight-tracked `Inter` display headings paired with light italic `Newsreader` accents and `DM Mono` technical kickers (`01 / AUDIO`, SKU indices, ₹ figures) create clear hierarchy without noisy decorative chrome.
- **Light & Surface Discipline**: Raised cards use crisp `1px` borders with subtle top-down shadows (`0 2px 6px rgba(18,18,16,0.08)`), while form inputs sit slightly inset (`inset 0 1px 2px`). Hover states swap fills/borders or rotate circular `↗` buttons without changing font sizes or causing layout shift.

## 2. Key Product & UX Decisions

- **Laws of UX in Practice**:
  - *Fitts's Law*: Every interactive button, stepper, and tab is sized at `>= 44px × 44px` (`48px` for primary CTAs), with mobile Checkout and Bag pinning the primary action inside the bottom thumb zone.
  - *Hick's Law & Miller's Law*: Filters are chunked into 5 categories and 4 price bands; Checkout breaks decisions into 3 sequential numbered blocks (`01 Address`, `02 Delivery Window`, `03 Payment Method`).
  - *Progressive Disclosure*: Product variant selection opens in a focused modal/sheet rather than crowding cards; coupon T&Cs sit in expandable accordions; mobile Checkout keeps the detailed breakdown inside a collapsible bottom drawer.
- **Single Source of Truth for Pricing**:
  - `calculatePriceBreakdown` in `src/utils/pricing.ts` powers Bag, Coupons, Checkout, and Success simultaneously. If a user lowers bag quantity below a coupon's `minOrder`, the coupon discount immediately evaluates to `₹0` and surfaces the exact shortfall reason instead of applying an invalid discount.
- **Variant Merging in Bag**:
  - Changing a bag item's variant checks whether the target `(productId, variantId)` already exists and merges quantities cleanly (capped at 10) instead of creating duplicate rows.
- **Failure Path Without Data Loss**:
  - Entering `fail@upi` or a `0000`-ending card routes to `/success?status=failed` without clearing the bag or applied coupon, so retrying preserves user state.

## 3. Trade-offs & What I'd Improve With More Time

- **Mocked Catalogue & Gateway**: Products and payment verification are client-side data/timers; in production, stock locking, coupon redemption limits, and Razorpay/Cashfree webhooks would run server-side.
- **Image Optimization**: Currently uses responsive Unsplash image URLs with an SVG fallback; with more time, I would serve local AVIF/WebP assets with `srcset` and blurhash placeholders.
- **End-to-End Automation**: Added Vitest unit tests for all math/coupon/validation rules; adding Playwright E2E specs in CI would lock down visual regressions across 360px and 1440px viewports.
