"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { AxiosError } from "axios";
import { subscribeToUpdates } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function GithubIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [isTouched, setIsTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el); // ✅ stop observing after trigger
        }
      },
      { threshold: 0.15 }
    );

    obs.observe(el);

    return () => {
      obs.disconnect();
    };
  }, []);

  const getEmailError = (value: string) => {
    const normalizedValue = value.trim();

    if (!normalizedValue) {
      return "Please enter your email address.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedValue)) {
      return "Please enter a valid email address.";
    }

    return "";
  };

  const emailError = getEmailError(email);

  const handleSubscribe = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTouched(true);
    setErrorMessage("");
    setSuccessMessage("");

    if (emailError) {
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await subscribeToUpdates({
        email: email.trim(),
        source: "landing-cta",
      });

      const submissionMessage = response.emailSent
        ? `${response.message} A confirmation email has been sent successfully.`
        : response.message;

      setSuccessMessage(submissionMessage);

      if (!response.alreadySubscribed) {
        setEmail("");
        setIsTouched(false);
      }
    } catch (error) {
      const axiosError = error as AxiosError<{ message?: string }>;
      setErrorMessage(
        axiosError.response?.data?.message ??
          "Unable to subscribe right now. Please try again in a moment.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section py-24 lg:py-28">
      <div className="container">
        <Card
          ref={ref}
          className="relative overflow-hidden border-cyan-300/20 bg-[linear-gradient(180deg,rgba(17,24,38,0.92)_0%,rgba(11,15,20,0.96)_100%)] text-center transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(24px)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.12)_0%,transparent_65%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />

          <CardContent className="relative z-10 space-y-6 px-6 py-12 sm:px-10 lg:px-14 lg:py-14">
            <div className="inline-flex rounded-md border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-cyan-200">
              Ready to stop the drift?
            </div>

            <h2 className="mx-auto max-w-3xl text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl lg:text-5xl">
              Catch drift before users do.
              <br />
              <span className="text-cyan-200">Ship with confidence.</span>
            </h2>

            <p className="mx-auto max-w-2xl text-sm leading-7 text-slate-400">
              Run your first check in minutes and get ranked drift reports with clear next actions. No setup overhead,
              no noisy alerts.
            </p>

            <form onSubmit={handleSubscribe} noValidate className="mx-auto max-w-2xl space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Input
                  type="email"
                  name="newsletterEmail"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  onBlur={() => setIsTouched(true)}
                  placeholder="Enter your work email"
                  aria-label="Work email"
                  className={`h-11 text-sm ${
                    isTouched && emailError ? "border-rose-400/60 focus:border-rose-400/70" : ""
                  }`}
                />
                <Button type="submit" size="lg" disabled={isSubmitting} className="h-11 min-w-52 px-5">
                  {isSubmitting ? "Subscribing..." : "Get product updates"}
                </Button>
              </div>

              {isTouched && emailError ? (
                <p className="text-left font-mono text-[11px] text-rose-300">{emailError}</p>
              ) : null}

              {errorMessage ? (
                <p className="font-mono text-[11px] text-rose-300">{errorMessage}</p>
              ) : null}

              {successMessage ? (
                <p className="font-mono text-[11px] text-emerald-300">{successMessage}</p>
              ) : null}
            </form>

            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/auth/sign-up" aria-label="Get started with DriftMap">
                <Button size="lg" className="min-w-52">
                  <Zap size={16} />
                  Get started — it&apos;s free
                  <ArrowRight size={15} />
                </Button>
              </Link>

              <a
                href="https://github.com/Rushikesh1911/driftmap"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View DriftMap on GitHub"
              >
                <Button variant="outline" size="lg" className="min-w-52">
                  <GithubIcon size={16} />
                  Star on GitHub
                </Button>
              </a>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-slate-500">
              No credit card · Free tier forever · Open source CLI
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}