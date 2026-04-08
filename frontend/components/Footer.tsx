"use client";

import Link from "next/link";
import Image from "next/image";

const links = {
  Product: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Pricing", href: "#pricing" },
    { label: "Changelog", href: "/changelog" },
    { label: "Roadmap", href: "/roadmap" },
  ],
  Developers: [
    { label: "Documentation", href: "/docs" },
    { label: "GitHub Action", href: "https://github.com/Rushikesh1911" },
    { label: "CLI Reference", href: "/docs/cli" },
    { label: "OpenAPI Guide", href: "/docs/openapi" },
    { label: "Postman Guide", href: "/docs/postman" },
  ],
  Company: [
    { label: "Blog", href: "/blog" },
    { label: "Security", href: "/security" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Contact", href: "mailto:contact@driftmap.dev" },
  ],
};

export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid rgba(255,255,255,0.06)",
      background: "#080909",
      position: "relative",
      zIndex: 10,
    }}>
      {/* Top separator accent */}
      <div style={{
        position: "relative",
        height: "20px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}>
        <div style={{
          width: "min(760px, 92%)",
          height: "1px",
          background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 18%, rgba(255,255,255,0.16) 50%, rgba(255,255,255,0.1) 82%, transparent 100%)",
        }} />
        <div style={{
          position: "absolute",
          width: "6px",
          height: "6px",
          borderRadius: "999px",
          background: "#C9A84C",
          boxShadow: "0 0 12px rgba(201,168,76,0.3)",
        }} />
      </div>

      <div className="container" style={{ padding: "64px 24px 40px" }}>
        {/* Top row */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1.5fr repeat(3, 1fr)",
          gap: "48px",
          marginBottom: "56px",
        }}>
          {/* Brand */}
          <div>
            <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px", textDecoration: "none", marginBottom: "16px" }}>
              <div style={{
                width: "26px", height: "26px",
                borderRadius: "6px",
                overflow: "hidden",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "#0D0E11",
                border: "1px solid rgba(201,168,76,0.24)",
                boxShadow: "0 0 20px rgba(201,168,76,0.12)",
              }}>
                <Image src="/driftmap-logo.svg" alt="DriftMap logo" width={18} height={18} />
              </div>
              <span style={{ fontWeight: 600, fontSize: "18px", color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                Drift<span style={{ color: "#C9A84C" }}>Map</span>
              </span>
            </Link>
            <p style={{ fontSize: "12px", color: "#8F99AA", lineHeight: 1.9, maxWidth: "280px", fontFamily: "'DM Mono', monospace" }}>
              Continuously detect API spec drift before your customers do. Open source CLI.
              Powered by a deep diff engine.
            </p>
            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              {[
                { label: "Free tier", color: "#4DA882" },
                { label: "Open source", color: "#6A9BB8" },
              ].map((b) => (
                <span key={b.label} style={{
                  fontSize: "10px", fontWeight: 400, padding: "4px 10px",
                  letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace",
                  borderRadius: "4px", background: `${b.color}12`, color: b.color,
                  border: `1px solid ${b.color}25`,
                }}>
                  {b.label}
                </span>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([category, items]) => (
            <div key={category}>
              <h4 style={{
                fontSize: "10px", fontWeight: 400, letterSpacing: "0.12em",
                textTransform: "uppercase", color: "#778194", marginBottom: "18px", fontFamily: "'DM Mono', monospace",
              }}>
                {category}
              </h4>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "11px" }}>
                {items.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      style={{
                        fontSize: "12px", color: "#9AA3B3", fontFamily: "'DM Mono', monospace",
                        textDecoration: "none", transition: "color 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#C9A84C")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#9AA3B3")}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="divider" style={{ marginBottom: "28px" }} />

        {/* Bottom row */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          flexWrap: "wrap", gap: "12px",
        }}>
          <p style={{ fontSize: "11px", color: "#778194", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em" }}>
            © {new Date().getFullYear()} DriftMap. Built by{" "}
            <a href="https://rushixh.vercel.app" target="_blank" rel="noopener noreferrer"
              style={{ color: "#C9A84C", textDecoration: "none" }}>
              Rushikesh
            </a>
            . All rights reserved.
          </p>
          <div style={{ display: "flex", gap: "20px" }}>
            {["Privacy", "Terms", "Security"].map((l) => (
              <Link key={l} href={`/${l.toLowerCase()}`} style={{ fontSize: "11px", color: "#778194", textDecoration: "none", transition: "color 0.15s", fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#9AA3B3")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#778194")}>
                {l}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
