"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Zap } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: { monthly: 0, yearly: 0 },
    caption: "Evaluate the tool",
    features: [
      "1 OpenAPI spec",
      "5 endpoints",
      "Daily crawl",
      "Basic drift report",
      "CLI access",
    ],
    missing: ["Slack / GitHub integration", "Hourly crawls", "SSO", "Priority support"],
    cta: "Get started free",
    href: "/auth/sign-up",
    popular: false,
  },
  {
    name: "Starter",
    price: { monthly: 49, yearly: 39 },
    caption: "Small API teams",
    features: [
      "5 OpenAPI specs",
      "Unlimited endpoints",
      "Hourly crawl",
      "Slack + GitHub Actions",
      "Historical drift graph",
      "Email digest",
      "CLI access",
    ],
    missing: ["SSO", "Priority support", "On-prem"],
    cta: "Start with Starter",
    href: "/auth/sign-up?plan=starter",
    popular: false,
  },
  {
    name: "Team",
    price: { monthly: 149, yearly: 119 },
    caption: "Growing API-first companies",
    features: [
      "Unlimited specs",
      "5 team seats",
      "Everything in Starter",
      "SSO (Google / GitHub)",
      "Postman collection support",
      "Severity-based alerts",
      "Priority support",
    ],
    missing: ["On-prem deployment", "Custom SLA"],
    cta: "Start with Team",
    href: "/auth/sign-up?plan=team",
    popular: true,
  },
  {
    name: "Enterprise",
    price: { monthly: null, yearly: null },
    caption: "Fintech & healthtech",
    features: [
      "Unlimited seats",
      "On-prem deployment option",
      "SOC 2 (roadmap)",
      "Custom SLA",
      "Custom integrations",
      "Dedicated success manager",
      "SAML / enterprise SSO",
    ],
    missing: [],
    cta: "Talk to us",
    href: "mailto:contact@driftmap.dev",
    popular: false,
  },
];

export default function PricingSection() {
  const [yearly, setYearly] = useState(false);
  const headingRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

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
    if (headingRef.current) obs.observe(headingRef.current);
    cardsRef.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section id="pricing" className="section" style={{ padding: "132px 0" }}>
      <div className="container">
        {/* Heading */}
        <section
          ref={headingRef}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "26px",
            alignItems: "end",
            marginBottom: "56px",
            opacity: 0, transform: "translateY(20px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          <div style={{ textAlign: "left" }}>
            <div className="badge" style={{ marginBottom: "18px", display: "inline-flex", borderColor: "rgba(201,168,76,0.25)", background: "rgba(201,168,76,0.08)", color: "#C9A84C", fontFamily: "'DM Mono', monospace", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              Pricing
            </div>
            <h2 style={{
              fontSize: "clamp(36px, 5.2vw, 58px)", fontWeight: 600,
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: "0", color: "#E8E3D8",
            }}>
              Simple pricing.{" "}
              <span style={{ color: "#D0D5DF", fontStyle: "italic" }}>No per-endpoint games.</span>
            </h2>
          </div>
          <div style={{ textAlign: "left", justifySelf: "end", width: "100%", maxWidth: "460px" }}>
            <p style={{ fontSize: "13px", color: "#6D7382", margin: "0 0 20px", lineHeight: 1.85, fontFamily: "'DM Mono', monospace" }}>
              Connect everything, pay for the plan. We don't charge per endpoint — that creates friction.
            </p>

            {/* Toggle */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "11px", color: yearly ? "#4A5162" : "#E8E3D8", transition: "color 0.2s", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'DM Mono', monospace" }}>Monthly</span>
              <button
                onClick={() => setYearly(!yearly)}
                style={{
                  width: "44px", height: "24px",
                  background: yearly ? "#C9A84C" : "rgba(255,255,255,0.12)",
                  borderRadius: "999px", border: "none", cursor: "pointer",
                  position: "relative", transition: "background 0.3s",
                }}
                aria-label="Toggle yearly billing"
              >
                <div style={{
                  width: "18px", height: "18px", borderRadius: "50%", background: "#fff",
                  position: "absolute", top: "3px",
                  left: yearly ? "23px" : "3px",
                  transition: "left 0.3s cubic-bezier(0.4,0,0.2,1)",
                }} />
              </button>
              <span style={{ fontSize: "11px", color: yearly ? "#E8E3D8" : "#4A5162", transition: "color 0.2s", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'DM Mono', monospace" }}>
                Yearly
                <span style={{
                  marginLeft: "6px", fontSize: "11px", fontWeight: 700,
                  color: "#4DA882", background: "rgba(77,168,130,0.12)",
                  border: "1px solid rgba(77,168,130,0.25)", borderRadius: "4px",
                  padding: "2px 6px",
                }}>
                  SAVE 20%
                </span>
              </span>
            </div>
          </div>
        </section>

        {/* Cards */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
          alignItems: "start",
        }}>
          {plans.map((plan, i) => (
            <div
              key={plan.name}
              ref={(el) => { cardsRef.current[i] = el; }}
              className={`card ${plan.popular ? "pricing-popular" : ""}`}
              style={{
                padding: plan.popular ? "34px 30px 30px" : "28px",
                position: "relative",
                zIndex: plan.popular ? 2 : 1,
                opacity: 0,
                transform: "translateY(24px)",
                transition: `opacity 0.5s ease ${i * 100}ms, transform 0.5s ease ${i * 100}ms`,
                border: plan.popular ? "1px solid rgba(201,168,76,0.45)" : undefined,
                boxShadow: plan.popular ? "0 26px 64px rgba(0,0,0,0.48), 0 0 32px rgba(201,168,76,0.12)" : undefined,
              }}
            >
              {plan.popular && (
                <div style={{
                  position: "absolute", top: "-12px", left: "50%", transform: "translateX(-50%)",
                  background: "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)",
                  color: "#0A0B0D", fontSize: "11px", fontWeight: 700, letterSpacing: "0.8px",
                  padding: "4px 14px", borderRadius: "999px",
                  boxShadow: "0 6px 18px rgba(201,168,76,0.28)",
                  whiteSpace: "nowrap",
                }}>
                  MOST POPULAR
                </div>
              )}
              {plan.popular && (
                <div style={{
                  position: "absolute",
                  top: 0,
                  left: "28px",
                  right: "28px",
                  height: "1px",
                  background: "linear-gradient(90deg, transparent, rgba(201,168,76,0.95), transparent)",
                }} />
              )}

              {/* Plan name */}
              <div style={{ marginBottom: "20px" }}>
                <div style={{ fontSize: "10px", fontWeight: 400, color: "#8A8F9E", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.12em", fontFamily: "'DM Mono', monospace" }}>
                  {plan.name}
                </div>
                {plan.price.monthly !== null ? (
                  <div style={{ display: "flex", alignItems: "baseline", gap: "4px" }}>
                    <span style={{ fontSize: "46px", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                      ${yearly ? plan.price.yearly : plan.price.monthly}
                    </span>
                    <span style={{ color: "#4A5162", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>/mo</span>
                  </div>
                ) : (
                  <div style={{ fontSize: "46px", fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, color: "#E8E3D8", fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
                    Custom
                  </div>
                )}
                <div style={{ fontSize: "11px", color: "#5D6575", marginTop: "6px", fontFamily: "'DM Mono', monospace" }}>
                  {plan.caption}
                </div>
              </div>

              <div className="divider" style={{ marginBottom: "20px" }} />

              {/* Features */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "24px" }}>
                {plan.features.map((f) => (
                  <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: "9px", fontSize: "13.5px" }}>
                    <Check size={14} style={{ color: "#4DA882", marginTop: "2px", flexShrink: 0 }} />
                    <span style={{ color: "#E8E3D8", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>{f}</span>
                  </div>
                ))}
                {plan.missing.map((f) => (
                  <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: "9px", fontSize: "13.5px", opacity: 0.35 }}>
                    <Check size={14} style={{ color: "#4A5162", marginTop: "2px", flexShrink: 0 }} />
                    <span style={{ color: "#4A5162", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>{f}</span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <Link
                href={plan.href}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: "7px", padding: "11px 20px", textDecoration: "none",
                  fontSize: "11px", borderRadius: "6px", width: "100%",
                  textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "'DM Mono', monospace",
                  background: plan.popular ? "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)" : "transparent",
                  color: plan.popular ? "#0A0B0D" : "#8A8F9E",
                  border: plan.popular ? "none" : "1px solid rgba(255,255,255,0.09)",
                }}
              >
                {plan.popular && <Zap size={13} />}
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Bottom note */}
        <p style={{
          textAlign: "center", marginTop: "36px",
          fontSize: "11px", color: "#5D6575", fontFamily: "'DM Mono', monospace",
        }}>
          No credit card required on Free. Cancel anytime. All plans include the open-source CLI.
        </p>
      </div>
    </section>
  );
}
