# Synth Era Data Model

## Product

- `id`: internal unique identifier
- `handle`: public URL slug
- `name`: product display name
- `short_description`: short merchandising summary
- `description`: long-form product description
- `status`: `draft | active | archived`
- `availability`: `preorder | in_stock | sold_out`
- `collection_id`: reference to collection
- `base_price_cents`: integer price in smallest currency unit
- `currency_code`: ISO currency code
- `default_image_id`: primary media asset
- `created_at`
- `updated_at`

## Product Variant

- `id`
- `product_id`
- `sku`
- `size_label`
- `inventory_quantity`
- `inventory_policy`: `deny | continue`
- `weight_grams`
- `position`

## Product Detail Content

- `product_id`
- `materials`: array of material strings
- `care_instructions`: array of care strings
- `fit_notes`
- `shipping_notes`
- `returns_summary`

## Collection

- `id`
- `handle`
- `name`
- `description`
- `hero_media_id`
- `status`: `draft | active | archived`
- `sort_order`

## Media Asset

- `id`
- `owner_type`: `product | collection | editorial`
- `owner_id`
- `url`
- `alt_text`
- `width`
- `height`
- `sort_order`
- `kind`: `image | video`

## Cart

- `id`
- `email`
- `currency_code`
- `status`: `active | converted | abandoned`
- `subtotal_cents`
- `shipping_total_cents`
- `tax_total_cents`
- `discount_total_cents`
- `grand_total_cents`
- `created_at`
- `updated_at`

## Cart Line Item

- `id`
- `cart_id`
- `product_id`
- `variant_id`
- `title_snapshot`
- `unit_price_cents`
- `quantity`
- `line_total_cents`

## Customer

- `id`
- `email`
- `first_name`
- `last_name`
- `marketing_opt_in`
- `default_shipping_address_id`
- `created_at`
- `updated_at`

## Address

- `id`
- `customer_id`
- `full_name`
- `line_1`
- `line_2`
- `city`
- `state_or_region`
- `postal_code`
- `country_code`
- `phone`

## Order

- `id`
- `order_number`
- `customer_id`
- `email`
- `currency_code`
- `payment_status`: `pending | authorized | paid | refunded | failed`
- `fulfillment_status`: `unfulfilled | preparing | shipped | delivered | returned | cancelled`
- `availability_mode`: `preorder | standard`
- `subtotal_cents`
- `shipping_total_cents`
- `tax_total_cents`
- `discount_total_cents`
- `grand_total_cents`
- `shipping_address_id`
- `billing_address_id`
- `placed_at`
- `updated_at`

## Order Line Item

- `id`
- `order_id`
- `product_id`
- `variant_id`
- `title_snapshot`
- `unit_price_cents`
- `quantity`
- `line_total_cents`

## Shipment

- `id`
- `order_id`
- `carrier`
- `tracking_number`
- `tracking_url`
- `shipped_at`
- `delivered_at`
- `status`

## Waitlist Signup

- `id`
- `email`
- `source`: `homepage | product_page | campaign`
- `product_handle`
- `created_at`

## Editorial Entry

- `id`
- `handle`
- `title`
- `summary`
- `status`
- `cover_media_id`
- `published_at`

## Recommended Implementation Notes

- Keep money fields as integer cents, not floating-point.
- Snapshot product title and price into cart and order line items to preserve historical accuracy.
- Separate `status` from `availability` so merchandising state and stock state do not conflict.
- Model waitlist signups separately from customers so anonymous interest capture stays simple.
