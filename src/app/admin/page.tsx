import {
  addProductAction,
  logoutAction,
  removeProductAction,
  updateOrderStatusAction
} from "@/app/actions";
import { getProducts } from "@/data/store";
import { requireAdminUser } from "@/lib/auth";
import { getCommerceReadiness } from "@/lib/commerce-readiness";
import { getPersistenceStrategy } from "@/lib/persistence-strategy";
import {
  getAnalyticsSummary,
  listRecentOrders,
  listRecentNotifications,
  listRecentSupportRequests,
  listRecentWaitlistSignups
} from "@/lib/storefront-db";

export default async function AdminPage() {
  const adminUser = await requireAdminUser("/admin");
  const [products, waitlistSignups, supportRequests, analytics, notifications, orders] = await Promise.all([
    getProducts(),
    listRecentWaitlistSignups(),
    listRecentSupportRequests(),
    getAnalyticsSummary(),
    listRecentNotifications(),
    listRecentOrders()
  ]);
  const readiness = getCommerceReadiness();
  const persistence = getPersistenceStrategy();

  return (
    <main className="inner-page">
      <section className="page-hero page-hero-panel">
        <div className="page-kicker-row">
          <p className="eyebrow">Admin</p>
          <span className="status-pill">Catalog Control</span>
        </div>
        <h1>Manage Products</h1>
        <p className="page-intro">
          Signed in as {adminUser.email}. Add new local products, upload product media directly
          from the admin panel, and manage the catalog used by the storefront.
        </p>
        <div className="hero-ribbon admin-hero-ribbon">
          <span>Local catalog</span>
          <span>Instant revalidate</span>
          <span>Direct image uploads</span>
        </div>
        <form action={logoutAction}>
          <button className="button button-ghost" type="submit">
            Log out
          </button>
        </form>
      </section>

      <section className="page-hero-panel admin-status-panel">
        <div className="page-kicker-row">
          <span className="story-label">Commerce status</span>
          <span className="status-pill">{readiness.provider}</span>
        </div>
        <p className="page-intro">{readiness.summary}</p>
        <div className="support-grid admin-readiness-grid">
          {readiness.items.map((item) => (
            <article key={item.label} className="info-card">
              <div className="page-kicker-row">
                <span className="story-label">{item.label}</span>
                <span className="status-pill">{item.status === "ready" ? "Ready" : "Check"}</span>
              </div>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-hero-panel admin-status-panel">
        <div className="page-kicker-row">
          <span className="story-label">Persistence</span>
          <span className="status-pill">
            {persistence.runtimeProvider} to {persistence.deploymentTarget}
          </span>
        </div>
        <p className="page-intro">{persistence.summary}</p>
        <div className="support-grid admin-readiness-grid">
          {persistence.items.map((item) => (
            <article key={item.label} className="info-card">
              <div className="page-kicker-row">
                <span className="story-label">{item.label}</span>
                <span className="status-pill">{item.status === "ready" ? "Ready" : "Check"}</span>
              </div>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="page-hero-panel admin-status-panel">
        <div className="page-kicker-row">
          <span className="story-label">Analytics</span>
          <span className="status-pill">
            {Object.values(analytics.totals).reduce((sum, count) => sum + count, 0)} tracked
          </span>
        </div>
        <p className="page-intro">
          Local analytics now capture page views, product clicks, add-to-cart activity,
          checkout submits, waitlist submits, and support submits.
        </p>
        <div className="admin-analytics-grid">
          {Object.entries(analytics.totals).length > 0 ? (
            Object.entries(analytics.totals).map(([eventName, count]) => (
              <article key={eventName} className="info-card">
                <span className="story-label">{eventName.replaceAll("_", " ")}</span>
                <h2>{count}</h2>
              </article>
            ))
          ) : (
            <article className="info-card">
              <p>No analytics events yet.</p>
            </article>
          )}
        </div>
        <div className="admin-queue-list">
          {analytics.recentEvents.map((event) => (
            <div key={event.id} className="info-card admin-queue-item">
              <strong>{event.eventName}</strong>
              <p>{event.path ?? "No path captured"}</p>
              <p>{new Date(event.createdAt).toLocaleString("en-US")}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="admin-queue-grid">
        <article className="page-hero-panel">
          <div className="page-kicker-row">
            <span className="story-label">Waitlist</span>
            <span className="status-pill">{waitlistSignups.length} recent</span>
          </div>
          <p className="page-intro">
            Latest captured launch-interest emails from the storefront preorder form.
          </p>
          <div className="admin-queue-list">
            {waitlistSignups.length > 0 ? (
              waitlistSignups.map((signup) => (
                <div key={signup.id} className="info-card admin-queue-item">
                  <strong>{signup.email}</strong>
                  <p>
                    {signup.source}
                    {signup.productHandle ? ` | ${signup.productHandle}` : ""}
                  </p>
                </div>
              ))
            ) : (
              <div className="info-card admin-queue-item">
                <p>No waitlist signups yet.</p>
              </div>
            )}
          </div>
        </article>

        <article className="page-hero-panel">
          <div className="page-kicker-row">
            <span className="story-label">Support queue</span>
            <span className="status-pill">{supportRequests.length} open</span>
          </div>
          <p className="page-intro">
            Recent support requests saved from the storefront contact flow.
          </p>
          <div className="admin-queue-list">
            {supportRequests.length > 0 ? (
              supportRequests.map((request) => (
                <div key={request.id} className="info-card admin-queue-item">
                  <strong>{request.topic}</strong>
                  <p>{request.customerEmail}</p>
                  <p>{request.orderId ? `Order ${request.orderId}` : "No order reference"}</p>
                </div>
              ))
            ) : (
              <div className="info-card admin-queue-item">
                <p>No support requests yet.</p>
              </div>
            )}
          </div>
        </article>
      </section>

      <section className="page-hero-panel admin-status-panel">
        <div className="page-kicker-row">
          <span className="story-label">Notifications</span>
          <span className="status-pill">{notifications.length} queued</span>
        </div>
        <p className="page-intro">
          Local notification outbox for order confirmation and future shipping updates.
        </p>
        <div className="admin-queue-list">
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <div key={notification.id} className="info-card admin-queue-item">
                <strong>{notification.subject}</strong>
                <p>{notification.recipientEmail}</p>
                <p>
                  {notification.template}
                  {notification.orderId ? ` | ${notification.orderId}` : ""}
                </p>
              </div>
            ))
          ) : (
            <div className="info-card admin-queue-item">
              <p>No queued notifications yet.</p>
            </div>
          )}
        </div>
      </section>

      <section className="page-hero-panel admin-status-panel">
        <div className="page-kicker-row">
          <span className="story-label">Orders</span>
          <span className="status-pill">{orders.length} recent</span>
        </div>
        <p className="page-intro">
          Update local fulfillment states, attach tracking details, and queue shipping updates.
        </p>
        <div className="admin-order-list">
          {orders.length > 0 ? (
            orders.map((order) => (
              <article key={order.id} className="info-card admin-order-card">
                <div className="page-kicker-row">
                  <span className="story-label">{order.id}</span>
                  <span className="status-pill">{order.fulfillmentStatus}</span>
                </div>
                <p>{order.customerEmail}</p>
                <div className="checkout-row">
                  <span>Total</span>
                  <strong>${(order.totalCents / 100).toFixed(2)}</strong>
                </div>
                <form action={updateOrderStatusAction} className="admin-form admin-order-form">
                  <input type="hidden" name="orderId" value={order.id} />
                  <label>
                    Fulfillment status
                    <select name="fulfillmentStatus" defaultValue={order.fulfillmentStatus}>
                      <option value="preparing">Preparing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </label>
                  <div className="admin-grid-two">
                    <label>
                      Carrier
                      <input
                        name="carrier"
                        type="text"
                        defaultValue={order.carrier ?? ""}
                        placeholder="DHL"
                      />
                    </label>
                    <label>
                      Tracking number
                      <input
                        name="trackingNumber"
                        type="text"
                        defaultValue={order.trackingNumber ?? ""}
                        placeholder="TRACK123"
                      />
                    </label>
                  </div>
                  <label>
                    Tracking URL
                    <input
                      name="trackingUrl"
                      type="text"
                      defaultValue={order.trackingUrl ?? ""}
                      placeholder="https://tracking.example.com/..."
                    />
                  </label>
                  <button className="button button-ghost checkout-button" type="submit">
                    Update order
                  </button>
                </form>
              </article>
            ))
          ) : (
            <div className="info-card admin-queue-item">
              <p>No orders yet.</p>
            </div>
          )}
        </div>
      </section>

      <section className="admin-layout">
        <form action={addProductAction} className="info-card admin-form">
          <span className="story-label">Add product</span>

          <label>
            Product name
            <input name="name" type="text" placeholder="Nova Veil Jacket" required />
          </label>

          <label>
            Handle
            <input name="handle" type="text" placeholder="nova-veil-jacket" />
          </label>

          <div className="admin-grid-two">
            <label>
              Price in cents
              <input name="priceCents" type="number" min="1" placeholder="42000" required />
            </label>

            <label>
              Status
              <select name="status" defaultValue="Available">
                <option value="Preorder">Preorder</option>
                <option value="Available">Available</option>
                <option value="Sold Out">Sold Out</option>
              </select>
            </label>
          </div>

          <div className="admin-grid-two">
            <label>
              Collection
              <input name="collection" type="text" placeholder="Drop 04" />
            </label>

            <label>
              Accent
              <select name="accent" defaultValue="violet">
                <option value="violet">Violet</option>
                <option value="silver">Silver</option>
                <option value="plum">Plum</option>
              </select>
            </label>
          </div>

          <label>
            Summary
            <textarea
              name="summary"
              rows={3}
              placeholder="Short premium summary for cards and hero placements."
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              rows={4}
              placeholder="Longer product description for the product detail page."
              required
            />
          </label>

          <label>
            Primary image
            <input name="imageFile" type="file" accept="image/*" required />
          </label>

          <label>
            Gallery images
            <input name="galleryFiles" type="file" accept="image/*" multiple />
          </label>

          <label>
            Sizes
            <input name="sizes" type="text" placeholder="XS, S, M, L, XL" required />
          </label>

          <label>
            Materials
            <input
              name="materials"
              type="text"
              placeholder="Technical shell exterior, Brushed lining, Reflective trim"
            />
          </label>

          <label>
            Care
            <input
              name="care"
              type="text"
              placeholder="Cold spot clean, Air dry only, Store on a hanger"
            />
          </label>

          <button className="button button-solid checkout-button" type="submit">
            Add product
          </button>
        </form>

        <div className="admin-product-list">
          {products.map((product) => (
            <article key={product.id} className="info-card admin-product-card">
              <div className="page-kicker-row">
                <span className="story-label">{product.collection}</span>
                <span className="status-pill">{product.status}</span>
              </div>
              <h2>{product.name}</h2>
              <p>{product.summary}</p>
              <div className="checkout-row">
                <span>Handle</span>
                <strong>{product.handle}</strong>
              </div>
              <div className="checkout-row">
                <span>Price</span>
                <strong>{product.price}</strong>
              </div>
              <div className="checkout-row">
                <span>Image</span>
                <strong>{product.image}</strong>
              </div>
              <form action={removeProductAction}>
                <input type="hidden" name="handle" value={product.handle} />
                <button className="button button-ghost checkout-button" type="submit">
                  Remove product
                </button>
              </form>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
