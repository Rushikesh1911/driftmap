"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const plans = [
  {
    name: "Free",
    monthly: 0,
    yearly: 0,
    description: "Get started with core workflow",
    features: ["1 project", "Daily checks", "CLI usage", "Basic dashboard"],
    cta: "Start free",
    href: "/auth/sign-up",
  },
  {
    name: "Starter",
    monthly: 49,
    yearly: 39,
    description: "For small product teams",
    features: ["5 projects", "Hourly checks", "GitHub Actions", "Email + Slack alerts"],
    cta: "Choose starter",
    href: "/auth/sign-up?plan=starter",
  },
  {
    name: "Team",
    monthly: 149,
    yearly: 119,
    description: "For growing API platforms",
    features: ["Unlimited projects", "Priority alerts", "Trend analytics", "Role-based team access"],
    cta: "Choose team",
    href: "/auth/sign-up?plan=team",
    popular: true,
  },
  {
    name: "Enterprise",
    monthly: null,
    yearly: null,
    description: "Custom controls and procurement",
    features: ["SAML SSO", "Custom SLA", "Private networking", "Dedicated support"],
    cta: "Talk to sales",
    href: "mailto:contact@driftmap.dev",
  },
];

export default function PricingSection() {
  const [yearly, setYearly] = useState(true);

  return (
    <section id="pricing" className="section py-24 lg:py-28">
      <div className="container space-y-10">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
              Pricing
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
              Straightforward plans for shipping APIs safely.
            </h2>
          </div>

          <div className="space-y-4">
            <p className="max-w-xl text-sm leading-7 text-slate-400">
              One predictable platform price model across CLI, CI checks, and dashboard monitoring.
            </p>

            <div className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-[var(--bg-panel)]/60 p-1">
              <button
                type="button"
                onClick={() => setYearly(false)}
                className={`rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
                  yearly ? "text-slate-400" : "bg-cyan-300 text-slate-950"
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setYearly(true)}
                className={`rounded-md px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] ${
                  yearly ? "bg-cyan-300 text-slate-950" : "text-slate-400"
                }`}
              >
                Yearly (save 20%)
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const price = plan.monthly === null ? "Custom" : `$${yearly ? plan.yearly : plan.monthly}`;

            return (
              <Card
                key={plan.name}
                className={`border-white/10 bg-[var(--bg-panel)]/70 ${plan.popular ? "border-cyan-300/35" : ""}`}
              >
                <CardHeader className="space-y-3">
                  {plan.popular ? (
                    <span className="inline-flex w-fit rounded-md border border-cyan-300/30 bg-cyan-300/10 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
                      Most popular
                    </span>
                  ) : null}
                  <CardTitle className="text-xl text-slate-100">{plan.name}</CardTitle>
                  <CardDescription className="text-xs text-slate-400">{plan.description}</CardDescription>
                  <p className="text-3xl font-semibold tracking-tight text-slate-100">{price}</p>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-xs text-slate-300">
                        <Check size={14} className="text-emerald-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {plan.href.startsWith("mailto:") ? (
                    <a href={plan.href} className="block">
                      <Button variant="outline" className="w-full">
                        {plan.cta}
                      </Button>
                    </a>
                  ) : (
                    <Link href={plan.href} className="block">
                      <Button variant={plan.popular ? "default" : "outline"} className="w-full">
                        {plan.cta}
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
