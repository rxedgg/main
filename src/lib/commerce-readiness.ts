type ReadinessItem = {
  label: string;
  status: "ready" | "needs_attention";
  detail: string;
};

export type CommerceReadiness = {
  provider: "local" | "medusa";
  summary: string;
  items: ReadinessItem[];
};

function env(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function getCommerceReadiness(): CommerceReadiness {
  const provider = process.env.COMMERCE_PROVIDER?.toLowerCase() === "medusa" ? "medusa" : "local";

  if (provider === "local") {
    return {
      provider,
      summary: "Local mode is active. Catalog, cart, and orders run inside the app for development.",
      items: [
        {
          label: "Catalog",
          status: "ready",
          detail: "Products are served from the local catalog data."
        },
        {
          label: "Cart and checkout",
          status: "ready",
          detail: "Cart sessions and orders persist in the local SQLite bridge."
        },
        {
          label: "Production backend",
          status: "needs_attention",
          detail: "Switch COMMERCE_PROVIDER to medusa and fill the Medusa environment values before launch."
        }
      ]
    };
  }

  const hasBackendUrl = Boolean(env("MEDUSA_BACKEND_URL"));
  const hasPublishableKey = Boolean(env("MEDUSA_PUBLISHABLE_KEY"));
  const hasRegionOrCountry = Boolean(env("MEDUSA_REGION_ID") || env("MEDUSA_COUNTRY_CODE"));
  const hasShippingOption = Boolean(env("MEDUSA_DEFAULT_SHIPPING_OPTION_ID"));
  const hasCustomCreateOrder = Boolean(env("MEDUSA_CREATE_ORDER_PATH"));
  const hasOrderLookup = Boolean(env("MEDUSA_ORDER_PATH_TEMPLATE"));

  return {
    provider,
    summary:
      "Medusa mode is active. Product and cart routes are wired, and the remaining launch readiness depends on your checkout configuration.",
    items: [
      {
        label: "Backend URL",
        status: hasBackendUrl ? "ready" : "needs_attention",
        detail: hasBackendUrl
          ? "The app can reach a configured Medusa backend URL."
          : "Set MEDUSA_BACKEND_URL so the provider can reach Medusa."
      },
      {
        label: "Storefront product access",
        status: hasPublishableKey ? "ready" : "needs_attention",
        detail: hasPublishableKey
          ? "A publishable key is present for store product reads."
          : "Add MEDUSA_PUBLISHABLE_KEY if your Medusa store routes require it."
      },
      {
        label: "Cart region and address defaults",
        status: hasRegionOrCountry ? "ready" : "needs_attention",
        detail: hasRegionOrCountry
          ? "Cart creation has at least one regional hint configured."
          : "Set MEDUSA_REGION_ID or MEDUSA_COUNTRY_CODE so checkout addresses and cart creation stay predictable."
      },
      {
        label: "Shipping at checkout",
        status: hasShippingOption ? "ready" : "needs_attention",
        detail: hasShippingOption
          ? "A default shipping option is configured for cart completion."
          : "Set MEDUSA_DEFAULT_SHIPPING_OPTION_ID or provide a custom checkout endpoint."
      },
      {
        label: "Order creation path",
        status: hasShippingOption || hasCustomCreateOrder ? "ready" : "needs_attention",
        detail: hasCustomCreateOrder
          ? "A custom order creation endpoint is configured."
          : hasShippingOption
            ? "The app can attempt direct cart completion through Medusa."
            : "Either configure direct cart completion inputs or set MEDUSA_CREATE_ORDER_PATH for your project-specific checkout route."
      },
      {
        label: "Order lookup",
        status: hasOrderLookup ? "ready" : "needs_attention",
        detail: hasOrderLookup
          ? "The order detail page can query the configured lookup route."
          : "Set MEDUSA_ORDER_PATH_TEMPLATE so the order status page can fetch live backend orders."
      }
    ]
  };
}
