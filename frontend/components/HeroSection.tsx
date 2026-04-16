"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, TerminalSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const quickStartCommand = "npx driftmap init";

export default function HeroSection() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(quickStartCommand);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="section pt-24 lg:pt-28">
      <div className="container grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-7">
          <span className="inline-flex items-center rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
            CLI + CI + Dashboard layers
          </span>

          <h1 className="max-w-2xl text-4xl font-semibold leading-tight tracking-tight text-slate-100 sm:text-5xl lg:text-6xl">
            Stop API drift before deploy, not after support tickets.
          </h1>

          <p className="max-w-xl text-sm leading-7 text-slate-400">
            DriftMap connects your spec and staging API, runs contract checks in CI, and pushes ranked drift issues to
            your team with clear fixes.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/auth/sign-up">
              <Button size="lg" className="min-w-44">
                Start free
                <ArrowRight size={14} />
              </Button>
            </Link>

            <Link href="/docs">
              <Button variant="outline" size="lg" className="min-w-44">
                Read docs
                <ArrowRight size={14} />
              </Button>
            </Link>
          </div>

          <ul className="grid gap-2 pt-1 sm:grid-cols-2">
            {[
              "Real API checks against staging",
              "GitHub Action blocks risky merges",
              "Email + Slack alert routing",
              "Dashboard trends by endpoint",
            ].map((item) => (
              <li key={item} className="inline-flex items-center gap-2 text-xs text-slate-300">
                <Check size={14} className="text-emerald-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <Card className="border-cyan-300/20 bg-[linear-gradient(180deg,rgba(17,24,38,0.92)_0%,rgba(11,15,20,0.96)_100%)]">
          <CardHeader className="pb-4">
            <CardTitle className="font-mono text-base uppercase tracking-[0.08em] text-slate-200">Quick start</CardTitle>
            <CardDescription>Single command setup. Add CI in minutes. Start monitoring immediately.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid gap-2 rounded-md border border-white/10 bg-[var(--bg-muted)] p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">CLI</span>
                <Button size="sm" variant="ghost" onClick={handleCopy} className="h-7 px-2 text-[10px]">
                  <Copy size={12} />
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <div className="inline-flex items-center gap-2 overflow-x-auto rounded-md border border-cyan-300/20 bg-[#0b1018] px-3 py-2 font-mono text-xs text-cyan-200">
                <TerminalSquare size={13} />
                {quickStartCommand}
              </div>
            </div>

            <div className="grid gap-2 rounded-md border border-white/10 bg-[var(--bg-muted)] p-3 font-mono text-xs text-slate-300">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.08em] text-slate-500">
                <span>Pipeline</span>
                <span>Live</span>
              </div>
              <div className="grid gap-2 rounded-md border border-white/8 bg-[#0b1018] p-3 leading-6">
                <span className="text-emerald-400">✓ Spec parsed (94 endpoints)</span>
                <span className="text-cyan-200">✓ CI job configured (GitHub Action)</span>
                <span className="text-rose-400">✕ Drift found: amount expected number, got string</span>
                <span className="text-amber-300">→ PR blocked · team notified via email + Slack</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                "OpenAPI",
                "Postman",
                "GitHub Actions",
                "Email alerts",
                "Slack",
                "Dashboard",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/12 bg-white/[0.02] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}