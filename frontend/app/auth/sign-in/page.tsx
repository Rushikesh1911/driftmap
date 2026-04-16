"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";
import SocialAuthButtons from "@/components/SocialAuthButtons";
import { setAuthToken } from "@/lib/authToken";

export default function SignInPage() {
  const router = useRouter();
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
        isFirstLogin?: boolean;
        user: { id: string; fullName: string; email: string };
      }>("/auth/login", {
        email: form.email,
        password: form.password,
      });

      setAuthToken(response.data.token);
      setSuccessMessage("Login successful.");
      router.replace(response.data.isFirstLogin ? "/onboarding" : "/dashboard");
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
    <section className="auth-shell auth-card">
      <div className="mb-6">
        <Link href="/" className="auth-back-link">
          ← Back to home
        </Link>
        <h1 className="auth-heading">Sign in</h1>
        <p className="auth-description">
          Access your DriftMap workspace and continue monitoring API drift.
        </p>
      </div>

      <SocialAuthButtons />

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="auth-field">
          <span className="auth-label">Work Email</span>
          <input
            className={`auth-input ${touched.email && emailError ? "auth-input-error" : ""}`}
            type="email"
            name="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={(e) => setForm((value) => ({ ...value, email: e.target.value }))}
            onBlur={() => setTouched((value) => ({ ...value, email: true }))}
          />
          {touched.email && emailError ? (
            <span className="auth-error">{emailError}</span>
          ) : null}
        </label>

        <label className="auth-field">
          <span className="auth-label">Password</span>
          <input
            className={`auth-input ${touched.password && passwordError ? "auth-input-error" : ""}`}
            type="password"
            name="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm((value) => ({ ...value, password: e.target.value }))}
            onBlur={() => setTouched((value) => ({ ...value, password: true }))}
          />
          {touched.password && passwordError ? (
            <span className="auth-error">{passwordError}</span>
          ) : null}
        </label>

        <div className="auth-inline-row">
          <label className="auth-checkbox-label">
            <input type="checkbox" name="remember" />
            Remember me
          </label>
          <Link href="/auth/forgot-password" className="auth-link">
            Forgot password?
          </Link>
        </div>

        {errorMessage ? (
          <span className="auth-error">{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span className="auth-success">{successMessage}</span>
        ) : null}

        <button type="submit" className="auth-submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in to DriftMap"}
        </button>
      </form>

      <p className="auth-footer-text">
        New here?{" "}
        <Link href="/auth/sign-up" className="auth-link">
          Create account
        </Link>
      </p>
    </section>
  );
}
