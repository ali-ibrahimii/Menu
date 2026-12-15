"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/shopWeights";

type CheckoutStepperProps = {
  currentStep: number;
  labels: string[];
  dir?: "ltr" | "rtl";
  onStepClick?: (step: number) => void;
};

/**
 * نوار گام‌های چهارمرحله‌ای ثبت سفارش.
 * گام‌های تکمیل‌شده قابل کلیک هستند تا مشتری به‌راحتی برای ویرایش به مرحلهٔ قبلی برگردد.
 */
export default function CheckoutStepper({
  currentStep,
  labels,
  dir = "rtl",
  onStepClick,
}: CheckoutStepperProps) {
  const { language } = useLanguage();

  return (
    <nav aria-label="Checkout progress" dir={dir}>
      <ol className="flex w-full items-start gap-1.5">
        {labels.map((label, index) => {
          const step = index + 1;
          const isComplete = step < currentStep;
          const isActive = step === currentStep;
          const canJump = isComplete && typeof onStepClick === "function";

          const state = isComplete
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/10 dark:text-emerald-300"
            : isActive
              ? "border-emerald-500 bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 dark:bg-emerald-400 dark:text-slate-950"
              : "border-black/10 bg-white text-slate-500 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400";

          const content = (
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-black transition-colors",
                  state,
                )}
                aria-current={isActive ? "step" : undefined}
              >
                {isComplete ? (
                  <Check size={13} strokeWidth={3} />
                ) : (
                  formatNumber(step, language)
                )}
              </span>
              <span
                className={cn(
                  "hidden text-xs font-bold sm:block",
                  isActive
                    ? "text-slate-950 dark:text-white"
                    : "text-slate-500 dark:text-slate-400",
                )}
              >
                {label}
              </span>
            </div>
          );

          return (
            <li
              key={step}
              className="flex flex-1 items-start gap-2 last:flex-none"
            >
              {canJump ? (
                <button
                  type="button"
                  onClick={() => onStepClick(step)}
                  className="cursor-pointer rounded-full transition hover:opacity-80"
                >
                  {content}
                </button>
              ) : (
                content
              )}
              {index < labels.length - 1 && (
                <span
                  className={cn(
                    "mt-3.5 h-px flex-1 transition-colors",
                    isComplete
                      ? "bg-emerald-500/40 dark:bg-emerald-400/40"
                      : "bg-black/10 dark:bg-white/10",
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
