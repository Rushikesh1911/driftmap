import type { EndpointHealth } from "@/components/dashboard/types";

type EndpointHealthTableProps = {
  rows: EndpointHealth[];
};

const statusColor: Record<EndpointHealth["status"], string> = {
  healthy: "#5BB98F",
  watch: "#C9A84C",
  critical: "#E07171",
};

export default function EndpointHealthTable({ rows }: EndpointHealthTableProps) {
  return (
    <section
      style={{
        padding: "18px",
        overflowX: "auto",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
        background: "#181D29",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px", gap: "10px", flexWrap: "wrap" }}>
        <h2
          style={{
            color: "#ECEFF5",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "30px",
            lineHeight: 1,
          }}
        >
          Endpoint Health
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
          <tr style={{ background: "#1D2330" }}>
            {["Endpoint", "Score", "Findings", "Status", "Last Scan"].map((header) => (
              <th
                key={header}
                style={{
                  textAlign: "left",
                  padding: "10px",
                  color: "#778095",
                  fontSize: "10px",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  borderBottom: "1px solid rgba(255,255,255,0.07)",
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
            <tr key={row.endpoint} style={{ background: index % 2 === 0 ? "#171C28" : "transparent" }}>
              <td style={{ padding: "11px 10px", color: "#E0E6F0", fontSize: "12px" }}>{row.endpoint}</td>
              <td style={{ padding: "11px 10px", color: row.score > 60 ? "#E07171" : row.score > 30 ? "#C9A84C" : "#5BB98F", fontSize: "12px" }}>
                {row.score}/100
              </td>
              <td style={{ padding: "11px 10px", color: "#A7B0C2", fontSize: "12px" }}>{row.findings}</td>
              <td style={{ padding: "11px 10px" }}>
                <span
                  style={{
                    color: statusColor[row.status],
                    border: `1px solid ${statusColor[row.status]}45`,
                    background: `${statusColor[row.status]}20`,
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
              <td style={{ padding: "11px 10px", color: "#778095", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
                {row.lastScan}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
