import Link from "next/link";
import { submitCheckoutAction } from "@/app/actions";
import { formatCurrency, getCart } from "@/lib/commerce";

export default async function CheckoutPage() {
  const cart = await getCart();

  if (cart.items.length === 0) {
    return (
      <main className="inner-page">
        <section className="page-hero">
          <p className="eyebrow">Checkout</p>
          <h1>Add an item before checkout</h1>
          <p className="page-intro">
            Your cart is empty right now. Browse the collection and add a product to continue.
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
          <p className="eyebrow">Checkout</p>
          <span className="status-pill">Secure Flow</span>
        </div>
        <h1>Complete Your Preorder</h1>
        <p className="page-intro">
          Add delivery details, review the order summary, and confirm the current selection in
          one quiet flow.
        </p>
        <div className="hero-ribbon">
          <span>Minimal friction</span>
          <span>Guest checkout</span>
          <span>Glass summary rail</span>
        </div>
      </section>

      <section className="checkout-layout">
        <form action={submitCheckoutAction} className="info-card checkout-form checkout-card-highlight">
          <span className="story-label">Contact</span>
          <label>
            Email address
            <input name="customerEmail" type="email" placeholder="you@example.com" required />
          </label>
          <label>
            Full name
            <input name="fullName" type="text" placeholder="Alex Doe" required />
          </label>
          <label>
            Shipping address
            <input name="address" type="text" placeholder="123 Future Street" required />
          </label>
          <label>
            City
            <input name="city" type="text" placeholder="New Delhi" required />
          </label>
          <label>
            Postal code
            <input name="postalCode" type="text" placeholder="110001" required />
          </label>
          <button className="button button-solid checkout-button" type="submit">
            Place order
          </button>
        </form>

        <aside className="info-card summary-card">
          <span className="story-label">Order summary</span>
          {cart.items.map((item) => (
            <div key={item.id} className="checkout-row">
              <span>
                {item.name} x{item.quantity}
              </span>
              <strong>{formatCurrency(item.priceCents * item.quantity)}</strong>
            </div>
          ))}
          <div className="checkout-row">
            <span>Shipping</span>
            <strong>{formatCurrency(cart.shippingCents)}</strong>
          </div>
          <div className="checkout-row">
            <span>Total</span>
            <strong>{formatCurrency(cart.totalCents)}</strong>
          </div>
          <p className="summary-note">
            Totals stay visible throughout the flow so the final confirmation feels clear and
            predictable.
          </p>
          <Link className="button button-ghost checkout-button" href="/cart">
            Back to cart
          </Link>
        </aside>
      </section>
    </main>
  );
}
