"use client";

import { useEffect, useRef } from "react";
import { GitFork, MessageSquareDot, TrendingDown, Lock, GitBranch, FileJson } from "lucide-react";

const features = [
  {
    icon: GitFork,
    title: "GitHub Action",
    description:
      "Add one workflow file. Every PR gets an inline drift report and can fail on blocking drift.",
    accent: "#6A9BB8",
    code: `- uses: driftmap/action@v1
  with:
    fail-on-drift: error`,
  },
  {
    icon: MessageSquareDot,
    title: "Slack Alerts with Diff",
    description:
      "Alerts include the exact diff inside Slack, so teams act immediately without opening a dashboard.",
    accent: "#B8923A",
    code: `❌ GET /orders/{id} — DRIFTED
  amount: number → "19.99"
  View → driftmap.dev/r/k82`,
  },
  {
    icon: TrendingDown,
    title: "Historical Drift Score",
    description:
      "Track drift score by endpoint over time and prove API quality is improving sprint over sprint.",
    accent: "#6A9BB8",
  },
  {
    icon: Lock,
    title: "AES-256-GCM Encryption",
    description:
      "Staging credentials are protected with AES-256-GCM and envelope encryption.",
    accent: "#4DA882",
  },
  {
    icon: GitBranch,
    title: "Severity Scoring",
    description:
      "Rank issues by severity so teams fix critical drift first.",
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
      "Support OpenAPI and Postman imports, even when teams do not maintain a full spec.",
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
      <p style={{ fontSize: "12px", color: "#8F99AA", lineHeight: 1.8, fontFamily: "'DM Mono', monospace" }}>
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
          color: "#9AA3B3",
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
            fontSize: "13px", color: "#8F99AA", maxWidth: "520px",
            margin: "0", lineHeight: 1.85, fontFamily: "'DM Mono', monospace", justifySelf: "end",
          }}>
            From ingestion to alerting, DriftMap closes the contract gap end to end.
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
