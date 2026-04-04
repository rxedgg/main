import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <p className="eyebrow">Synth Era</p>
        <h2>Sharper outerwear, darker presentation.</h2>
        <p>
          A focused release system for architectural cold-weather pieces, now framed with a
          more modern dark UI and a cleaner editorial cadence.
        </p>
      </div>

      <div className="footer-links" aria-label="Footer">
        <Link href="/collection">Collection</Link>
        <Link href="/support">Support</Link>
        <Link href="/checkout">Checkout</Link>
        <Link href="/login">Admin Login</Link>
      </div>

      <div className="footer-meta">
        <span className="footer-badge">Limited drops</span>
        <span className="footer-badge">Editorial product pages</span>
        <p>&copy; {new Date().getFullYear()} Synth Era</p>
      </div>
    </footer>
  );
}
