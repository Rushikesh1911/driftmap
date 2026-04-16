import type { DriftAlert } from "@/components/dashboard/types";

type AlertsPanelProps = {
  alerts: DriftAlert[];
};

const severityColor: Record<DriftAlert["severity"], string> = {
  info: "#7F9ABF",
  warn: "#C9A84C",
  error: "#E07171",
  critical: "#D876A7",
};

export default function AlertsPanel({ alerts }: AlertsPanelProps) {
  return (
    <section
      style={{
        padding: "18px",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
        background: "#181D29",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <h2
          style={{
            color: "#ECEFF5",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "30px",
            lineHeight: 1,
          }}
        >
          Recent Alerts
        </h2>
        <span
          style={{
            color: "#778095",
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
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: "9px",
              background: "#1D2330",
              padding: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "6px", flexWrap: "wrap" }}>
              <p style={{ color: "#E0E6F0", fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px" }}>
                {alert.endpoint}
              </p>
              <span
                style={{
                  color: severityColor[alert.severity],
                  border: `1px solid ${severityColor[alert.severity]}45`,
                  background: `${severityColor[alert.severity]}20`,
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
            <p style={{ color: "#A7B0C2", fontFamily: "'DM Mono', monospace", fontSize: "11px", lineHeight: 1.7 }}>
              {alert.issue}
            </p>
            <p style={{ color: "#778095", fontFamily: "'DM Mono', monospace", fontSize: "10px", marginTop: "8px" }}>
              {alert.when}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
