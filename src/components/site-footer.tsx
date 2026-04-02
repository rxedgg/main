import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <p className="eyebrow">Synth Era</p>
        <h2>Sharper outerwear, quieter storefront.</h2>
        <p>
          A small release system for architectural cold-weather pieces, presented with more
          restraint and more atmosphere.
        </p>
      </div>

      <div className="footer-links" aria-label="Footer">
        <Link href="/collection">Collection</Link>
        <Link href="/support">Support</Link>
        <Link href="/checkout">Checkout</Link>
        <Link href="/admin">Admin</Link>
      </div>

      <div className="footer-meta">
        <span className="footer-badge">Limited drops</span>
        <span className="footer-badge">Editorial product pages</span>
        <p>&copy; {new Date().getFullYear()} Synth Era</p>
      </div>
    </footer>
  );
}
