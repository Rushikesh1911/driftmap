import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 20px",
        background:
          "radial-gradient(900px 420px at 50% -5%, rgba(201,168,76,0.14), transparent 62%), #080909",
      }}
    >
      {children}
    </main>
  );
}
