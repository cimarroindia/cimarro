# Cimarro Storefront

Mobile-first men's fashion e-commerce storefront built with Next.js App Router, TypeScript (strict), Tailwind CSS, shadcn/ui, Framer Motion, lucide-react, Zustand, and Zod.

## Folder Map

```text
storefront/
├── app/                  # Next.js App Router pages, SEO (sitemap, robots), PWA manifest
├── components/
│   ├── ui/               # Primitives (Button, Badge, Input, Select, Checkbox, RadioGroup, Toast, Skeleton)
│   ├── shared/           # Reusable components (PriceBlock, SizeChip, BottomSheet, SearchOverlay, StoresMap)
│   ├── home/             # Home page & Menu sections
│   ├── product/          # ProductCard, QuickAddSheet, CollectionClient, ProductDetailClient, WishlistClient
│   ├── cart/             # BagClient, CheckoutClient, AddressStep, PaymentStep
│   └── layout/           # Header, SideDrawer, BottomNav, Footer, CookieBanner, OfflineToast
├── config/               # Centralized copy, navigation, categories, theme tokens
├── data/                 # Mock JSON datasets
├── e2e/                  # Playwright end-to-end tests
├── lib/
│   ├── api/              # REST client (client.ts) + service layer (products, categories, banners, home, cart, addresses, orders, auth)
│   ├── format.ts         # INR currency & discount formatters
│   ├── payment.ts        # PaymentProvider interface + MockPaymentProvider
│   ├── pricing.ts        # Bag pricing, coupon validation & delivery threshold math
│   └── motion.ts         # Standardized animation tokens
├── store/                # Zustand client state (cart, wishlist, checkout, auth, ui, recently-viewed)
├── types/                # TypeScript interfaces & Zod validation schemas
├── .env.example          # Environment variable template
└── openapi.yaml          # OpenAPI 3.1.0 REST contract for backend integration
```

## Swapping Mock Data for a Real Backend

All data fetching goes through `lib/api/*` using the centralized `apiRequest` client in `lib/api/client.ts` (bearer token handling, retries, typed `ApiError`, and Zod validation).

1. Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_API_BASE_URL=https://your-api.example.com/v1`
   - `NEXT_PUBLIC_USE_MOCK_API=false`
2. Implement the REST endpoints defined in `openapi.yaml`.
3. Replace mock branches in `lib/api/*.ts` (and swap `MockPaymentProvider` in `lib/payment.ts` for Razorpay/Cashfree). UI components require zero changes.

## Current Mock Data Locations

The following files currently provide or fall back to mock data when `NEXT_PUBLIC_USE_MOCK_API` is enabled:

- `data/categories.json`, `data/products.json`, `data/banners.json`, `data/stores.json`, `data/user.json`, `data/orders.json` — static JSON datasets read by `lib/api/*`.
- `lib/api/products.ts`, `lib/api/categories.ts`, `lib/api/banners.ts`, `lib/api/home.ts`, `lib/api/cart.ts`, `lib/api/addresses.ts`, `lib/api/orders.ts`, `lib/api/auth.ts` — simulated latency + localStorage/JSON fallbacks.
- `lib/payment.ts` — `MockPaymentProvider` (simulates gateway approval/decline).
- `lib/pricing.ts` — `AVAILABLE_COUPONS` (`WELCOME10`, `FLAT200`) used for client-side preview & mock validation.
- `store/checkout.ts` — seeds initial `addresses` from `data/user.json`.
- `config/checkout.ts` — `pincodeMap` for instant city/state auto-fill.
- `config/product.ts` — `offers` and `reviews.sampleReviews` on the product detail page.
