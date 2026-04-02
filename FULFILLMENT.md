# Synth Era Fulfillment Workflow

## Recommended Operating Model

- Brand model: direct-to-consumer storefront
- Inventory model: limited batch production with preorder support
- Fulfillment model: in-house packing or 3PL handoff after production close

## Inventory States

- `preorder`: order can be placed before stock is physically ready
- `in_stock`: item is ready to ship immediately
- `low_stock`: item is available with limited remaining units
- `sold_out`: item is no longer purchasable

## Operational Flow

### Standard In-Stock Order
1. Customer places order on the storefront.
2. Payment is captured.
3. Order status moves to `Paid`.
4. Warehouse or 3PL receives the pick request.
5. Order status moves to `Preparing`.
6. Package is shipped and tracking is attached.
7. Order status moves to `Shipped`, then `Delivered`.

### Preorder Drop
1. Customer places a preorder during the active release window.
2. Payment is captured or authorized based on payment policy.
3. Order is tagged as `preorder`.
4. Production closes after the drop window ends.
5. Batch inventory is received and allocated to paid orders.
6. Fulfillment begins in order sequence.
7. Tracking is issued once shipment starts.

## Recommended Launch Policy

- Use preorder only for explicitly marked products.
- Show estimated ship window on product page and checkout.
- Keep return and cancellation terms visible before payment.
- Avoid overselling by defining a hard preorder cap per drop.

## Shipping Workflow

- Shipping rates:
  - Flat launch-rate shipping for MVP
  - Region-based calculation can come later
- Carriers:
  - Start with one reliable domestic carrier and one international option if needed
- Tracking:
  - Store tracking number and carrier on the order record
  - Send tracking updates by email

## Returns Workflow

1. Customer contacts support with order number.
2. Support checks eligibility based on preorder and return policy.
3. Approved return receives instructions.
4. Returned item is inspected.
5. Refund or exchange is processed.

## Recommended MVP Decisions

- Inventory source: owned stock or managed batch production
- Fulfillment source: small in-house workflow first, 3PL later if volume grows
- Shipping pricing: flat rate for v1
- Order notifications:
  - Order confirmation
  - Shipment confirmation
  - Delivery confirmation if carrier events are available

## Future Expansion

- 3PL integration
- Region-based shipping rates
- Inventory sync from ERP or warehouse system
- Automated return portal
