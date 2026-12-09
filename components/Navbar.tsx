"use client";

import { useState } from "react";

const links = [
  { label: "How it works", href: "#how" },
  { label: "Roadmap", href: "#explorer" },
  { label: "Websites", href: "#sites" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="nav-inner">
        <a className="logo" href="#top" onClick={() => setMenuOpen(false)}>
          Dev<span>Hub</span>
        </a>
        <button
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="menu-btn"
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
        </button>
        <nav
          aria-label="Main navigation"
          className={`nav-links${menuOpen ? " open" : ""}`}
          id="primary-navigation"
        >
          {links.map((link) => (
            <a
              href={link.href}
              key={link.href}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
