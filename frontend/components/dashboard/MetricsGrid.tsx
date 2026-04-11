import type { DashboardMetric } from "@/components/dashboard/types";

type MetricsGridProps = {
  metrics: DashboardMetric[];
};

const toneColor: Record<DashboardMetric["tone"], string> = {
  good: "#4DA882",
  warn: "#B8923A",
  bad: "#C0504A",
};

export default function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <section
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "12px",
        marginBottom: "16px",
      }}
    >
      {metrics.map((metric) => (
        <article key={metric.label} className="card" style={{ padding: "16px" }}>
          <p
            style={{
              color: "#8F99AA",
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              marginBottom: "8px",
            }}
          >
            {metric.label}
          </p>
          <p
            style={{
              color: "#EDE9DE",
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "34px",
              lineHeight: 1,
              marginBottom: "8px",
            }}
          >
            {metric.value}
          </p>
          <p
            style={{
              color: toneColor[metric.tone],
              fontFamily: "'DM Mono', monospace",
              fontSize: "11px",
              letterSpacing: "0.05em",
            }}
          >
            {metric.delta}
          </p>
        </article>
      ))}
    </section>
  );
}
