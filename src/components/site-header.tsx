"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Collection" },
  { href: "/#journal", label: "Journal" },
  { href: "/support", label: "Support" }
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActiveLink = (href: string) => {
    if (href.startsWith("/#")) {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/">
          <span className="brand-mark" />
          <span className="brand-stack">
            <span className="brand-copy">SYNTH ERA</span>
            <span className="brand-note">Cold-city outerwear system</span>
          </span>
        </Link>

        <button
          className={`menu-toggle ${open ? "is-open" : ""}`.trim()}
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="menu-toggle-line" />
          <span className="menu-toggle-line" />
          <span className="menu-toggle-line" />
        </button>

        <nav
          id="site-nav"
          className={`site-nav ${open ? "is-open" : ""}`.trim()}
          aria-label="Primary"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={isActiveLink(item.href) ? "is-active" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link className="button button-ghost desktop-auth-link" href="/login">
            Login / Sign up
          </Link>
          <Link className="button button-outline desktop-preorder" href="/collection">
            Shop Drop 01
          </Link>
        </div>
      </header>

      <div className={`mobile-nav-shell ${open ? "is-open" : ""}`.trim()}>
        <button
          className="mobile-nav-backdrop"
          type="button"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
        <div className="mobile-nav-panel">
          <div className="mobile-nav-header">
            <span className="status-pill">Navigation</span>
            <button className="button button-ghost" type="button" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>

          <div className="mobile-nav-links">
            {navItems.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                className={isActiveLink(item.href) ? "is-active" : undefined}
                onClick={() => setOpen(false)}
                style={{ animationDelay: `${index * 60}ms` }}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/login" onClick={() => setOpen(false)}>
              Admin Login
            </Link>
          </div>

          <Link
            className="button button-solid mobile-nav-cta"
            href="/collection"
            onClick={() => setOpen(false)}
          >
            Shop Drop 01
          </Link>
        </div>
      </div>
    </>
  );
}
