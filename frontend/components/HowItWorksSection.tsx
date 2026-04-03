"use client";

import { useEffect, useRef } from "react";
import { Upload, Radar, GitCompare, Bell } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Upload,
    title: "Ingest your spec",
    description:
      "Upload your OpenAPI YAML/JSON, connect a GitHub repo, or import a Postman collection. DriftMap parses every endpoint, schema, and $ref automatically.",
    code: `# Connect via GitHub
driftmap connect \\
  --repo owner/api-repo \\
  --spec-path ./openapi.yaml`,
  },
  {
    n: "02",
    icon: Radar,
    title: "Crawler fires requests",
    description:
      "DriftMap fires real HTTP requests against your staging environment using your stored credentials — Bearer token, API key, or OAuth. Your production API is never touched by default.",
    code: `# Configure crawler
{
  "baseUrl": "https://staging.api.io",
  "auth": { "type": "bearer", "token": "***" },
  "schedule": "hourly"
}`,
  },
  {
    n: "03",
    icon: GitCompare,
    title: "Deep diff engine runs",
    description:
      "Every response is compared field-by-field: presence, type coercion, nullability, enum values, deprecated markers. Dynamic fields like UUIDs and timestamps are pattern-matched and excluded from false positives.",
    code: `# Diff result
- amount: number        (spec)
+ amount: "19.99"       (live)
  → ERROR: TYPE_MISMATCH`,
  },
  {
    n: "04",
    icon: Bell,
    title: "Alert before customers do",
    description:
      "Slack message with the diff inline. GitHub PR comment on every deploy. Email digest daily or weekly. Historical drift score graph so you can see exactly when things got worse.",
    code: `# GitHub Action
- uses: driftmap/action@v1
  with:
    fail-on-drift: error`,
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            (entry.target as HTMLElement).style.opacity = "1";
            (entry.target as HTMLElement).style.transform = "translateY(0)";
          }
        });
      },
      { threshold: 0.1 }
    );

    itemRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section id="how-it-works" className="section" style={{ padding: "132px 0" }}>
      {/* Background */}
      <div style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(180deg, transparent 0%, rgba(201,168,76,0.04) 50%, transparent 100%)",
        pointerEvents: "none",
      }} />

      <div className="container" ref={sectionRef}>
        {/* Heading */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          alignItems: "end",
          gap: "24px",
          marginBottom: "76px",
        }}>
          <div style={{ textAlign: "left" }}>
            <div className="badge" style={{ marginBottom: "18px", display: "inline-flex", borderColor: "rgba(201,168,76,0.25)", background: "rgba(201,168,76,0.08)", color: "#C9A84C", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              How It Works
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
              Spec in.{" "}
              <span style={{ color: "#D0D5DF", fontStyle: "italic" }}>Drift report out.</span>
            </h2>
          </div>
          <p style={{ fontSize: "13px", color: "#6D7382", maxWidth: "500px", margin: "0", lineHeight: 1.85, fontFamily: "'DM Mono', monospace", justifySelf: "end" }}>
            Four steps from zero to knowing exactly where your API drifted — continuously.
          </p>
        </div>

        {/* Steps */}
        <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isEven = i % 2 === 0;

            return (
              <div
                key={step.n}
                ref={(el) => { itemRefs.current[i] = el; }}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "40px",
                  alignItems: "center",
                  opacity: 0,
                  transform: "translateY(28px)",
                  transition: `opacity 0.6s ease ${i * 120}ms, transform 0.6s ease ${i * 120}ms`,
                }}
              >
                {/* Content — alternates sides */}
                <div style={{ order: isEven ? 0 : 1 }}>
                  {/* Step number */}
                  <div style={{
                    display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px",
                  }}>
                    <span style={{
                      fontSize: "11px",
                      fontWeight: 400,
                      letterSpacing: "0.12em",
                      color: "#C9A84C",
                      fontFamily: "var(--font-geist-mono)",
                    }}>
                      STEP {step.n}
                    </span>
                    <div style={{
                      height: "1px",
                      width: "40px",
                      background: "linear-gradient(90deg, rgba(201,168,76,0.6), transparent)",
                    }} />
                  </div>

                  {/* Icon + title */}
                  <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "14px" }}>
                    <div style={{
                      width: "44px", height: "44px",
                      background: "rgba(201,168,76,0.12)",
                      border: "1px solid rgba(201,168,76,0.22)",
                      borderRadius: "10px",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <Icon size={20} style={{ color: "#C9A84C" }} />
                    </div>
                    <h3 style={{ fontSize: "28px", fontWeight: 600, letterSpacing: "-0.03em", color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                      {step.title}
                    </h3>
                  </div>

                  <p style={{ fontSize: "12px", color: "#6D7382", lineHeight: 1.85, fontFamily: "'DM Mono', monospace" }}>
                    {step.description}
                  </p>
                </div>

                {/* Code block */}
                <div style={{ order: isEven ? 1 : 0 }}>
                  <div className="terminal" style={{ borderRadius: "12px" }}>
                    <div className="terminal-header">
                      <div className="terminal-dot" style={{ background: "#ff5f57" }} />
                      <div className="terminal-dot" style={{ background: "#febc2e" }} />
                      <div className="terminal-dot" style={{ background: "#28c840" }} />
                    </div>
                    <div style={{ padding: "20px 24px" }}>
                      <pre style={{
                        color: "var(--text-2)",
                        fontFamily: "var(--font-geist-mono), monospace",
                        fontSize: "13px",
                        lineHeight: "1.75",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}>
                        {step.code.split("\n").map((line, li) => {
                          const isComment = line.trim().startsWith("#");
                          const isKey = line.includes(":");
                          const isDiff = line.startsWith("-") || line.startsWith("+") || line.includes("→");
                          const color = isComment
                            ? "var(--text-3)"
                            : isDiff && line.startsWith("+")
                            ? "var(--green)"
                            : isDiff && line.startsWith("-")
                            ? "var(--red)"
                            : isDiff
                            ? "var(--cyan)"
                            : isKey
                            ? "var(--violet-light)"
                            : "var(--text-1)";

                          return (
                            <span key={li} style={{ color, display: "block" }}>
                              {line}
                            </span>
                          );
                        })}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .how-it-works-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
