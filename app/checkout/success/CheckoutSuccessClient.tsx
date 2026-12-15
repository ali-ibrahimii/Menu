"use client";

import Link from "next/link";
import { CheckCircle2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslate } from "@/hooks/useTranslate";
import { formatOrderNumber } from "@/lib/orders";

export default function CheckoutSuccessClient({
  orderId,
}: {
  orderId: string | null;
}) {
  const { language } = useLanguage();
  const t = useTranslate();
  const orderNumber = formatOrderNumber(orderId);
  const dir = language === "en" ? "ltr" : "rtl";

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#fff8ed] px-4 py-6 text-slate-900 dark:bg-slate-950 dark:text-white"
    >
      <header className="mx-auto flex max-w-xl justify-end">
        <LanguageSwitcher />
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-140px)] max-w-xl flex-col items-center justify-center text-center">
        <div className="mb-6 flex h-18 w-18 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-300">
          <CheckCircle2 size={38} />
        </div>

        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
          {t("checkout")}
        </p>
        <h1 className="mt-2 text-3xl font-black sm:text-5xl">
          {t("checkoutSuccess")}
        </h1>
        <p className="mt-3 text-sm leading-7 opacity-70">
          {t("checkoutSuccessSubtitle")}
        </p>

        <div className="mt-6 w-full rounded-3xl border border-black/5 bg-white/90 p-5 text-start shadow-sm dark:border-white/10 dark:bg-slate-900/70">
          <p className="text-[11px] font-bold uppercase tracking-widest opacity-50">
            {t("checkoutSuccessOrderNumber")}
          </p>
          <p className="mt-1 text-2xl font-black tracking-widest" dir="ltr">
            {orderNumber}
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 border-t border-dashed border-black/10 pt-4 text-[11px] opacity-60 dark:border-white/10">
            <Package size={14} className="shrink-0" />
            <span>{t("checkoutShopPickupNotice")}</span>
          </div>
        </div>

        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row">
          <Link href="/my-orders" className="flex-1">
            <Button className="h-12 w-full rounded-full">
              {t("checkoutViewOrders")}
            </Button>
          </Link>
          <Link href="/menu" className="flex-1">
            <Button
              variant="outline"
              className="h-12 w-full rounded-full border-black/10 bg-white dark:border-white/10 dark:bg-white/[0.06]"
            >
              {t("checkoutContinue")}
            </Button>
          </Link>
        </div>

        <p className="mt-6 text-[11px] leading-5 opacity-55">
          {orderNumber !== "—"
            ? t("checkoutSuccessTrackingHint")
            : t("checkoutSuccessProcessingHint")}
        </p>
      </main>
    </div>
  );
}
