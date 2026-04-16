"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type AnswerKey = "role" | "discoverySource" | "teamSize" | "source" | "frequency";

type SetupQuestion = {
  key: AnswerKey;
  label: string;
  placeholder: string;
  options: Array<{ value: string; label: string }>;
};

const setupStages = [
  "Validating workspace preferences",
  "Preparing your first drift scan configuration",
  "Finalizing alert defaults and dashboard layout",
];

const setupQuestions: SetupQuestion[] = [
  {
    key: "role",
    label: "What best describes your role?",
    placeholder: "Select your role",
    options: [
      { value: "founder", label: "Founder / CTO" },
      { value: "engineering-manager", label: "Engineering Manager" },
      { value: "backend-engineer", label: "Backend Engineer" },
      { value: "platform-engineer", label: "Platform / DevOps Engineer" },
      { value: "product", label: "Product / API Program Owner" },
    ],
  },
  {
    key: "discoverySource",
    label: "Where did you hear about DriftMap?",
    placeholder: "Select a channel",
    options: [
      { value: "github", label: "GitHub" },
      { value: "linkedin", label: "LinkedIn / X" },
      { value: "community", label: "Developer community" },
      { value: "friend", label: "Friend or colleague" },
      { value: "search", label: "Search / article" },
    ],
  },
  {
    key: "teamSize",
    label: "How large is your API team?",
    placeholder: "Select team size",
    options: [
      { value: "1-5", label: "1–5 people" },
      { value: "6-20", label: "6–20 people" },
      { value: "21-100", label: "21–100 people" },
      { value: "100+", label: "100+ people" },
    ],
  },
  {
    key: "source",
    label: "What is your primary contract source?",
    placeholder: "Select a source",
    options: [
      { value: "openapi", label: "OpenAPI spec" },
      { value: "postman", label: "Postman collection" },
      { value: "both", label: "Both OpenAPI and Postman" },
    ],
  },
  {
    key: "frequency",
    label: "What drift scan frequency do you prefer?",
    placeholder: "Select scan frequency",
    options: [
      { value: "daily", label: "Daily" },
      { value: "hourly", label: "Hourly" },
      { value: "release", label: "On release/deploy" },
    ],
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<AnswerKey, string>>({
    role: "",
    discoverySource: "",
    teamSize: "",
    source: "",
    frequency: "",
  });
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [setupProgress, setSetupProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);

  const currentQuestion = setupQuestions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestion.key];
  const isLastQuestion = currentQuestionIndex === setupQuestions.length - 1;

  useEffect(() => {
    if (!isSettingUp) {
      return;
    }

    const stageTimer = window.setInterval(() => {
      setStageIndex((value) => {
        if (value >= setupStages.length - 1) {
          window.clearInterval(stageTimer);
          return value;
        }

        return value + 1;
      });
    }, 900);

    const progressTimer = window.setInterval(() => {
      setSetupProgress((value) => {
        if (value >= 100) {
          window.clearInterval(progressTimer);
          return 100;
        }

        return value + 5;
      });
    }, 110);

    const completeTimer = window.setTimeout(() => {
      router.replace("/dashboard");
    }, 2900);

    return () => {
      window.clearTimeout(completeTimer);
      window.clearInterval(stageTimer);
      window.clearInterval(progressTimer);
    };
  }, [isSettingUp, router]);

  const handleAnswerChange = (value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.key]: value,
    }));
  };

  const handleNext = () => {
    if (!currentAnswer) {
      return;
    }

    if (isLastQuestion) {
      setIsSettingUp(true);
      setSetupProgress(8);
      return;
    }

    setCurrentQuestionIndex((value) => value + 1);
  };

  const handleBack = () => {
    if (currentQuestionIndex === 0) {
      return;
    }

    setCurrentQuestionIndex((value) => value - 1);
  };

  return (
    <section className="section py-20 lg:py-24">
      <div className="container">
        <div className="mx-auto max-w-3xl rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(10,12,16,0.94)_0%,rgba(7,9,12,0.98)_100%)] p-8 shadow-[0_18px_45px_rgba(0,0,0,0.35)] sm:p-10">
          <div className="mb-4 inline-flex rounded-md border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-300">
            Initial setup
          </div>

          {!isSettingUp ? (
            <>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
                Answer 5 quick questions.
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                This helps DriftMap personalize your workspace defaults before the first scan.
              </p>

              <div className="mt-8 space-y-4 rounded-lg border border-white/10 bg-black/30 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300">
                    Question {currentQuestionIndex + 1} of {setupQuestions.length}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {Math.round(((currentQuestionIndex + 1) / setupQuestions.length) * 100)}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-slate-200 transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex + 1) / setupQuestions.length) * 100}%` }}
                  />
                </div>

                <label className="mt-3 block space-y-2">
                  <span className="text-sm font-medium text-slate-100">{currentQuestion.label}</span>
                  <select
                    value={currentAnswer}
                    onChange={(event) => handleAnswerChange(event.target.value)}
                    className="w-full rounded-md border border-white/15 bg-black/30 px-3 py-2.5 text-sm text-slate-100 outline-none transition focus:border-white/30"
                  >
                    <option value="" disabled>
                      {currentQuestion.placeholder}
                    </option>
                    {currentQuestion.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentQuestionIndex === 0}
                  className="inline-flex items-center rounded-md border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Back
                </button>

                <button
                  type="button"
                  disabled={!currentAnswer}
                  onClick={handleNext}
                  className="inline-flex items-center rounded-md border border-white/20 bg-slate-100 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-slate-950 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLastQuestion ? "Set up workspace" : "Next question"}
                </button>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center rounded-md border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300 transition hover:bg-white/5"
                >
                  Skip for now
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">
                Setting up your workspace...
              </h1>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                We&apos;re preparing your default scan and dashboard configuration. This takes a few seconds.
              </p>

              <div className="mt-8 rounded-lg border border-white/10 bg-black/30 p-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-slate-300">
                  {setupStages[stageIndex]}
                </p>

                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-slate-200 transition-all duration-200"
                    style={{ width: `${setupProgress}%` }}
                  />
                </div>

                <p className="mt-3 font-mono text-[11px] text-slate-400">{Math.min(setupProgress, 100)}% complete</p>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
