---
description: Project rules and working guidelines for the customer-side men's fashion e-commerce storefront in /storefront.
---

# Project Rules

- **Project**: Mobile-first men's fashion e-commerce storefront, customer side only. All customer-side code goes in `storefront/`.
- **Brand**: `Cimarro`. Original name, logo, and copy; never use another brand's assets.
- **Stack**: Next.js App Router, TypeScript strict, Tailwind CSS, shadcn/ui, Framer Motion, lucide-react, Zustand, Zod.
- **Design target**: 390px phone first, then tablet and desktop.
- **Style**: Minimal, editorial, high-contrast, Apple-native feel.
  - **Font stack**: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif`
- **Tokens**:
  - `accent`: `#E8552D`
  - `price-red`: `#D32F2F`
  - `peach`: `#FDE3DB`
- **Data**: Mock JSON behind a service layer in `/lib/api`. Currency INR (`₹1,699`).
- **Code rules**:
  - Reusable components
  - No hardcoded text in components (use `/config` and `/data`)
  - No `any` types
  - Every list has loading, empty, and error states
- **Working rules**:
  - Before coding, state what you will build and which files you will touch.
  - After coding, run the app, fix all errors and warnings, and summarize.
  - Do one phase at a time and stop when it is done. Do not start the next phase without user approval.
