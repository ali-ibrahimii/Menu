"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {
  Clock,
  MapPin,
  Phone,
  Hash,
  Bike,
  Store,
  Package,
  ArrowLeft,
  ArrowRight,
  Printer,
  Scale,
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

const getDeviceId = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("watandar_device_id");
};

export default function MyOrdersPage() {
  const { language } = useLanguage();
  const t = useTranslate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [deviceId, setDeviceId] = useState<string | null>(null);

  const isRTL = language !== "en";
  const dir = isRTL ? "rtl" : "ltr";
  const BackIcon = isRTL ? ArrowRight : ArrowLeft;
  const dateLocale =
    language === "fa" ? "fa-IR" : language === "ar" ? "ar" : "en-US";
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

  const orderTypeLabel = (order: Order): string => {
    if (order.order_type === "delivery") return t("checkoutDelivery");
    if (order.order_type === "inter_city") return t("checkoutInterCity");
    return order.table_number
      ? `${t("checkoutDineIn")} — ${t("myOrdersTable")} ${order.table_number}`
      : t("checkoutDineIn");
  };

  const itemName = (item: OrderItem): string => {
    if (language === "fa") return item.name_fa || "";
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

  // Realtime ساده برای تغییر وضعیت سفارش‌های همین دستگاه
  useEffect(() => {
    if (!deviceId) return;
    const ch = supabase
      .channel(`orders-simple-${deviceId}`)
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
            setOrders((p) => [payload.new as Order, ...p]);
            toast.success(t("myOrdersNewOrderToast"));
          }
          if (payload.eventType === "UPDATE") {
            setOrders((p) =>
              p.map((o) =>
                o.id === (payload.new as Order).id
                  ? (payload.new as Order)
                  : o,
              ),
            );
            const s = (payload.new as Order).status;
            toast.message(`${t("myOrdersStatusToast")}: ${statusLabel(s)}`);
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [deviceId, statusLabel, t]);

  const handlePrint = (order: Order) => {
    const win = window.open("", "_blank", "width=400,height=700");
    if (!win) return;

    const itemsHtml = (order.items || [])
      .map((it) => {
        const variant = itemVariantLabel(it);
        const prefix = it.is_store_item ? "📦 " : "🍽️ ";
        const variantHtml = variant
          ? `<div style="font-size:10px;opacity:0.7">${variant}</div>`
          : "";
        const noteHtml = it.notes
          ? `<div style="font-size:10px;opacity:0.75">(${it.notes})</div>`
          : "";
        return `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px">
          <span>${prefix}${itemName(it)} ×${formatNumber(it.quantity, language)}${variantHtml}${noteHtml}</span>
          <span style="font-weight:bold">${formatPrice(it.price * it.quantity, language, currency)}</span>
        </div>`;
      })
      .join("");

    win.document.write(`
      <html dir="${dir}"><head><title>${t("myOrdersOrderLabel")} #${order.id.slice(0, 8).toUpperCase()}</title>
      <style>
        @page{size:80mm auto;margin:5mm}
        body{font-family:Tahoma,monospace;margin:0;padding:10px;color:#000;background:#fff;direction:${dir}}
        .line{border-top:1px dashed #000;margin:8px 0}
      </style></head>
      <body>
        <div style="text-align:center;font-weight:900">${t("restaurantName")}<br><span style="font-size:10px">VATANDAR</span></div>
        <div class="line"></div>
        <div style="font-size:12px;line-height:1.8">
          <div>${t("checkoutSuccessOrderNumber")}: #${order.id.slice(0, 8).toUpperCase()}</div>
          <div>${new Date(order.created_at).toLocaleString(dateLocale)}</div>
          <div>${t("myOrdersCustomer")}: ${order.customer_name}</div>
          <div>${t("checkoutOrderType")}: ${orderTypeLabel(order)}</div>
          ${order.customer_phone ? `<div>${t("checkoutPhone")}: ${order.customer_phone}</div>` : ""}
          ${order.inter_city_city ? `<div>${t("checkoutInterCityCity")}: ${order.inter_city_city}</div>` : ""}
          ${order.delivery_address ? `<div>${t("checkoutDeliveryAddress")}: ${order.delivery_address}</div>` : ""}
        </div>
        <div class="line"></div>
        ${itemsHtml}
        <div class="line"></div>
        <div style="font-size:12px">
          <div style="display:flex;justify-content:space-between"><span>${t("checkoutSubtotal")}</span><span>${formatPrice(Number(order.total_price), language, currency)}</span></div>
          ${order.delivery_fee ? `<div style="display:flex;justify-content:space-between"><span>${t("checkoutDeliveryFee")}</span><span>${formatPrice(Number(order.delivery_fee), language, currency)}</span></div>` : ""}
          <div style="display:flex;justify-content:space-between;font-weight:900;font-size:14px;margin-top:4px"><span>${t("checkoutTotal")}</span><span>${formatPrice(Number(order.final_price), language, currency)}</span></div>
        </div>
        <div class="line"></div>
        <div style="text-align:center;font-size:10px;margin-top:10px">${statusLabel(order.status)}</div>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => {
      win.print();
      win.close();
    }, 300);
  };

  if (loading) {
    return <FullPageLoader />;
  }

  if (!deviceId) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-[#fff8ed] p-6 dark:bg-slate-950"
        dir={dir}
      >
        <div className="w-full max-w-md rounded-[1.5rem] border border-black/5 bg-white p-8 text-center dark:border-white/10 dark:bg-slate-900">
          <div className="mb-4 flex justify-end">
            <LanguageSwitcher />
          </div>
          <p className="font-bold">{t("myOrdersNoDevice")}</p>
          <p className="mt-1 text-xs opacity-60">{t("myOrdersEmptyHint")}</p>
          <Link href="/menu">
            <Button className="mt-5 w-full rounded-full bg-slate-900 text-white dark:bg-white dark:text-slate-900">
              {t("goToMenu")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#faf6ef] text-slate-900 dark:bg-slate-950 dark:text-white"
      dir={dir}
    >
      <div className="mx-auto max-w-2xl px-4 py-4 sm:py-6">
        {/* هدر */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/menu"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white dark:border-white/10 dark:bg-slate-900"
            aria-label={t("goToMenu")}
          >
            <BackIcon size={18} />
          </Link>
          <div className="text-center">
            <h1 className="text-lg font-black">{t("myOrdersTitle")}</h1>
            <p className="font-mono text-[11px] opacity-50">
              {deviceId.slice(0, 12)}...
            </p>
          </div>
          <LanguageSwitcher />
        </div>

        {orders.length === 0 ? (
          <div className="rounded-[1.5rem] border border-black/5 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900">
            <p className="font-bold">{t("myOrdersEmpty")}</p>
            <p className="mt-1 text-sm opacity-60">{t("myOrdersEmptyHint")}</p>
            <Link href="/menu">
              <Button className="mt-5 rounded-full px-6">
                {t("goToMenu")}
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="overflow-hidden rounded-[1.25rem] border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900"
              >
                {/* هدر فاکتور */}
                <div className="flex items-start justify-between border-b border-black/5 bg-slate-50 px-5 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                  <div>
                    <p className="text-sm font-black tracking-widest">
                      {t("myOrdersOrderLabel")} #{order.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-[11px] opacity-60">
                      <Clock size={10} />{" "}
                      {new Date(order.created_at).toLocaleString(dateLocale)}
                    </p>
                  </div>
                  <div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                        order.status === "pending"
                          ? "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          : order.status === "paid"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300"
                      }`}
                    >
                      {statusLabel(order.status)}
                    </span>
                  </div>
                </div>

                {/* اطلاعات مشتری و نوع سفارش */}
                <div className="space-y-1.5 border-b border-dashed border-black/10 px-5 py-3 text-[13px] dark:border-white/10">
                  <div className="flex justify-between gap-4">
                    <span className="opacity-60">{t("myOrdersCustomer")}</span>
                    <span className="font-bold">{order.customer_name}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="flex items-center gap-1 opacity-60">
                      {order.order_type === "delivery" ? (
                        <Bike size={12} />
                      ) : order.order_type === "inter_city" ? (
                        <Package size={12} />
                      ) : (
                        <Store size={12} />
                      )}{" "}
                      {t("checkoutOrderType")}
                    </span>
                    <span className="font-medium">{orderTypeLabel(order)}</span>
                  </div>
                  {order.customer_phone && (
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-1 opacity-60">
                        <Phone size={12} /> {t("checkoutPhone")}
                      </span>
                      <span dir="ltr">{order.customer_phone}</span>
                    </div>
                  )}
                  {order.inter_city_city && (
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-1 opacity-60">
                        <MapPin size={12} /> {t("checkoutInterCityCity")}
                      </span>
                      <span className="font-medium">{order.inter_city_city}</span>
                    </div>
                  )}
                  {order.delivery_address && (
                    <div className="flex justify-between gap-4">
                      <span className="flex shrink-0 items-center gap-1 opacity-60">
                        <MapPin size={12} /> {t("checkoutDeliveryAddress")}
                      </span>
                      <span className="max-w-[60%] text-end text-xs">
                        {order.delivery_address}
                      </span>
                    </div>
                  )}
                  {order.table_number && order.order_type === "dine_in" && (
                    <div className="flex justify-between gap-4">
                      <span className="flex items-center gap-1 opacity-60">
                        <Hash size={12} /> {t("myOrdersTable")}
                      </span>
                      <span>{order.table_number}</span>
                    </div>
                  )}
                </div>

                {/* آیتم‌ها */}
                <div className="px-5 py-3">
                  <div className="space-y-0">
                    <div className="flex justify-between border-b border-black/5 pb-2 text-[11px] font-bold opacity-40 dark:border-white/5">
                      <span>{t("myOrdersItemDesc")}</span>
                      <span className="flex gap-6">
                        <span>{t("checkoutQuantity")}</span>
                        <span>{t("myOrdersAmount")}</span>
                      </span>
                    </div>
                    {(order.items || []).map((item, i) => {
                      const variantText = itemVariantLabel(item);
                      return (
                        <div
                          key={i}
                          className="flex justify-between gap-2 border-b border-black/[0.04] py-2.5 text-[13px] last:border-0 dark:border-white/[0.04]"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">
                              {itemName(item)}
                              {item.is_store_item && (
                                <span className="ms-1.5 inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-1.5 py-0.5 align-middle text-[9px] font-bold text-blue-600 dark:bg-blue-400/10 dark:text-blue-300">
                                  <Package size={9} />
                                  {t("checkoutStoreItemBadge")}
                                </span>
                              )}
                            </span>
                            {variantText && (
                              <span className="mt-0.5 flex items-center gap-1 truncate text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                <Scale size={10} className="shrink-0" />
                                <span className="truncate">{variantText}</span>
                              </span>
                            )}
                            {item.notes && (
                              <span className="block truncate text-[10px] opacity-60">
                                {item.notes}
                              </span>
                            )}
                          </span>
                          <span className="flex shrink-0 items-start gap-4">
                            <span className="w-8 text-center opacity-60 tabular-nums">
                              ×{formatNumber(item.quantity, language)}
                            </span>
                            <span className="min-w-20 text-end font-bold tabular-nums">
                              {formatPrice(
                                item.price * item.quantity,
                                language,
                                currency,
                              )}
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* جمع کل */}
                <div className="space-y-1.5 border-t border-black/5 bg-slate-50 px-5 py-3 text-[13px] dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex justify-between">
                    <span className="opacity-60">{t("checkoutSubtotal")}</span>
                    <span className="tabular-nums">
                      {formatPrice(Number(order.total_price), language, currency)}
                    </span>
                  </div>
                  {order.delivery_fee > 0 && (
                    <div className="flex justify-between">
                      <span className="opacity-60">
                        {t("checkoutDeliveryFee")}
                      </span>
                      <span className="tabular-nums">
                        {formatPrice(
                          Number(order.delivery_fee),
                          language,
                          currency,
                        )}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-dashed border-black/10 pt-1.5 text-[15px] font-black dark:border-white/10">
                    <span>{t("checkoutTotal")}</span>
                    <span className="text-emerald-600 tabular-nums dark:text-emerald-400">
                      {formatPrice(Number(order.final_price), language, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-[11px] opacity-55">
                    <span>
                      {order.payment_method === "online"
                        ? t("checkoutOnline")
                        : t("checkoutCash")}{" "}
                      • {statusLabel(order.payment_status)}
                    </span>
                    <span className="truncate">
                      {order.notes
                        ? `${t("checkoutNotes")}: ${order.notes}`
                        : ""}
                    </span>
                  </div>
                </div>

                {/* دکمه چاپ */}
                <div className="flex gap-2 bg-white p-3 dark:bg-slate-900">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 flex-1 gap-1.5 rounded-full text-xs"
                    onClick={() => handlePrint(order)}
                  >
                    <Printer size={12} /> {t("myOrdersPrintInvoice")}
                  </Button>
                  <div
                    className="flex flex-1 items-center justify-center font-mono text-[11px] opacity-40"
                    dir="ltr"
                  >
                    #{order.id.slice(0, 8).toUpperCase()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
