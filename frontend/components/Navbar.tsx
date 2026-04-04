"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, ArrowRight } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/docs" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        transition: "all 0.3s ease",
        background: scrolled
          ? "rgba(8, 9, 9, 0.86)"
          : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        WebkitBackdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(201,168,76,0.15)" : "1px solid transparent",
      }}
    >
      <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px" }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
          <div style={{
            width: "32px", height: "32px",
            borderRadius: "7px",
            overflow: "hidden",
            border: "1px solid rgba(201,168,76,0.24)",
            boxShadow: "0 0 20px rgba(201,168,76,0.14)",
            background: "#0D0E11",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Image src="/driftmap-logo.svg" alt="DriftMap logo" width={24} height={24} />
          </div>
          <span style={{ fontWeight: 600, fontSize: "18px", letterSpacing: "-0.02em", color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
            Drift<span style={{ color: "#C9A84C" }}>Map</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav style={{ display: "flex", alignItems: "center", gap: "2px" }} className="hidden md:flex">
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              style={{
                color: "#9AA3B3",
                textDecoration: "none",
                padding: "6px 14px",
                borderRadius: "7px",
                fontSize: "12px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontFamily: "'DM Mono', monospace",
                fontWeight: 400,
                transition: "color 0.2s, background 0.2s",
              }}
              onMouseEnter={e => {
                (e.target as HTMLElement).style.color = "#C9A84C";
                (e.target as HTMLElement).style.background = "rgba(201,168,76,0.08)";
              }}
              onMouseLeave={e => {
                (e.target as HTMLElement).style.color = "#9AA3B3";
                (e.target as HTMLElement).style.background = "transparent";
              }}
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Link
            href="/auth/sign-in"
            className="hidden md:inline-flex"
            style={{ color: "#9AA3B3", textDecoration: "none", fontSize: "12px", fontWeight: 400, padding: "6px 14px", transition: "color 0.2s", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#C9A84C")}
            onMouseLeave={e => (e.currentTarget.style.color = "#9AA3B3")}
          >
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              padding: "9px 16px",
              fontSize: "11px",
              fontFamily: "'DM Mono', monospace",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              textDecoration: "none",
              borderRadius: "6px",
              color: "#0A0B0D",
              background: "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)",
              boxShadow: "0 0 20px rgba(201,168,76,0.25)",
            }}
          >
            Get started
            <ArrowRight size={12} />
          </Link>

          {/* Mobile toggle */}
          <button
            className="md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            style={{ background: "none", border: "none", color: "#9AA3B3", cursor: "pointer", padding: "4px" }}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          background: "rgba(10, 11, 13, 0.98)",
          borderTop: "1px solid rgba(201,168,76,0.12)",
          padding: "16px 24px 24px",
          backdropFilter: "blur(20px)",
        }}>
          {navLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: "block",
                color: "#9AA3B3",
                textDecoration: "none",
                padding: "12px 0",
                fontSize: "12px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontFamily: "'DM Mono', monospace",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {l.label}
            </a>
          ))}
          <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
            <Link href="/auth/sign-in" style={{ flex: 1, textAlign: "center", padding: "10px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "6px", color: "#E8E3D8", textDecoration: "none", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace" }}>
              Sign in
            </Link>
            <Link href="/auth/sign-up" style={{ flex: 1, textAlign: "center", padding: "10px", textDecoration: "none", fontSize: "11px", borderRadius: "6px", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'DM Mono', monospace", color: "#0A0B0D", background: "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)" }}>
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
