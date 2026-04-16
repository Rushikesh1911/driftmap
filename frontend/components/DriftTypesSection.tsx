"use client";

import { AlertTriangle, Clock3, GitCompareArrows, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const driftTypes = [
  {
    icon: GitCompareArrows,
    label: "Undocumented response fields",
    severity: "warning",
    description: "Live response includes fields not present in spec and consumers start depending on hidden behavior.",
    spec: "spec: no internal_ref",
    live: 'live: internal_ref: "usr_k82f"',
  },
  {
    icon: AlertTriangle,
    label: "Type mismatches",
    severity: "error",
    description: "Spec says numeric, runtime returns string. SDKs and typed clients silently break in production.",
    spec: "spec: amount: number",
    live: 'live: amount: "19.99"',
  },
  {
    icon: ShieldAlert,
    label: "Nullable violations",
    severity: "error",
    description: "Required fields come back null under real traffic paths, causing avoidable app and workflow failures.",
    spec: "spec: user_id required",
    live: "live: user_id: null",
  },
  {
    icon: Clock3,
    label: "Deprecated fields still active",
    severity: "warning",
    description: "Deprecated contract fields stay live for months and lock your API into legacy behavior.",
    spec: "spec: legacy_token deprecated",
    live: 'live: legacy_token: "tok_abc123"',
  },
];

export default function DriftTypesSection() {
  return (
    <section id="problem" className="section py-24 lg:py-28">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
            Why this matters
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
            API drift is silent until customers hit it.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-400">
            DriftMap watches response contracts continuously so teams catch issues in CI and staging before production
            incidents.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {driftTypes.map((item) => {
            const Icon = item.icon;
            const severityClass = item.severity === "error" ? "text-rose-300 border-rose-300/30 bg-rose-300/10" : "text-amber-300 border-amber-300/30 bg-amber-300/10";

            return (
              <Card key={item.label} className="border-white/10 bg-[var(--bg-panel)]/70">
                <CardHeader className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex size-9 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                      <Icon size={16} />
                    </div>
                    <span className={`rounded-md border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${severityClass}`}>
                      {item.severity}
                    </span>
                  </div>
                  <CardTitle className="text-lg text-slate-100">{item.label}</CardTitle>
                  <CardDescription className="text-xs leading-6 text-slate-400">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1 rounded-md border border-white/10 bg-[#0c121c] p-3 font-mono text-xs">
                    <p className="text-slate-400">{item.spec}</p>
                    <p className="text-cyan-200">{item.live}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
      