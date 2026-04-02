import { ProductMedia } from "@/components/product-media";
import { TrackedLink } from "@/components/tracked-link";
import { getProducts } from "@/data/store";

export default async function CollectionPage() {
  const products = await getProducts();
  return (
    <main className="inner-page">
      <section className="page-hero page-hero-panel">
        <div className="page-kicker-row">
          <p className="eyebrow">Collection</p>
          <span className="status-pill">Curated Drops</span>
        </div>
        <h1>Current Drops</h1>
        <p className="page-intro">
          A focused lineup of outerwear silhouettes built around sharp structure, premium
          finish, and limited release energy.
        </p>
        <div className="hero-ribbon">
          <span>Focused assortment</span>
          <span>Controlled release</span>
          <span>Quiet presentation</span>
        </div>
      </section>

      <section className="product-grid">
        {products.map((product) => (
          <article key={product.id} className={`product-card accent-${product.accent}`}>
            <div className={`product-visual-frame accent-${product.accent}`}>
              <ProductMedia product={product} />
              <div className="product-visual-note">
                <span>{product.collection}</span>
                <strong>{product.status}</strong>
              </div>
            </div>
            <div className="product-card-copy">
              <div className="product-card-topline">
                <span>{product.collection}</span>
                <strong>{product.status}</strong>
              </div>
              <h2>{product.name}</h2>
              <p>{product.summary}</p>
              <div className="product-card-footer">
                <span className="status-pill">{product.price}</span>
                <TrackedLink
                  className="text-link"
                  href={`/product/${product.handle}`}
                  eventName="product_click"
                  payload={{ productHandle: product.handle, source: "collection_page" }}
                >
                  View product
                </TrackedLink>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
