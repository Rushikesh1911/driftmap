"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Copy, Check } from "lucide-react";

/* ─── GitHub Icon ─── */
function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

type DriftStatus = "ok" | "error" | "warn";

const DEMO_DRIFT_ROWS = [
  { field: "id", spec: "string", live: "string", status: "ok", badge: "MATCH" },
  { field: "amount", spec: "number", live: '"19.99"', status: "error", badge: "TYPE MISMATCH" },
  { field: "internal_ref", spec: "—", live: '"usr_k82f"', status: "warn", badge: "UNDOCUMENTED" },
  { field: "user_id", spec: "required", live: "null", status: "error", badge: "NULL VIOLATION" },
] as const;

function HeroImpactDemo() {
  const [visibleRows, setVisibleRows] = useState(0);
  const [cycleDone, setCycleDone] = useState(false);
  const [runId, setRunId] = useState(0);

  useEffect(() => {
    setVisibleRows(0);
    setCycleDone(false);

    const timers: ReturnType<typeof setTimeout>[] = [];
    DEMO_DRIFT_ROWS.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setVisibleRows(i + 1);
          if (i === DEMO_DRIFT_ROWS.length - 1) {
            setCycleDone(true);
          }
        }, 380 + i * 220)
      );
    });

    return () => timers.forEach(clearTimeout);
  }, [runId]);

  useEffect(() => {
    if (!cycleDone) return;
    const t = setTimeout(() => setRunId((value) => value + 1), 2600);
    return () => clearTimeout(t);
  }, [cycleDone]);

  const statusColors: Record<DriftStatus, string> = {
    ok: "#4DA882",
    error: "#E25757",
    warn: "#B8923A",
  };

  return (
    <div style={{
      background: "#0A0B0D",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 18px 50px rgba(0,0,0,0.45), 0 0 40px rgba(201,168,76,0.06)",
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
        padding: "14px 18px",
        background: "#0E1014",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#383B43" }} />
            <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#383B43" }} />
            <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#383B43" }} />
          </div>
          <span style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.06em",
            color: "#7A8494",
            textTransform: "uppercase",
          }}>
            Drift Report • GET /api/v1/orders/&#123;id&#125;
          </span>
        </div>
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "10px",
          letterSpacing: "0.06em",
          color: "#4DA882",
          border: "1px solid rgba(77,168,130,0.3)",
          background: "rgba(77,168,130,0.12)",
          borderRadius: "999px",
          padding: "4px 8px",
          textTransform: "uppercase",
        }}>
          Live check passed
        </span>
      </div>

      <div style={{ padding: "18px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gap: "12px",
          marginBottom: "14px",
        }}>
          <div style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            background: "rgba(255,255,255,0.02)",
            padding: "11px 12px",
          }}>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              color: "#9AA3B3",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "8px",
            }}>OpenAPI Contract</div>
            <pre style={{ fontSize: "11px", color: "#B3BAC8", lineHeight: 1.7, fontFamily: "'IBM Plex Mono', monospace" }}>{`id: string\namount: number\nuser_id: string (required)`}</pre>
          </div>

          <div style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "8px",
            background: "rgba(255,255,255,0.02)",
            padding: "11px 12px",
          }}>
            <div style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              color: "#9AA3B3",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              marginBottom: "8px",
            }}>Live Response</div>
            <pre style={{ fontSize: "11px", color: "#E8E3D8", lineHeight: 1.7, fontFamily: "'IBM Plex Mono', monospace" }}>{`id: "ord_392"\namount: "19.99"\ninternal_ref: "usr_k82f"\nuser_id: null`}</pre>
          </div>
        </div>

        <div style={{
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: "8px",
          overflow: "hidden",
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr 1fr 1fr",
            background: "rgba(255,255,255,0.05)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}>
            {["Field", "Spec", "Live", "Status"].map((header) => (
              <div key={header} style={{
                padding: "9px 10px",
                fontFamily: "'DM Mono', monospace",
                fontSize: "10px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#697284",
              }}>{header}</div>
            ))}
          </div>

          {DEMO_DRIFT_ROWS.slice(0, visibleRows).map((row, i) => {
            const color = statusColors[row.status];
            const neutralRow = i % 2 === 0 ? "rgba(255,255,255,0.015)" : "rgba(255,255,255,0.03)";
            const rowBackground =
              row.status === "ok"
                ? neutralRow
                : row.status === "error"
                  ? `rgba(226,87,87,${i % 2 === 0 ? "0.14" : "0.18"})`
                  : `rgba(184,146,58,${i % 2 === 0 ? "0.12" : "0.16"})`;

            return (
              <div key={row.field} style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr 1fr 1fr",
                borderBottom: i < visibleRows - 1 ? "1px solid rgba(255,255,255,0.09)" : "none",
                opacity: 1,
                background: rowBackground,
                transition: "background 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease",
                cursor: "default",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateX(2px)";
                e.currentTarget.style.background = row.status === "ok" ? "rgba(255,255,255,0.06)" : `${color}24`;
                e.currentTarget.style.boxShadow = "inset 2px 0 0 rgba(255,255,255,0.2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateX(0)";
                e.currentTarget.style.background = rowBackground;
                e.currentTarget.style.boxShadow = "none";
              }}>
                <div style={{ padding: "10px", color: "#D7DCE6", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px" }}>{row.field}</div>
                <div style={{ padding: "10px", color: "#98A1B1", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px" }}>{row.spec}</div>
                <div style={{ padding: "10px", color: row.status === "ok" ? "#D7DCE6" : color, fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px" }}>{row.live}</div>
                <div style={{ padding: "10px" }}>
                  <span style={{
                    fontFamily: "'DM Mono', monospace",
                    fontSize: "10px",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color,
                    border: `1px solid ${color}33`,
                    background: `${color}14`,
                    borderRadius: "999px",
                    padding: "3px 7px",
                  }}>{row.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap",
        padding: "12px 18px",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        background: "rgba(255,255,255,0.01)",
      }}>
        <span style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "10.5px",
          color: "#7A8494",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}>Drift Score 72 / 100 • High Risk</span>
        <a href="/auth/sign-up" style={{
          fontFamily: "'DM Mono', monospace",
          fontSize: "10.5px",
          color: "#C9A84C",
          textDecoration: "none",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}>Fix before deploy →</a>
      </div>
    </div>
  );
}

/* ─── Stat Pill ─── */
function StatPill({ value, label }: { value: string; label: string }) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      padding: "14px 24px",
      background: "rgba(255,255,255,0.02)",
      border: "1px solid rgba(255,255,255,0.06)",
      borderRadius: "8px",
    }}>
      <span style={{
        fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
        fontSize: "22px", fontWeight: 600,
        color: "#E8E3D8",
        letterSpacing: "-0.02em",
        lineHeight: 1,
      }}>{value}</span>
      <span style={{
        fontFamily: "'DM Mono', monospace",
        fontSize: "10px", fontWeight: 400,
        color: "#778194",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        marginTop: "5px",
      }}>{label}</span>
    </div>
  );
}

/* ─── Hero ─── */
export default function HeroSection() {
  const frameworkCommands = {
    "Next.js": "npx driftmap init --framework nextjs",
    "Node.js": "npx driftmap init --framework node",
    "Express": "npx driftmap init --framework express",
  } as const;

  type FrameworkKey = keyof typeof frameworkCommands;

  const [mounted, setMounted] = useState(false);
  const [framework, setFramework] = useState<FrameworkKey>("Next.js");
  const [copied, setCopied] = useState(false);

  useEffect(() => { const t = setTimeout(() => setMounted(true), 60); return () => clearTimeout(t); }, []);

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(frameworkCommands[framework]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=DM+Mono:wght@300;400&family=IBM+Plex+Mono:wght@400&display=swap');

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes drift-orb {
          0%, 100% { transform: translate(-50%, -55%) scale(1); }
          50%       { transform: translate(-50%, -48%) scale(1.06); }
        }

        .hero-fade { opacity: 0; animation: fadeUp 0.9s cubic-bezier(.22,1,.36,1) forwards; }
        .hero-delay-1 { animation-delay: 0.08s; }
        .hero-delay-2 { animation-delay: 0.18s; }
        .hero-delay-3 { animation-delay: 0.28s; }
        .hero-delay-4 { animation-delay: 0.42s; }
        .hero-delay-5 { animation-delay: 0.56s; }
        .hero-delay-6 { animation-delay: 0.70s; }

        .gold-shimmer {
          background: linear-gradient(
            120deg,
            #9B7A2A 0%, #C9A84C 30%, #E8D48A 50%, #C9A84C 70%, #9B7A2A 100%
          );
          background-size: 200% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 5s linear infinite;
        }

        .btn-gold {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 16px 34px;
          background: linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%);
          color: #0A0B0D;
          font-family: 'DM Mono', monospace;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.2s;
          box-shadow: 0 12px 30px rgba(201,168,76,0.28), inset 0 1px 0 rgba(255,255,255,0.22);
        }
        .btn-gold:hover { opacity: 0.88; transform: translateY(-1px); }

        .btn-outline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 13px 28px;
          background: transparent;
          color: #9AA3B3;
          font-family: 'DM Mono', monospace;
          font-size: 13px;
          font-weight: 400;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 6px;
          border: 1px solid rgba(255,255,255,0.09);
          cursor: pointer;
          transition: border-color 0.2s, color 0.2s, transform 0.2s;
        }
        .btn-outline:hover { border-color: rgba(201,168,76,0.35); color: #C9A84C; transform: translateY(-1px); }

        .badge-pill {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px 6px 10px;
          background: rgba(201,168,76,0.07);
          border: 1px solid rgba(201,168,76,0.2);
          border-radius: 100px;
          font-family: 'DM Mono', monospace;
          font-size: 11px;
          color: #C9A84C;
          letter-spacing: 0.05em;
          text-decoration: none;
          cursor: pointer;
          transition: background 0.2s, border-color 0.2s;
        }
        .badge-pill:hover { background: rgba(201,168,76,0.12); border-color: rgba(201,168,76,0.35); }

        .rule-line {
          width: 40px; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(201,168,76,0.4), transparent);
        }
      `}</style>

      <section style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingTop: "132px",
        paddingBottom: "128px",
        position: "relative",
        overflow: "hidden",
        background: "#080909",
      }}>

        {/* ── Background ── */}
        {/* Grain overlay */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.045'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          backgroundSize: "200px",
          opacity: 0.6,
        }} />

        {/* Fine grid */}
        <div style={{
          position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none",
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 40%, black 20%, transparent 80%)",
        }} />

        {/* Gold orb */}
        <div style={{
          position: "absolute", zIndex: 0, pointerEvents: "none",
          width: "800px", height: "500px",
          top: "50%", left: "50%",
          transform: "translate(-50%, -55%)",
          background: "radial-gradient(ellipse at center, rgba(201,168,76,0.07) 0%, transparent 65%)",
          animation: "drift-orb 12s ease-in-out infinite",
        }} />

        {/* ── Content ── */}
        <div style={{
          position: "relative", zIndex: 5,
          width: "100%", maxWidth: "900px",
          margin: "0 auto",
          padding: "0 24px",
          textAlign: "center",
          opacity: mounted ? 1 : 0,
          transition: "opacity 0.3s",
        }}>

          {/* Badge */}
          <div className="hero-fade hero-delay-1" style={{ display: "flex", justifyContent: "center", marginBottom: "36px" }}>
            <a
              href="https://github.com/Rushikesh1911/driftmap"
              target="_blank"
              rel="noopener noreferrer"
              className="badge-pill"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <circle cx="5" cy="5" r="4" fill="#C9A84C" opacity="0.9" />
                <circle cx="5" cy="5" r="2.5" fill="#C9A84C" />
              </svg>
              Open Source CLI — live on GitHub
              <ArrowUpRight size={11} strokeWidth={1.5} />
            </a>
          </div>

          {/* Eyebrow */}
          <div className="hero-fade hero-delay-1" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "12px",
            marginBottom: "22px",
          }}>
            <div className="rule-line" />
            <span style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "11px",
              color: "#6E7788",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}>API Spec Drift Detection</span>
            <div className="rule-line" />
          </div>

          {/* Headline */}
          <h1 className="hero-fade hero-delay-2" style={{
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "clamp(60px, 9.5vw, 110px)",
            fontWeight: 500,
            lineHeight: 0.98,
            letterSpacing: "-0.025em",
            margin: "0 auto 12px",
            maxWidth: "900px",
          }}>
            <span style={{ color: "#F1EEE6", display: "block" }}>Stop API drift</span>
            <em className="gold-shimmer" style={{ display: "block", fontStyle: "italic", marginTop: "0.06em" }}>before it ships.</em>
            <span style={{ color: "#D6DAE3", display: "block" }}>Before users find it.</span>
          </h1>

          {/* Sub */}
          <p className="hero-fade hero-delay-3" style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "clamp(13px, 1.6vw, 16px)",
            color: "#919BAD",
            lineHeight: 1.9,
            maxWidth: "560px",
            margin: "34px auto 0",
            fontWeight: 300,
          }}>
            Connect your OpenAPI spec and staging URL. DriftMap checks real responses,
            flags drift, and sends actionable diffs to Slack and GitHub in minutes.
          </p>

          {/* CTAs */}
          <div className="hero-fade hero-delay-4" style={{
            display: "flex",
            gap: "10px",
            justifyContent: "center",
            marginTop: "52px",
            flexWrap: "wrap",
          }}>
            <Link href="/auth/sign-up" className="btn-gold">
              Start for free
              <ArrowRight size={13} strokeWidth={1.5} />
            </Link>
            <a
              href="https://github.com/Rushikesh1911/driftmap"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline"
            >
              <GithubIcon size={13} />
              View on GitHub
            </a>
          </div>

          <div className="hero-fade hero-delay-4" style={{
            marginTop: "20px",
            maxWidth: "720px",
            marginLeft: "auto",
            marginRight: "auto",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "10px",
            background: "rgba(10,11,13,0.72)",
            boxShadow: "0 14px 40px rgba(0,0,0,0.38), 0 0 26px rgba(201,168,76,0.08)",
            padding: "12px",
          }}>
            <div style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "10px",
            }}>
              <span style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: "10px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#8F99AA",
              }}>
                Quick Start
              </span>
              <span style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: "10px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#778194",
              }}>
                One command setup
              </span>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              marginBottom: "10px",
              flexWrap: "wrap",
            }}>
              {(Object.keys(frameworkCommands) as FrameworkKey[]).map((item) => {
                const active = framework === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      setFramework(item);
                      setCopied(false);
                    }}
                    style={{
                      padding: "6px 10px",
                      borderRadius: "999px",
                      border: active ? "1px solid rgba(201,168,76,0.42)" : "1px solid rgba(255,255,255,0.1)",
                      background: active ? "rgba(201,168,76,0.14)" : "rgba(255,255,255,0.02)",
                      color: active ? "#C9A84C" : "#9AA3B3",
                      fontFamily: "'DM Mono', monospace",
                      fontSize: "10px",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "8px",
              background: "#0B0D11",
              padding: "10px 10px 10px 12px",
            }}>
              <span style={{
                flex: 1,
                textAlign: "left",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "12px",
                color: "#D7DCE6",
                lineHeight: 1.6,
                overflowX: "auto",
                whiteSpace: "nowrap",
              }}>
                {frameworkCommands[framework]}
              </span>
              <button
                type="button"
                onClick={copyCommand}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "7px 10px",
                  borderRadius: "6px",
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: copied ? "rgba(77,168,130,0.14)" : "rgba(255,255,255,0.02)",
                  color: copied ? "#4DA882" : "#9AA3B3",
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "10px",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
                aria-label="Copy quick start command"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          <p className="hero-fade hero-delay-4" style={{
            marginTop: "10px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "10px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#8F99AA",
          }}>
            No credit card · Setup in under 5 minutes
          </p>

          <div className="hero-fade hero-delay-4" style={{
            marginTop: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            flexWrap: "wrap",
          }}>
            {[
              "GitHub Action",
              "Slack Alerts",
              "Diff Reports",
            ].map((item) => (
              <span key={item} style={{
                padding: "4px 10px",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.1)",
                background: "rgba(255,255,255,0.02)",
                color: "#9AA3B3",
                fontFamily: "'DM Mono', monospace",
                fontSize: "10px",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}>
                {item}
              </span>
            ))}
          </div>

          {/* Stats */}
          <div className="hero-fade hero-delay-5" style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "10px",
            marginTop: "40px",
            flexWrap: "wrap",
          }}>
            <StatPill value="14" label="Endpoints scanned" />
            <StatPill value="4" label="Issues detected" />
            <StatPill value="14s" label="First run" />
          </div>

          {/* Divider */}
          <div className="hero-fade hero-delay-5" style={{
            margin: "56px auto 0",
            width: "1px", height: "40px",
            background: "linear-gradient(to bottom, rgba(201,168,76,0.3), transparent)",
          }} />

          {/* Product Demo */}
          <div className="hero-fade hero-delay-6" style={{
            marginTop: "36px",
            position: "relative",
            maxWidth: "760px",
            margin: "36px auto 0",
          }}>
            <div style={{
              display: "flex",
              justifyContent: "center",
              gap: "10px",
              flexWrap: "wrap",
              marginBottom: "12px",
            }}>
              {[
                { label: "14 endpoints scanned", color: "#9AA3B3" },
                { label: "4 drift issues", color: "#C0504A" },
                { label: "72 score • high risk", color: "#B8923A" },
              ].map((item) => (
                <span key={item.label} style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "10.5px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: item.color,
                  border: "1px solid rgba(255,255,255,0.1)",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: "999px",
                  padding: "5px 10px",
                }}>
                  {item.label}
                </span>
              ))}
            </div>
            {/* Ambient glow */}
            <div style={{
              position: "absolute",
              inset: "-32px -60px",
              background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(201,168,76,0.05) 0%, transparent 72%)",
              pointerEvents: "none",
              zIndex: 0,
            }} />
            <div style={{ position: "relative", zIndex: 1 }}>
              <HeroImpactDemo />
            </div>
          </div>

          {/* Scroll cue */}
          <div style={{
            marginTop: "60px",
            display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
          }}>
            <span style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              color: "#6D7688",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
            }}>Scroll to explore</span>
            <div style={{
              width: "1px", height: "36px",
              background: "linear-gradient(to bottom, rgba(201,168,76,0.35), transparent)",
            }} />
          </div>

        </div>
      </section>
    </>
  );
}