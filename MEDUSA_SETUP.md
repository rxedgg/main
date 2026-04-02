# Medusa Provider Setup

## Purpose

This project now supports a configurable commerce provider boundary. The default provider is local. To move toward Medusa, set `COMMERCE_PROVIDER=medusa` and provide the required environment values.

## Environment Variables

See [.env.example](C:\Users\Rxed\Desktop\man\.env.example) for the full list.

- `COMMERCE_PROVIDER`
  - Use `local` for the built-in file-backed development flow.
  - Use `medusa` to activate the Medusa provider.
- `MEDUSA_BACKEND_URL`
  - Base URL of the Medusa backend.
- `MEDUSA_PUBLISHABLE_KEY`
  - Optional store API publishable key used for product reads.
- `MEDUSA_ADMIN_TOKEN`
  - Optional admin token used for order creation and order lookup.
- `MEDUSA_REGION_ID`
  - Optional region ID to seed new carts against a specific Medusa region.
- `MEDUSA_COUNTRY_CODE`
  - Optional country code applied to checkout addresses and cart creation. Defaults to `us`.
- `MEDUSA_SALES_CHANNEL_ID`
  - Optional sales channel ID used when creating carts.
- `MEDUSA_DEFAULT_SHIPPING_OPTION_ID`
  - Optional shipping option ID to attach before cart completion.
- `MEDUSA_PRODUCTS_PATH`
  - Optional override for product listing path.
- `MEDUSA_PRODUCT_PATH_TEMPLATE`
  - Optional override for product detail path. Use `{handle}` as the placeholder.
- `MEDUSA_CART_PATH`
  - Optional override for cart creation.
- `MEDUSA_CART_PATH_TEMPLATE`
  - Optional override for cart retrieval and cart updates. Use `{id}` as the placeholder.
- `MEDUSA_CART_LINE_ITEMS_PATH_TEMPLATE`
  - Optional override for adding line items. Use `{id}` as the placeholder.
- `MEDUSA_CART_LINE_ITEM_PATH_TEMPLATE`
  - Optional override for updating or removing line items. Use `{id}` and `{lineItemId}` as placeholders.
- `MEDUSA_CART_SHIPPING_METHODS_PATH_TEMPLATE`
  - Optional override for adding shipping methods. Use `{id}` as the placeholder.
- `MEDUSA_CART_COMPLETE_PATH_TEMPLATE`
  - Optional override for completing a cart. Use `{id}` as the placeholder.
- `MEDUSA_CREATE_ORDER_PATH`
  - Optional custom endpoint for projects that use a bespoke checkout workflow instead of direct cart completion.
- `MEDUSA_CREATE_ORDER_AUTH_MODE`
  - Optional auth mode for the custom order creation endpoint. Use `admin` or `store`. Defaults to `admin`.
- `MEDUSA_ORDER_PATH_TEMPLATE`
  - Required for Medusa-backed order lookup in the current adapter. Use `{id}` as the placeholder.
- `MEDUSA_ORDER_LOOKUP_AUTH_MODE`
  - Optional auth mode for order lookup. Use `admin` or `store`. Defaults to `admin`.

## Current Behavior

- Product reads use default Medusa-friendly store paths unless overridden.
- Cart creation, retrieval, quantity updates, and item removal now run through the standard Medusa store cart routes.
- Checkout can now complete an existing Medusa cart after customer details are applied. If your Medusa setup requires a custom checkout route, you can still point `MEDUSA_CREATE_ORDER_PATH` at that endpoint.
- Custom order creation and order lookup routes can now be configured for either store-auth or admin-auth access depending on how your Medusa backend exposes them.
- Lookbook content stays local for now and returns an empty list from the Medusa adapter.
- Order lookup still requires explicit endpoint configuration because implementations vary by project setup.

## Recommended Next Step

- Confirm the shipping option and payment configuration used by your Medusa deployment so direct cart completion succeeds end-to-end.
- Point `MEDUSA_ORDER_PATH_TEMPLATE` at your order lookup route to complete the order status page.
- Choose the correct auth mode for any custom order creation or order lookup route using `MEDUSA_CREATE_ORDER_AUTH_MODE` and `MEDUSA_ORDER_LOOKUP_AUTH_MODE`.
- Replace the local file-backed customer and order records with your database-backed Medusa persistence layer.
