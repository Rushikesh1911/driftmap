import Link from "next/link";

type DashboardHeaderProps = {
  workspaceName: string;
};

export default function DashboardHeader({ workspaceName }: DashboardHeaderProps) {
  return (
    <header
      className="card"
      style={{
        padding: "18px 20px",
        marginBottom: "18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "14px",
        flexWrap: "wrap",
      }}
    >
      <div>
        <p
          style={{
            color: "#8F99AA",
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
            color: "#EDE9DE",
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
          className="btn-ghost"
          style={{
            textDecoration: "none",
            padding: "9px 12px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Back to site
        </Link>
        <button
          className="btn-primary"
          style={{
            padding: "9px 12px",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Run Scan
        </button>
      </div>
    </header>
  );
}
