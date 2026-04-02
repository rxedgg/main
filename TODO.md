# TODO

## Assumption

The workspace does not contain a `source` folder. This todo list is based on the three files found in the root directory:

- `design.txt`
- `prd.txt`
- `tech stack.txt`

## Initial Findings

- The documents describe two different products:
  - `design.txt` describes a premium fashion brand hero section for "Synth Era".
  - `prd.txt` and `tech stack.txt` describe a marketplace for luxury replicas.
- The product scope is inconsistent:
  - `design.txt` is a single-brand landing page.
  - `prd.txt` is a multi-category marketplace with QC workflows and logistics.
- The technical direction is inconsistent:
  - `prd.txt` suggests WooCommerce or Shopify.
  - `tech stack.txt` recommends Next.js + MedusaJS + Supabase + Cloudinary.
- Several critical requirements are missing or underdefined:
  - Clear MVP boundaries
  - User roles and permissions
  - Supplier onboarding and data contracts
  - Order state machine
  - Approval/QC edge cases
  - Returns, disputes, refunds, and support flows
- The original marketplace direction raised serious legal, compliance, and payment-risk concerns and has now been removed from the active project direction.

## Progress

Completed

- Decide the real product direction:
  - Chosen direction: legal branded fashion storefront for Synth Era.
- Resolve naming and brand identity:
  - The project has been aligned around "Synth Era".
- Rework the PRD into one consistent vision:
  - `prd.txt` now reflects a storefront MVP instead of a marketplace.
- Review legal and compliance risk before building:
  - Replica marketplace flows were removed from the active direction.
- Choose one architecture:
  - Selected stack: Next.js + MedusaJS + PostgreSQL + optimized media CDN.
- Define the MVP feature set:
  - Catalog, product pages, checkout, order updates, and support are now specified.
- Specify what is out of scope for v1:
  - Advanced and non-essential features are now explicitly excluded.
- Write core user flows:
  - Discovery, product evaluation, checkout, and post-purchase flows are defined.
- Define the order lifecycle:
  - Core order statuses are documented.
- Revisit the UI direction:
  - The Synth Era hero style is now the site-wide direction.
- Add missing non-functional requirements:
  - Performance, accessibility, SEO, analytics, and monitoring are documented.
- Create an implementation plan:
  - See `ROADMAP.md`.
- Build the application:
  - A working Next.js storefront scaffold now exists with homepage, collection, product, cart, checkout, order, and support routes.
- Clarify supplier and fulfillment operations:
  - See `FULFILLMENT.md` for the recommended legal storefront workflow.
- Connect real commerce functionality:
  - A local cookie-backed cart, checkout, and order flow is now implemented as the pre-integration MVP.
- Add persistent backend storage:
  - Orders and customers now persist to a local file-backed store in `data/storefront-db.json` as a bridge toward database-backed storage.
- Move catalog data behind a backend boundary:
  - Product data now loads from `data/catalog.json`, and read APIs exist for products and orders.
- Add a provider seam for backend replacement:
  - Commerce reads and order creation now run through a local-vs-medusa provider boundary.
- Add Medusa provider configuration:
  - A configurable Medusa adapter, `.env.example`, and `MEDUSA_SETUP.md` are now in place.
- Add richer product media:
  - Local SVG product media and gallery support now exist for collection and product pages.
- Upgrade interaction polish:
  - Animated mobile navigation, route transitions, and richer glass-hover motion are now in place.
- Move cart operations behind a provider seam:
  - Cart behavior now runs through a dedicated local-vs-medusa cart provider boundary.
- Add loading and admin workflows:
  - A branded loading screen and a local `/admin` catalog management page now exist.
- Add product management capability:
  - Products can now be added and removed through the admin page backed by `data/catalog.json`.
- Simplify the storefront visual system:
  - The site now uses a more minimal layout, calmer surfaces, and lighter shared styling across the homepage and core routes.
- Add Medusa cart flow support:
  - Standard Medusa cart creation, retrieval, line-item updates, and cart-aware checkout wiring now exist behind the provider boundary.
- Replace file-backed local persistence:
  - Local customer, cart, and order records now persist in SQLite, with migration from the legacy `data/storefront-db.json` file.
- Surface backend readiness in admin:
  - The admin page now shows whether local or Medusa commerce is active and highlights missing Medusa checkout and order lookup configuration.
- Make Medusa order routing more flexible:
  - Custom order creation and order lookup endpoints now support configurable store-vs-admin auth modes.
- Choose the deployed persistence target:
  - The project now explicitly treats PostgreSQL as the production database target, with SQLite kept as the local bridge.
- Reintroduce premium glass UI polish:
  - The storefront now uses a cleaner glassmorphism treatment with stronger motion, hover lift, and a more intentional loading animation.
- Add a real support entry point:
  - The support page now includes a persisted contact form backed by the local database instead of static support copy only.
- Replace fake waitlist capture:
  - The homepage waitlist now persists real signups to the local database and shows recent leads in admin.
- Add basic storefront analytics:
  - Local analytics now capture page views, product clicks, add-to-cart events, checkout submits, waitlist submits, and support submits, with an admin summary.
- Add notification outbox support:
  - Checkout now queues order confirmation notifications, the order page surfaces queued notifications, and admin shows the notification outbox.
- Add real local order lifecycle management:
  - Admin can now update local order fulfillment state and tracking details, while the order page reflects live status and queued shipping updates.
- Extend operational API boundaries:
  - Orders, waitlist, support, notifications, and analytics summaries now have list/summary API routes in addition to the existing product and single-order endpoints.

Remaining

- Connect real commerce functionality:
  - Confirm the Medusa shipping and payment configuration needed for direct cart completion, and wire order lookup to the live backend route.
- Add persistent backend storage:
  - Replace the local SQLite bridge with the deployed PostgreSQL-backed persistence layer when the production environment is wired.
