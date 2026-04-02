import {
  createMedusaOrder,
  getMedusaLookbookNotes,
  getMedusaOrderById,
  getMedusaProductByHandle,
  listMedusaProducts
} from "@/lib/medusa-provider";
import type {
  CartItem,
  LookbookNote,
  OrderRecord,
  Product
} from "@/lib/storefront-types";
import { readCatalog } from "@/lib/local-catalog";

type CreateOrderInput = {
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  cartId?: string;
};

export type CommerceProvider = {
  name: "local" | "medusa";
  listProducts: () => Promise<Product[]>;
  getProductByHandle: (handle: string) => Promise<Product | undefined>;
  getLookbookNotes: () => Promise<LookbookNote[]>;
  createOrder: (input: CreateOrderInput) => Promise<OrderRecord>;
  getOrderById: (orderId: string) => Promise<OrderRecord | null>;
};

const localCommerceProvider: CommerceProvider = {
  name: "local",
  async listProducts() {
    const catalog = await readCatalog();
    return catalog.products;
  },
  async getProductByHandle(handle) {
    const products = await this.listProducts();
    return products.find((product) => product.handle === handle);
  },
  async getLookbookNotes() {
    const catalog = await readCatalog();
    return catalog.lookbookNotes;
  },
  async createOrder(input) {
    const { createStoredOrder } = await import("@/lib/storefront-db");
    const stored = await createStoredOrder(input);
    return {
      id: stored.id,
      placedAt: stored.placedAt,
      customerEmail: stored.customerEmail,
      fullName: stored.fullName,
      address: stored.address,
      city: stored.city,
      postalCode: stored.postalCode,
      items: stored.items,
      subtotalCents: stored.subtotalCents,
      shippingCents: stored.shippingCents,
      totalCents: stored.totalCents,
      paymentStatus: stored.paymentStatus,
      fulfillmentStatus: stored.fulfillmentStatus,
      carrier: stored.carrier ?? undefined,
      trackingNumber: stored.trackingNumber ?? undefined,
      trackingUrl: stored.trackingUrl ?? undefined
    };
  },
  async getOrderById(orderId) {
    const { getStoredOrderById } = await import("@/lib/storefront-db");
    const stored = await getStoredOrderById(orderId);

    if (!stored) {
      return null;
    }

    return {
      id: stored.id,
      placedAt: stored.placedAt,
      customerEmail: stored.customerEmail,
      fullName: stored.fullName,
      address: stored.address,
      city: stored.city,
      postalCode: stored.postalCode,
      items: stored.items,
      subtotalCents: stored.subtotalCents,
      shippingCents: stored.shippingCents,
      totalCents: stored.totalCents,
      paymentStatus: stored.paymentStatus,
      fulfillmentStatus: stored.fulfillmentStatus,
      carrier: stored.carrier ?? undefined,
      trackingNumber: stored.trackingNumber ?? undefined,
      trackingUrl: stored.trackingUrl ?? undefined
    };
  }
};

const medusaCommerceProvider: CommerceProvider = {
  name: "medusa",
  listProducts: listMedusaProducts,
  getProductByHandle: getMedusaProductByHandle,
  getLookbookNotes: getMedusaLookbookNotes,
  createOrder: createMedusaOrder,
  getOrderById: getMedusaOrderById
};

export function getCommerceProvider(): CommerceProvider {
  const provider = process.env.COMMERCE_PROVIDER?.toLowerCase();
  return provider === "medusa" ? medusaCommerceProvider : localCommerceProvider;
}
