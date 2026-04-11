import type { EndpointHealth } from "@/components/dashboard/types";

type EndpointHealthTableProps = {
  rows: EndpointHealth[];
};

const statusColor: Record<EndpointHealth["status"], string> = {
  healthy: "#4DA882",
  watch: "#B8923A",
  critical: "#C0504A",
};

export default function EndpointHealthTable({ rows }: EndpointHealthTableProps) {
  return (
    <section className="card" style={{ padding: "18px", overflowX: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", gap: "10px", flexWrap: "wrap" }}>
        <h2
          style={{
            color: "#EDE9DE",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "30px",
            lineHeight: 1,
          }}
        >
          Endpoint Health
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
          Drift score by endpoint
        </span>
      </div>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          minWidth: "660px",
          fontFamily: "'IBM Plex Mono', monospace",
        }}
      >
        <thead>
          <tr style={{ background: "rgba(255,255,255,0.03)" }}>
            {["Endpoint", "Score", "Findings", "Status", "Last Scan"].map((header) => (
              <th
                key={header}
                style={{
                  textAlign: "left",
                  padding: "10px",
                  color: "#8F99AA",
                  fontSize: "10px",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  fontFamily: "'DM Mono', monospace",
                  fontWeight: 500,
                }}
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={row.endpoint} style={{ background: index % 2 === 0 ? "rgba(255,255,255,0.015)" : "transparent" }}>
              <td style={{ padding: "11px 10px", color: "#DCE1EA", fontSize: "12px" }}>{row.endpoint}</td>
              <td style={{ padding: "11px 10px", color: row.score > 60 ? "#C0504A" : row.score > 30 ? "#B8923A" : "#4DA882", fontSize: "12px" }}>
                {row.score}/100
              </td>
              <td style={{ padding: "11px 10px", color: "#AAB2C0", fontSize: "12px" }}>{row.findings}</td>
              <td style={{ padding: "11px 10px" }}>
                <span
                  style={{
                    color: statusColor[row.status],
                    border: `1px solid ${statusColor[row.status]}40`,
                    background: `${statusColor[row.status]}18`,
                    borderRadius: "999px",
                    padding: "2px 8px",
                    fontFamily: "'DM Mono', monospace",
                    fontSize: "10px",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                  }}
                >
                  {row.status}
                </span>
              </td>
              <td style={{ padding: "11px 10px", color: "#7A8494", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
                {row.lastScan}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
