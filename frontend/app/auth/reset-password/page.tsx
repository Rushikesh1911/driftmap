"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useMemo, useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";

export default function ResetPasswordPage() {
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
              fontSize: "12px",
              fontFamily: "'DM Mono', monospace",
            }}
          >
            Loading reset form...
          </p>
        </section>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({ password: false, confirmPassword: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getPasswordError = (value: string) => {
    if (!value.trim()) return "Password is required.";
    if (value.length < 8) return "Password must be at least 8 characters.";
    return "";
  };

  const getConfirmPasswordError = (value: string, pass: string) => {
    if (!value.trim()) return "Please confirm your password.";
    if (value !== pass) return "Passwords do not match.";
    return "";
  };

  const passwordError = getPasswordError(password);
  const confirmPasswordError = getConfirmPasswordError(confirmPassword, password);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });
    setErrorMessage("");
    setSuccessMessage("");

    if (!token) {
      setErrorMessage("Reset token is missing.");
      return;
    }

    if (passwordError || confirmPasswordError) return;

    try {
      setIsSubmitting(true);
      const response = await api.post<{ message: string }>("/auth/reset-password", {
        token,
        password,
      });
      setSuccessMessage(response.data.message);
      setPassword("");
      setConfirmPassword("");
      window.setTimeout(() => {
        router.push("/auth/sign-in");
      }, 1200);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setErrorMessage(
        axiosError.response?.data?.message ??
          "Password reset failed. Please request a new reset link.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className="card"
      style={{
        width: "100%",
        maxWidth: "460px",
        padding: "28px",
        background: "linear-gradient(165deg, rgba(15, 16, 22, 0.96) 0%, rgba(10, 11, 16, 0.99) 100%)",
      }}
    >
      <div style={{ marginBottom: "22px" }}>
        <Link
          href="/auth/sign-in"
          style={{
            display: "inline-flex",
            textDecoration: "none",
            color: "#C9A84C",
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: "14px",
          }}
        >
          ← Back to sign in
        </Link>
        <h1
          style={{
            color: "#EDE9DE",
            fontFamily: "'Cormorant Garamond', Georgia, serif",
            fontSize: "40px",
            lineHeight: 1,
            marginBottom: "8px",
            fontWeight: 600,
          }}
        >
          Reset password
        </h1>
        <p
          style={{
            color: "#8F99AA",
            fontFamily: "'DM Mono', monospace",
            fontSize: "12px",
            lineHeight: 1.7,
          }}
        >
          Set a new password for your account.
        </p>
      </div>

      {!token ? (
        <p style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
          Reset token is missing in the URL.
        </p>
      ) : (
        <form style={{ display: "grid", gap: "12px" }} onSubmit={handleSubmit} noValidate>
          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              New Password
            </span>
            <input
              className="input"
              type="password"
              name="password"
              placeholder="Create a strong password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((value) => ({ ...value, password: true }))}
              style={{
                padding: "12px",
                borderColor: touched.password && passwordError ? "rgba(226,87,87,0.5)" : undefined,
              }}
            />
            {touched.password && passwordError ? (
              <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{passwordError}</span>
            ) : null}
          </label>

          <label style={{ display: "grid", gap: "6px" }}>
            <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Confirm Password
            </span>
            <input
              className="input"
              type="password"
              name="confirmPassword"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onBlur={() =>
                setTouched((value) => ({ ...value, confirmPassword: true }))
              }
              style={{
                padding: "12px",
                borderColor:
                  touched.confirmPassword && confirmPasswordError
                    ? "rgba(226,87,87,0.5)"
                    : undefined,
              }}
            />
            {touched.confirmPassword && confirmPasswordError ? (
              <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
                {confirmPasswordError}
              </span>
            ) : null}
          </label>

          {errorMessage ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{errorMessage}</span>
          ) : null}

          {successMessage ? (
            <span style={{ color: "#4DA882", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{successMessage}</span>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              marginTop: "8px",
              padding: "12px 14px",
              borderRadius: "8px",
              border: "1px solid rgba(201,168,76,0.34)",
              background: "linear-gradient(135deg, #C9A84C 0%, #9B7A2A 100%)",
              color: "#0A0B0D",
              fontFamily: "'DM Mono', monospace",
              fontSize: "11px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              fontWeight: 600,
              opacity: isSubmitting ? 0.65 : 1,
            }}
          >
            {isSubmitting ? "Resetting..." : "Reset password"}
          </button>
        </form>
      )}
    </section>
  );
}
