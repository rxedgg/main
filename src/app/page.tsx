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
  const supportingProducts = products.slice(1);
  const leadNote = lookbookNotes[0] ?? {
    title: "Refined release rhythm",
    description: "A darker, cleaner landing experience that gives the collection more presence."
  };
  const params = searchParams ? await searchParams : undefined;
  const waitlistSubmitted = params?.waitlist === "1";

  return (
    <main id="top" className="home-page">
      <section className="hero hero-shell">
        <div className="hero-copy hero-intro">
          <div className="hero-topline">
            <p className="eyebrow">Synth Era / Night Mode</p>
            <span className="hero-note">Modern storefront refresh</span>
          </div>
          <span className="hero-overline">Drop 03 now framed in a darker interface</span>
          <h1>Modern dark retail with a sharper hero and cleaner product focus.</h1>
          <p className="hero-description">
            The landing experience now leans cinematic instead of crowded: deeper contrast,
            premium type, brighter calls to action, and a layout that lets the product stage own
            the first screen.
          </p>
          <p className="hero-microcopy">
            One lead silhouette. Three controlled release cards. A much more composed path from
            discovery to checkout.
          </p>

          <div className="hero-actions">
            <Link className="button button-solid" href={`/product/${featuredProduct.handle}`}>
              Shop the lead piece
            </Link>
            <Link className="button button-ghost" href="/collection">
              View collection
            </Link>
          </div>

          <div className="hero-ribbon">
            <span>Dark glass surfaces</span>
            <span>Editorial motion language</span>
            <span>Faster checkout framing</span>
          </div>

          <div className="hero-metrics" aria-label="Storefront highlights">
            <article className="hero-stat">
              <strong>03</strong>
              <span>live silhouettes merchandised with a tighter release rhythm</span>
            </article>
            <article className="hero-stat">
              <strong>24h</strong>
              <span>priority window for early-access messaging and launch cues</span>
            </article>
            <article className="hero-stat">
              <strong>01</strong>
              <span>shared dark visual system carried across every major route</span>
            </article>
          </div>

          <div className="hero-proof-grid">
            <article className="hero-proof-card">
              <span className="story-label">Lead product</span>
              <strong>{featuredProduct.name}</strong>
              <p>
                Built around {featuredProduct.materials[0].toLowerCase()} texture, restrained UI
                chrome, and stronger above-the-fold contrast.
              </p>
            </article>
            <article className="hero-proof-card">
              <span className="story-label">Release note</span>
              <strong>{leadNote.title}</strong>
              <p>{leadNote.description}</p>
            </article>
          </div>
        </div>

        <div className="hero-side-stack">
          <ProductStage />

          <div className="hero-panel">
            <div className="hero-panel-header">
              <div>
                <span className="story-label">Launch board</span>
                <strong>What changed in the new first impression</strong>
              </div>
              <span className="hero-panel-note">Live</span>
            </div>

            <div className="hero-queue">
              {products.map((product, index) => (
                <article key={product.id} className="hero-queue-item">
                  <span>0{index + 1}</span>
                  <div>
                    <strong>{product.name}</strong>
                    <p>
                      {product.status} / {product.materials[0]}
                    </p>
                  </div>
                  <em>{product.price}</em>
                </article>
              ))}
            </div>

            <div className="hero-mini-grid">
              <article className="hero-mini-card">
                <span className="story-label">Studio note</span>
                <p>
                  The homepage now lands with clearer hierarchy, darker contrast, and a more
                  premium release cadence.
                </p>
              </article>
              <article className="hero-mini-card">
                <span className="story-label">Next in view</span>
                <p>
                  {supportingProducts[0]?.name ?? featuredProduct.name} and{" "}
                  {supportingProducts[1]?.name ?? featuredProduct.name} now sit in a cleaner
                  supporting layout below the hero.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section-grid section-frame" id="collection">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">Collection</p>
            <h2>Three pieces, one darker and more deliberate release language.</h2>
            <p className="section-intro">
              The assortment stays narrow on purpose so every garment gets more room, more
              contrast, and a more premium visual rhythm inside the updated interface.
            </p>
          </div>
          <p className="section-aside">
            Each card now sits on a darker glass surface with stronger separation between product
            story, status, and action.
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
          <h2>A storefront shaped more like a launch deck than a default catalog.</h2>
          <p>
            The new direction pushes contrast, atmosphere, and hierarchy harder so the product
            visuals feel central and the commerce path feels simpler.
          </p>
          <div className="detail-quote">"Less interface noise, more garment presence."</div>
        </div>

        <div className="story-panel detail-panel-grid">
          <article className="detail-card">
            <span className="detail-number">01</span>
            <span className="story-label">Hierarchy</span>
            <p>
              Larger hero typography, cleaner groupings, and more intentional spacing create a
              stronger first-read sequence.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">02</span>
            <span className="story-label">Motion</span>
            <p>
              Hover states and glow accents now support depth quietly instead of washing the
              interface out.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">03</span>
            <span className="story-label">Commerce</span>
            <p>
              Collection, cart, checkout, and order routes inherit the same darker system so the
              whole storefront feels connected.
            </p>
          </article>
          <article className="detail-card">
            <span className="detail-number">04</span>
            <span className="story-label">Readability</span>
            <p>
              Surface contrast is higher, supporting copy scans faster, and primary actions stand
              out without overpowering the page.
            </p>
          </article>
        </div>
      </section>

      <section className="lookbook-section section-frame" id="journal">
        <div className="section-heading section-heading-row">
          <div>
            <p className="eyebrow">Journal</p>
            <h2>Responsive notes from the refreshed release system.</h2>
            <p className="section-intro">
              The darker layout flexes across desktop and mobile without losing the new, more
              cinematic storefront direction.
            </p>
          </div>
          <p className="section-aside">
            The goal is consistency of mood and hierarchy, not identical density on every screen.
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
            <h2>Reserve the next drop inside a cleaner, darker flow.</h2>
            <p>
              Join for launch timing, product notes, and early access when the next release goes
              live, now framed by the updated premium UI.
            </p>
            {waitlistSubmitted ? (
              <div className="success-banner">
                <span className="story-label">On the list</span>
                <p>
                  Your email has been saved for upcoming release notes and early-access timing.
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
