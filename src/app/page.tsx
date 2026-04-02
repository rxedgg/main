import Link from "next/link";
import { ProductStage } from "@/components/product-stage";
import { TrackedLink } from "@/components/tracked-link";
import { WaitlistForm } from "@/components/waitlist-form";
import { getLookbookNotes, getProducts } from "@/data/store";

type HomePageProps = {
  searchParams?: Promise<{
    waitlist?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const [products, lookbookNotes] = await Promise.all([getProducts(), getLookbookNotes()]);
  const featuredProduct = products[0];
  const params = searchParams ? await searchParams : undefined;
  const waitlistSubmitted = params?.waitlist === "1";

  return (
    <main id="top" className="home-page">
      <section className="hero hero-shell">
        <div className="hero-copy hero-intro">
          <p className="eyebrow">Synth Era / Drop System</p>
          <span className="hero-overline">A tighter storefront direction</span>
          <h1>Outerwear with an editorial calm and a sharper point of view.</h1>
          <p className="hero-description">
            Sculpted silhouettes, deliberate spacing, and a storefront designed like a
            release piece instead of a crowded catalog.
          </p>
          <p className="hero-microcopy">
            Three cold-weather shapes. One restrained release language. A cleaner path from
            first impression to preorder.
          </p>

          <div className="hero-ribbon">
            <span>Limited three-piece release</span>
            <span>Studio-grade product focus</span>
            <span>Fast preorder path</span>
          </div>

          <div className="hero-actions">
            <Link className="button button-solid" href={`/product/${featuredProduct.handle}`}>
              Shop the lead piece
            </Link>
            <Link className="button button-ghost" href="/collection">
              View collection
            </Link>
          </div>

          <div className="hero-metrics" aria-label="Storefront highlights">
            <article className="hero-stat">
              <strong>03</strong>
              <span>current silhouettes in the live drop</span>
            </article>
            <article className="hero-stat">
              <strong>24h</strong>
              <span>priority window for the next release notice</span>
            </article>
            <article className="hero-stat">
              <strong>01</strong>
              <span>visual system carried through every route</span>
            </article>
          </div>
        </div>

        <div className="hero-side-stack">
          <ProductStage />

          <div className="hero-mini-grid">
            <article className="hero-mini-card">
              <span className="story-label">Studio note</span>
              <p>
                The site now merchandises the drop like an issue: fewer distractions, better
                hierarchy, stronger rhythm.
              </p>
            </article>
            <article className="hero-mini-card">
              <span className="story-label">Lead piece</span>
              <p>
                {featuredProduct.name} anchors the release with{" "}
                {featuredProduct.materials[0].toLowerCase()} and{" "}
                {featuredProduct.status.toLowerCase()} availability.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="section-grid section-frame" id="collection">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">Collection</p>
            <h2>Three pieces, one tightly controlled release language.</h2>
            <p className="section-intro">
              The assortment stays narrow on purpose so each garment gets enough space for
              silhouette, finish, and material to register properly.
            </p>
          </div>
          <p className="section-aside">
            Each card carries a different accent treatment so the lineup feels curated instead
            of duplicated.
          </p>
        </div>

        <div className="collection-grid">
          {products.map((product, index) => (
            <article key={product.id} className={`collection-card accent-${product.accent}`}>
              <div className="collection-card-head">
                <span className="card-kicker">{product.collection}</span>
                <span className="collection-card-index">0{index + 1}</span>
              </div>
              <h3>{product.name}</h3>
              <p>{product.summary}</p>
              <div className="collection-card-tags">
                <span>{product.status}</span>
                <span>{product.materials[0]}</span>
              </div>
              <div className="card-footer-row">
                <span className="status-pill">{product.price}</span>
                <TrackedLink
                  className="text-link"
                  href={`/product/${product.handle}`}
                  eventName="product_click"
                  payload={{ productHandle: product.handle, source: "homepage_collection" }}
                >
                  View product
                </TrackedLink>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="split-section section-frame" id="details">
        <div className="section-heading detail-heading">
          <p className="eyebrow">Approach</p>
          <h2>A storefront shaped more like a lookbook than a dashboard.</h2>
          <p>
            The interface is now cleaner, darker in the right places, and more deliberate
            with space so the product leads instead of the chrome around it.
          </p>
          <div className="detail-quote">
            “Less interface noise, more garment presence.”
          </div>
        </div>

        <div className="story-panel detail-panel-grid">
          <article className="detail-card">
            <span className="detail-number">01</span>
            <span className="story-label">Hierarchy</span>
            <p>
              Serif-led headlines, tighter modules, and stronger spacing give the site a more
              premium cadence.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">02</span>
            <span className="story-label">Motion</span>
            <p>
              Hover states now feel lighter and more tailored, with movement that supports
              depth instead of shouting for it.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">03</span>
            <span className="story-label">Commerce</span>
            <p>
              Collection, cart, checkout, and order routes all inherit the same quieter UI
              system.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">04</span>
            <span className="story-label">Readability</span>
            <p>
              Panels are cleaner, copy blocks are easier to scan, and the key actions sit
              higher in the visual order.
            </p>
          </article>
        </div>
      </section>

      <section className="lookbook-section section-frame" id="journal">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">Journal</p>
            <h2>Responsive notes from the release system.</h2>
            <p className="section-intro">
              The layout flexes across devices without losing the sharper, more composed
              storefront direction.
            </p>
          </div>
          <p className="section-aside">
            The goal is consistency of mood, not identical density on every screen.
          </p>
        </div>

        <div className="lookbook-list">
          {lookbookNotes.map((item, index) => (
            <div
              key={item.title}
              className={`lookbook-item accent-${products[index % products.length]?.accent ?? "violet"}`}
            >
              <span className="lookbook-step">0{index + 1}</span>
              <strong>{item.title}</strong>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="preorder-section" id="preorder">
        <div className="preorder-card preorder-layout">
          <div>
            <p className="eyebrow">Preorder</p>
            <h2>Reserve the next drop without the noise.</h2>
            <p>
              Join for launch timing, product notes, and early access when the next release
              goes live.
            </p>
            {waitlistSubmitted ? (
              <div className="success-banner">
                <span className="story-label">On the list</span>
                <p>
                  Your email has been saved for upcoming release notes and early-access
                  timing.
                </p>
              </div>
            ) : null}
            <WaitlistForm productHandle={featuredProduct.handle} />
          </div>

          <div className="preorder-benefits">
            <article className="preorder-benefit">
              <span className="story-label">Early access</span>
              <p>See the release before the general storefront handoff starts.</p>
            </article>
            <article className="preorder-benefit">
              <span className="story-label">Product notes</span>
              <p>Receive material, fit, and finish details with each drop notice.</p>
            </article>
            <article className="preorder-benefit">
              <span className="story-label">Cleaner cadence</span>
              <p>No spammy blasts, just the moments that matter for the next release.</p>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}
