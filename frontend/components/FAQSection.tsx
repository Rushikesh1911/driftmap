import { Card, CardContent } from "@/components/ui/card";

const faqs = [
  {
    question: "How does DriftMap detect API drift?",
    answer:
      "DriftMap compares your expected contract with live endpoint behavior, then highlights schema and response differences with severity scoring.",
  },
  {
    question: "Does DriftMap support OpenAPI and Postman?",
    answer:
      "Yes. You can import OpenAPI specs and Postman collections, then run checks against real responses without changing your existing API workflow.",
  },
  {
    question: "Can alerts be sent to my team channels?",
    answer:
      "Yes. Drift alerts can be routed through email, Slack, and release workflows so owners can triage and fix issues quickly.",
  },
  {
    question: "Is there a free plan to get started?",
    answer:
      "Yes. You can start with a free tier, run your first checks, and scale usage as your API surface and team grow.",
  },
  {
    question: "How quickly can I set up the first check?",
    answer:
      "Most teams complete initial setup in minutes by connecting their spec source and selecting endpoints to monitor.",
  },
  {
    question: "Will DriftMap work for production APIs?",
    answer:
      "Yes. DriftMap is designed for production API operations with clear reports, actionable context, and release-friendly integrations.",
  },
];

export default function FAQSection() {
  return (
    <section id="faq" className="section py-24 lg:py-28">
      <div className="container space-y-12">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <div className="mb-4 inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
              FAQ
            </div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
              Common questions, clear answers.
            </h2>
          </div>

          <p className="max-w-xl text-sm leading-7 text-slate-400">
            Everything you need to know before adopting DriftMap in your engineering workflow.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {faqs.map((item) => (
            <Card key={item.question} className="border-white/10 bg-[var(--bg-panel)]/70">
              <CardContent className="p-0">
                <details className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-medium leading-6 text-slate-100 marker:content-none">
                    <span>{item.question}</span>
                    <span className="mt-0.5 inline-flex size-5 items-center justify-center rounded-md border border-cyan-300/25 bg-cyan-300/10 font-mono text-[11px] text-cyan-200 transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{item.answer}</p>
                </details>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
