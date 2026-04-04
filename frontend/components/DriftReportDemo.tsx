"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react";

type Finding = {
  field: string;
  spec: string;
  live: string;
  status: "ok" | "error" | "warn" | "undocumented" | "info";
  badge: string;
};

const findings: Finding[] = [
  { field: "id",           spec: "string",            live: "string",           status: "ok",           badge: "OK" },
  { field: "status",       spec: "string",            live: "string",           status: "ok",           badge: "OK" },
  { field: "amount",       spec: "number",            live: '"19.99"',           status: "error",        badge: "TYPE MISMATCH" },
  { field: "internal_ref", spec: "— (not in spec)",   live: '"usr_k82f"',       status: "undocumented", badge: "UNDOCUMENTED" },
  { field: "user_id",      spec: "string (required)", live: "null",             status: "error",        badge: "NULLABLE VIOLATION" },
  { field: "_debug",       spec: "— (not in spec)",   live: "{ object }",       status: "undocumented", badge: "UNDOC [PII]" },
  { field: "created_at",   spec: "string (ISO 8601)", live: '"2026-01-15T..."', status: "ok",           badge: "OK" },
];

const statusColor: Record<string, string> = {
  ok:           "var(--green)",
  error:        "var(--red)",
  warn:         "var(--yellow)",
  undocumented: "var(--orange)",
  info:         "var(--cyan)",
};

const statusIcon = {
  ok:           CheckCircle,
  error:        XCircle,
  warn:         AlertTriangle,
  undocumented: Info,
  info:         Info,
};

const SCORE = 72;

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setProgress(score), 400);
    return () => clearTimeout(t);
  }, [score]);

  const offset = circumference - (progress / 100) * circumference;
  const color = score > 60 ? "#C0504A" : score > 30 ? "#B8923A" : "#4DA882";

  return (
    <div style={{ position: "relative", width: "130px", height: "130px", flexShrink: 0 }}>
      <svg width="130" height="130" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="65" cy="65" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1), stroke 0.3s" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{
          fontSize: "30px",
          fontWeight: 600,
          color,
          lineHeight: 1,
          fontFamily: "'Cormorant Garamond', Georgia, serif",
        }}>{score}</span>
        <span style={{
          fontSize: "11px",
          color: "#778194",
          marginTop: "2px",
          fontFamily: "'DM Mono', monospace",
          letterSpacing: "0.06em",
        }}>/ 100</span>
      </div>
    </div>
  );
}

export default function DriftReportDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section style={{ padding: "132px 0", position: "relative" }}>
      <div style={{
        position: "absolute", inset: 0,
        background: "linear-gradient(180deg, transparent 0%, rgba(201,168,76,0.03) 50%, transparent 100%)",
        pointerEvents: "none",
      }} />
      <div className="container" ref={ref}>
        <div style={{
          textAlign: "center", marginBottom: "64px",
          opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)",
          transition: "opacity 0.6s ease, transform 0.6s ease",
        }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
            padding: "6px 14px",
            background: "rgba(201,168,76,0.07)",
            border: "1px solid rgba(201,168,76,0.2)",
            borderRadius: "100px",
            color: "#C9A84C",
            marginBottom: "20px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}>
            Live Example
          </div>
          <h2 style={{
            fontSize: "clamp(36px, 5.2vw, 58px)",
            fontWeight: 600,
            lineHeight: 1.08,
            marginBottom: "14px",
            color: "#E8E3D8",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
          }}>
            See what drift
            <span style={{ color: "#D0D5DF", fontStyle: "italic", display: "block" }}>actually looks like.</span>
          </h2>
          <p style={{ fontSize: "13px", color: "#8F99AA", maxWidth: "520px", margin: "0 auto", lineHeight: 1.85, fontFamily: "'DM Mono', monospace" }}>
            Real output for <code style={{ color: "#C9CDD6", fontFamily: "var(--font-geist-mono)" }}>GET /api/v1/orders/&#123;id&#125;</code> — field by field.
          </p>
        </div>

        <div style={{
          maxWidth: "860px", margin: "0 auto",
          opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(28px)",
          transition: "opacity 0.7s ease 0.15s, transform 0.7s ease 0.15s",
        }}>
          <div style={{
            background: "#08090d",
            border: "1px solid rgba(201,168,76,0.16)",
            borderRadius: "16px",
            boxShadow: "0 0 60px rgba(201,168,76,0.08), 0 40px 80px rgba(0,0,0,0.5)",
          }}>
            <div style={{
              background: "#0D0E11",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              padding: "16px 24px",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: "12px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{ display: "flex", gap: "6px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#3A3A3A" }} />
                  <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#3A3A3A" }} />
                  <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#3A3A3A" }} />
                </div>
                <span style={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "12px",
                  color: "#8F99AA",
                  letterSpacing: "0.03em",
                }}>
                  GET /api/v1/orders/&#123;id&#125;
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "12px", color: "#778194" }}>Last run: 2 min ago</span>
                <span style={{
                  fontSize: "11px",
                  padding: "3px 10px",
                  color: "#C0504A",
                  border: "1px solid rgba(192,80,74,0.25)",
                  borderRadius: "999px",
                  fontFamily: "'DM Mono', monospace",
                  letterSpacing: "0.05em",
                }}>
                  HIGH DRIFT
                </span>
              </div>
            </div>

            <div style={{
              padding: "24px",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", gap: "28px", flexWrap: "wrap",
            }}>
              <ScoreRing score={SCORE} />
              <div style={{ flex: 1, minWidth: "200px" }}>
                <div style={{
                  fontSize: "30px",
                  fontWeight: 600,
                  marginBottom: "6px",
                  color: "#E8E3D8",
                  fontFamily: "'Cormorant Garamond', Georgia, serif",
                }}>
                  Drift Score: <span style={{ color: "#C0504A" }}>{SCORE} / 100</span>
                </div>
                <p style={{
                  fontSize: "12px",
                  color: "#8F99AA",
                  lineHeight: 1.8,
                  fontFamily: "'DM Mono', monospace",
                }}>
                  2 undocumented fields, 1 type mismatch, 1 nullable violation.
                </p>
                <div style={{ display: "flex", gap: "10px", marginTop: "14px", flexWrap: "wrap" }}>
                  {[
                    { label: "2 undocumented", color: "#B8923A" },
                    { label: "1 type mismatch", color: "#C0504A" },
                    { label: "1 nullable", color: "#C0504A" },
                  ].map((badge) => (
                    <span key={badge.label} style={{
                      fontSize: "11px",
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: `${badge.color}14`,
                      color: badge.color,
                      border: `1px solid ${badge.color}30`,
                      fontFamily: "'DM Mono', monospace",
                    }}>
                      {badge.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "12.5px",
              }}>
                <thead>
                  <tr style={{ background: "rgba(255,255,255,0.02)" }}>
                    {["Field", "Spec says", "Live returns", "Status"].map((h) => (
                      <th key={h} style={{
                        textAlign: "left",
                        padding: "10px 20px",
                        color: "#778194",
                        fontWeight: 500,
                        fontSize: "11px",
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        borderBottom: "1px solid rgba(255,255,255,0.06)",
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {findings.map((row, i) => {
                    const Icon = statusIcon[row.status];
                    const color = statusColor[row.status];
                    const isIssue = row.status !== "ok";

                    return (
                      <tr
                        key={row.field}
                        style={{
                          background: isIssue ? `${color}10` : "transparent",
                          borderBottom: i < findings.length - 1 ? "1px solid rgba(255,255,255,0.03)" : "none",
                          opacity: visible ? 1 : 0,
                          transition: `opacity 0.4s ease ${(i + 3) * 80}ms`,
                        }}
                      >
                        <td style={{ padding: "12px 20px", color: "#CDD2DC" }}>{row.field}</td>
                        <td style={{ padding: "12px 20px", color: "#9AA3B3" }}>{row.spec}</td>
                        <td style={{ padding: "12px 20px", color: isIssue ? color : "#E8E3D8" }}>{row.live}</td>
                        <td style={{ padding: "12px 20px" }}>
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: "5px",
                            fontSize: "10.5px", letterSpacing: "0.04em",
                            padding: "3px 8px", borderRadius: "999px",
                            background: `${color}15`, color,
                            border: `1px solid ${color}28`,
                            fontFamily: "'DM Mono', monospace",
                          }}>
                            <Icon size={10} />
                            {row.badge}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{
              padding: "16px 24px",
              borderTop: "1px solid rgba(255,255,255,0.06)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexWrap: "wrap", gap: "10px",
            }}>
              <span style={{
                fontSize: "11px",
                color: "#778194",
                fontFamily: "'DM Mono', monospace",
                letterSpacing: "0.04em",
              }}>
                Crawled 7 fields · 4 issues · Next run in 58 min
              </span>
              <a
                href="/auth/sign-up"
                style={{
                  fontSize: "12px",
                  color: "#C9A84C",
                  textDecoration: "none",
                  fontFamily: "'DM Mono', monospace",
                }}
              >
                Run this on your API →
              </a>
            </div>
          </div>
        {/* Report card */}
        </div>
      </div>
    </section>
  );
}
