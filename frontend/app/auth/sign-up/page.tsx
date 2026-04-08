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
          Create account
        </h1>
        <p
          style={{
            color: "#8F99AA",
            fontFamily: "'DM Mono', monospace",
            fontSize: "12px",
            lineHeight: 1.7,
          }}
        >
          Start free, connect your first API, and catch drift before release.
        </p>
      </div>

      <SocialAuthButtons />

      <form style={{ display: "grid", gap: "12px" }} onSubmit={handleSubmit} noValidate>
        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Full Name
          </span>
          <input
            className="input"
            type="text"
            name="name"
            placeholder="Rushikesh Patil"
            value={form.name}
            onChange={(e) => setForm((value) => ({ ...value, name: e.target.value }))}
            onBlur={() => setTouched((value) => ({ ...value, name: true }))}
            style={{
              padding: "12px",
              borderColor: touched.name && nameError ? "rgba(226,87,87,0.5)" : undefined,
            }}
          />
          {touched.name && nameError ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{nameError}</span>
          ) : null}
        </label>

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
          <div style={{ position: "relative" }}>
            <input
              className="input"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a strong password"
              value={form.password}
              onChange={(e) => setForm((value) => ({ ...value, password: e.target.value }))}
              onBlur={() => setTouched((value) => ({ ...value, password: true }))}
              style={{
                padding: "12px 42px 12px 12px",
                borderColor: touched.password && passwordError ? "rgba(226,87,87,0.5)" : undefined,
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "#9AA3B3",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
              }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.password && passwordError ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{passwordError}</span>
          ) : null}
        </label>

        <label style={{ display: "grid", gap: "6px" }}>
          <span style={{ color: "#9AA3B3", fontSize: "11px", fontFamily: "'DM Mono', monospace", textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Confirm Password
          </span>
          <div style={{ position: "relative" }}>
            <input
              className="input"
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={(e) => setForm((value) => ({ ...value, confirmPassword: e.target.value }))}
              onBlur={() => setTouched((value) => ({ ...value, confirmPassword: true }))}
              style={{
                padding: "12px 42px 12px 12px",
                borderColor: touched.confirmPassword && confirmPasswordError ? "rgba(226,87,87,0.5)" : undefined,
              }}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
              style={{
                position: "absolute",
                right: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "#9AA3B3",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
              }}
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {touched.confirmPassword && confirmPasswordError ? (
            <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{confirmPasswordError}</span>
          ) : null}
        </label>

        <label style={{ display: "inline-flex", alignItems: "flex-start", gap: "8px", color: "#8F99AA", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginTop: "2px", lineHeight: 1.6 }}>
          <input
            type="checkbox"
            name="terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            style={{ marginTop: "2px" }}
          />
          I agree to the Terms and Privacy Policy.
        </label>
        {triedSubmit && !acceptedTerms ? (
          <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace", marginTop: "-4px" }}>
            Please accept Terms and Privacy Policy.
          </span>
        ) : null}

        {errorMessage ? (
          <span style={{ color: "#E25757", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{errorMessage}</span>
        ) : null}

        {successMessage ? (
          <span style={{ color: "#4DA882", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{successMessage}</span>
        ) : null}

        <button
          type="submit"
          disabled={!acceptedTerms || isSubmitting}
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
            cursor: acceptedTerms && !isSubmitting ? "pointer" : "not-allowed",
            fontWeight: 600,
            opacity: acceptedTerms && !isSubmitting ? 1 : 0.55,
          }}
        >
          {isSubmitting ? "Creating account..." : "Create DriftMap account"}
        </button>
      </form>

      <p style={{ marginTop: "16px", textAlign: "center", color: "#778194", fontFamily: "'DM Mono', monospace", fontSize: "11px" }}>
        Already have an account?{" "}
        <Link href="/auth/sign-in" style={{ color: "#C9A84C", textDecoration: "none" }}>
          Sign in
        </Link>
      </p>
    </section>
  );
}
