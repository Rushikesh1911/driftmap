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
    <section className="auth-shell auth-card">
      <div className="mb-6">
        <Link href="/auth/sign-in" className="auth-back-link">
          ← Back to sign in
        </Link>
        <h1 className="auth-heading">Forgot password</h1>
        <p className="auth-description">
          Enter your account email and we&apos;ll send a reset link.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="auth-field">
          <span className="auth-label">Work Email</span>
          <input
            className={`auth-input ${touched && emailError ? "auth-input-error" : ""}`}
            type="email"
            name="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
          />
          {touched && emailError ? (
            <span className="auth-error">{emailError}</span>
          ) : null}
        </label>

        <button type="submit" disabled={isSubmitting} className="auth-submit">
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>

        {errorMessage ? (
          <span className="auth-error">{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span className="auth-success">{successMessage}</span>
        ) : null}
      </form>
    </section>
  );
}
