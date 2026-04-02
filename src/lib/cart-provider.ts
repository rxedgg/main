import { cookies } from "next/headers";
import {
  addMedusaLineItem,
  createMedusaCart,
  getMedusaCartSnapshot,
  removeMedusaLineItem,
  updateMedusaLineItem
} from "@/lib/medusa-provider";
import {
  addStoredCartItem,
  clearStoredCart,
  createCartSessionId,
  getStoredCartBySessionId,
  removeStoredCartItem,
  updateStoredCartItemQuantity
} from "@/lib/storefront-db";
import type { CartItem, Product, ProductVariant } from "@/lib/storefront-types";

const LOCAL_CART_COOKIE = "synth-era-cart-session";
const MEDUSA_CART_COOKIE = "synth-era-medusa-cart";
const LOCAL_SHIPPING_CENTS = 1800;

export type CartSnapshot = {
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  itemCount: number;
  cartId?: string;
};

type CartStorageProvider = {
  name: "local" | "medusa";
  getCart: () => Promise<CartSnapshot>;
  addItem: (product: Product, size: string, quantity: number) => Promise<void>;
  updateItemQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
};

function calculateLocalCart(items: CartItem[]): CartSnapshot {
  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const shippingCents = items.length > 0 ? LOCAL_SHIPPING_CENTS : 0;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    items,
    subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
    itemCount
  };
}

async function readLocalCartSessionId() {
  const cookieStore = await cookies();
  return cookieStore.get(LOCAL_CART_COOKIE)?.value;
}

async function writeLocalCartSessionId(sessionId: string) {
  const cookieStore = await cookies();
  cookieStore.set(LOCAL_CART_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}

async function readMedusaCartId() {
  const cookieStore = await cookies();
  return cookieStore.get(MEDUSA_CART_COOKIE)?.value;
}

async function writeMedusaCartId(cartId: string) {
  const cookieStore = await cookies();
  cookieStore.set(MEDUSA_CART_COOKIE, cartId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}

async function clearMedusaCartId() {
  const cookieStore = await cookies();
  cookieStore.set(MEDUSA_CART_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
}

async function getOrCreateLocalCartSessionId() {
  const existingSessionId = await readLocalCartSessionId();

  if (existingSessionId) {
    return existingSessionId;
  }

  const nextSessionId = await createCartSessionId();
  await writeLocalCartSessionId(nextSessionId);
  return nextSessionId;
}

function normalizeQuantity(quantity: number) {
  return Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1;
}

function resolveVariant(product: Product, size: string): ProductVariant | undefined {
  const normalizedSize = size.trim().toLowerCase();

  return (
    product.variants?.find((variant) => variant.title.trim().toLowerCase() === normalizedSize) ??
    product.variants?.[0]
  );
}

const localCartProvider: CartStorageProvider = {
  name: "local",
  async getCart() {
    const sessionId = await readLocalCartSessionId();

    if (!sessionId) {
      return calculateLocalCart([]);
    }

    const cart = await getStoredCartBySessionId(sessionId);
    return calculateLocalCart(cart?.items ?? []);
  },
  async addItem(product, size, quantity) {
    const normalizedQuantity = normalizeQuantity(quantity);
    const normalizedSize = product.sizes.includes(size) ? size : product.sizes[0];
    const sessionId = await getOrCreateLocalCartSessionId();

    await addStoredCartItem(sessionId, {
      id: `${product.id}-${normalizedSize.toLowerCase()}`,
      productId: product.id,
      handle: product.handle,
      name: product.name,
      priceCents: product.priceCents,
      size: normalizedSize,
      quantity: normalizedQuantity,
      status: product.status,
      collection: product.collection,
      accent: product.accent,
      summary: product.summary
    });
  },
  async updateItemQuantity(itemId, quantity) {
    const sessionId = await readLocalCartSessionId();
    const normalizedQuantity = Math.max(0, Math.floor(quantity));

    if (!sessionId) {
      return;
    }

    await updateStoredCartItemQuantity(sessionId, itemId, normalizedQuantity);
  },
  async removeItem(itemId) {
    const sessionId = await readLocalCartSessionId();

    if (!sessionId) {
      return;
    }

    await removeStoredCartItem(sessionId, itemId);
  },
  async clear() {
    const sessionId = await readLocalCartSessionId();

    if (!sessionId) {
      return;
    }

    await clearStoredCart(sessionId);
  }
};

const medusaCartProvider: CartStorageProvider = {
  name: "medusa",
  async getCart() {
    const cartId = await readMedusaCartId();

    if (!cartId) {
      return calculateLocalCart([]);
    }

    try {
      const snapshot = await getMedusaCartSnapshot(cartId);

      if (!snapshot) {
        return calculateLocalCart([]);
      }

      return snapshot;
    } catch {
      return calculateLocalCart([]);
    }
  },
  async addItem(product, size, quantity) {
    const variant = resolveVariant(product, size);

    if (!variant?.id) {
      throw new Error("The selected Medusa product is missing a purchasable variant.");
    }

    let cartId = await readMedusaCartId();

    if (!cartId) {
      const cart = await createMedusaCart();

      if (!cart?.id) {
        throw new Error("Unable to create a Medusa cart for this session.");
      }

      cartId = cart.id;
      await writeMedusaCartId(cartId);
    }

    await addMedusaLineItem(cartId, variant.id, normalizeQuantity(quantity));
  },
  async updateItemQuantity(itemId, quantity) {
    const cartId = await readMedusaCartId();

    if (!cartId) {
      return;
    }

    const normalizedQuantity = Math.max(0, Math.floor(quantity));

    if (normalizedQuantity === 0) {
      await removeMedusaLineItem(cartId, itemId);
      return;
    }

    await updateMedusaLineItem(cartId, itemId, normalizedQuantity);
  },
  async removeItem(itemId) {
    const cartId = await readMedusaCartId();

    if (!cartId) {
      return;
    }

    await removeMedusaLineItem(cartId, itemId);
  },
  async clear() {
    await clearMedusaCartId();
  }
};

export function getCartProvider() {
  const provider = process.env.COMMERCE_PROVIDER?.toLowerCase();
  return provider === "medusa" ? medusaCartProvider : localCartProvider;
}
