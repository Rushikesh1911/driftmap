"use client";

import { useEffect, useRef } from "react";
import { GitFork, MessageSquareDot, TrendingDown, Lock, GitBranch, FileJson } from "lucide-react";

const features = [
  {
    icon: GitFork,
    title: "GitHub Action",
    description:
      "Drop one YAML into your CI/CD pipeline. Every PR gets a drift comment inline. Fail builds on Error-level drift — before it ships.",
    accent: "#6A9BB8",
    code: `- uses: driftmap/action@v1
  with:
    fail-on-drift: error`,
  },
  {
    icon: MessageSquareDot,
    title: "Slack Alerts with Diff",
    description:
      "The alert shows the actual diff inside the Slack message — not a 'click here to view'. Engineers act on Slack instantly. They ignore dashboards.",
    accent: "#B8923A",
    code: `❌ GET /orders/{id} — DRIFTED
  amount: number → "19.99"
  View → driftmap.dev/r/k82`,
  },
  {
    icon: TrendingDown,
    title: "Historical Drift Score",
    description:
      "Drift score over time per endpoint. A team that went from score 80 to 5 after one month of DriftMap will never cancel — it's proof they can show their manager.",
    accent: "#6A9BB8",
  },
  {
    icon: Lock,
    title: "AES-256-GCM Encryption",
    description:
      "Your API keys for staging environments are stored with AES-256-GCM encryption + envelope encryption. Security page publicly documenting every approach.",
    accent: "#4DA882",
  },
  {
    icon: GitBranch,
    title: "Severity Scoring",
    description:
      "Not all drift is equal. Nullable violation = Warning. Type mismatch = Error. Undocumented field with PII = Critical. Know exactly what to fix first.",
    accent: "#B8923A",
    extras: [
      { label: "Info", color: "#6A9BB8" },
      { label: "Warning", color: "#B8923A" },
      { label: "Error", color: "#C0504A" },
      { label: "Critical", color: "#C05A7A" },
    ],
  },
  {
    icon: FileJson,
    title: "Postman + OpenAPI",
    description:
      "Upload OpenAPI YAML/JSON or import a Postman collection. Many teams don't have an OpenAPI spec — now they're your customers too.",
    accent: "#B8923A",
  },
];

function FeatureCard({ f, index }: { f: typeof features[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const Icon = f.icon;

  return (
    <div
      ref={ref}
      className="card"
      style={{
        padding: "28px",
        opacity: 0,
        transform: "translateY(24px)",
        transition: `opacity 0.5s ease ${index * 80}ms, transform 0.5s ease ${index * 80}ms`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background shimmer */}
      <div className="shimmer" style={{
        position: "absolute", inset: 0, pointerEvents: "none", borderRadius: "14px",
      }} />

      {/* Icon */}
      <div style={{
        width: "42px", height: "42px",
        background: `${f.accent}18`,
        border: `1px solid ${f.accent}30`,
        borderRadius: "10px",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "18px",
      }}>
        <Icon size={19} style={{ color: f.accent }} />
      </div>

      <h3 style={{ fontSize: "20px", fontWeight: 600, marginBottom: "10px", color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        {f.title}
      </h3>
      <p style={{ fontSize: "12px", color: "#6D7382", lineHeight: 1.8, fontFamily: "'DM Mono', monospace" }}>
        {f.description}
      </p>

      {/* Optional code snippet */}
      {f.code && (
        <div style={{
          marginTop: "18px",
          background: "#070809",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "8px",
          padding: "12px 14px",
          fontFamily: "var(--font-geist-mono), monospace",
          fontSize: "11.5px",
          lineHeight: 1.75,
          color: "#8A8F9E",
        }}>
          {f.code}
        </div>
      )}

      {/* Severity badges */}
      {f.extras && (
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "18px" }}>
          {f.extras.map((e) => (
            <span key={e.label} style={{
              fontSize: "11px", fontWeight: 700, letterSpacing: "0.5px",
              padding: "3px 10px", borderRadius: "4px",
              background: `${e.color}15`, color: e.color,
              border: `1px solid ${e.color}30`,
            }}>
              {e.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export default function FeaturesSection() {
  const headingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="features" className="section" style={{ padding: "132px 0" }}>
      <div className="container">
        <div
          ref={headingRef}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            alignItems: "end",
            gap: "24px",
            marginBottom: "72px",
            opacity: 0,
            transform: "translateY(20px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          <div style={{ textAlign: "left" }}>
            <div className="badge" style={{ marginBottom: "18px", display: "inline-flex", borderColor: "rgba(201,168,76,0.25)", background: "rgba(201,168,76,0.08)", color: "#C9A84C", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Features
            </div>
            <h2 style={{
              fontSize: "clamp(36px, 5.2vw, 58px)",
              fontWeight: 600,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              letterSpacing: "-0.03em",
              lineHeight: 1.08,
              marginBottom: "0",
              color: "#E8E3D8",
            }}>
              Everything you need to{" "}
              <span style={{ color: "#D0D5DF", fontStyle: "italic" }}>kill drift forever.</span>
            </h2>
          </div>
          <p style={{
            fontSize: "13px", color: "#6D7382", maxWidth: "520px",
            margin: "0", lineHeight: 1.85, fontFamily: "'DM Mono', monospace", justifySelf: "end",
          }}>
            From spec ingestion to Slack alert — DriftMap covers every inch of the gap.
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "20px",
        }}>
          {features.map((f, i) => (
            <FeatureCard key={f.title} f={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
