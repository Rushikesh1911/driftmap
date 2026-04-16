"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { setAuthToken } from "@/lib/authToken";

export default function OauthCallbackPage() {
  return (
    <Suspense
      fallback={
        <section
          className="card"
          style={{
            width: "100%",
            maxWidth: "460px",
            padding: "28px",
            background:
              "linear-gradient(165deg, rgba(15, 16, 22, 0.96) 0%, rgba(10, 11, 16, 0.99) 100%)",
          }}
        >
          <p
            style={{
              color: "#9AA3B3",
              fontFamily: "'DM Mono', monospace",
              fontSize: "12px",
            }}
          >
            Finishing social sign-in...
          </p>
        </section>
      }
    >
      <OauthCallbackContent />
    </Suspense>
  );
}

function OauthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);
  const provider = useMemo(() => searchParams.get("provider") ?? "", [searchParams]);
  const isFirstLogin = useMemo(
    () => searchParams.get("isFirstLogin") === "1",
    [searchParams],
  );

  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setErrorMessage("OAuth token is missing. Please try again.");
      return;
    }

    setAuthToken(token);
    router.replace(isFirstLogin ? "/onboarding" : "/dashboard");
  }, [isFirstLogin, router, token]);

  return (
    <section
      className="card"
      style={{
        width: "100%",
        maxWidth: "460px",
        padding: "28px",
        background:
          "linear-gradient(165deg, rgba(15, 16, 22, 0.96) 0%, rgba(10, 11, 16, 0.99) 100%)",
      }}
    >
      <h1
        style={{
          color: "#EDE9DE",
          fontFamily: "'Cormorant Garamond', Georgia, serif",
          fontSize: "40px",
          lineHeight: 1,
          marginBottom: "10px",
          fontWeight: 600,
        }}
      >
        Continue with {provider || "OAuth"}
      </h1>

      {errorMessage ? (
        <p style={{ color: "#E25757", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          {errorMessage}
        </p>
      ) : (
        <p style={{ color: "#9AA3B3", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          Logging you in and redirecting...
        </p>
      )}

      {errorMessage ? (
        <div style={{ marginTop: "14px" }}>
          <Link
            href="/auth/sign-in"
            style={{
              color: "#C9A84C",
              textDecoration: "none",
              fontFamily: "'DM Mono', monospace",
              fontSize: "11px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Back to sign in
          </Link>
        </div>
      ) : null}
    </section>
  );
}
