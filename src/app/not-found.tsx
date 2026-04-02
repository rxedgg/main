import Link from "next/link";

export default function NotFound() {
  return (
    <main className="inner-page">
      <section className="page-hero page-hero-panel not-found-shell">
        <span className="not-found-code">404</span>
        <p className="eyebrow">Page not found</p>
        <h1>This frame drifted out of the collection.</h1>
        <p className="page-intro">
          The page you were looking for is no longer in view. Jump back to the storefront,
          browse the current drop, or reach support if you followed an outdated order link.
        </p>
        <div className="hero-actions">
          <Link className="button button-solid" href="/">
            Back home
          </Link>
          <Link className="button button-ghost" href="/collection">
            View collection
          </Link>
          <Link className="button button-ghost" href="/support">
            Contact support
          </Link>
        </div>
      </section>
    </main>
  );
}
