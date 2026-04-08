"use client";

import Link from "next/link";
import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getEmailError = (value: string) => {
    if (!value.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
    return "";
  };

  const emailError = getEmailError(email);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTouched(true);
    if (emailError) return;

    try {
      setIsSubmitting(true);
      const response = await api.post<{ message: string }>("/auth/forgot-password", {
        email,
      });
      setSuccessMessage(response.data.message);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setErrorMessage(
        axiosError.response?.data?.message ??
          "Could not send reset request. Please try again.",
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
          Forgot password
        </h1>
        <p
          style={{
            color: "#8F99AA",
            fontFamily: "'DM Mono', monospace",
            fontSize: "12px",
            lineHeight: 1.7,
          }}
        >
          Enter your account email and we&apos;ll send a reset link.
        </p>
      </div>

      <form style={{ display: "grid", gap: "12px" }} onSubmit={handleSubmit} noValidate>
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Work Email
          </span>
          <input
            className="input"
            type="email"
            name="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            style={{
              padding: "12px",
              borderColor: touched && emailError ? "rgba(226,87,87,0.5)" : undefined,
            }}
          />
          {touched && emailError ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{emailError}</span>
          ) : null}
        </label>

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
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>

        {errorMessage ? (
          <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span style={{ color: "#4DA882", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{successMessage}</span>
        ) : null}
      </form>
    </section>
  );
}
