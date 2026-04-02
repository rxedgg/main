import type {
  CartItem,
  LookbookNote,
  OrderRecord,
  Product,
  ProductVariant
} from "@/lib/storefront-types";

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

type MedusaAuthMode = "store" | "admin";

type MedusaMoneyAmount = {
  amount?: number | null;
};

type MedusaProductVariantResponse = {
  id?: string;
  title?: string | null;
  calculated_price?: {
    calculated_amount?: number | null;
  } | null;
  prices?: MedusaMoneyAmount[] | null;
};

type MedusaProductResponse = {
  id?: string;
  handle?: string;
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  thumbnail?: string | null;
  images?: Array<{
    url?: string | null;
  }> | null;
  metadata?: Record<string, unknown> | null;
  variants?: MedusaProductVariantResponse[] | null;
};

type MedusaListProductsResponse = {
  products?: MedusaProductResponse[];
};

type MedusaSingleProductResponse = {
  product?: MedusaProductResponse;
};

type MedusaCartItemResponse = {
  id?: string;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  variant_id?: string | null;
  variant_title?: string | null;
  product_id?: string | null;
  product_handle?: string | null;
  product_title?: string | null;
  thumbnail?: string | null;
};

type MedusaCartResponse = {
  cart?: {
    id?: string;
    items?: MedusaCartItemResponse[] | null;
    subtotal?: number | null;
    shipping_total?: number | null;
    total?: number | null;
  };
};

type MedusaOrderResponse = {
  order?: {
    id?: string;
    email?: string | null;
    created_at?: string | null;
    shipping_address?: {
      first_name?: string | null;
      last_name?: string | null;
      address_1?: string | null;
      city?: string | null;
      postal_code?: string | null;
    } | null;
    items?: Array<{
      id?: string;
      title?: string | null;
      subtitle?: string | null;
      quantity?: number | null;
      unit_price?: number | null;
      variant_id?: string | null;
      variant_title?: string | null;
      product_id?: string | null;
      product_handle?: string | null;
    }> | null;
    subtotal?: number | null;
    shipping_total?: number | null;
    total?: number | null;
  };
};

type MedusaCompleteCartResponse = {
  type?: "order" | "cart";
  order?: MedusaOrderResponse["order"];
  cart?: MedusaCartResponse["cart"];
  error?: {
    message?: string;
  } | null;
};

type MedusaProviderConfig = {
  baseUrl: string;
  publishableKey?: string;
  adminToken?: string;
  regionId?: string;
  countryCode?: string;
  salesChannelId?: string;
  defaultShippingOptionId?: string;
  productsPath: string;
  productPathTemplate: string;
  cartPath: string;
  cartPathTemplate: string;
  cartLineItemsPathTemplate: string;
  cartLineItemPathTemplate: string;
  cartShippingMethodsPathTemplate: string;
  cartCompletePathTemplate: string;
  createOrderPath?: string;
  createOrderAuthMode: MedusaAuthMode;
  orderPathTemplate?: string;
  orderLookupAuthMode: MedusaAuthMode;
};

function getEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

function getAuthMode(name: string, fallback: MedusaAuthMode): MedusaAuthMode {
  const value = getEnv(name)?.toLowerCase();
  return value === "store" || value === "admin" ? value : fallback;
}

function getConfig(): MedusaProviderConfig {
  const baseUrl = getEnv("MEDUSA_BACKEND_URL");

  if (!baseUrl) {
    throw new Error("MEDUSA_BACKEND_URL is required when COMMERCE_PROVIDER=medusa.");
  }

  return {
    baseUrl: baseUrl.replace(/\/+$/, ""),
    publishableKey: getEnv("MEDUSA_PUBLISHABLE_KEY"),
    adminToken: getEnv("MEDUSA_ADMIN_TOKEN"),
    regionId: getEnv("MEDUSA_REGION_ID"),
    countryCode: getEnv("MEDUSA_COUNTRY_CODE"),
    salesChannelId: getEnv("MEDUSA_SALES_CHANNEL_ID"),
    defaultShippingOptionId: getEnv("MEDUSA_DEFAULT_SHIPPING_OPTION_ID"),
    productsPath: getEnv("MEDUSA_PRODUCTS_PATH") ?? "/store/products",
    productPathTemplate:
      getEnv("MEDUSA_PRODUCT_PATH_TEMPLATE") ?? "/store/products/{handle}",
    cartPath: getEnv("MEDUSA_CART_PATH") ?? "/store/carts",
    cartPathTemplate: getEnv("MEDUSA_CART_PATH_TEMPLATE") ?? "/store/carts/{id}",
    cartLineItemsPathTemplate:
      getEnv("MEDUSA_CART_LINE_ITEMS_PATH_TEMPLATE") ?? "/store/carts/{id}/line-items",
    cartLineItemPathTemplate:
      getEnv("MEDUSA_CART_LINE_ITEM_PATH_TEMPLATE") ??
      "/store/carts/{id}/line-items/{lineItemId}",
    cartShippingMethodsPathTemplate:
      getEnv("MEDUSA_CART_SHIPPING_METHODS_PATH_TEMPLATE") ??
      "/store/carts/{id}/shipping-methods",
    cartCompletePathTemplate:
      getEnv("MEDUSA_CART_COMPLETE_PATH_TEMPLATE") ?? "/store/carts/{id}/complete",
    createOrderPath: getEnv("MEDUSA_CREATE_ORDER_PATH"),
    createOrderAuthMode: getAuthMode("MEDUSA_CREATE_ORDER_AUTH_MODE", "admin"),
    orderPathTemplate: getEnv("MEDUSA_ORDER_PATH_TEMPLATE"),
    orderLookupAuthMode: getAuthMode("MEDUSA_ORDER_LOOKUP_AUTH_MODE", "admin")
  };
}

function replaceTemplate(template: string, params: Record<string, string>) {
  return Object.entries(params).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, encodeURIComponent(value)),
    template
  );
}

function buildHeaders(
  config: MedusaProviderConfig,
  authMode: MedusaAuthMode,
  initialHeaders?: HeadersInit
) {
  const headers = new Headers(initialHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authMode === "store" && config.publishableKey) {
    headers.set("x-publishable-api-key", config.publishableKey);
  }

  if (authMode === "admin" && config.adminToken) {
    headers.set("Authorization", `Bearer ${config.adminToken}`);
  }

  return headers;
}

function toRecord(value: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(value).filter(([, entry]) => entry !== undefined)
  );
}

async function fetchJson<T>(
  path: string,
  options: RequestInit & { authMode?: MedusaAuthMode } = {}
) {
  const config = getConfig();
  const response = await fetch(`${config.baseUrl}${path}`, {
    ...options,
    headers: buildHeaders(config, options.authMode ?? "store", options.headers),
    cache: "no-store"
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Medusa request failed (${response.status}): ${body || response.statusText}`);
  }

  return (await response.json()) as T;
}

function toDisplayPrice(priceCents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(priceCents / 100);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapMetadataArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function mapMedusaVariant(variant: MedusaProductVariantResponse): ProductVariant | null {
  if (!variant.id) {
    return null;
  }

  const calculatedPrice = variant.calculated_price?.calculated_amount;
  const fallbackPrice = variant.prices?.[0]?.amount;
  const priceCents =
    typeof calculatedPrice === "number"
      ? calculatedPrice
      : typeof fallbackPrice === "number"
        ? fallbackPrice
        : 0;

  return {
    id: variant.id,
    title: variant.title?.trim() || "Default",
    priceCents
  };
}

function mapProduct(product: MedusaProductResponse): Product {
  const metadata = product.metadata ?? {};
  const variants = (product.variants ?? [])
    .map(mapMedusaVariant)
    .filter((variant): variant is ProductVariant => Boolean(variant));
  const priceCents = variants[0]?.priceCents ?? 0;
  const imageSources = [
    product.thumbnail,
    ...(product.images ?? []).map((image) => image.url)
  ].filter((value): value is string => typeof value === "string" && value.length > 0);
  const gallery = imageSources.length > 0 ? [...new Set(imageSources)] : ["/media/black-prism.svg"];
  const sizes = variants.length > 0 ? variants.map((variant) => variant.title) : ["Default"];

  return {
    id: product.id ?? "unknown-product",
    name: product.title ?? "Untitled Product",
    handle: product.handle ?? slugify(product.title ?? "untitled-product"),
    image: gallery[0],
    gallery,
    priceCents,
    price: toDisplayPrice(priceCents),
    status:
      typeof metadata.status === "string" &&
      ["Preorder", "Available", "Sold Out"].includes(metadata.status)
        ? (metadata.status as Product["status"])
        : "Available",
    summary:
      typeof metadata.summary === "string"
        ? metadata.summary
        : product.subtitle ?? product.description ?? "No product summary available yet.",
    description: product.description ?? product.subtitle ?? "No product description available yet.",
    materials: mapMetadataArray(metadata.materials),
    care: mapMetadataArray(metadata.care),
    sizes,
    collection: typeof metadata.collection === "string" ? metadata.collection : "Medusa Collection",
    accent: typeof metadata.accent === "string" ? metadata.accent : "violet",
    source: "medusa",
    variants
  };
}

function mapOrder(response: MedusaOrderResponse["order"]): OrderRecord {
  const shippingAddress = response?.shipping_address;
  const items = (response?.items ?? []).map((item, index) => ({
    id: item.id ?? `item-${index}`,
    productId: item.product_id ?? item.variant_id ?? item.id ?? `item-${index}`,
    handle:
      item.product_handle ??
      slugify(item.title ?? item.variant_title ?? item.id ?? `item-${index}`),
    name: item.title ?? "Order item",
    priceCents: item.unit_price ?? 0,
    size: item.variant_title ?? item.subtitle ?? "Default",
    quantity: item.quantity ?? 1,
    status: "Paid",
    collection: "Medusa Order",
    accent: "violet",
    summary: item.subtitle ?? "Imported from Medusa",
    variantId: item.variant_id ?? undefined
  }));

  return {
    id: response?.id ?? "unknown-order",
    placedAt: response?.created_at ?? new Date().toISOString(),
    customerEmail: response?.email ?? "",
    fullName: [shippingAddress?.first_name, shippingAddress?.last_name]
      .filter(Boolean)
      .join(" ")
      .trim(),
    address: shippingAddress?.address_1 ?? "",
    city: shippingAddress?.city ?? "",
    postalCode: shippingAddress?.postal_code ?? "",
    items,
    subtotalCents: response?.subtotal ?? 0,
    shippingCents: response?.shipping_total ?? 0,
    totalCents: response?.total ?? 0,
    paymentStatus: "paid",
    fulfillmentStatus: "preparing"
  };
}

function mapCartItem(cartId: string, item: MedusaCartItemResponse, index: number): CartItem {
  return {
    id: item.id ?? `line-item-${index}`,
    productId: item.product_id ?? item.variant_id ?? item.id ?? `line-item-${index}`,
    handle:
      item.product_handle ??
      slugify(item.product_title ?? item.title ?? item.id ?? `line-item-${index}`),
    name: item.product_title ?? item.title ?? "Cart item",
    priceCents: item.unit_price ?? 0,
    size: item.variant_title ?? item.subtitle ?? "Default",
    quantity: item.quantity ?? 1,
    status: "In cart",
    collection: "Medusa Cart",
    accent: "violet",
    summary: item.description ?? item.subtitle ?? "Added from Medusa",
    variantId: item.variant_id ?? undefined,
    cartId
  };
}

export async function listMedusaProducts() {
  const config = getConfig();
  const response = await fetchJson<MedusaListProductsResponse>(config.productsPath);
  return (response.products ?? []).map(mapProduct);
}

export async function getMedusaProductByHandle(handle: string) {
  const config = getConfig();
  const response = await fetchJson<MedusaSingleProductResponse>(
    replaceTemplate(config.productPathTemplate, { handle })
  );
  return response.product ? mapProduct(response.product) : undefined;
}

export async function getMedusaLookbookNotes(): Promise<LookbookNote[]> {
  return [];
}

export async function createMedusaCart() {
  const config = getConfig();
  const response = await fetchJson<MedusaCartResponse>(config.cartPath, {
    method: "POST",
    body: JSON.stringify(
      toRecord({
        region_id: config.regionId,
        country_code: config.countryCode,
        sales_channel_id: config.salesChannelId
      })
    )
  });

  return response.cart ?? null;
}

export async function retrieveMedusaCart(cartId: string) {
  const config = getConfig();
  const response = await fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartPathTemplate, { id: cartId })
  );
  return response.cart ?? null;
}

export async function addMedusaLineItem(cartId: string, variantId: string, quantity: number) {
  const config = getConfig();
  return fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartLineItemsPathTemplate, { id: cartId }),
    {
      method: "POST",
      body: JSON.stringify({ variant_id: variantId, quantity })
    }
  );
}

export async function updateMedusaLineItem(cartId: string, lineItemId: string, quantity: number) {
  const config = getConfig();
  return fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartLineItemPathTemplate, { id: cartId, lineItemId }),
    {
      method: "POST",
      body: JSON.stringify({ quantity })
    }
  );
}

export async function removeMedusaLineItem(cartId: string, lineItemId: string) {
  const config = getConfig();
  return fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartLineItemPathTemplate, { id: cartId, lineItemId }),
    {
      method: "DELETE"
    }
  );
}

export async function updateMedusaCartCustomer(
  cartId: string,
  input: Pick<CreateOrderInput, "customerEmail" | "fullName" | "address" | "city" | "postalCode">
) {
  const config = getConfig();
  const [firstName, ...rest] = input.fullName.trim().split(/\s+/);
  const lastName = rest.join(" ").trim();

  return fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartPathTemplate, { id: cartId }),
    {
      method: "POST",
      body: JSON.stringify({
        email: input.customerEmail,
        shipping_address: {
          first_name: firstName || input.fullName.trim(),
          last_name: lastName || "",
          address_1: input.address,
          city: input.city,
          postal_code: input.postalCode,
          country_code: config.countryCode ?? "us"
        },
        billing_address: {
          first_name: firstName || input.fullName.trim(),
          last_name: lastName || "",
          address_1: input.address,
          city: input.city,
          postal_code: input.postalCode,
          country_code: config.countryCode ?? "us"
        }
      })
    }
  );
}

export async function addMedusaShippingMethod(cartId: string, optionId: string) {
  const config = getConfig();
  return fetchJson<MedusaCartResponse>(
    replaceTemplate(config.cartShippingMethodsPathTemplate, { id: cartId }),
    {
      method: "POST",
      body: JSON.stringify({ option_id: optionId })
    }
  );
}

export async function completeMedusaCart(cartId: string) {
  const config = getConfig();
  return fetchJson<MedusaCompleteCartResponse>(
    replaceTemplate(config.cartCompletePathTemplate, { id: cartId }),
    {
      method: "POST"
    }
  );
}

export async function getMedusaCartSnapshot(cartId: string) {
  const cart = await retrieveMedusaCart(cartId);

  if (!cart?.id) {
    return null;
  }

  const items = (cart.items ?? []).map((item, index) => mapCartItem(cart.id!, item, index));
  const subtotalCents = cart.subtotal ?? items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const shippingCents = cart.shipping_total ?? 0;
  const totalCents = cart.total ?? subtotalCents + shippingCents;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    cartId: cart.id,
    items,
    subtotalCents,
    shippingCents,
    totalCents,
    itemCount
  };
}

export async function createMedusaOrder(input: CreateOrderInput) {
  const config = getConfig();

  if (config.createOrderPath) {
    const response = await fetchJson<MedusaOrderResponse>(config.createOrderPath, {
      method: "POST",
      authMode: config.createOrderAuthMode,
      body: JSON.stringify(input)
    });

    if (!response.order) {
      throw new Error("Medusa order creation response did not include an order.");
    }

    return mapOrder(response.order);
  }

  if (!input.cartId) {
    throw new Error(
      "A Medusa cart ID is required to complete checkout. Set MEDUSA_CREATE_ORDER_PATH for a custom endpoint or keep the Medusa cart cookie intact through checkout."
    );
  }

  await updateMedusaCartCustomer(input.cartId, input);

  if (config.defaultShippingOptionId) {
    await addMedusaShippingMethod(input.cartId, config.defaultShippingOptionId);
  }

  const completed = await completeMedusaCart(input.cartId);

  if (completed.type === "order" && completed.order) {
    return mapOrder(completed.order);
  }

  throw new Error(
    completed.error?.message ??
      "Medusa checkout did not return an order. Configure payment and shipping on the Medusa backend, or provide MEDUSA_CREATE_ORDER_PATH for a custom checkout endpoint."
  );
}

export async function getMedusaOrderById(orderId: string) {
  const config = getConfig();

  if (!config.orderPathTemplate) {
    return null;
  }

  const response = await fetchJson<MedusaOrderResponse>(
    replaceTemplate(config.orderPathTemplate, { id: orderId }),
    { authMode: config.orderLookupAuthMode }
  );

  return response.order ? mapOrder(response.order) : null;
}
