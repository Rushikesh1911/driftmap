"use client";

import { Cable, CloudCog, LayoutDashboard } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const layers = [
  {
    icon: Cable,
    title: "CLI layer",
    points: [
      "Initialize from OpenAPI or Postman",
      "Run local scan in seconds",
      "Share exact drift output with team",
    ],
    code: "npx driftmap init\n\ndriftmap scan --spec openapi.yaml --url https://staging-api.example.com",
  },
  {
    icon: CloudCog,
    title: "CI layer",
    points: [
      "GitHub Action on every PR",
      "Fail build on configurable severity",
      "Post PR comment with drift summary",
    ],
    code: "- uses: driftmap/action@v1\n  with:\n    fail-on-drift: error",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard layer",
    points: [
      "Track drift score over time",
      "Route alerts to Slack and email",
      "Prioritize by endpoint and severity",
    ],
    code: "alerts:\n  - slack: #api-alerts\n  - email: platform@company.com",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="section py-24 lg:py-28">
      <div className="container space-y-12">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
              Product flow
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
              One workflow from terminal to deploy gate.
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-7 text-slate-400">
            DriftMap combines CLI setup, CI enforcement, and dashboard visibility so your API contract stays stable as
            code ships.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {layers.map((layer) => {
            const Icon = layer.icon;

            return (
              <Card key={layer.title} className="border-white/10 bg-[var(--bg-panel)]/70">
                <CardHeader>
                  <div className="mb-2 inline-flex size-9 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                    <Icon size={16} />
                  </div>
                  <CardTitle className="text-lg text-slate-100">{layer.title}</CardTitle>
                  <CardDescription className="text-xs leading-6 text-slate-400">
                    Clear responsibilities at each layer with no handoff ambiguity.
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {layer.points.map((point) => (
                      <li key={point} className="text-xs leading-6 text-slate-300">
                        {point}
                      </li>
                    ))}
                  </ul>

                  <pre className="overflow-x-auto rounded-md border border-white/10 bg-[#0c121c] p-3 font-mono text-[11px] leading-6 text-cyan-200">
                    {layer.code}
                  </pre>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
