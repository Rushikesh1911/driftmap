"use client";

import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const reportRows = [
  { field: "id", spec: "string", live: "string", status: "ok" },
  { field: "amount", spec: "number", live: '"19.99"', status: "error" },
  { field: "internal_ref", spec: "not in spec", live: '"usr_k82f"', status: "warn" },
  { field: "user_id", spec: "string (required)", live: "null", status: "error" },
  { field: "created_at", spec: "ISO datetime", live: '"2026-04-15T..."', status: "ok" },
];

export default function DriftReportDemo() {
  return (
    <section id="demo" className="section py-24 lg:py-28">
      <div className="container space-y-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
            Live demo
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
            Understand value in the first screen.
          </h2>
          <p className="mt-4 text-sm leading-7 text-slate-400">
            Real contract-check output with exact mismatch context so engineers know what failed and why.
          </p>
        </div>

        <Card className="mx-auto max-w-5xl border-cyan-300/15 bg-[linear-gradient(180deg,rgba(17,24,38,0.94)_0%,rgba(11,15,20,0.96)_100%)]">
          <CardHeader className="border-b border-white/10 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="font-mono text-sm uppercase tracking-[0.08em] text-slate-200">
                GET /api/v1/orders/{"{id}"}
              </CardTitle>
              <span className="rounded-full border border-rose-300/30 bg-rose-300/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-rose-300">
                drift score: 72/100
              </span>
            </div>
          </CardHeader>

          <CardContent className="grid gap-5 p-5">
            <div className="rounded-md border border-white/10 bg-[#0c121c] p-4 font-mono text-xs leading-6 text-slate-300">
              <p className="text-cyan-200">$ driftmap scan --spec openapi.yaml --url https://staging-api.example.com</p>
              <p className="text-emerald-400">✓ Loaded spec (94 endpoints)</p>
              <p className="text-rose-400">✕ Type mismatch on amount</p>
              <p className="text-amber-300">→ PR blocked with fail-on-drift: error</p>
            </div>

            <div className="overflow-x-auto rounded-md border border-white/10">
              <table className="min-w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">
                    <th className="px-4 py-3">Field</th>
                    <th className="px-4 py-3">Spec</th>
                    <th className="px-4 py-3">Live</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reportRows.map((row) => {
                    const statusBadge =
                      row.status === "ok"
                        ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-300"
                        : row.status === "error"
                          ? "border-rose-300/30 bg-rose-300/10 text-rose-300"
                          : "border-amber-300/30 bg-amber-300/10 text-amber-300";

                    const StatusIcon = row.status === "ok" ? CheckCircle2 : row.status === "error" ? XCircle : AlertTriangle;

                    return (
                      <tr key={row.field} className="border-b border-white/5 text-xs text-slate-300 last:border-b-0">
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-200">{row.field}</td>
                        <td className="px-4 py-3">{row.spec}</td>
                        <td className="px-4 py-3">{row.live}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] ${statusBadge}`}>
                            <StatusIcon size={11} />
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
