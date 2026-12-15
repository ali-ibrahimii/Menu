"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {
  Clock,
  MapPin,
  Phone,
  Bike,
  Store,
  Package,
  ArrowLeft,
  ArrowRight,
  Printer,
  Scale,
  UtensilsCrossed,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  CreditCard,
  Banknote,
  ReceiptText,
  Sparkles,
  User,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { FullPageLoader } from "@/components/Loader";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslate } from "@/hooks/useTranslate";
import { cartVariantLabel } from "@/stores/cartStore";
import {
  formatNumber,
  formatPrice,
  formatVariantLabel,
} from "@/lib/shopWeights";
import {
  buildCustomerReceiptHtml,
  openReceiptPrintWindow,
} from "@/components/Receipt80mm";

type OrderItem = {
  id?: string;
  name_fa?: string;
  name_ar?: string;
  name_en?: string;
  price: number;
  quantity: number;
  weight_grams?: number | null;
  variant_label_fa?: string | null;
  variant_label_ar?: string | null;
  variant_label_en?: string | null;
  image_url?: string | null;
  is_store_item?: boolean;
  notes?: string | null;
};

type Order = {
  id: string;
  device_id: string;
  customer_name: string;
  customer_phone: string | null;
  order_type: "dine_in" | "delivery" | "inter_city";
  table_number: string | null;
  delivery_address: string | null;
  inter_city_city: string | null;
  total_price: number;
  delivery_fee: number;
  final_price: number;
  status: string;
  payment_method: string;
  payment_status: string;
  items: OrderItem[];
  notes: string | null;
  created_at: string;
};

type OrderTab = "all" | "active" | "done";

const getDeviceId = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("watandar_device_id");
};

function isCompletedStatus(status: string): boolean {
  return status === "paid" || status === "delivered" || status === "cancelled";
}

function getProgressStepIndex(status: string): number {
  if (status === "paid" || status === "delivered") return 2;
  if (status === "confirmed" || status === "preparing" || status === "ready") {
    return 1;
  }
  return 0;
}

export default function MyOrdersPage() {
  const { language } = useLanguage();
  const t = useTranslate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<OrderTab>("all");

  const isRTL = language !== "en";
  const dir = isRTL ? "rtl" : "ltr";
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;
  const dateLocale =
    language === "fa" ? "fa-IR" : language === "ar" ? "ar-SA" : "en-US";
  const currency = t("price");

  const statusLabel = useCallback(
    (status: string): string => {
      switch (status) {
        case "pending":
          return t("pending");
        case "confirmed":
          return t("confirmed");
        case "preparing":
          return t("processing");
        case "ready":
          return t("completed");
        case "delivered":
          return t("delivered");
        case "paid":
          return t("paid");
        case "cancelled":
          return t("cancelled");
        default:
          return status;
      }
    },
    [t],
  );

  const paymentStatusLabel = useCallback(
    (status: string): string => {
      if (status === "paid") return t("paid");
      if (status === "pending" || status === "unpaid") return t("pending");
      if (status === "cancelled" || status === "failed") return t("cancelled");
      return status;
    },
    [t],
  );

  const getStatusBadgeClasses = (status: string): string => {
    switch (status) {
      case "paid":
      case "delivered":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
      case "confirmed":
      case "preparing":
      case "ready":
        return "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25";
      case "cancelled":
        return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25";
      case "pending":
      default:
        return "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/25";
    }
  };

  const orderTypeLabel = (order: Order): string => {
    if (order.order_type === "delivery") return t("checkoutDelivery");
    if (order.order_type === "inter_city") return t("checkoutInterCity");
    return order.table_number
      ? `${t("checkoutDineIn")} — ${t("myOrdersTable")} ${order.table_number}`
      : t("checkoutDineIn");
  };

  const itemName = (item: OrderItem): string => {
    if (language === "fa") return item.name_fa || item.name_en || "";
    if (language === "ar") return item.name_ar || item.name_fa || "";
    return item.name_en || item.name_fa || "";
  };

  const itemVariantLabel = (item: OrderItem): string => {
    const label = cartVariantLabel(
      {
        variant_label_fa: item.variant_label_fa ?? undefined,
        variant_label_ar: item.variant_label_ar ?? undefined,
        variant_label_en: item.variant_label_en ?? undefined,
        weight_grams: item.weight_grams ?? undefined,
      },
      language,
    );
    return formatVariantLabel(
      label,
      item.weight_grams ?? undefined,
      language,
    );
  };

  const formatWeightSummary = (grams: number): string => {
    if (grams >= 1000) {
      const kg = grams / 1000;
      const num = Number.isInteger(kg)
        ? formatNumber(kg, language)
        : kg.toLocaleString(dateLocale, { maximumFractionDigits: 2 });
      return `${num} ${language === "en" ? "kg" : language === "ar" ? "كغم" : "کیلوگرم"}`;
    }
    return `${formatNumber(grams, language)} ${language === "en" ? "g" : language === "ar" ? "غرام" : "گرم"}`;
  };

  const fetchOrders = async (device: string) => {
    setLoading(true);
    const { data } = await supabase
      .from("orders")
      .select("*")
      .eq("device_id", device)
      .order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    const id = getDeviceId();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDeviceId(id);
    if (id) fetchOrders(id);
    else setLoading(false);
  }, []);

  // Realtime live updates for this device's orders
  useEffect(() => {
    if (!deviceId) return;
    const ch = supabase
      .channel(`orders-live-${deviceId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `device_id=eq.${deviceId}`,
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const created = payload.new as Order;
            setOrders((prev) =>
              prev.some((o) => o.id === created.id) ? prev : [created, ...prev],
            );
            toast.success(t("myOrdersNewOrderToast"));
          }
          if (payload.eventType === "UPDATE") {
            const updated = payload.new as Order;
            setOrders((prev) =>
              prev.map((o) => (o.id === updated.id ? updated : o)),
            );
            toast.message(
              `${t("myOrdersStatusToast")}: ${statusLabel(updated.status)}`,
            );
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [deviceId, statusLabel, t]);

  // Summary metrics & filtered orders
  const summary = useMemo(() => {
    let activeCount = 0;
    let doneCount = 0;
    let totalSpent = 0;
    for (const o of orders) {
      if (isCompletedStatus(o.status)) doneCount++;
      else activeCount++;
      if (o.status !== "cancelled") {
        totalSpent += Number(o.final_price || o.total_price || 0);
      }
    }
    return {
      total: orders.length,
      activeCount,
      doneCount,
      totalSpent,
    };
  }, [orders]);

  const visibleOrders = useMemo(() => {
    if (activeTab === "active") {
      return orders.filter((o) => !isCompletedStatus(o.status));
    }
    if (activeTab === "done") {
      return orders.filter((o) => isCompletedStatus(o.status));
    }
    return orders;
  }, [orders, activeTab]);

  // Unified pure-typography, emoji-free, image-free 80mm receipt printer
  const handlePrint = (order: Order) => {
    const html = buildCustomerReceiptHtml(
      {
        ...order,
        items: (order.items || []).map((it) => ({
          ...it,
          variant_label: itemVariantLabel(it) || undefined,
          note: it.notes || undefined,
        })),
      },
      { lang: language },
    );
    if (!openReceiptPrintWindow(html)) {
      toast.error(
        language === "en"
          ? "Please allow pop-ups to print the invoice."
          : language === "ar"
            ? "يرجى السماح بالنوافذ المنبثقة لطباعة الفاتورة."
            : "لطفاً برای چاپ فاکتور، پنجره‌های بازشو (Pop-up) را مجاز کنید.",
      );
    }
  };

  if (loading) {
    return <FullPageLoader />;
  }

  return (
    <div
      dir={dir}
      className="min-h-screen bg-[#fff8ed] text-slate-900 dark:bg-slate-950 dark:text-white pb-16"
    >
      {/* Sticky Glass Top Bar */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#fff8ed]/85 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/">
            <Button
              variant="outline"
              size="sm"
              className="h-9 rounded-full border-black/10 bg-white/80 dark:border-white/15 dark:bg-slate-900/80 gap-1.5 px-3.5 text-xs font-bold shadow-xs hover:bg-white dark:hover:bg-slate-800"
            >
              <BackIcon className="h-3.5 w-3.5" />
              <span>{t("myOrdersBackToMenu")}</span>
            </Button>
          </Link>

          <Link
            href="/"
            className="hidden sm:flex items-center gap-2.5 group"
          >
            <Image
              src="/logo.png"
              alt={t("restaurantName")}
              width={36}
              height={36}
              priority
              className="h-9 w-9 object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-sm font-black tracking-tight text-slate-800 dark:text-white">
              {t("myOrdersBrandTitle")}
            </span>
          </Link>

          <LanguageSwitcher />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6 space-y-6">
        {/* Signature Vatandar Branded Hero Card with Official Logo */}
        <section className="relative overflow-hidden rounded-[2rem] border border-amber-500/20 bg-gradient-to-br from-[#0c1a3a] via-[#10294a] to-[#0b3b3c] p-6 sm:p-8 text-white shadow-2xl shadow-slate-900/15 dark:shadow-black/40">
          {/* Decorative ambient glows matching the logo's gold & turquoise */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 2px 2px, #ffffff 1px, transparent 0)",
              backgroundSize: "24px 24px",
            }}
          />

          <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
            {/* Official Vatandar Logo Medallion */}
            <div className="relative shrink-0">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-amber-400/40 via-teal-300/30 to-amber-300/40 blur-md" />
              <div className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border border-amber-300/35 bg-white/[0.08] p-2.5 backdrop-blur-md shadow-inner">
                <Image
                  src="/logo.png"
                  alt={t("myOrdersBrandTitle")}
                  width={96}
                  height={96}
                  priority
                  className="h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
                />
              </div>
            </div>

            {/* Hero Copy & Live Status */}
            <div className="flex-1 text-center sm:text-start space-y-2.5">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-[11px] font-bold text-amber-200">
                  <Sparkles className="h-3 w-3" />
                  {t("myOrdersBrandTitle")}
                </span>
                {deviceId && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 text-[11px] font-bold text-emerald-200">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                    </span>
                    {t("myOrdersLiveTracking")}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                {t("myOrdersTitle")}
              </h1>
              <p className="text-xs sm:text-sm text-teal-100/80 max-w-xl leading-relaxed">
                {t("myOrdersBrandTagline")}
              </p>
            </div>
          </div>

          {/* Summary KPI Strip (shown when customer has orders) */}
          {orders.length > 0 && (
            <div className="relative mt-6 grid grid-cols-3 gap-2.5 sm:gap-3.5 border-t border-white/10 pt-5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-3.5 backdrop-blur-sm">
                <p className="text-[11px] text-white/70 font-medium">
                  {t("myOrdersTotalOrders")}
                </p>
                <p className="mt-1 text-lg sm:text-2xl font-black text-white">
                  {formatNumber(summary.total, language)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-3.5 backdrop-blur-sm">
                <p className="text-[11px] text-white/70 font-medium">
                  {t("myOrdersActiveOrders")}
                </p>
                <p className="mt-1 text-lg sm:text-2xl font-black text-amber-300">
                  {formatNumber(summary.activeCount, language)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-3 sm:p-3.5 backdrop-blur-sm">
                <p className="text-[11px] text-white/70 font-medium">
                  {t("myOrdersTotalSpent")}
                </p>
                <p className="mt-1 text-sm sm:text-xl font-black text-emerald-300 truncate">
                  {formatPrice(summary.totalSpent, language, currency)}
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Empty State (no device or no orders yet) */}
        {!deviceId || orders.length === 0 ? (
          <section className="rounded-[2rem] border border-black/[0.06] bg-white/90 dark:border-white/10 dark:bg-slate-900/75 p-8 sm:p-12 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-[#0c1a3a] to-[#0f4c4c] p-3 shadow-lg shadow-slate-900/15 ring-4 ring-amber-400/20">
              <Image
                src="/logo.png"
                alt={t("myOrdersBrandTitle")}
                width={80}
                height={80}
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              {!deviceId ? t("myOrdersNoDevice") : t("myOrdersEmpty")}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              {t("myOrdersEmptyHint")}
            </p>

            <div className="mt-7">
              <Link href="/">
                <Button className="h-12 rounded-2xl bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black px-7 shadow-lg shadow-emerald-600/20 gap-2">
                  <UtensilsCrossed className="h-4 w-4" />
                  {t("backToMenu")}
                </Button>
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-2xl border border-black/[0.06] bg-white/90 dark:border-white/10 dark:bg-slate-900/80 p-1.5 shadow-xs">
                {[
                  {
                    key: "all" as const,
                    label: t("myOrdersFilterAll"),
                    count: summary.total,
                  },
                  {
                    key: "active" as const,
                    label: t("myOrdersFilterActive"),
                    count: summary.activeCount,
                  },
                  {
                    key: "done" as const,
                    label: t("myOrdersFilterDone"),
                    count: summary.doneCount,
                  },
                ].map((tab) => {
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-all ${
                        active
                          ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                          : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                          active
                            ? "bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900"
                            : "bg-black/5 text-slate-500 dark:bg-white/10 dark:text-slate-400"
                        }`}
                      >
                        {formatNumber(tab.count, language)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ReceiptText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {formatNumber(visibleOrders.length, language)}{" "}
                  {t("myOrdersOrderLabel")}
                </span>
              </div>
            </div>

            {/* Filtered Empty Notice */}
            {visibleOrders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-black/15 dark:border-white/15 bg-white/70 dark:bg-slate-900/50 py-14 px-4 text-center">
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                  {t("myOrdersEmpty")}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("all")}
                  className="mt-3 rounded-xl font-bold text-emerald-600"
                >
                  {t("myOrdersFilterAll")}
                </Button>
              </div>
            ) : (
              /* Orders Stack */
              <div className="space-y-5">
                {visibleOrders.map((order) => {
                  const items = Array.isArray(order.items) ? order.items : [];
                  const restaurantItems = items.filter(
                    (it) => !it.is_store_item,
                  );
                  const shopItems = items.filter((it) =>
                    Boolean(it.is_store_item),
                  );
                  const hasBothChannels =
                    restaurantItems.length > 0 && shopItems.length > 0;
                  const totalItemsQty = items.reduce(
                    (sum, it) => sum + Number(it.quantity || 1),
                    0,
                  );
                  const totalShopGrams = shopItems.reduce(
                    (sum, it) =>
                      sum +
                      Number(it.weight_grams || 0) * Number(it.quantity || 1),
                    0,
                  );

                  const isCancelled = order.status === "cancelled";
                  const stepIdx = getProgressStepIndex(order.status);
                  const createdDate = new Date(order.created_at);
                  const dateText = createdDate.toLocaleDateString(dateLocale, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  });
                  const timeText = createdDate.toLocaleTimeString(dateLocale, {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  const TypeIcon =
                    order.order_type === "delivery"
                      ? Bike
                      : order.order_type === "inter_city"
                        ? Package
                        : Store;

                  const typeAccent =
                    order.order_type === "delivery"
                      ? "bg-orange-500/15 text-orange-700 dark:text-orange-300"
                      : order.order_type === "inter_city"
                        ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";

                  const renderItemLine = (it: OrderItem, idx: number) => {
                    const variant = itemVariantLabel(it);
                    const lineTotal =
                      Number(it.price || 0) * Number(it.quantity || 1);
                    return (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-3 py-3 border-b border-black/[0.05] dark:border-white/[0.06] last:border-b-0"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-black text-slate-800 dark:text-white">
                            ×{formatNumber(it.quantity, language)}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                              {itemName(it)}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {variant && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                                  <Scale className="h-3 w-3" />
                                  {variant}
                                </span>
                              )}
                              {it.notes && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                                  <FileText className="h-3 w-3" />
                                  {it.notes}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 text-end">
                          <span className="text-sm font-black text-slate-900 dark:text-white whitespace-nowrap">
                            {formatPrice(lineTotal, language, currency)}
                          </span>
                        </div>
                      </div>
                    );
                  };

                  return (
                    <article
                      key={order.id}
                      className="overflow-hidden rounded-[1.75rem] border border-black/[0.07] bg-white/95 shadow-sm transition-shadow hover:shadow-md dark:border-white/10 dark:bg-slate-900/85"
                    >
                      {/* Top Header Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] dark:border-white/10 bg-gradient-to-l from-amber-50/70 via-white to-white dark:from-slate-800/70 dark:via-slate-900 dark:to-slate-900 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${typeAccent}`}
                          >
                            <TypeIcon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                                {t("myOrdersOrderLabel")}
                              </span>
                              <span
                                dir="ltr"
                                className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-xs font-black tracking-wider text-white dark:bg-white dark:text-slate-900"
                              >
                                #{order.id.slice(0, 8).toUpperCase()}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{dateText}</span>
                              <span>•</span>
                              <span>{timeText}</span>
                            </div>
                          </div>
                        </div>

                        <Badge
                          variant="outline"
                          className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold border ${getStatusBadgeClasses(order.status)}`}
                        >
                          {statusLabel(order.status)}
                        </Badge>
                      </div>

                      {/* Order Progress Stepper */}
                      <div className="border-b border-black/[0.05] dark:border-white/[0.07] bg-slate-50/70 dark:bg-slate-950/40 px-5 py-4">
                        {isCancelled ? (
                          <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
                            <XCircle className="h-4 w-4 shrink-0" />
                            <span>{statusLabel(order.status)}</span>
                          </div>
                        ) : (
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              t("myOrdersStepSubmitted"),
                              t("myOrdersStepConfirmed"),
                              t("myOrdersStepCompleted"),
                            ].map((label, idx) => {
                              const reached = idx <= stepIdx;
                              const isCurrent = idx === stepIdx;
                              return (
                                <div
                                  key={label}
                                  className="flex flex-col items-center text-center gap-1.5"
                                >
                                  <div className="flex w-full items-center">
                                    <div
                                      className={`h-1 flex-1 rounded-full ${
                                        idx === 0
                                          ? "opacity-0"
                                          : reached
                                            ? "bg-emerald-500"
                                            : "bg-slate-200 dark:bg-slate-800"
                                      }`}
                                    />
                                    <div
                                      className={`mx-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition ${
                                        reached
                                          ? "bg-emerald-500 text-white shadow-sm shadow-emerald-500/30"
                                          : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                      } ${isCurrent ? "ring-4 ring-emerald-500/20" : ""}`}
                                    >
                                      {reached ? (
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                      ) : (
                                        formatNumber(idx + 1, language)
                                      )}
                                    </div>
                                    <div
                                      className={`h-1 flex-1 rounded-full ${
                                        idx === 2
                                          ? "opacity-0"
                                          : idx < stepIdx
                                            ? "bg-emerald-500"
                                            : "bg-slate-200 dark:bg-slate-800"
                                      }`}
                                    />
                                  </div>
                                  <span
                                    className={`text-[11px] font-bold leading-tight ${
                                      reached
                                        ? "text-emerald-700 dark:text-emerald-400"
                                        : "text-slate-400 dark:text-slate-500"
                                    }`}
                                  >
                                    {label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Card Main Body */}
                      <div className="p-5 space-y-5">
                        {/* Customer & Service Metadata Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                          <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5">
                            <User className="h-4 w-4 text-slate-400 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-slate-400 block text-[10px]">
                                {t("myOrdersCustomer")}
                              </span>
                              <span className="font-extrabold text-slate-800 dark:text-white truncate block">
                                {order.customer_name}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5">
                            <TypeIcon className="h-4 w-4 text-slate-400 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-slate-400 block text-[10px]">
                                {t("checkoutOrderType")}
                              </span>
                              <span className="font-extrabold text-slate-800 dark:text-white truncate block">
                                {orderTypeLabel(order)}
                              </span>
                            </div>
                          </div>

                          {order.customer_phone && (
                            <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5">
                              <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                              <div className="min-w-0">
                                <span className="text-slate-400 block text-[10px]">
                                  {t("checkoutPhone")}
                                </span>
                                <span
                                  dir="ltr"
                                  className="font-extrabold text-slate-800 dark:text-white block text-start"
                                >
                                  {order.customer_phone}
                                </span>
                              </div>
                            </div>
                          )}

                          {order.order_type === "inter_city" &&
                            order.inter_city_city && (
                              <div className="flex items-center gap-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5">
                                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                <div className="min-w-0">
                                  <span className="text-slate-400 block text-[10px]">
                                    {t("checkoutInterCityCity")}
                                  </span>
                                  <span className="font-extrabold text-slate-800 dark:text-white truncate block">
                                    {order.inter_city_city}
                                  </span>
                                </div>
                              </div>
                            )}

                          {order.delivery_address && (
                            <div className="sm:col-span-2 flex items-start gap-2.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 px-3.5 py-2.5">
                              <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span className="text-slate-400 block text-[10px]">
                                  {t("checkoutDeliveryAddress")}
                                </span>
                                <span className="font-bold text-slate-800 dark:text-white leading-relaxed block">
                                  {order.delivery_address}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Dual-Channel Items List */}
                        <div className="rounded-2xl border border-black/[0.06] dark:border-white/10 p-4">
                          <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 dark:text-slate-400 pb-2.5 border-b border-black/[0.06] dark:border-white/10">
                            <span>
                              {t("myOrdersItemDesc")} (
                              {formatNumber(totalItemsQty, language)}{" "}
                              {t("myOrdersItemsCount")})
                            </span>
                            <span>{t("myOrdersAmount")}</span>
                          </div>

                          {hasBothChannels ? (
                            <div className="space-y-3 pt-3">
                              <div>
                                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-black text-amber-800 dark:text-amber-300">
                                  <UtensilsCrossed className="h-3.5 w-3.5" />
                                  {t("checkoutRestaurantSection")}
                                </div>
                                <div>
                                  {restaurantItems.map(renderItemLine)}
                                </div>
                              </div>
                              <div className="border-t border-dashed border-black/10 dark:border-white/10 pt-3">
                                <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-black text-blue-700 dark:text-blue-300">
                                  <ShoppingBag className="h-3.5 w-3.5" />
                                  {t("checkoutShopSection")}
                                </div>
                                <div>{shopItems.map(renderItemLine)}</div>
                              </div>
                            </div>
                          ) : shopItems.length > 0 &&
                            restaurantItems.length === 0 ? (
                            <div className="pt-3">
                              <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-[11px] font-black text-blue-700 dark:text-blue-300">
                                <ShoppingBag className="h-3.5 w-3.5" />
                                {t("checkoutShopSection")}
                              </div>
                              <div>{shopItems.map(renderItemLine)}</div>
                            </div>
                          ) : (
                            <div className="pt-1">
                              {items.map(renderItemLine)}
                            </div>
                          )}
                        </div>

                        {/* Order Notes (if any) */}
                        {order.notes && (
                          <div className="rounded-2xl border border-amber-500/20 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-3 text-xs">
                            <span className="font-black text-amber-800 dark:text-amber-300 block mb-1">
                              {t("checkoutOrderNotes")}:
                            </span>
                            <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                              {order.notes}
                            </p>
                          </div>
                        )}

                        {/* Totals & Payment Footer */}
                        <div className="rounded-2xl bg-gradient-to-l from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-950 p-4 sm:p-5 text-white space-y-2.5">
                          <div className="flex items-center justify-between text-xs text-white/75">
                            <span>{t("checkoutSubtotal")}</span>
                            <span className="font-bold text-white">
                              {formatPrice(
                                Number(order.total_price || 0),
                                language,
                                currency,
                              )}
                            </span>
                          </div>

                          {totalShopGrams > 0 && (
                            <div className="flex items-center justify-between text-xs text-white/75">
                              <span className="inline-flex items-center gap-1">
                                <Scale className="h-3.5 w-3.5 text-sky-300" />
                                {t("checkoutShopSection")}
                              </span>
                              <span className="font-bold text-sky-200">
                                {formatWeightSummary(totalShopGrams)}
                              </span>
                            </div>
                          )}

                          {Number(order.delivery_fee) > 0 && (
                            <div className="flex items-center justify-between text-xs text-white/75">
                              <span>{t("checkoutDeliveryFee")}</span>
                              <span className="font-bold text-white">
                                {formatPrice(
                                  Number(order.delivery_fee),
                                  language,
                                  currency,
                                )}
                              </span>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
                            <span className="text-sm font-extrabold">
                              {t("checkoutTotal")}
                            </span>
                            <span className="text-xl font-black text-emerald-300">
                              {formatPrice(
                                Number(
                                  order.final_price || order.total_price || 0,
                                ),
                                language,
                                currency,
                              )}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-white/90">
                                {order.payment_method === "online" ? (
                                  <CreditCard className="h-3.5 w-3.5 text-amber-300" />
                                ) : (
                                  <Banknote className="h-3.5 w-3.5 text-emerald-300" />
                                )}
                                {order.payment_method === "online"
                                  ? t("checkoutPayOnline")
                                  : t("checkoutPayCash")}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-white/80">
                                {t("myOrdersPaymentLabel")}:{" "}
                                <b className="text-white">
                                  {paymentStatusLabel(order.payment_status)}
                                </b>
                              </span>
                            </div>

                            <Button
                              type="button"
                              size="sm"
                              onClick={() => handlePrint(order)}
                              className="h-9 rounded-xl bg-white text-slate-900 hover:bg-amber-100 font-black gap-1.5 px-4 shadow-sm"
                            >
                              <Printer className="h-4 w-4" />
                              {t("myOrdersPrintInvoice")}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
