import Link from "next/link";
import { notFound } from "next/navigation";
import { addToCartAction } from "@/app/actions";
import { ProductMedia } from "@/components/product-media";
import { getProductByHandle } from "@/data/store";

type ProductPageProps = {
  params: Promise<{ handle: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  return (
    <main className="inner-page">
      <section className="product-detail">
        <div className={`product-visual product-visual-frame accent-${product.accent}`}>
          <ProductMedia product={product} priority showGallery />
          <div className="product-visual-note">
            <span>{product.collection}</span>
            <strong>{product.status}</strong>
          </div>
          <div className="product-visual-chip visual-chip-top">Structured shell</div>
          <div className="product-visual-chip visual-chip-bottom">Quiet finish</div>
        </div>

        <div className={`product-content page-hero-panel accent-${product.accent}`}>
          <div className="page-kicker-row">
            <p className="eyebrow">{product.collection}</p>
            <span className="status-pill">{product.status}</span>
          </div>
          <h1>{product.name}</h1>
          <div className="product-meta">
            <span className="product-price-display">{product.price}</span>
            <span className="glass-meta-copy">Limited release</span>
          </div>
          <p className="page-intro">{product.description}</p>

          <div className="product-stack">
            <form action={addToCartAction} className="info-card purchase-card">
              <span className="story-label">
                {product.status === "Sold Out" ? "Unavailable" : "Add to cart"}
              </span>
              <input type="hidden" name="productHandle" value={product.handle} />
              <label>
                Size
                <select
                  name="size"
                  defaultValue={product.sizes[0]}
                  disabled={product.status === "Sold Out"}
                >
                  {product.sizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  max="5"
                  defaultValue="1"
                  disabled={product.status === "Sold Out"}
                />
              </label>
              <button
                className="button button-solid checkout-button"
                type="submit"
                disabled={product.status === "Sold Out"}
              >
                {product.status === "Sold Out" ? "Sold out" : "Add to cart"}
              </button>
            </form>

            <section className="info-card">
              <span className="story-label">Available sizes</span>
              <div className="size-row">
                {product.sizes.map((size) => (
                  <span key={size} className="size-pill">
                    {size}
                  </span>
                ))}
              </div>
            </section>

            <section className="info-card">
              <span className="story-label">Materials</span>
              <ul className="detail-list">
                {product.materials.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="info-card">
              <span className="story-label">Care</span>
              <ul className="detail-list">
                {product.care.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <div className="hero-actions">
            <Link className="button button-solid" href="/cart">
              View cart
            </Link>
            <Link className="button button-ghost" href="/collection">
              Back to collection
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
