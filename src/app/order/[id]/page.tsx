import Link from "next/link";
import { formatCurrency, getOrderById } from "@/lib/commerce";
import { listNotificationsForOrder } from "@/lib/storefront-db";

type OrderPageProps = {
  params: Promise<{ id: string }>;
};

export default async function OrderPage({ params }: OrderPageProps) {
  const { id } = await params;
  const [matchedOrder, notifications] = await Promise.all([
    getOrderById(id),
    listNotificationsForOrder(id)
  ]);
  const fulfillmentStatus = matchedOrder?.fulfillmentStatus ?? "preparing";

  return (
    <main className="inner-page">
      <section className="page-hero">
        <p className="eyebrow">Order Status</p>
        <h1>Order {id}</h1>
        <p className="page-intro">
          {matchedOrder
            ? `Thanks ${matchedOrder.fullName.split(" ")[0] || "there"}, your preorder has been received and the order summary is ready below.`
            : "Your preorder has been received. This page will show fuller order details whenever the active provider exposes order lookup."}
        </p>
      </section>

      {matchedOrder ? (
        <section className="checkout-layout">
          <article className="info-card">
            <span className="story-label">Shipment details</span>
            <div className="checkout-row">
              <span>Email</span>
              <strong>{matchedOrder.customerEmail}</strong>
            </div>
            <div className="checkout-row">
              <span>Address</span>
              <strong>{matchedOrder.address}</strong>
            </div>
            <div className="checkout-row">
              <span>City</span>
              <strong>
                {matchedOrder.city}, {matchedOrder.postalCode}
              </strong>
            </div>
            <div className="checkout-row">
              <span>Total</span>
              <strong>{formatCurrency(matchedOrder.totalCents)}</strong>
            </div>
            <div className="checkout-row">
              <span>Fulfillment</span>
              <strong>{fulfillmentStatus}</strong>
            </div>
            {matchedOrder.carrier || matchedOrder.trackingNumber ? (
              <div className="checkout-row">
                <span>Tracking</span>
                <strong>
                  {[matchedOrder.carrier, matchedOrder.trackingNumber].filter(Boolean).join(" | ")}
                </strong>
              </div>
            ) : null}
            {matchedOrder.trackingUrl ? (
              <div className="checkout-row">
                <span>Tracking URL</span>
                <a className="text-link" href={matchedOrder.trackingUrl}>
                  View tracking
                </a>
              </div>
            ) : null}
          </article>

          <article className="info-card">
            <span className="story-label">Items</span>
            {matchedOrder.items.map((item) => (
              <div key={item.id} className="checkout-row">
                <span>
                  {item.name} x{item.quantity} - {item.size}
                </span>
                <strong>{formatCurrency(item.priceCents * item.quantity)}</strong>
              </div>
            ))}
          </article>
        </section>
      ) : null}

      {matchedOrder ? (
        <section className="info-card">
          <span className="story-label">Notifications</span>
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <div key={notification.id} className="checkout-row">
                <span>{notification.subject}</span>
                <strong>{notification.status}</strong>
              </div>
            ))
          ) : (
            <p>No notifications have been queued for this order yet.</p>
          )}
        </section>
      ) : null}

      <section className="timeline-card">
        <div className={`timeline-step ${matchedOrder ? "is-complete" : ""}`.trim()}>
          <strong>Paid</strong>
          <p>Payment confirmed and preorder recorded.</p>
        </div>
        <div
          className={`timeline-step ${
            fulfillmentStatus === "preparing" ? "is-active" : fulfillmentStatus !== "cancelled" ? "is-complete" : ""
          }`.trim()}
        >
          <strong>Preparing</strong>
          <p>Your order is queued for production and fulfillment.</p>
        </div>
        <div
          className={`timeline-step ${
            fulfillmentStatus === "shipped" ? "is-active" : fulfillmentStatus === "delivered" ? "is-complete" : ""
          }`.trim()}
        >
          <strong>Shipped</strong>
          <p>Tracking details and the shipping update notification will appear here once available.</p>
        </div>
        <div className={`timeline-step ${fulfillmentStatus === "delivered" ? "is-active" : ""}`.trim()}>
          <strong>Delivered</strong>
          <p>Delivery is confirmed once the final fulfillment step is complete.</p>
        </div>
      </section>

      <div className="hero-actions">
        <Link className="button button-solid" href="/collection">
          Continue shopping
        </Link>
        <Link className="button button-ghost" href="/support">
          Contact support
        </Link>
      </div>
    </main>
  );
}
