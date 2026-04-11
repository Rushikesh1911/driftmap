import type { DriftAlert } from "@/components/dashboard/types";

type AlertsPanelProps = {
  alerts: DriftAlert[];
};

const severityColor: Record<DriftAlert["severity"], string> = {
  info: "#6A9BB8",
  warn: "#B8923A",
  error: "#C0504A",
  critical: "#C05A7A",
};

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <section className="card" style={{ padding: "18px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <h2
          style={{
            color: "#EDE9DE",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "30px",
            lineHeight: 1,
          }}
        >
          Recent Alerts
        </h2>
        <span
          style={{
            color: "#8F99AA",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          Last 24h
        </span>
      </div>

      <div style={{ display: "grid", gap: "10px" }}>
        {alerts.map((alert) => (
          <article
            key={alert.id}
            style={{
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "10px",
              background: "rgba(255,255,255,0.02)",
              padding: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
              <p style={{ color: "#DCE1EA", fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px" }}>
                {alert.endpoint}
              </p>
              <span
                style={{
                  color: severityColor[alert.severity],
                  border: `1px solid ${severityColor[alert.severity]}40`,
                  background: `${severityColor[alert.severity]}18`,
                  borderRadius: "999px",
                  padding: "3px 8px",
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "10px",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                }}
              >
                {alert.severity}
              </span>
            </div>
            <p style={{ color: "#A3ACBB", fontFamily: "'DM Mono', monospace", fontSize: "11px", lineHeight: 1.7 }}>
              {alert.issue}
            </p>
            <p style={{ color: "#6F7785", fontFamily: "'DM Mono', monospace", fontSize: "10px", marginTop: "8px" }}>
              {alert.when}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
