"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, GitMerge, ShieldOff, Clock } from "lucide-react";

const driftTypes = [
  {
    icon: GitMerge,
    label: "Undocumented Fields",
    severity: "warn",
    severityLabel: "Warning",
    description:
      "The live API returns user.internal_id in every response — it's nowhere in the OpenAPI spec. Consumers start using it. You remove it in v2. Chaos.",
    example: {
      spec:  "— (not in spec)",
      live:  'internal_ref: "usr_k82f"',
      badge: "UNDOCUMENTED",
    },
    color: "#B8923A",
    glow: "rgba(184, 146, 58, 0.08)",
  },
  {
    icon: AlertTriangle,
    label: "Type Mismatches",
    severity: "err",
    severityLabel: "Error",
    description:
      'Spec says price: number. Live API returns price: "19.99" (a string). Every consumer\'s type checker silently breaks.',
    example: {
      spec:  "amount: number",
      live:  'amount: "19.99"',
      badge: "TYPE MISMATCH",
    },
    color: "#C0504A",
    glow: "rgba(192, 80, 74, 0.08)",
  },
  {
    icon: ShieldOff,
    label: "Nullable Violations",
    severity: "err",
    severityLabel: "Error",
    description:
      "Spec marks address.city as required. Live responses return null for international users. SDK crashes in production.",
    example: {
      spec:  "user_id: string (required)",
      live:  "user_id: null",
      badge: "NULLABLE VIOLATION",
    },
    color: "#C0504A",
    glow: "rgba(192, 80, 74, 0.08)",
  },
  {
    icon: Clock,
    label: "Deprecated Fields Still Alive",
    severity: "warn",
    severityLabel: "Warning",
    description:
      "You marked legacy_token as deprecated 6 months ago. It still appears in 100% of responses. Consumers depend on it and now you can't remove it.",
    example: {
      spec:  "legacy_token  (deprecated)",
      live:  'legacy_token: "tok_abc123"',
      badge: "DEPRECATED ALIVE",
    },
    color: "#B8923A",
    glow: "rgba(184, 146, 58, 0.08)",
  },
];

function DriftCard({ dt, index }: { dt: typeof driftTypes[0]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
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

  const Icon = dt.icon;

  return (
    <div
      ref={cardRef}
      className="card"
      style={{
        padding: "28px",
        opacity: 0,
        transform: "translateY(24px)",
        transition: `opacity 0.5s ease ${index * 100}ms, transform 0.5s ease ${index * 100}ms, border-color 0.25s ease, box-shadow 0.25s ease`,
        background: `linear-gradient(145deg, #0D0E11, ${dt.glow})`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top accent line */}
      <div style={{
        position: "absolute", top: 0, left: "28px", right: "28px",
        height: "1px",
        background: `linear-gradient(90deg, transparent, ${dt.color}, transparent)`,
        opacity: 0.4,
      }} />

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
        <div style={{
          width: "38px", height: "38px",
          background: `${dt.glow}`,
          border: `1px solid ${dt.color}22`,
          borderRadius: "9px",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon size={18} style={{ color: dt.color }} />
        </div>
        <span style={{
          fontSize: "10.5px",
          fontWeight: 700,
          letterSpacing: "0.8px",
          color: dt.color,
          background: `${dt.glow}`,
          border: `1px solid ${dt.color}33`,
          borderRadius: "4px",
          padding: "3px 8px",
          textTransform: "uppercase",
        }}>
          {dt.severityLabel}
        </span>
      </div>

      <h3 style={{ fontSize: "20px", fontWeight: 600, color: "#E8E3D8", marginBottom: "10px", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
        {dt.label}
      </h3>
      <p style={{ fontSize: "12px", color: "#6D7382", lineHeight: 1.8, marginBottom: "20px", fontFamily: "'DM Mono', monospace" }}>
        {dt.description}
      </p>

      {/* Code diff */}
      <div style={{
        background: "#070809",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "8px",
        padding: "14px 16px",
        fontFamily: "var(--font-geist-mono), monospace",
        fontSize: "12px",
        lineHeight: "1.8",
      }}>
        <div style={{ display: "flex", gap: "8px", color: "#4A5162" }}>
          <span style={{ userSelect: "none" }}>spec</span>
          <span style={{ color: "#4A5162" }}>→</span>
          <span style={{ color: "#8A8F9E" }}>{dt.example.spec}</span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <span style={{ color: "#4A5162", userSelect: "none" }}>live</span>
          <span style={{ color: "#4A5162" }}>→</span>
          <span style={{ color: dt.color }}>{dt.example.live}</span>
          <span style={{
            marginLeft: "auto",
            fontSize: "10px",
            fontWeight: 700,
            letterSpacing: "0.5px",
            color: dt.color,
            background: `${dt.glow}`,
            borderRadius: "3px",
            padding: "2px 6px",
            whiteSpace: "nowrap",
          }}>
            {dt.example.badge}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DriftTypesSection() {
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
    <section id="problem" className="section" style={{ padding: "132px 0" }}>
      <div className="container">
        {/* Heading */}
        <div
          ref={headingRef}
          style={{
            textAlign: "center",
            marginBottom: "64px",
            opacity: 0,
            transform: "translateY(20px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          <div className="badge" style={{ marginBottom: "20px", display: "inline-flex", borderColor: "rgba(201,168,76,0.25)", background: "rgba(201,168,76,0.08)", color: "#C9A84C", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
            The Problem
          </div>
          <h2 style={{
            fontSize: "clamp(36px, 5.2vw, 58px)",
            fontWeight: 600,
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            letterSpacing: "-0.03em",
            lineHeight: 1.1,
            marginBottom: "16px",
            color: "#E8E3D8",
          }}>
            4 types of drift.{" "}
            <span style={{ color: "#D0D5DF", fontStyle: "italic" }}>All invisible.</span>
          </h2>
          <p style={{
            fontSize: "13px",
            color: "#6D7382",
            maxWidth: "520px",
            margin: "0 auto",
            lineHeight: 1.85,
            fontFamily: "'DM Mono', monospace",
          }}>
            API documentation is a contract between you and your users.
            When that contract quietly breaks, customers feel it first.
          </p>
        </div>

        {/* Grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}>
          {driftTypes.map((dt, i) => (
            <DriftCard key={dt.label} dt={dt} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
