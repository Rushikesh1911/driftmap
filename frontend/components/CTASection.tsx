"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el); // ✅ stop observing after trigger
        }
      },
      { threshold: 0.15 }
    );

    obs.observe(el);

    return () => {
      obs.disconnect();
    };
  }, []);

  return (
    <section className="section" style={{ padding: "132px 0 148px" }}>
      <div className="container">
        <div
          ref={ref}
          style={{
            position: "relative",
            borderRadius: "12px",
            overflow: "hidden",
            padding: "80px 48px",
            textAlign: "center",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(28px)",
            transition: "opacity 0.7s ease, transform 0.7s ease",
            background:
              "linear-gradient(135deg, rgba(201,168,76,0.1) 0%, rgba(201,168,76,0.04) 100%)",
            border: "1px solid rgba(201,168,76,0.2)",
            boxShadow:
              "0 0 80px rgba(201,168,76,0.08), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {/* Background orbs */}
          <div
            style={{
              position: "absolute",
              width: "500px",
              height: "500px",
              background:
                "radial-gradient(circle, rgba(201,168,76,0.16) 0%, transparent 70%)",
              top: "50%",
              left: "50%",
              transform: "translate(-50%,-50%)",
              animation: "pulse-slow 6s ease-in-out infinite",
              zIndex: 0,
            }}
          />

          <div
            style={{
              position: "absolute",
              width: "200px",
              height: "200px",
              background:
                "radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%)",
              bottom: "0",
              right: "10%",
              zIndex: 0,
            }}
          />

          {/* Grid overlay */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)
              `,
              backgroundSize: "40px 40px",
            }}
          />

          {/* Content */}
          <div style={{ position: "relative", zIndex: 2 }}>
            <div
              className="badge"
              style={{ marginBottom: "24px", display: "inline-flex", borderColor: "rgba(201,168,76,0.25)", background: "rgba(201,168,76,0.08)", color: "#C9A84C", fontFamily: "'DM Mono', monospace", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.08em" }}
            >
              Ready to stop the drift?
            </div>

            <h2
              style={{
                fontSize: "clamp(32px, 5vw, 60px)",
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontWeight: 600,
                color: "#E8E3D8",
                letterSpacing: "-0.03em",
                lineHeight: 1.07,
                marginBottom: "20px",
                maxWidth: "680px",
                margin: "0 auto 20px",
              }}
            >
              Write the blog post first.
              <br />
              <span style={{ color: "#C9A84C", fontStyle: "italic" }}>
                Then ship the product.
              </span>
            </h2>

            <p
              style={{
                fontSize: "clamp(13px, 1.6vw, 15px)",
                color: "#6D7382",
                lineHeight: 1.65,
                maxWidth: "520px",
                margin: "0 auto 36px",
                fontFamily: "'DM Mono', monospace",
              }}
            >
              “API Drift: the silent killer of developer experience.”
              If 200 people subscribe, start building.
              <strong style={{ color: "#8A8F9E" }}>
                {" "}DriftMap is already here when they do.
              </strong>
            </p>

            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <Link
                href="/auth/sign-up"
                aria-label="Get started with DriftMap"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "14px 28px",
                  fontSize: "11px",
                  fontFamily: "'DM Mono', monospace",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#0A0B0D",
                  background: "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)",
                  textDecoration: "none",
                  borderRadius: "6px",
                  boxShadow: "0 0 24px rgba(201,168,76,0.25)",
                }}
              >
                <Zap size={16} />
                Get started — it's free
                <ArrowRight size={15} />
              </Link>

              <a
                href="https://github.com/Rushikesh1911/driftmap"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View DriftMap on GitHub"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "14px 28px",
                  fontSize: "11px",
                  fontFamily: "'DM Mono', monospace",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  textDecoration: "none",
                  borderRadius: "6px",
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: "#8A8F9E",
                  background: "transparent",
                }}
              >
                <GithubIcon size={16} />
                Star on GitHub
              </a>
            </div>

            <p
              style={{
                marginTop: "24px",
                fontSize: "10px",
                color: "#4A5162",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontFamily: "'DM Mono', monospace",
              }}
            >
              No credit card · Free tier forever · Open source CLI
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}