import { getProductByHandle } from "@/data/store";
import { getCartProvider, type CartSnapshot } from "@/lib/cart-provider";
import { getCommerceProvider } from "@/lib/commerce-provider";
import { queueNotification } from "@/lib/storefront-db";
import type { OrderRecord } from "@/lib/storefront-types";

export type Cart = CartSnapshot;

export async function getCart(): Promise<Cart> {
  return getCartProvider().getCart();
}

export async function addItemToCart(productHandle: string, size: string, quantity: number) {
  const product = await getProductByHandle(productHandle);

  if (!product) {
    throw new Error("Product not found");
  }

  if (product.status === "Sold Out") {
    throw new Error("Product is sold out");
  }

  await getCartProvider().addItem(product, size, quantity);
}

export async function updateCartItemQuantity(itemId: string, quantity: number) {
  await getCartProvider().updateItemQuantity(itemId, quantity);
}

export async function removeCartItem(itemId: string) {
  await getCartProvider().removeItem(itemId);
}

export async function placeOrder(input: {
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
}) {
  const cart = await getCart();

  if (cart.items.length === 0) {
    throw new Error("Cart is empty");
  }

  const order = await getCommerceProvider().createOrder({
    customerEmail: input.customerEmail.trim(),
    fullName: input.fullName.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    postalCode: input.postalCode.trim(),
    items: cart.items,
    subtotalCents: cart.subtotalCents,
    shippingCents: cart.shippingCents,
    totalCents: cart.totalCents,
    cartId: cart.cartId
  });

  await queueNotification({
    template: "order_confirmation",
    orderId: order.id,
    recipientEmail: order.customerEmail,
    subject: `Order ${order.id} confirmed`
  });

  await getCartProvider().clear();

  return order;
}

export async function getOrderById(orderId: string) {
  return getCommerceProvider().getOrderById(orderId);
}

export function formatCurrency(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(cents / 100);
}
