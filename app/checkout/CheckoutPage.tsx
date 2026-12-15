"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  ReceiptText,
  ShoppingCart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import CheckoutStepper from "@/components/checkout/CheckoutStepper";
import CheckoutSteps from "@/components/checkout/CheckoutSteps";
import OrderSummary from "@/components/checkout/OrderSummary";
import { useCartStore } from "@/stores/cartStore";
import { useBranch } from "@/contexts/BranchContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslate } from "@/hooks/useTranslate";
import {
  calculateTotals,
  computeShopTotalWeightGrams,
  getEmptyCheckoutForm,
  splitCartItems,
  submitOrder,
  validateCheckout,
  validateCheckoutStep,
  type CheckoutForm,
} from "@/lib/orders";

const theme = {
  page: "min-h-screen bg-[#fff8ed] text-slate-900 transition-colors duration-500 dark:bg-slate-950 dark:text-white",
  card: "rounded-3xl border border-black/5 bg-white/90 shadow-sm backdrop-blur dark:border-white/10 dark:bg-slate-900/70",
  muted: "text-slate-600 dark:text-slate-400",
};

/**
 * صفحهٔ ثبت سفارش.
 *
 * چرخه‌ی کامل:
 *   سبد (localStorage) → اطلاعات مشتری → نوع سفارش → پرداخت و یادداشت → مرور
 *   → insert در جدول orders → پاک‌سازی سبد → صفحهٔ موفقیت.
 *   اگر insert شکست بخورد، سبد دست‌نخورده می‌ماند تا مشتری دوباره تلاش کند.
 */
export default function CheckoutPage() {
  const { language } = useLanguage();
  const t = useTranslate();
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { selectedBranch } = useBranch();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState<CheckoutForm>(() => getEmptyCheckoutForm());
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const totals = useMemo(
    () => calculateTotals(items, form.orderType),
    [items, form.orderType],
  );
  const { restaurantItems, shopItems } = useMemo(
    () => splitCartItems(items),
    [items],
  );
  const hasRestaurantItems = restaurantItems.length > 0;
  const hasShopItems = shopItems.length > 0;
  const totalShopWeightGrams = useMemo(
    () => computeShopTotalWeightGrams(items),
    [items],
  );

  const branchName = useMemo(() => {
    if (!selectedBranch) return null;
    if (language === "fa") return selectedBranch.name_fa;
    if (language === "ar")
      return selectedBranch.name_ar || selectedBranch.name_fa;
    return selectedBranch.name_en || selectedBranch.name_fa;
  }, [selectedBranch, language]);

  const isRTL = language !== "en";
  const dir = isRTL ? "rtl" : "ltr";
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;
  const NextIcon = isRTL ? ArrowLeft : ArrowRight;

  const labels = [
    t("checkoutStepCustomer"),
    t("checkoutStepShipping"),
    t("checkoutStepPayment"),
    t("checkoutStepReview"),
  ];

  const handleNext = useCallback(() => {
    const stepErrors = validateCheckoutStep(step, form, items);
    if (stepErrors.length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors([]);
    setSubmitError(null);
    setStep((previous) => Math.min(4, previous + 1));
  }, [form, items, step]);

  const handleBack = useCallback(() => {
    setErrors([]);
    setSubmitError(null);
    setStep((previous) => Math.max(1, previous - 1));
  }, []);

  const handleJumpStep = useCallback((targetStep: number) => {
    setErrors([]);
    setSubmitError(null);
    setStep(targetStep);
  }, []);

  const handleSubmit = useCallback(async () => {
    const validation = validateCheckout(form, items);
    if (validation.length > 0) {
      setErrors(validation);
      const firstError = validation[0];
      if (
        firstError === "checkoutDeliveryAddress" ||
        firstError === "checkoutInterCityCity" ||
        firstError === "checkoutPhone"
      ) {
        setStep(2);
      } else {
        setStep(1);
      }
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    const result = await submitOrder({
      form,
      items,
      branchId: selectedBranch?.id ?? null,
    });

    if (result.error || !result.orderId) {
      setSubmitting(false);
      setSubmitError(result.error ?? t("checkoutError"));
      return;
    }

    clearCart();
    const langSuffix = language === "fa" ? "" : `&lang=${language}`;
    router.push(
      `/checkout/success?order_id=${encodeURIComponent(result.orderId)}${langSuffix}`,
    );
  }, [form, items, selectedBranch?.id, clearCart, router, t, language]);

  if (items.length === 0) {
    return (
      <div className={`min-h-screen ${theme.page}`} dir={dir}>
        <header className="sticky top-0 z-30 border-b border-black/5 bg-[#fff8ed]/85 backdrop-blur dark:border-white/10 dark:bg-slate-950/85">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link
              href="/menu"
              className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-bold transition hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
            >
              <BackIcon size={16} />
              {t("checkoutBackToCart")}
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/my-orders"
                className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-xs font-bold transition hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
              >
                <ReceiptText size={14} />
                {t("checkoutViewOrders")}
              </Link>
              <LanguageSwitcher />
            </div>
          </div>
        </header>

        <main className="mx-auto flex min-h-[calc(100vh-140px)] max-w-xl flex-col items-center justify-center px-4 py-10 text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
            <ShoppingCart size={30} />
          </div>
          <h1 className="text-2xl font-black sm:text-3xl">
            {t("checkoutEmpty")}
          </h1>
          <p className={`mt-2 text-sm ${theme.muted}`}>
            {t("checkoutEmptyHint")}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/menu">
              <Button className="h-12 rounded-full px-8">
                {t("checkoutGoMenu")}
              </Button>
            </Link>
            <Link href="/my-orders">
              <Button variant="outline" className="h-12 rounded-full px-6">
                <ReceiptText size={16} />
                {t("checkoutViewOrders")}
              </Button>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme.page}`} dir={dir}>
      <header className="sticky top-0 z-30 border-b border-black/5 bg-[#fff8ed]/85 backdrop-blur dark:border-white/10 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-sm font-bold transition hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
          >
            <BackIcon size={16} />
            {t("checkoutBackToCart")}
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/my-orders"
              className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-xs font-bold transition hover:bg-white dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
            >
              <ReceiptText size={14} />
              <span className="hidden sm:inline">{t("checkoutViewOrders")}</span>
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        <div className="mb-6">
          <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            {t("checkout")}
          </p>
          <h1 className="mt-2 text-3xl font-black sm:text-5xl">
            {t("checkoutTitle")}
          </h1>
          <p className={`mt-2 max-w-2xl text-sm leading-7 ${theme.muted}`}>
            {t("checkoutSubtitle")}
          </p>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm font-bold text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300"
          >
            <span className="mt-0.5">⚠️</span>
            <span className="flex-1" dir="auto">
              {submitError}
            </span>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <section className={`${theme.card} p-4 sm:p-6`}>
            <CheckoutStepper
              currentStep={step}
              labels={labels}
              dir={dir}
              onStepClick={handleJumpStep}
            />

            <div className="mt-7" aria-live="polite">
              <CheckoutSteps
                step={step}
                form={form}
                setForm={setForm}
                errors={errors}
                t={t}
                hasRestaurantItems={hasRestaurantItems}
                hasShopItems={hasShopItems}
                totalShopWeightGrams={totalShopWeightGrams}
              />
            </div>

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-black/5 pt-6 dark:border-white/10">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                disabled={submitting || step === 1}
              >
                <BackIcon size={16} />
                {t("back")}
              </Button>

              {step < 4 ? (
                <Button
                  type="button"
                  onClick={handleNext}
                  className="h-12 rounded-full px-8"
                >
                  {t("next")}
                  <NextIcon size={18} />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="h-12 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-8 text-white shadow-xl shadow-emerald-500/25 hover:from-emerald-600 hover:to-teal-600"
                >
                  {submitting ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <Check size={18} />
                  )}
                  {submitting ? t("checkoutSubmitting") : t("checkoutSubmit")}
                </Button>
              )}
            </div>
          </section>

          <OrderSummary
            items={items}
            totals={totals}
            branchName={branchName}
          />
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 text-center text-[11px] opacity-50">
        © {new Date().getFullYear()} Vatandar Restaurant
      </footer>
    </div>
  );
}
