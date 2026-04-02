import { submitSupportRequestAction } from "@/app/actions";

type SupportPageProps = {
  searchParams?: Promise<{
    submitted?: string;
  }>;
};

export default async function SupportPage({ searchParams }: SupportPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const submitted = params?.submitted === "1";

  return (
    <main className="inner-page">
      <section className="page-hero page-hero-panel">
        <div className="page-kicker-row">
          <p className="eyebrow">Support</p>
          <span className="status-pill">Customer Care</span>
        </div>
        <h1>Help, Shipping, and Returns</h1>
        <p className="page-intro">
          A focused support hub covering the key questions a preorder customer needs answered
          quickly.
        </p>
        <div className="hero-ribbon">
          <span>Shipping clarity</span>
          <span>Sizing help</span>
          <span>Return policy</span>
        </div>
      </section>

      {submitted ? (
        <section className="success-banner">
          <span className="story-label">Request received</span>
          <p>
            Your support note is in the queue. We saved it locally and the team can follow up
            from the email you provided.
          </p>
        </section>
      ) : null}

      <section className="support-layout">
        <div className="support-grid">
          <article className="info-card support-feature-card">
            <div className="collection-orb collection-orb-violet" aria-hidden="true" />
            <span className="story-label">Shipping</span>
            <p>
              Orders receive confirmation immediately and fulfillment updates as they move
              into packing and shipment.
            </p>
          </article>
          <article className="info-card support-feature-card">
            <div className="collection-orb collection-orb-silver" aria-hidden="true" />
            <span className="story-label">Sizing</span>
            <p>
              Each product page includes available sizes and care information. A dedicated
              sizing guide can be added next.
            </p>
          </article>
          <article className="info-card support-feature-card">
            <div className="collection-orb collection-orb-plum" aria-hidden="true" />
            <span className="story-label">Returns</span>
            <p>
              Return policies and preorder terms should be finalized before launch and
              surfaced in checkout and support pages.
            </p>
          </article>
        </div>

        <form action={submitSupportRequestAction} className="info-card support-form">
          <div className="page-kicker-row">
            <span className="story-label">Contact support</span>
            <span className="status-pill">Open queue</span>
          </div>
          <p>
            Send a support note with your order reference if you have one and the team can
            follow up from the email you provide.
          </p>

          <label>
            Email address
            <input name="customerEmail" type="email" placeholder="you@example.com" required />
          </label>

          <label>
            Order ID
            <input name="orderId" type="text" placeholder="SE-..." />
          </label>

          <label>
            Topic
            <select name="topic" defaultValue="Shipping question" required>
              <option value="Shipping question">Shipping question</option>
              <option value="Sizing help">Sizing help</option>
              <option value="Returns request">Returns request</option>
              <option value="Order issue">Order issue</option>
            </select>
          </label>

          <label>
            Message
            <textarea
              name="message"
              rows={5}
              placeholder="Tell us what you need help with."
              required
            />
          </label>

          <button className="button button-solid checkout-button" type="submit">
            Send request
          </button>
        </form>
      </section>
    </main>
  );
}
