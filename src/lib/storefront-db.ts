import { existsSync } from "node:fs";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { CartItem } from "@/lib/storefront-types";

const DATA_DIR = path.join(process.cwd(), "data");
const SQLITE_PATH = path.join(DATA_DIR, "storefront.db");
const LEGACY_JSON_PATH = path.join(DATA_DIR, "storefront-db.json");

export type CustomerRecord = {
  id: string;
  email: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredOrderRecord = {
  id: string;
  customerId: string;
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  placedAt: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  paymentStatus: "paid";
  fulfillmentStatus: "preparing" | "shipped" | "delivered" | "cancelled";
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  updatedAt: string;
};

export type StoredCartRecord = {
  id: string;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  items: CartItem[];
};

export type SupportRequestRecord = {
  id: string;
  customerEmail: string;
  orderId: string | null;
  topic: string;
  message: string;
  status: "open";
  createdAt: string;
};

export type WaitlistSignupRecord = {
  id: string;
  email: string;
  source: string;
  productHandle: string | null;
  createdAt: string;
};

export type AnalyticsEventRecord = {
  id: string;
  eventName: string;
  path: string | null;
  payloadJson: string | null;
  createdAt: string;
};

export type AnalyticsSummary = {
  totals: Record<string, number>;
  recentEvents: AnalyticsEventRecord[];
};

export type AuthUserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthSessionRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  createdAt: string;
};

export type NotificationOutboxRecord = {
  id: string;
  template: "order_confirmation" | "shipping_update";
  orderId: string | null;
  recipientEmail: string;
  subject: string;
  status: "queued";
  createdAt: string;
};

type LegacyDatabase = {
  customers?: Array<{
    id: string;
    email: string;
    fullName: string;
    address: string;
    city: string;
    postalCode: string;
    createdAt: string;
    updatedAt: string;
  }>;
  orders?: StoredOrderRecord[];
};

let database: DatabaseSync | null = null;
let initialized = false;

function createId(prefix: string) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;
}

function mapCartItemRow(row: Record<string, unknown>): CartItem {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    handle: String(row.handle),
    name: String(row.name),
    priceCents: Number(row.price_cents),
    size: String(row.size),
    quantity: Number(row.quantity),
    status: String(row.status),
    collection: String(row.collection),
    accent: String(row.accent),
    summary: String(row.summary),
    variantId: row.variant_id ? String(row.variant_id) : undefined
  };
}

function mapCustomerRow(row: Record<string, unknown>): CustomerRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    fullName: String(row.full_name),
    address: String(row.address),
    city: String(row.city),
    postalCode: String(row.postal_code),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapAuthUserRow(row: Record<string, unknown>): AuthUserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

function mapAuthSessionRow(row: Record<string, unknown>): AuthSessionRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    tokenHash: String(row.token_hash),
    expiresAt: String(row.expires_at),
    createdAt: String(row.created_at)
  };
}

function ensureDatabase() {
  if (database) {
    return database;
  }

  database = new DatabaseSync(SQLITE_PATH);
  return database;
}

function createSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS carts (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      cart_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      handle TEXT NOT NULL,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      status TEXT NOT NULL,
      collection TEXT NOT NULL,
      accent TEXT NOT NULL,
      summary TEXT NOT NULL,
      variant_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (cart_id) REFERENCES carts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_id TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      full_name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      placed_at TEXT NOT NULL,
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      payment_status TEXT NOT NULL,
      fulfillment_status TEXT NOT NULL,
      carrier TEXT,
      tracking_number TEXT,
      tracking_url TEXT,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      handle TEXT NOT NULL,
      name TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      size TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      status TEXT NOT NULL,
      collection TEXT NOT NULL,
      accent TEXT NOT NULL,
      summary TEXT NOT NULL,
      variant_id TEXT,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS support_requests (
      id TEXT PRIMARY KEY,
      customer_email TEXT NOT NULL,
      order_id TEXT,
      topic TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS waitlist_signups (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      source TEXT NOT NULL,
      product_handle TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      event_name TEXT NOT NULL,
      path TEXT,
      payload_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notification_outbox (
      id TEXT PRIMARY KEY,
      template TEXT NOT NULL,
      order_id TEXT,
      recipient_email TEXT NOT NULL,
      subject TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auth_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES auth_users(id) ON DELETE CASCADE
    );
  `);
}

function getColumnNames(db: DatabaseSync, tableName: string) {
  const rows = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  return new Set(rows.map((row) => row.name));
}

function ensureOrderColumns(db: DatabaseSync) {
  const columns = getColumnNames(db, "orders");

  if (!columns.has("carrier")) {
    db.exec("ALTER TABLE orders ADD COLUMN carrier TEXT");
  }

  if (!columns.has("tracking_number")) {
    db.exec("ALTER TABLE orders ADD COLUMN tracking_number TEXT");
  }

  if (!columns.has("tracking_url")) {
    db.exec("ALTER TABLE orders ADD COLUMN tracking_url TEXT");
  }

  if (!columns.has("updated_at")) {
    db.exec("ALTER TABLE orders ADD COLUMN updated_at TEXT");
    db.exec("UPDATE orders SET updated_at = placed_at WHERE updated_at IS NULL");
  }
}

async function migrateLegacyJson(db: DatabaseSync) {
  if (!existsSync(LEGACY_JSON_PATH)) {
    return;
  }

  const customerCount = Number(
    (db.prepare("SELECT COUNT(*) AS count FROM customers").get() as { count: number }).count
  );
  const orderCount = Number(
    (db.prepare("SELECT COUNT(*) AS count FROM orders").get() as { count: number }).count
  );

  if (customerCount > 0 || orderCount > 0) {
    return;
  }

  try {
    const raw = await readFile(LEGACY_JSON_PATH, "utf8");
    const legacy = JSON.parse(raw) as LegacyDatabase;

    db.exec("BEGIN");

    const insertCustomer = db.prepare(`
      INSERT OR IGNORE INTO customers (
        id, email, full_name, address, city, postal_code, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertOrder = db.prepare(`
      INSERT OR IGNORE INTO orders (
        id, customer_id, customer_email, full_name, address, city, postal_code,
        placed_at, subtotal_cents, shipping_cents, total_cents, payment_status, fulfillment_status,
        carrier, tracking_number, tracking_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertOrderItem = db.prepare(`
      INSERT OR IGNORE INTO order_items (
        id, order_id, product_id, handle, name, price_cents, size, quantity, status,
        collection, accent, summary, variant_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const customer of legacy.customers ?? []) {
      insertCustomer.run(
        customer.id,
        customer.email.toLowerCase(),
        customer.fullName,
        customer.address,
        customer.city,
        customer.postalCode,
        customer.createdAt,
        customer.updatedAt
      );
    }

    for (const order of legacy.orders ?? []) {
      insertOrder.run(
        order.id,
        order.customerId,
        order.customerEmail.toLowerCase(),
        order.fullName,
        order.address,
        order.city,
        order.postalCode,
        order.placedAt,
        order.subtotalCents,
        order.shippingCents,
        order.totalCents,
        order.paymentStatus,
        order.fulfillmentStatus,
        order.carrier ?? null,
        order.trackingNumber ?? null,
        order.trackingUrl ?? null,
        order.updatedAt ?? order.placedAt
      );

      for (const item of order.items) {
        insertOrderItem.run(
          item.id,
          order.id,
          item.productId,
          item.handle,
          item.name,
          item.priceCents,
          item.size,
          item.quantity,
          item.status,
          item.collection,
          item.accent,
          item.summary,
          item.variantId ?? null
        );
      }
    }

    db.exec("COMMIT");
  } catch {
    db.exec("ROLLBACK");
  }
}

async function initializeDatabase() {
  if (initialized) {
    return ensureDatabase();
  }

  await mkdir(DATA_DIR, { recursive: true });
  const db = ensureDatabase();
  createSchema(db);
  ensureOrderColumns(db);
  await migrateLegacyJson(db);
  initialized = true;
  return db;
}

async function upsertCustomer(input: {
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
}) {
  const db = await initializeDatabase();
  const normalizedEmail = input.customerEmail.trim().toLowerCase();
  const now = new Date().toISOString();
  const existing = db
    .prepare("SELECT * FROM customers WHERE email = ?")
    .get(normalizedEmail) as Record<string, unknown> | undefined;

  if (existing) {
    db.prepare(`
      UPDATE customers
      SET full_name = ?, address = ?, city = ?, postal_code = ?, updated_at = ?
      WHERE email = ?
    `).run(
      input.fullName.trim(),
      input.address.trim(),
      input.city.trim(),
      input.postalCode.trim(),
      now,
      normalizedEmail
    );

    return mapCustomerRow(
      db.prepare("SELECT * FROM customers WHERE email = ?").get(normalizedEmail) as Record<
        string,
        unknown
      >
    );
  }

  const id = createId("CUS");

  db.prepare(`
    INSERT INTO customers (
      id, email, full_name, address, city, postal_code, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    normalizedEmail,
    input.fullName.trim(),
    input.address.trim(),
    input.city.trim(),
    input.postalCode.trim(),
    now,
    now
  );

  return {
    id,
    email: normalizedEmail,
    fullName: input.fullName.trim(),
    address: input.address.trim(),
    city: input.city.trim(),
    postalCode: input.postalCode.trim(),
    createdAt: now,
    updatedAt: now
  };
}

async function getOrCreateCart(sessionId: string) {
  const db = await initializeDatabase();
  const existing = db
    .prepare("SELECT * FROM carts WHERE session_id = ?")
    .get(sessionId) as Record<string, unknown> | undefined;

  if (existing) {
    return {
      id: String(existing.id),
      sessionId: String(existing.session_id),
      createdAt: String(existing.created_at),
      updatedAt: String(existing.updated_at)
    };
  }

  const now = new Date().toISOString();
  const id = createId("CART");

  db.prepare(`
    INSERT INTO carts (id, session_id, created_at, updated_at)
    VALUES (?, ?, ?, ?)
  `).run(id, sessionId, now, now);

  return {
    id,
    sessionId,
    createdAt: now,
    updatedAt: now
  };
}

async function touchCart(cartId: string) {
  const db = await initializeDatabase();
  db.prepare("UPDATE carts SET updated_at = ? WHERE id = ?").run(new Date().toISOString(), cartId);
}

export async function createCartSessionId() {
  await initializeDatabase();
  return createId("SESSION");
}

export async function getStoredCartBySessionId(sessionId: string): Promise<StoredCartRecord | null> {
  const db = await initializeDatabase();
  const cart = db
    .prepare("SELECT * FROM carts WHERE session_id = ?")
    .get(sessionId) as Record<string, unknown> | undefined;

  if (!cart) {
    return null;
  }

  const items = db
    .prepare("SELECT * FROM cart_items WHERE cart_id = ? ORDER BY created_at ASC")
    .all(String(cart.id)) as Record<string, unknown>[];

  return {
    id: String(cart.id),
    sessionId: String(cart.session_id),
    createdAt: String(cart.created_at),
    updatedAt: String(cart.updated_at),
    items: items.map(mapCartItemRow)
  };
}

export async function addStoredCartItem(
  sessionId: string,
  item: Omit<CartItem, "id"> & { id?: string }
) {
  const db = await initializeDatabase();
  const cart = await getOrCreateCart(sessionId);
  const existing = db
    .prepare("SELECT * FROM cart_items WHERE cart_id = ? AND handle = ? AND size = ?")
    .get(cart.id, item.handle, item.size) as Record<string, unknown> | undefined;

  if (existing) {
    db.prepare(`
      UPDATE cart_items
      SET quantity = quantity + ?, updated_at = ?
      WHERE id = ?
    `).run(item.quantity, new Date().toISOString(), String(existing.id));
    await touchCart(cart.id);
    return;
  }

  const now = new Date().toISOString();
  const itemId = item.id ?? createId("ITEM");

  db.prepare(`
    INSERT INTO cart_items (
      id, cart_id, product_id, handle, name, price_cents, size, quantity, status,
      collection, accent, summary, variant_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    itemId,
    cart.id,
    item.productId,
    item.handle,
    item.name,
    item.priceCents,
    item.size,
    item.quantity,
    item.status,
    item.collection,
    item.accent,
    item.summary,
    item.variantId ?? null,
    now,
    now
  );

  await touchCart(cart.id);
}

export async function updateStoredCartItemQuantity(
  sessionId: string,
  itemId: string,
  quantity: number
) {
  const db = await initializeDatabase();
  const cart = await getStoredCartBySessionId(sessionId);

  if (!cart) {
    return;
  }

  if (quantity <= 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ? AND cart_id = ?").run(itemId, cart.id);
  } else {
    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = ? WHERE id = ? AND cart_id = ?").run(
      quantity,
      new Date().toISOString(),
      itemId,
      cart.id
    );
  }

  await touchCart(cart.id);
}

export async function removeStoredCartItem(sessionId: string, itemId: string) {
  const db = await initializeDatabase();
  const cart = await getStoredCartBySessionId(sessionId);

  if (!cart) {
    return;
  }

  db.prepare("DELETE FROM cart_items WHERE id = ? AND cart_id = ?").run(itemId, cart.id);
  await touchCart(cart.id);
}

export async function clearStoredCart(sessionId: string) {
  const db = await initializeDatabase();
  const cart = await getStoredCartBySessionId(sessionId);

  if (!cart) {
    return;
  }

  db.prepare("DELETE FROM cart_items WHERE cart_id = ?").run(cart.id);
  await touchCart(cart.id);
}

export async function createStoredOrder(input: {
  customerEmail: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  items: CartItem[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
}) {
  const db = await initializeDatabase();
  const customer = await upsertCustomer(input);
  const orderId = createId("SE");
  const placedAt = new Date().toISOString();
  const updatedAt = placedAt;

  db.exec("BEGIN");

  try {
    db.prepare(`
      INSERT INTO orders (
        id, customer_id, customer_email, full_name, address, city, postal_code, placed_at,
        subtotal_cents, shipping_cents, total_cents, payment_status, fulfillment_status,
        carrier, tracking_number, tracking_url, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      orderId,
      customer.id,
      customer.email,
      customer.fullName,
      customer.address,
      customer.city,
      customer.postalCode,
      placedAt,
      input.subtotalCents,
      input.shippingCents,
      input.totalCents,
      "paid",
      "preparing",
      null,
      null,
      null,
      updatedAt
    );

    const insertOrderItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, handle, name, price_cents, size, quantity, status,
        collection, accent, summary, variant_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const item of input.items) {
      insertOrderItem.run(
        item.id || createId("ITEM"),
        orderId,
        item.productId,
        item.handle,
        item.name,
        item.priceCents,
        item.size,
        item.quantity,
        item.status,
        item.collection,
        item.accent,
        item.summary,
        item.variantId ?? null
      );
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  return {
    id: orderId,
    customerId: customer.id,
    customerEmail: customer.email,
    fullName: customer.fullName,
    address: customer.address,
    city: customer.city,
    postalCode: customer.postalCode,
    placedAt,
    items: input.items,
    subtotalCents: input.subtotalCents,
    shippingCents: input.shippingCents,
    totalCents: input.totalCents,
    paymentStatus: "paid" as const,
    fulfillmentStatus: "preparing" as const,
    carrier: null,
    trackingNumber: null,
    trackingUrl: null,
    updatedAt
  };
}

export async function getStoredOrderById(orderId: string) {
  const db = await initializeDatabase();
  const order = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as Record<string, unknown> | undefined;

  if (!order) {
    return null;
  }

  const items = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid ASC")
    .all(orderId) as Record<string, unknown>[];

  return {
    id: String(order.id),
    customerId: String(order.customer_id),
    customerEmail: String(order.customer_email),
    fullName: String(order.full_name),
    address: String(order.address),
    city: String(order.city),
    postalCode: String(order.postal_code),
    placedAt: String(order.placed_at),
    items: items.map(mapCartItemRow),
    subtotalCents: Number(order.subtotal_cents),
    shippingCents: Number(order.shipping_cents),
    totalCents: Number(order.total_cents),
    paymentStatus: String(order.payment_status) as "paid",
    fulfillmentStatus: String(order.fulfillment_status) as
      | "preparing"
      | "shipped"
      | "delivered"
      | "cancelled",
    carrier: order.carrier ? String(order.carrier) : null,
    trackingNumber: order.tracking_number ? String(order.tracking_number) : null,
    trackingUrl: order.tracking_url ? String(order.tracking_url) : null,
    updatedAt: order.updated_at ? String(order.updated_at) : String(order.placed_at)
  };
}

export async function listRecentOrders(limit = 8): Promise<StoredOrderRecord[]> {
  const db = await initializeDatabase();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY placed_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];

  return Promise.all(
    rows.map(async (row) => {
      const orderId = String(row.id);
      const items = db
        .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY rowid ASC")
        .all(orderId) as Record<string, unknown>[];

      return {
        id: orderId,
        customerId: String(row.customer_id),
        customerEmail: String(row.customer_email),
        fullName: String(row.full_name),
        address: String(row.address),
        city: String(row.city),
        postalCode: String(row.postal_code),
        placedAt: String(row.placed_at),
        items: items.map(mapCartItemRow),
        subtotalCents: Number(row.subtotal_cents),
        shippingCents: Number(row.shipping_cents),
        totalCents: Number(row.total_cents),
        paymentStatus: "paid" as const,
        fulfillmentStatus: String(row.fulfillment_status) as
          | "preparing"
          | "shipped"
          | "delivered"
          | "cancelled",
        carrier: row.carrier ? String(row.carrier) : null,
        trackingNumber: row.tracking_number ? String(row.tracking_number) : null,
        trackingUrl: row.tracking_url ? String(row.tracking_url) : null,
        updatedAt: row.updated_at ? String(row.updated_at) : String(row.placed_at)
      };
    })
  );
}

export async function updateStoredOrderStatus(input: {
  orderId: string;
  fulfillmentStatus: "preparing" | "shipped" | "delivered" | "cancelled";
  carrier?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}) {
  const db = await initializeDatabase();
  const updatedAt = new Date().toISOString();

  db.prepare(`
    UPDATE orders
    SET fulfillment_status = ?, carrier = ?, tracking_number = ?, tracking_url = ?, updated_at = ?
    WHERE id = ?
  `).run(
    input.fulfillmentStatus,
    input.carrier?.trim() || null,
    input.trackingNumber?.trim() || null,
    input.trackingUrl?.trim() || null,
    updatedAt,
    input.orderId
  );

  return getStoredOrderById(input.orderId);
}

export async function createSupportRequest(input: {
  customerEmail: string;
  orderId?: string;
  topic: string;
  message: string;
}) {
  const db = await initializeDatabase();
  const id = createId("SUP");
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO support_requests (
      id, customer_email, order_id, topic, message, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.customerEmail.trim().toLowerCase(),
    input.orderId?.trim() || null,
    input.topic.trim(),
    input.message.trim(),
    "open",
    createdAt
  );

  return {
    id,
    customerEmail: input.customerEmail.trim().toLowerCase(),
    orderId: input.orderId?.trim() || null,
    topic: input.topic.trim(),
    message: input.message.trim(),
    status: "open" as const,
    createdAt
  };
}

export async function createWaitlistSignup(input: {
  email: string;
  source: string;
  productHandle?: string;
}) {
  const db = await initializeDatabase();
  const id = createId("WL");
  const createdAt = new Date().toISOString();
  const normalizedEmail = input.email.trim().toLowerCase();

  db.prepare(`
    INSERT INTO waitlist_signups (id, email, source, product_handle, created_at)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(email) DO UPDATE SET
      source = excluded.source,
      product_handle = excluded.product_handle,
      created_at = excluded.created_at
  `).run(
    id,
    normalizedEmail,
    input.source.trim(),
    input.productHandle?.trim() || null,
    createdAt
  );

  const row = db
    .prepare("SELECT * FROM waitlist_signups WHERE email = ?")
    .get(normalizedEmail) as Record<string, unknown>;

  return {
    id: String(row.id),
    email: String(row.email),
    source: String(row.source),
    productHandle: row.product_handle ? String(row.product_handle) : null,
    createdAt: String(row.created_at)
  };
}

export async function listRecentWaitlistSignups(limit = 8): Promise<WaitlistSignupRecord[]> {
  const db = await initializeDatabase();
  const rows = db
    .prepare("SELECT * FROM waitlist_signups ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: String(row.id),
    email: String(row.email),
    source: String(row.source),
    productHandle: row.product_handle ? String(row.product_handle) : null,
    createdAt: String(row.created_at)
  }));
}

export async function listRecentSupportRequests(limit = 8): Promise<SupportRequestRecord[]> {
  const db = await initializeDatabase();
  const rows = db
    .prepare("SELECT * FROM support_requests ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: String(row.id),
    customerEmail: String(row.customer_email),
    orderId: row.order_id ? String(row.order_id) : null,
    topic: String(row.topic),
    message: String(row.message),
    status: "open",
    createdAt: String(row.created_at)
  }));
}

export async function createAnalyticsEvent(input: {
  eventName: string;
  path?: string;
  payload?: Record<string, unknown>;
}) {
  const db = await initializeDatabase();
  const id = createId("EVT");
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO analytics_events (id, event_name, path, payload_json, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    id,
    input.eventName.trim(),
    input.path?.trim() || null,
    input.payload ? JSON.stringify(input.payload) : null,
    createdAt
  );

  return {
    id,
    eventName: input.eventName.trim(),
    path: input.path?.trim() || null,
    payloadJson: input.payload ? JSON.stringify(input.payload) : null,
    createdAt
  };
}

export async function getAnalyticsSummary(limit = 10): Promise<AnalyticsSummary> {
  const db = await initializeDatabase();
  const totalRows = db.prepare(`
    SELECT event_name, COUNT(*) AS count
    FROM analytics_events
    GROUP BY event_name
    ORDER BY count DESC, event_name ASC
  `).all() as Array<{ event_name: string; count: number }>;

  const recentRows = db
    .prepare("SELECT * FROM analytics_events ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];

  return {
    totals: Object.fromEntries(
      totalRows.map((row) => [String(row.event_name), Number(row.count)])
    ),
    recentEvents: recentRows.map((row) => ({
      id: String(row.id),
      eventName: String(row.event_name),
      path: row.path ? String(row.path) : null,
      payloadJson: row.payload_json ? String(row.payload_json) : null,
      createdAt: String(row.created_at)
    }))
  };
}

export async function queueNotification(input: {
  template: NotificationOutboxRecord["template"];
  orderId?: string;
  recipientEmail: string;
  subject: string;
}) {
  const db = await initializeDatabase();
  const id = createId("MSG");
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO notification_outbox (
      id, template, order_id, recipient_email, subject, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    input.template,
    input.orderId?.trim() || null,
    input.recipientEmail.trim().toLowerCase(),
    input.subject.trim(),
    "queued",
    createdAt
  );

  return {
    id,
    template: input.template,
    orderId: input.orderId?.trim() || null,
    recipientEmail: input.recipientEmail.trim().toLowerCase(),
    subject: input.subject.trim(),
    status: "queued" as const,
    createdAt
  };
}

export async function listRecentNotifications(limit = 10): Promise<NotificationOutboxRecord[]> {
  const db = await initializeDatabase();
  const rows = db
    .prepare("SELECT * FROM notification_outbox ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: String(row.id),
    template: String(row.template) as NotificationOutboxRecord["template"],
    orderId: row.order_id ? String(row.order_id) : null,
    recipientEmail: String(row.recipient_email),
    subject: String(row.subject),
    status: "queued",
    createdAt: String(row.created_at)
  }));
}

export async function listNotificationsForOrder(
  orderId: string
): Promise<NotificationOutboxRecord[]> {
  const db = await initializeDatabase();
  const rows = db
    .prepare("SELECT * FROM notification_outbox WHERE order_id = ? ORDER BY created_at DESC")
    .all(orderId) as Record<string, unknown>[];

  return rows.map((row) => ({
    id: String(row.id),
    template: String(row.template) as NotificationOutboxRecord["template"],
    orderId: row.order_id ? String(row.order_id) : null,
    recipientEmail: String(row.recipient_email),
    subject: String(row.subject),
    status: "queued",
    createdAt: String(row.created_at)
  }));
}

export async function getAuthUserByEmail(email: string): Promise<AuthUserRecord | null> {
  const db = await initializeDatabase();
  const row = db
    .prepare("SELECT * FROM auth_users WHERE email = ?")
    .get(email.trim().toLowerCase()) as Record<string, unknown> | undefined;

  return row ? mapAuthUserRow(row) : null;
}

export async function createAuthUser(input: {
  email: string;
  passwordHash: string;
}): Promise<AuthUserRecord> {
  const db = await initializeDatabase();
  const now = new Date().toISOString();
  const id = createId("USR");
  const normalizedEmail = input.email.trim().toLowerCase();

  db.prepare(`
    INSERT INTO auth_users (id, email, password_hash, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, normalizedEmail, input.passwordHash, now, now);

  return {
    id,
    email: normalizedEmail,
    passwordHash: input.passwordHash,
    createdAt: now,
    updatedAt: now
  };
}

export async function createAuthSession(input: {
  userId: string;
  tokenHash: string;
  expiresAt: string;
}): Promise<AuthSessionRecord> {
  const db = await initializeDatabase();
  const id = createId("SES");
  const createdAt = new Date().toISOString();

  db.prepare(`
    INSERT INTO auth_sessions (id, user_id, token_hash, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, input.userId, input.tokenHash, input.expiresAt, createdAt);

  return {
    id,
    userId: input.userId,
    tokenHash: input.tokenHash,
    expiresAt: input.expiresAt,
    createdAt
  };
}

export async function deleteAuthSessionByTokenHash(tokenHash: string) {
  const db = await initializeDatabase();
  db.prepare("DELETE FROM auth_sessions WHERE token_hash = ?").run(tokenHash);
}

export async function deleteExpiredAuthSessions() {
  const db = await initializeDatabase();
  db.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?").run(new Date().toISOString());
}

export async function getAuthUserBySessionTokenHash(
  tokenHash: string
): Promise<AuthUserRecord | null> {
  const db = await initializeDatabase();
  await deleteExpiredAuthSessions();
  const row = db
    .prepare(`
      SELECT auth_users.*
      FROM auth_sessions
      INNER JOIN auth_users ON auth_users.id = auth_sessions.user_id
      WHERE auth_sessions.token_hash = ? AND auth_sessions.expires_at > ?
      LIMIT 1
    `)
    .get(tokenHash, new Date().toISOString()) as Record<string, unknown> | undefined;

  return row ? mapAuthUserRow(row) : null;
}
