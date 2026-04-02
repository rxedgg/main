# Commerce Adapter Notes

## Current State

- Catalog data is loaded from `data/catalog.json`.
- Customers, carts, and orders are now persisted through a local SQLite database in `data/storefront.db`, with migration support from the legacy JSON file.
- Commerce reads and order creation now flow through `src/lib/commerce-provider.ts`.
- A configurable Medusa adapter now exists in `src/lib/medusa-provider.ts`.
- Cart behavior now also has its own provider seam in `src/lib/cart-provider.ts`.
- Local catalog management now writes through server actions into `data/catalog.json`.
- Read access now exists through simple API routes:
  - `/api/products`
  - `/api/products/[handle]`
  - `/api/orders/[id]`
  - `/api/orders`
  - `/api/waitlist`
  - `/api/support`
  - `/api/notifications`
  - `/api/analytics/summary`

## Why This Matters

- The storefront no longer depends only on in-memory or hardcoded arrays.
- Product and order reads are now behind stable server boundaries.
- Waitlist, support, notifications, analytics, and order-list reads now also have stable API boundaries.
- A future Medusa integration can replace these backing implementations without forcing a UI rewrite.
- The storefront pages already consume provider-backed catalog reads, so catalog replacement work is now mostly in the data layer rather than the page layer.
- Medusa product, cart, and checkout mapping now exists with configurable order creation and order lookup auth modes.
- Provider setup is documented in `MEDUSA_SETUP.md` and `.env.example`.
- Product media now comes from catalog-backed asset paths, so visual merchandising can evolve without rewriting page components.
- Admin-side product creation/removal currently targets the local provider path and should later map into the real commerce backend.

## Recommended Next Adapter Step

- Implement the Medusa provider methods for:
- Confirm the exact order lookup path and auth mode your Medusa backend exposes.
- Validate payment and shipping requirements for direct cart completion in the live Medusa environment.
- Activate provider selection through environment configuration such as `COMMERCE_PROVIDER=medusa`.
- Replace local admin catalog actions with authenticated backend product management once the production commerce backend is active.
