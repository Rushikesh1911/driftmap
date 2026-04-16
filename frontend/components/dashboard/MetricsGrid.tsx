import type { DashboardMetric } from "@/components/dashboard/types";

type MetricsGridProps = {
  metrics: DashboardMetric[];
};

const toneColor: Record<DashboardMetric["tone"], string> = {
  good: "#5BB98F",
  warn: "#C9A84C",
  bad: "#E07171",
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
        <article
          key={metric.label}
          style={{
            padding: "16px",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            background: "#181D29",
          }}
        >
          <p
            style={{
              color: "#778095",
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
              color: "#ECEFF5",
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
