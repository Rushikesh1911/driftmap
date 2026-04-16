"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Integrations", href: "#integrations" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Changelog", href: "/changelog" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-transparent transition-colors",
        scrolled && "border-white/10 bg-[var(--bg)]/90 backdrop-blur",
      )}
    >
      <div className="container flex h-16 items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 no-underline">
          <span className="font-mono text-base tracking-tight text-slate-100">DriftMap</span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="rounded-md px-2.5 py-2 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-400 transition hover:bg-white/5 hover:text-slate-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/auth/sign-in"
            className="hidden rounded-md px-3 py-2 font-mono text-xs uppercase tracking-[0.08em] text-slate-400 transition hover:text-slate-200 sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/auth/sign-up"
            className="inline-flex items-center gap-2 rounded-md border border-cyan-300/40 bg-cyan-300 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-slate-950 transition hover:bg-cyan-200"
          >
            Get started
            <ArrowRight size={12} />
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            className="inline-flex rounded-md p-2 text-slate-300 lg:hidden"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div className="border-t border-white/10 bg-[var(--bg)] lg:hidden">
          <div className="container flex flex-col py-3">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="border-b border-white/10 px-1 py-3 font-mono text-xs uppercase tracking-[0.08em] text-slate-400 last:border-b-0"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/auth/sign-in"
              className="mt-3 rounded-md border border-white/15 px-3 py-2 text-center font-mono text-xs uppercase tracking-[0.08em] text-slate-200"
              onClick={() => setMenuOpen(false)}
            >
              Sign in
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
