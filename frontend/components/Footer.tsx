"use client";

import Link from "next/link";

const linkGroups = {
  Product: [
    { label: "Demo", href: "#demo" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
  ],
  Developers: [
    { label: "Documentation", href: "/docs" },
    { label: "CLI reference", href: "/docs/cli" },
    { label: "GitHub Action", href: "/docs/ci" },
  ],
  Updates: [
    { label: "Changelog", href: "/changelog" },
    { label: "API docs", href: "/docs/api" },
    { label: "Security", href: "/security" },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[rgba(7,10,14,0.7)]">
      <div className="container grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <p className="font-mono text-base text-slate-100">DriftMap</p>
          <p className="max-w-sm text-sm leading-7 text-slate-400">
            Contract drift detection for API teams shipping with CLI, CI gates, and a monitoring dashboard.
          </p>
          <div className="flex flex-wrap gap-2">
            {[
              "OpenAPI",
              "Postman",
              "GitHub Actions",
              "Email alerts",
              "Slack",
            ].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/12 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-300"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {Object.entries(linkGroups).map(([group, links]) => (
          <div key={group} className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">{group}</p>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-slate-300 transition hover:text-cyan-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container flex flex-wrap items-center justify-between gap-3 py-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DriftMap. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition hover:text-slate-300">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-slate-300">
              Terms
            </Link>
            <a href="mailto:contact@driftmap.dev" className="transition hover:text-slate-300">
              Contact
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
