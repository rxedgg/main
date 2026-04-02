import Link from "next/link";
import { removeCartItemAction, updateCartQuantityAction } from "@/app/actions";
import { formatCurrency, getCart } from "@/lib/commerce";

export default async function CartPage() {
  const cart = await getCart();

  if (cart.items.length === 0) {
    return (
      <main className="inner-page">
        <section className="page-hero">
          <p className="eyebrow">Cart</p>
          <h1>Your cart is empty</h1>
          <p className="page-intro">
            Start with the current collection, then add a product to build your preorder.
          </p>
          <div className="hero-actions">
            <Link className="button button-solid" href="/collection">
              Browse collection
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="inner-page">
      <section className="page-hero page-hero-panel">
        <div className="page-kicker-row">
          <p className="eyebrow">Cart</p>
          <span className="status-pill">{cart.itemCount} item{cart.itemCount > 1 ? "s" : ""}</span>
        </div>
        <h1>Your Selection</h1>
        <p className="page-intro">
          Review your selection, adjust sizes or quantities, and continue through the preorder
          flow.
        </p>
        <div className="hero-ribbon">
          <span>Preorder state</span>
          <span>Glass summary</span>
          <span>Fast checkout path</span>
        </div>
      </section>

      <section className="checkout-layout">
        <div className="cart-stack">
          {cart.items.map((item) => (
            <article key={item.id} className="info-card">
              <span className="story-label">{item.collection}</span>
              <h2>{item.name}</h2>
              <p>{item.summary}</p>
              <div className="checkout-row">
                <span>Size</span>
                <strong>{item.size}</strong>
              </div>
              <div className="checkout-row">
                <span>Status</span>
                <strong>{item.status}</strong>
              </div>
              <div className="checkout-row">
                <span>Line total</span>
                <strong>{formatCurrency(item.priceCents * item.quantity)}</strong>
              </div>

              <div className="cart-actions">
                <form action={updateCartQuantityAction} className="cart-inline-form">
                  <input type="hidden" name="itemId" value={item.id} />
                  <label>
                    Quantity
                    <input
                      type="number"
                      name="quantity"
                      min="1"
                      max="5"
                      defaultValue={String(item.quantity)}
                    />
                  </label>
                  <button className="button button-ghost" type="submit">
                    Update
                  </button>
                </form>

                <form action={removeCartItemAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <button className="button button-ghost" type="submit">
                    Remove
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>

        <aside className="info-card summary-card">
          <span className="story-label">Summary</span>
          <div className="checkout-row">
            <span>Items</span>
            <strong>{cart.itemCount}</strong>
          </div>
          <div className="checkout-row">
            <span>Subtotal</span>
            <strong>{formatCurrency(cart.subtotalCents)}</strong>
          </div>
          <div className="checkout-row">
            <span>Shipping</span>
            <strong>{formatCurrency(cart.shippingCents)}</strong>
          </div>
          <div className="checkout-row">
            <span>Total</span>
            <strong>{formatCurrency(cart.totalCents)}</strong>
          </div>
          <p className="summary-note">
            Shipping is presented as a clear flat rate so the final checkout total stays easy
            to scan.
          </p>
          <Link className="button button-solid checkout-button" href="/checkout">
            Continue to checkout
          </Link>
        </aside>
      </section>
    </main>
  );
}
