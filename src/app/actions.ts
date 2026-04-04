"use server";

import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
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
import {
  clearCurrentSession,
  getPostAuthRedirectPath,
  requireAdminUser,
  signInWithEmail,
  signUpWithEmail,
  startSession
} from "@/lib/auth";
import { readCatalog, writeCatalog } from "@/lib/local-catalog";
import type { Product } from "@/lib/storefront-types";

const PRODUCT_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "products");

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
  await requireAdminUser("/admin");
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

function getAuthRedirectTarget(formData: FormData) {
  const nextPath = String(formData.get("next") ?? "").trim();
  return nextPath.startsWith("/") ? nextPath : "/admin";
}

function buildAuthRedirect(nextPath: string, params: Record<string, string>) {
  const searchParams = new URLSearchParams();

  if (nextPath) {
    searchParams.set("next", nextPath);
  }

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  return `/login?${searchParams.toString()}`;
}

async function saveUploadedProductImage(file: File, handle: string, index = 0) {
  if (file.size === 0) {
    throw new Error("Please choose an image file.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("Only image uploads are supported.");
  }

  const extensionFromType = file.type.includes("svg")
    ? "svg"
    : file.type.split("/")[1]?.toLowerCase();
  const extensionFromName = file.name.split(".").pop()?.toLowerCase();
  const extension = (extensionFromType || extensionFromName || "png").replace(/[^a-z0-9]/g, "");
  const safeHandle = slugify(handle) || "product";
  const fileName = `${safeHandle}-${Date.now()}-${index}.${extension || "png"}`;
  const absolutePath = path.join(PRODUCT_UPLOAD_DIR, fileName);
  const publicPath = `/uploads/products/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  await mkdir(PRODUCT_UPLOAD_DIR, { recursive: true });
  await writeFile(absolutePath, buffer);

  return publicPath;
}

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = getAuthRedirectTarget(formData);
  let user: Awaited<ReturnType<typeof signUpWithEmail>>;

  try {
    user = await signUpWithEmail(email, password);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create account.";
    redirect(
      buildAuthRedirect(nextPath, {
        mode: "signup",
        error: message
      })
    );
  }

  await startSession(user.id);
  redirect(getPostAuthRedirectPath(user, nextPath));
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = getAuthRedirectTarget(formData);
  let user: Awaited<ReturnType<typeof signInWithEmail>>;

  try {
    user = await signInWithEmail(email, password);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    redirect(
      buildAuthRedirect(nextPath, {
        mode: "login",
        error: message
      })
    );
  }

  await startSession(user.id);
  redirect(getPostAuthRedirectPath(user, nextPath));
}

export async function logoutAction() {
  await clearCurrentSession();
  redirect("/login?message=signedout");
}

export async function addProductAction(formData: FormData) {
  await requireAdminUser("/admin");
  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    throw new Error("Product name is required.");
  }

  const handleInput = String(formData.get("handle") ?? "").trim();
  const handle = slugify(handleInput) || slugify(name);
  const priceCents = Number(formData.get("priceCents") ?? "0");

  if (!handle) {
    throw new Error("Please provide a product name or handle that can be turned into a URL.");
  }

  if (!Number.isFinite(priceCents) || priceCents <= 0) {
    throw new Error("Price must be a positive number in cents.");
  }

  const imageFile = formData.get("imageFile");
  const galleryFiles = formData
    .getAll("galleryFiles")
    .filter((value): value is File => value instanceof File && value.size > 0);

  if (!(imageFile instanceof File) || imageFile.size === 0) {
    throw new Error("A primary product image is required.");
  }

  const image = await saveUploadedProductImage(imageFile, handle, 0);
  const uploadedGallery = await Promise.all(
    galleryFiles.map((file, index) => saveUploadedProductImage(file, handle, index + 1))
  );
  const gallery = [image, ...uploadedGallery];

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
  await requireAdminUser("/admin");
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
