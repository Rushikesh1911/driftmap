"use client";

import { Bell, BookMarked, FileCode2, Mail, MessageSquareMore } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type FeatureIconProps = {
  size?: number;
  className?: string;
};

function GitHubMark({ size = 16, className }: FeatureIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.014 8.014 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

const featureCards = [
  {
    icon: GitHubMark,
    title: "GitHub Actions integration",
    description: "Attach drift checks to pull requests and enforce API quality gates before merge.",
    points: ["PR comments with endpoint diffs", "fail-on-drift by severity", "Works with monorepo workflows"],
  },
  {
    icon: FileCode2,
    title: "OpenAPI + Postman ingestion",
    description: "Import your existing API contract source and run checks without changing your workflow.",
    points: ["OpenAPI spec upload", "Postman collection support", "Version-aware checks"],
  },
  {
    icon: Bell,
    title: "Alert routing",
    description: "Send drift findings to the channels teams already watch so fixes happen quickly.",
    points: ["Severity-based notifications", "Endpoint ownership routing", "Digest and realtime modes"],
  },
  {
    icon: Mail,
    title: "Email delivery",
    description: "Trigger clean incident-style emails for drift events and scheduled weekly summaries.",
    points: ["Immediate alert emails", "Weekly drift summary", "Team and stakeholder lists"],
  },
  {
    icon: MessageSquareMore,
    title: "Slack context",
    description: "Post compact summaries and direct report links to your engineering channels.",
    points: ["Thread updates", "Clickable report deep-links", "Action-oriented formatting"],
  },
  {
    icon: BookMarked,
    title: "Docs + changelog loop",
    description: "Keep contract changes synced with docs and changelog expectations for release hygiene.",
    points: ["Changelog discipline", "Release checklists", "Documentation-first velocity"],
  },
];

export default function FeaturesSection() {
  return (
    <section id="integrations" className="section py-24 lg:py-28">
      <div className="container space-y-12">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
              Integrations and trust
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
              Built for real API product operations.
            </h2>
          </div>

          <p className="max-w-xl text-sm leading-7 text-slate-400">
            Clear capability blocks, production-ready alerts, and release-friendly documentation flow — designed for
            teams shipping continuously.
          </p>
        </div>

        <div id="features" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featureCards.map((item) => {
            const Icon = item.icon;

            return (
              <Card key={item.title} className="border-white/10 bg-[var(--bg-panel)]/70">
                <CardHeader>
                  <div className="mb-2 inline-flex size-9 items-center justify-center rounded-md border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
                    <Icon size={16} />
                  </div>
                  <CardTitle className="text-lg text-slate-100">{item.title}</CardTitle>
                  <CardDescription className="text-xs leading-6 text-slate-400">{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {item.points.map((point) => (
                      <li key={point} className="font-mono text-[11px] leading-6 text-slate-300">
                        {point}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
