export type ProductStatus = "Preorder" | "Available" | "Sold Out";

export type ProductVariant = {
  id: string;
  title: string;
  priceCents: number;
};

export type Product = {
  id: string;
  name: string;
  handle: string;
  image: string;
  gallery: string[];
  priceCents: number;
  price: string;
  status: ProductStatus;
  summary: string;
  description: string;
  materials: string[];
  care: string[];
  sizes: string[];
  collection: string;
  accent: string;
  source?: "local" | "medusa";
  variants?: ProductVariant[];
};

export type LookbookNote = {
  title: string;
  description: string;
};

export type CartItem = {
  id: string;
  productId: string;
  handle: string;
  name: string;
  priceCents: number;
  size: string;
  quantity: number;
  status: string;
  collection: string;
  accent: string;
  summary: string;
  variantId?: string;
  cartId?: string;
};

export type OrderRecord = {
  id: string;
  placedAt: string;
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  paymentStatus?: "pending" | "authorized" | "paid" | "refunded" | "failed";
  fulfillmentStatus?: "preparing" | "shipped" | "delivered" | "cancelled";
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
};
