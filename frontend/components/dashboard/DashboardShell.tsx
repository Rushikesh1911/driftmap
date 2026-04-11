import type { ReactNode } from "react";

type DashboardShellProps = {
  children: ReactNode;
};

export default function DashboardShell({ children }: DashboardShellProps) {
  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "28px 20px 40px",
        background:
          "radial-gradient(900px 360px at 15% -10%, rgba(201,168,76,0.12), transparent 58%), #08090d",
      }}
    >
      <div className="container" style={{ maxWidth: "1180px" }}>
        {children}
      </div>
    </main>
  );
}
