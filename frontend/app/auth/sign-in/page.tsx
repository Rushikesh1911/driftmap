"use client";

import Link from "next/link";
import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";
import SocialAuthButtons from "@/components/SocialAuthButtons";

export default function SignInPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getEmailError = (value: string) => {
    if (!value.trim()) return "Email is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address.";
    return "";
  };

  const getPasswordError = (value: string) => {
    if (!value.trim()) return "Password is required.";
    if (value.length < 8) return "Password must be at least 8 characters.";
    return "";
  };

  const emailError = getEmailError(form.email);
  const passwordError = getPasswordError(form.password);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTouched({ email: true, password: true });
    if (emailError || passwordError) return;

    try {
      setIsSubmitting(true);
      const response = await api.post<{
        token: string;
        user: { id: string; fullName: string; email: string };
      }>("/auth/login", {
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("driftmap_token", response.data.token);
      setSuccessMessage("Login successful.");
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setErrorMessage(
        axiosError.response?.data?.message ?? "Login failed. Please try again.",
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
          href="/"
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
          ← Back to home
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
          Sign in
        </h1>
        <p
          style={{
            color: "#8F99AA",
            fontFamily: "'DM Mono', monospace",
            fontSize: "12px",
            lineHeight: 1.7,
          }}
        >
          Access your DriftMap workspace and continue monitoring API drift.
        </p>
      </div>

      <SocialAuthButtons />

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
            value={form.email}
            onChange={(e) => setForm((value) => ({ ...value, email: e.target.value }))}
            onBlur={() => setTouched((value) => ({ ...value, email: true }))}
            style={{
              padding: "12px",
              borderColor: touched.email && emailError ? "rgba(226,87,87,0.5)" : undefined,
            }}
          />
          {touched.email && emailError ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{emailError}</span>
          ) : null}
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Password
          </span>
          <input
            className="input"
            type="password"
            name="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm((value) => ({ ...value, password: e.target.value }))}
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

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", marginTop: "2px" }}>
          <label style={{ display: "inline-flex", alignItems: "center", gap: "7px", color: "#8F99AA", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>
            <input type="checkbox" name="remember" />
            Remember me
          </label>
          <Link href="/auth/forgot-password" style={{ color: "#C9A84C", fontSize: "11px", textDecoration: "none", fontFamily: "'DM Mono', monospace" }}>
            Forgot password?
          </Link>
        </div>

        {errorMessage ? (
          <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span style={{ color: "#4DA882", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{successMessage}</span>
        ) : null}

        <button
          type="submit"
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
          disabled={isSubmitting}
        >
          {isSubmitting ? "Signing in..." : "Sign in to DriftMap"}
        </button>
      </form>

      <p style={{ marginTop: "16px", textAlign: "center", color: "#778194", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>
        New here?{" "}
        <Link href="/auth/sign-up" style={{ color: "#C9A84C", textDecoration: "none" }}>
          Create account
        </Link>
      </p>
    </section>
  );
}
