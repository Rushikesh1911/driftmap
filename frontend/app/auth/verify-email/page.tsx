"use client";

import { useEffect, useState } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AxiosError } from "axios";
import { api } from "@/lib/api";

export default function VerifyEmailPage() {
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
            Verifying your email...
          </p>
        </section>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const run = async () => {
      if (!token) {
        setErrorMessage("Verification token is missing.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get<{ message: string }>(
          `/auth/verify-email?token=${encodeURIComponent(token)}`,
        );
        setSuccessMessage(response.data.message);
      } catch (error) {
        const axiosError = error as AxiosError<{ message?: string }>;
        setErrorMessage(
          axiosError.response?.data?.message ?? "Email verification failed.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void run();
  }, [token]);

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
          marginBottom: "12px",
          fontWeight: 600,
        }}
      >
        Verify email
      </h1>

      {isLoading ? (
        <p style={{ color: "#9AA3B3", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          Verifying your email...
        </p>
      ) : null}

      {errorMessage ? (
        <p style={{ color: "#E25757", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          {errorMessage}
        </p>
      ) : null}

      {successMessage ? (
        <p style={{ color: "#4DA882", fontFamily: "'DM Mono', monospace", fontSize: "12px" }}>
          {successMessage}
        </p>
      ) : null}

      <div style={{ marginTop: "16px" }}>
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
          Go to sign in
        </Link>
      </div>
    </section>
  );
}
