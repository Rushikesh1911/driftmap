import Link from "next/link";

type DashboardHeaderProps = {
  workspaceName: string;
};

export default function DashboardHeader({ workspaceName }: DashboardHeaderProps) {
  return (
    <header
      style={{
        padding: "18px 20px",
        marginBottom: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
        flexWrap: "wrap",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "12px",
        background: "#181D29",
      }}
    >
      <div>
        <p
          style={{
            color: "#778095",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: "6px",
          }}
        >
          Workspace
        </p>
        <h1
          style={{
            color: "#ECEFF5",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "34px",
            lineHeight: 1,
            fontWeight: 600,
          }}
        >
          {workspaceName}
        </h1>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
        <Link
          href="/"
          style={{
            textDecoration: "none",
            padding: "9px 12px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#A7B0C2",
            borderRadius: "8px",
            border: "1px solid rgba(255,255,255,0.12)",
            background: "transparent",
          }}
        >
          Back to site
        </Link>
        <button
          style={{
            padding: "9px 12px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#201804",
            borderRadius: "8px",
            border: "1px solid rgba(201,168,76,0.45)",
            background: "#C9A84C",
            fontWeight: 700,
          }}
        >
          Run Scan
        </button>
      </div>
    </header>
  );
}
