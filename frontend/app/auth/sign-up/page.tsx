"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";
import SocialAuthButtons from "@/components/SocialAuthButtons";

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const getNameError = (value: string) => {
    if (!value.trim()) return "Full name is required.";
    if (value.trim().length < 2) return "Full name must be at least 2 characters.";
    return "";
  };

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

  const getConfirmPasswordError = (value: string, password: string) => {
    if (!value.trim()) return "Please confirm your password.";
    if (value !== password) return "Passwords do not match.";
    return "";
  };

  const nameError = getNameError(form.name);
  const emailError = getEmailError(form.email);
  const passwordError = getPasswordError(form.password);
  const confirmPasswordError = getConfirmPasswordError(form.confirmPassword, form.password);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTriedSubmit(true);
    setErrorMessage("");
    setSuccessMessage("");
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    if (nameError || emailError || passwordError || confirmPasswordError || !acceptedTerms) return;

    try {
      setIsSubmitting(true);
      const response = await api.post<{ message: string }>("/auth/register", {
        fullName: form.name,
        email: form.email,
        password: form.password,
      });

      setSuccessMessage(response.data.message);
      window.setTimeout(() => {
        router.push("/auth/sign-in");
      }, 1200);
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setErrorMessage(
        axiosError.response?.data?.message ?? "Registration failed. Please try again.",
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
        <h1 className="auth-heading">Create account</h1>
        <p className="auth-description">
          Start free, connect your first API, and catch drift before release.
        </p>
      </div>

      <SocialAuthButtons />

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <label className="auth-field">
          <span className="auth-label">Full Name</span>
          <input
            className={`auth-input ${touched.name && nameError ? "auth-input-error" : ""}`}
            type="text"
            name="name"
            placeholder="Rushikesh Patil"
            value={form.name}
            onChange={(e) => setForm((value) => ({ ...value, name: e.target.value }))}
            onBlur={() => setTouched((value) => ({ ...value, name: true }))}
          />
          {touched.name && nameError ? (
            <span className="auth-error">{nameError}</span>
          ) : null}
        </label>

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
          <div className="relative">
            <input
              className={`auth-input pr-10 ${touched.password && passwordError ? "auth-input-error" : ""}`}
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => setForm((value) => ({ ...value, password: e.target.value }))}
              onBlur={() => setTouched((value) => ({ ...value, password: true }))}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center bg-transparent p-0 text-slate-400"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.password && passwordError ? (
            <span className="auth-error">{passwordError}</span>
          ) : null}
        </label>

        <label className="auth-field">
          <span className="auth-label">Confirm Password</span>
          <div className="relative">
            <input
              className={`auth-input pr-10 ${touched.confirmPassword && confirmPasswordError ? "auth-input-error" : ""}`}
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={(e) => setForm((value) => ({ ...value, confirmPassword: e.target.value }))}
              onBlur={() => setTouched((value) => ({ ...value, confirmPassword: true }))}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              className="absolute right-2.5 top-1/2 inline-flex -translate-y-1/2 items-center justify-center bg-transparent p-0 text-slate-400"
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.confirmPassword && confirmPasswordError ? (
            <span className="auth-error">{confirmPasswordError}</span>
          ) : null}
        </label>

        <label className="mt-0.5 inline-flex items-start gap-2 font-mono text-[11px] leading-6 text-slate-400">
          <input
            type="checkbox"
            name="terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5"
          />
          I agree to the Terms and Privacy Policy.
        </label>
        {triedSubmit && !acceptedTerms ? (
          <span className="-mt-1 auth-error">
            Please accept Terms and Privacy Policy.
          </span>
        ) : null}

        {errorMessage ? (
          <span className="auth-error">{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span className="auth-success">{successMessage}</span>
        ) : null}

        <button
          type="submit"
          disabled={!acceptedTerms || isSubmitting}
          className="auth-submit"
        >
          {isSubmitting ? "Creating account..." : "Create DriftMap account"}
        </button>
      </form>

      <p className="auth-footer-text">
        Already have an account?{" "}
        <Link href="/auth/sign-in" className="auth-link">
          Sign in
        </Link>
      </p>
    </section>
  );
}
