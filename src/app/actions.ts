"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  addItemToCart,
  placeOrder,
  removeCartItem,
  updateCartItemQuantity
} from "@/lib/commerce";
import {
  createAnalyticsEvent,
  createSupportRequest,
  createWaitlistSignup,
  getStoredOrderById,
  queueNotification,
  updateStoredOrderStatus
} from "@/lib/storefront-db";
import { readCatalog, writeCatalog } from "@/lib/local-catalog";
import type { Product } from "@/lib/storefront-types";

export async function addToCartAction(formData: FormData) {
  const productHandle = String(formData.get("productHandle") ?? "");
  const size = String(formData.get("size") ?? "");
  const quantity = Number(formData.get("quantity") ?? "1");

  await addItemToCart(productHandle, size, quantity);
  await createAnalyticsEvent({
    eventName: "add_to_cart",
    path: `/product/${productHandle}`,
    payload: {
      productHandle,
      size,
      quantity
    }
  });
  redirect("/cart");
}

export async function updateCartQuantityAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  const quantity = Number(formData.get("quantity") ?? "1");

  await updateCartItemQuantity(itemId, quantity);
  redirect("/cart");
}

export async function removeCartItemAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");

  await removeCartItem(itemId);
  redirect("/cart");
}

export async function submitCheckoutAction(formData: FormData) {
  const order = await placeOrder({
    customerEmail: String(formData.get("customerEmail") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    address: String(formData.get("address") ?? ""),
    city: String(formData.get("city") ?? ""),
    postalCode: String(formData.get("postalCode") ?? "")
  });

  await createAnalyticsEvent({
    eventName: "checkout_submit",
    path: "/checkout",
    payload: {
      orderId: order.id
    }
  });

  revalidatePath("/admin");
  redirect(`/order/${order.id}`);
}

export async function submitWaitlistAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const source = String(formData.get("source") ?? "homepage").trim();
  const productHandle = String(formData.get("productHandle") ?? "").trim();

  if (!email) {
    throw new Error("Email is required.");
  }

  await createWaitlistSignup({
    email,
    source,
    productHandle
  });
  await createAnalyticsEvent({
    eventName: "waitlist_submit",
    path: "/",
    payload: {
      source,
      productHandle
    }
  });

  revalidatePath("/admin");
  redirect("/?waitlist=1#preorder");
}

export async function submitSupportRequestAction(formData: FormData) {
  const customerEmail = String(formData.get("customerEmail") ?? "").trim();
  const orderId = String(formData.get("orderId") ?? "").trim();
  const topic = String(formData.get("topic") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!customerEmail || !topic || !message) {
    throw new Error("Email, topic, and message are required.");
  }

  await createSupportRequest({
    customerEmail,
    orderId,
    topic,
    message
  });
  await createAnalyticsEvent({
    eventName: "support_submit",
    path: "/support",
    payload: {
      topic,
      hasOrderId: Boolean(orderId)
    }
  });

  revalidatePath("/admin");
  redirect("/support?submitted=1");
}

export async function updateOrderStatusAction(formData: FormData) {
  const orderId = String(formData.get("orderId") ?? "").trim();
  const fulfillmentStatus = String(formData.get("fulfillmentStatus") ?? "").trim() as
    | "preparing"
    | "shipped"
    | "delivered"
    | "cancelled";
  const carrier = String(formData.get("carrier") ?? "").trim();
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const trackingUrl = String(formData.get("trackingUrl") ?? "").trim();

  if (!orderId || !fulfillmentStatus) {
    throw new Error("Order ID and fulfillment status are required.");
  }

  const previousOrder = await getStoredOrderById(orderId);
  const updatedOrder = await updateStoredOrderStatus({
    orderId,
    fulfillmentStatus,
    carrier,
    trackingNumber,
    trackingUrl
  });

  if (!updatedOrder) {
    throw new Error("Order not found.");
  }

  if (fulfillmentStatus === "shipped" && previousOrder?.fulfillmentStatus !== "shipped") {
    await queueNotification({
      template: "shipping_update",
      orderId,
      recipientEmail: updatedOrder.customerEmail,
      subject: `Order ${orderId} shipped`
    });
  }

  await createAnalyticsEvent({
    eventName: "order_status_update",
    path: `/order/${orderId}`,
    payload: {
      orderId,
      fulfillmentStatus
    }
  });

  revalidatePath("/admin");
  revalidatePath(`/order/${orderId}`);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function addProductAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    throw new Error("Product name is required.");
  }

  const handleInput = String(formData.get("handle") ?? "").trim();
  const handle = handleInput || slugify(name);
  const priceCents = Number(formData.get("priceCents") ?? "0");

  if (!Number.isFinite(priceCents) || priceCents <= 0) {
    throw new Error("Price must be a positive number in cents.");
  }

  const image = String(formData.get("image") ?? "").trim() || "/media/black-prism.svg";
  const galleryInput = String(formData.get("gallery") ?? "").trim();
  const gallery = galleryInput ? parseList(galleryInput) : [image];

  const nextProduct: Product = {
    id: slugify(name) || randomUUID(),
    name,
    handle,
    image,
    gallery,
    priceCents,
    price: new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(priceCents / 100),
    status: (String(formData.get("status") ?? "Available") as Product["status"]),
    summary: String(formData.get("summary") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    materials: parseList(String(formData.get("materials") ?? "")),
    care: parseList(String(formData.get("care") ?? "")),
    sizes: parseList(String(formData.get("sizes") ?? "")),
    collection: String(formData.get("collection") ?? "").trim() || "New Drop",
    accent: String(formData.get("accent") ?? "violet").trim()
  };

  const catalog = await readCatalog();
  catalog.products = [nextProduct, ...catalog.products.filter((product) => product.handle !== handle)];
  await writeCatalog(catalog);

  revalidatePath("/");
  revalidatePath("/collection");
  revalidatePath(`/product/${handle}`);
  revalidatePath("/admin");
}

export async function removeProductAction(formData: FormData) {
  const handle = String(formData.get("handle") ?? "").trim();

  if (!handle) {
    throw new Error("Product handle is required.");
  }

  const catalog = await readCatalog();
  catalog.products = catalog.products.filter((product) => product.handle !== handle);
  await writeCatalog(catalog);

  revalidatePath("/");
  revalidatePath("/collection");
  revalidatePath(`/product/${handle}`);
  revalidatePath("/admin");
}
