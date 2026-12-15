"use client";

import React from "react";

export type ReceiptLang = "fa" | "ar" | "en";

export interface ReceiptItem {
  id?: string;
  name?: string;
  name_fa?: string;
  name_ar?: string;
  name_en?: string;
  price?: number;
  unit_price?: number;
  total_price?: number;
  quantity?: number;
  note?: string | null;
  notes?: string | null;
  is_store_item?: boolean;
  variant_label?: string | null;
  variant_label_fa?: string | null;
  variant_label_ar?: string | null;
  variant_label_en?: string | null;
  weight_grams?: number | null;
}

export interface ReceiptOrder {
  id: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  order_type?: string | null;
  table_number?: string | number | null;
  delivery_address?: string | null;
  inter_city_city?: string | null;
  payment_method?: string | null;
  payment_status?: string | null;
  status?: string | null;
  total_price?: number | null;
  delivery_fee?: number | null;
  final_price?: number | null;
  notes?: string | null;
  items?: ReceiptItem[] | null;
  created_at?: string | null;
}

interface ReceiptCopy {
  brandTitle: string;
  brandSubtitle: string;
  invoiceTitle: string;
  dateLabel: string;
  timeLabel: string;
  customerLabel: string;
  phoneLabel: string;
  orderTypeLabel: string;
  addressLabel: string;
  destinationCityLabel: string;
  paymentMethodLabel: string;
  paymentStatusLabel: string;
  orderStatusLabel: string;
  itemHeader: string;
  qtyHeader: string;
  amountHeader: string;
  restaurantSection: string;
  shopSection: string;
  weightPrefix: string;
  unitPricePrefix: string;
  itemNotePrefix: string;
  subtotalLabel: string;
  itemsCountUnit: string;
  totalWeightLabel: string;
  deliveryFeeLabel: string;
  payableTotalLabel: string;
  orderNotesTitle: string;
  footerPrimary: string;
  footerSecondary: string;
  currency: string;
  gramUnit: string;
  kgUnit: string;
  dineInPrefix: string;
  tableWord: string;
  deliveryType: string;
  interCityType: string;
  onlinePay: string;
  cashPay: string;
  guestName: string;
  statuses: Record<string, string>;
  paymentStatuses: Record<string, string>;
}

const RECEIPT_COPY: Record<ReceiptLang, ReceiptCopy> = {
  fa: {
    brandTitle: "رستوران و فروشگاه وطندار",
    brandSubtitle: "VATANDAR  ·  MASHHAD",
    invoiceTitle: "فاکتور مشتری",
    dateLabel: "تاریخ",
    timeLabel: "ساعت",
    customerLabel: "مشتری",
    phoneLabel: "تلفن تماس",
    orderTypeLabel: "نحوه تحویل",
    addressLabel: "آدرس تحویل",
    destinationCityLabel: "شهر مقصد",
    paymentMethodLabel: "روش پرداخت",
    paymentStatusLabel: "وضعیت پرداخت",
    orderStatusLabel: "وضعیت سفارش",
    itemHeader: "شرح اقلام",
    qtyHeader: "تعداد",
    amountHeader: "مبلغ",
    restaurantSection: "اقلام رستوران",
    shopSection: "محصولات فروشگاهی (وزنی)",
    weightPrefix: "وزن",
    unitPricePrefix: "فی",
    itemNotePrefix: "توضیح",
    subtotalLabel: "جمع اقلام",
    itemsCountUnit: "قلم",
    totalWeightLabel: "مجموع وزن فروشگاه",
    deliveryFeeLabel: "هزینه ارسال",
    payableTotalLabel: "مبلغ قابل پرداخت",
    orderNotesTitle: "یادداشت سفارش",
    footerPrimary: "با سپاس از انتخاب و اعتماد شما",
    footerSecondary: "نوش جان — به امید دیدار مجدد",
    currency: "تومان",
    gramUnit: "گرم",
    kgUnit: "کیلوگرم",
    dineInPrefix: "سرو حضوری",
    tableWord: "میز",
    deliveryType: "ارسال با پیک (بیرون‌بر)",
    interCityType: "ارسال به شهر دیگر",
    onlinePay: "پرداخت آنلاین",
    cashPay: "نقدی / در محل",
    guestName: "مهمان",
    statuses: {
      pending: "در انتظار تأیید",
      confirmed: "تأیید شده",
      preparing: "در حال آماده‌سازی",
      ready: "آماده تحویل",
      delivered: "تحویل شده",
      paid: "پرداخت شده",
      cancelled: "لغو شده",
    },
    paymentStatuses: {
      paid: "پرداخت شده",
      pending: "در انتظار پرداخت",
      failed: "ناموفق",
      refunded: "بازگشت وجه",
    },
  },
  ar: {
    brandTitle: "مطعم ومتجر وطندار",
    brandSubtitle: "VATANDAR  ·  MASHHAD",
    invoiceTitle: "فاتورة العميل",
    dateLabel: "التاريخ",
    timeLabel: "الوقت",
    customerLabel: "العميل",
    phoneLabel: "الهاتف",
    orderTypeLabel: "طريقة الاستلام",
    addressLabel: "عنوان التوصيل",
    destinationCityLabel: "المدينة",
    paymentMethodLabel: "طريقة الدفع",
    paymentStatusLabel: "حالة الدفع",
    orderStatusLabel: "حالة الطلب",
    itemHeader: "البيان",
    qtyHeader: "الكمية",
    amountHeader: "المبلغ",
    restaurantSection: "أطباق المطعم",
    shopSection: "منتجات المتجر (بالوزن)",
    weightPrefix: "الوزن",
    unitPricePrefix: "السعر",
    itemNotePrefix: "ملاحظة",
    subtotalLabel: "المجموع الفرعي",
    itemsCountUnit: "عنصر",
    totalWeightLabel: "إجمالي وزن المتجر",
    deliveryFeeLabel: "رسوم التوصيل",
    payableTotalLabel: "الإجمالي المستحق",
    orderNotesTitle: "ملاحظات الطلب",
    footerPrimary: "شكراً لاختياركم وثقتكم بنا",
    footerSecondary: "بالهناء والشفاء — نرحب بكم دائماً",
    currency: "تومان",
    gramUnit: "غرام",
    kgUnit: "كغم",
    dineInPrefix: "داخل المطعم",
    tableWord: "طاولة",
    deliveryType: "توصيل خارجي",
    interCityType: "شحن لمدينة أخرى",
    onlinePay: "دفع إلكتروني",
    cashPay: "نقداً عند الاستلام",
    guestName: "ضيف",
    statuses: {
      pending: "قيد الانتظار",
      confirmed: "تم التأكيد",
      preparing: "قيد التحضير",
      ready: "جاهز للاستلام",
      delivered: "تم التسليم",
      paid: "تم الدفع",
      cancelled: "ملغي",
    },
    paymentStatuses: {
      paid: "مدفوع",
      pending: "بانتظار الدفع",
      failed: "فشل الدفع",
      refunded: "مسترد",
    },
  },
  en: {
    brandTitle: "Vatandar Restaurant & Shop",
    brandSubtitle: "VATANDAR  ·  MASHHAD",
    invoiceTitle: "Customer Invoice",
    dateLabel: "Date",
    timeLabel: "Time",
    customerLabel: "Customer",
    phoneLabel: "Phone",
    orderTypeLabel: "Service",
    addressLabel: "Address",
    destinationCityLabel: "Destination",
    paymentMethodLabel: "Payment",
    paymentStatusLabel: "Pay Status",
    orderStatusLabel: "Order Status",
    itemHeader: "Description",
    qtyHeader: "Qty",
    amountHeader: "Amount",
    restaurantSection: "Restaurant Items",
    shopSection: "Shop Items (Weighted)",
    weightPrefix: "Weight",
    unitPricePrefix: "Unit",
    itemNotePrefix: "Note",
    subtotalLabel: "Subtotal",
    itemsCountUnit: "items",
    totalWeightLabel: "Total Shop Weight",
    deliveryFeeLabel: "Delivery Fee",
    payableTotalLabel: "Total Payable",
    orderNotesTitle: "Order Notes",
    footerPrimary: "Thank you for choosing Vatandar",
    footerSecondary: "Enjoy your meal — We hope to see you again",
    currency: "Toman",
    gramUnit: "g",
    kgUnit: "kg",
    dineInPrefix: "Dine-in",
    tableWord: "Table",
    deliveryType: "Local Delivery",
    interCityType: "Inter-city Shipping",
    onlinePay: "Online",
    cashPay: "Cash / On Delivery",
    guestName: "Guest",
    statuses: {
      pending: "Pending",
      confirmed: "Confirmed",
      preparing: "Preparing",
      ready: "Ready",
      delivered: "Delivered",
      paid: "Paid",
      cancelled: "Cancelled",
    },
    paymentStatuses: {
      paid: "Paid",
      pending: "Pending",
      failed: "Failed",
      refunded: "Refunded",
    },
  },
};

function getLocale(lang: ReceiptLang): string {
  if (lang === "en") return "en-US";
  if (lang === "ar") return "ar-SA";
  return "fa-IR";
}

function formatNum(value: number, lang: ReceiptLang): string {
  return Number(value || 0).toLocaleString(getLocale(lang));
}

function formatWeight(grams: number, lang: ReceiptLang): string {
  const copy = RECEIPT_COPY[lang];
  if (grams >= 1000) {
    const kg = grams / 1000;
    const formatted = Number.isInteger(kg)
      ? formatNum(kg, lang)
      : kg.toLocaleString(getLocale(lang), { maximumFractionDigits: 2 });
    return `${formatted} ${copy.kgUnit}`;
  }
  return `${formatNum(grams, lang)} ${copy.gramUnit}`;
}

function formatDateAndTime(
  createdAt: string | null | undefined,
  lang: ReceiptLang,
): { date: string; time: string } {
  if (!createdAt) return { date: "-", time: "-" };
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return { date: "-", time: "-" };
  const locale = getLocale(lang);
  return {
    date: d.toLocaleDateString(locale, {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }),
    time: d.toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

function getItemTitle(item: ReceiptItem, lang: ReceiptLang): string {
  if (lang === "en") {
    return item.name_en || item.name || item.name_fa || "-";
  }
  if (lang === "ar") {
    return item.name_ar || item.name || item.name_fa || "-";
  }
  return item.name_fa || item.name || item.name_en || "-";
}

function getItemVariantLabel(item: ReceiptItem, lang: ReceiptLang): string {
  if (item.variant_label) return item.variant_label;
  if (lang === "en") {
    if (item.variant_label_en) return item.variant_label_en;
  } else if (lang === "ar") {
    if (item.variant_label_ar) return item.variant_label_ar;
  }
  if (item.variant_label_fa) return item.variant_label_fa;
  if (item.variant_label_en) return item.variant_label_en;
  if (item.weight_grams && item.weight_grams > 0) {
    return formatWeight(item.weight_grams, lang);
  }
  return "";
}

function getItemNote(item: ReceiptItem): string {
  return (item.note || item.notes || "").trim();
}

function getItemLineTotal(item: ReceiptItem): number {
  const qty = Number(item.quantity || 1);
  if (item.total_price != null) return Number(item.total_price);
  return Number(item.unit_price ?? item.price ?? 0) * qty;
}

function getItemUnitPrice(item: ReceiptItem): number {
  return Number(item.unit_price ?? item.price ?? 0);
}

function getOrderTypeText(order: ReceiptOrder, copy: ReceiptCopy): string {
  if (order.order_type === "delivery") return copy.deliveryType;
  if (order.order_type === "inter_city") return copy.interCityType;
  return order.table_number
    ? `${copy.dineInPrefix} — ${copy.tableWord} ${order.table_number}`
    : copy.dineInPrefix;
}

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getPreparedOrderData(order: ReceiptOrder, lang: ReceiptLang) {
  const copy = RECEIPT_COPY[lang];
  const items = Array.isArray(order.items) ? order.items : [];
  const restaurantItems = items.filter((item) => !item.is_store_item);
  const shopItems = items.filter((item) => Boolean(item.is_store_item));
  const hasBothChannels = restaurantItems.length > 0 && shopItems.length > 0;

  const totalItemsQty = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0,
  );
  const totalShopGrams = shopItems.reduce(
    (sum, item) =>
      sum + Number(item.weight_grams || 0) * Number(item.quantity || 1),
    0,
  );

  const subtotal = Number(order.total_price ?? 0);
  const deliveryFee = Number(order.delivery_fee ?? 0);
  const payable = Number(order.final_price ?? subtotal + deliveryFee);

  const orderCode = (order.id || "").slice(0, 8).toUpperCase();
  const { date, time } = formatDateAndTime(order.created_at, lang);
  const orderTypeText = getOrderTypeText(order, copy);
  const paymentMethodText =
    order.payment_method === "online" ? copy.onlinePay : copy.cashPay;
  const orderStatusText =
    (order.status && copy.statuses[order.status]) ||
    order.status ||
    copy.statuses.pending;
  const paymentStatusText =
    (order.payment_status && copy.paymentStatuses[order.payment_status]) ||
    copy.paymentStatuses.pending;

  return {
    copy,
    items,
    restaurantItems,
    shopItems,
    hasBothChannels,
    totalItemsQty,
    totalShopGrams,
    subtotal,
    deliveryFee,
    payable,
    orderCode,
    date,
    time,
    orderTypeText,
    paymentMethodText,
    orderStatusText,
    paymentStatusText,
  };
}

function buildSharedReceiptStyles(dir: "rtl" | "ltr", origin: string): string {
  const fontUrl = origin
    ? `${origin.replace(/\/$/, "")}/fonts/Vazirmatn-Variable.woff2`
    : "/fonts/Vazirmatn-Variable.woff2";

  return `
    @font-face {
      font-family: "Vazirmatn";
      src: url("${fontUrl}") format("woff2");
      font-weight: 100 900;
      font-display: swap;
    }
    @page {
      size: 80mm auto;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #eceae4;
      color: #000000;
      font-family: "Vazirmatn", "Tahoma", "Segoe UI", Arial, sans-serif;
      direction: ${dir};
      line-height: 1.5;
    }
    .paper-stage {
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: flex-start;
      padding: 18px 12px;
    }
    .receipt {
      width: 76mm;
      background: #ffffff;
      color: #000000;
      padding: 5mm 4mm 6mm;
      border: 1px solid #d4d4d4;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);
    }
    .header {
      text-align: center;
      padding-bottom: 3.2mm;
      border-bottom: 2px solid #000000;
    }
    .brand-name {
      font-size: 16px;
      font-weight: 900;
      letter-spacing: -0.01em;
      margin: 0;
    }
    .brand-sub {
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 0.22em;
      margin-top: 2px;
      color: #222222;
      direction: ltr;
    }
    .doc-banner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #000000;
      color: #ffffff;
      padding: 2mm 3mm;
      margin-top: 3mm;
      border-radius: 2px;
    }
    .doc-banner-title {
      font-size: 11.5px;
      font-weight: 800;
    }
    .doc-banner-code {
      font-size: 11.5px;
      font-weight: 900;
      letter-spacing: 0.08em;
      direction: ltr;
      font-family: "Courier New", Consolas, monospace;
    }
    .date-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 10px;
      font-weight: 600;
      padding: 2mm 0.5mm;
      border-bottom: 1px dashed #000000;
    }
    .meta-block {
      padding: 2.5mm 0;
      border-bottom: 1.5px solid #000000;
      font-size: 10.5px;
    }
    .meta-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 6px;
      margin-bottom: 1.1mm;
    }
    .meta-row:last-child {
      margin-bottom: 0;
    }
    .meta-label {
      color: #333333;
      font-weight: 600;
      white-space: nowrap;
    }
    .meta-val {
      font-weight: 800;
      text-align: ${dir === "rtl" ? "left" : "right"};
      word-break: break-word;
    }
    .meta-val.ltr {
      direction: ltr;
      unicode-bidi: embed;
    }
    .address-box {
      margin-top: 1.5mm;
      padding: 1.6mm 2.2mm;
      border: 1px solid #000000;
      font-size: 10px;
      background: #fafafa;
    }
    .address-label {
      font-weight: 800;
      margin-bottom: 0.5mm;
    }
    .items-section {
      padding: 2mm 0;
      border-bottom: 1.5px solid #000000;
    }
    .items-head {
      display: grid;
      grid-template-columns: 1fr 28px 66px;
      gap: 4px;
      font-size: 10px;
      font-weight: 800;
      padding: 1.5mm 1mm;
      background: #efefef;
      border-top: 1px solid #000000;
      border-bottom: 1px solid #000000;
      margin-bottom: 1.5mm;
    }
    .col-qty {
      text-align: center;
    }
    .col-amt {
      text-align: ${dir === "rtl" ? "left" : "right"};
    }
    .channel-heading {
      font-size: 9.5px;
      font-weight: 900;
      letter-spacing: 0.02em;
      padding: 1mm 1.5mm;
      margin: 2mm 0 1mm;
      border-${dir === "rtl" ? "right" : "left"}: 3px solid #000000;
      background: #f5f5f5;
    }
    .item-row {
      padding: 1.6mm 1mm;
      border-bottom: 1px dotted #666666;
    }
    .item-row:last-child {
      border-bottom: none;
    }
    .item-main {
      display: grid;
      grid-template-columns: 1fr 28px 66px;
      gap: 4px;
      align-items: baseline;
      font-size: 11px;
    }
    .item-name {
      font-weight: 800;
      word-break: break-word;
    }
    .item-qty {
      text-align: center;
      font-weight: 800;
    }
    .item-amt {
      text-align: ${dir === "rtl" ? "left" : "right"};
      font-weight: 800;
      white-space: nowrap;
    }
    .item-sub {
      font-size: 9.5px;
      color: #222222;
      margin-top: 0.6mm;
      padding-${dir === "rtl" ? "right" : "left"}: 2mm;
    }
    .totals-section {
      padding: 2.5mm 0 2mm;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      font-size: 10.5px;
      font-weight: 600;
      margin-bottom: 1.2mm;
    }
    .total-row b {
      font-weight: 800;
    }
    .payable-box {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 2.2mm;
      padding: 2.4mm 2.8mm;
      background: #000000;
      color: #ffffff;
      border-radius: 2px;
    }
    .payable-label {
      font-size: 11.5px;
      font-weight: 800;
    }
    .payable-val {
      font-size: 14px;
      font-weight: 900;
      white-space: nowrap;
    }
    .notes-box {
      margin-top: 2.5mm;
      padding: 2mm 2.5mm;
      border: 1.5px dashed #000000;
      font-size: 10px;
    }
    .notes-title {
      font-weight: 900;
      margin-bottom: 0.8mm;
    }
    .footer {
      margin-top: 3.5mm;
      padding-top: 2.8mm;
      border-top: 1.5px double #000000;
      text-align: center;
    }
    .footer-primary {
      font-size: 10.5px;
      font-weight: 800;
    }
    .footer-secondary {
      font-size: 9.5px;
      font-weight: 600;
      margin-top: 0.8mm;
      color: #222222;
    }
    /* Kitchen-specific overrides */
    .kitchen-hero {
      text-align: center;
      background: #000000;
      color: #ffffff;
      padding: 2.8mm 2mm;
      margin-bottom: 2.5mm;
    }
    .kitchen-title {
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 0.04em;
    }
    .kitchen-code {
      font-size: 14px;
      font-weight: 900;
      margin-top: 1mm;
      letter-spacing: 0.1em;
      direction: ltr;
      font-family: "Courier New", Consolas, monospace;
    }
    .kitchen-service-box {
      border: 2px solid #000000;
      text-align: center;
      padding: 2mm;
      font-size: 13px;
      font-weight: 900;
      margin-bottom: 2.5mm;
    }
    .kitchen-item {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      padding: 2.2mm 1mm;
      border-bottom: 1px dashed #000000;
    }
    .kitchen-item:last-child {
      border-bottom: none;
    }
    .kitchen-item-title {
      font-size: 13px;
      font-weight: 900;
    }
    .kitchen-item-meta {
      font-size: 10.5px;
      font-weight: 700;
      margin-top: 0.6mm;
    }
    .kitchen-qty-pill {
      border: 2px solid #000000;
      padding: 0.8mm 2.2mm;
      font-size: 14px;
      font-weight: 900;
      white-space: nowrap;
      direction: ltr;
    }
    @media print {
      html, body {
        background: #ffffff !important;
      }
      .paper-stage {
        display: block;
        min-height: auto;
        padding: 0;
      }
      .receipt {
        width: 80mm;
        padding: 3.5mm 3.5mm 5mm;
        border: none;
        box-shadow: none;
      }
    }
  `;
}

function renderItemHtml(item: ReceiptItem, lang: ReceiptLang, copy: ReceiptCopy): string {
  const qty = Number(item.quantity || 1);
  const unitPrice = getItemUnitPrice(item);
  const lineTotal = getItemLineTotal(item);
  const title = escapeHtml(getItemTitle(item, lang));

  const subLines: string[] = [];
  const variant = getItemVariantLabel(item, lang);
  const note = getItemNote(item);
  if (variant) {
    subLines.push(
      `<div class="item-sub">${escapeHtml(copy.weightPrefix)}: ${escapeHtml(variant)}</div>`,
    );
  }
  if (qty > 1 && unitPrice > 0) {
    subLines.push(
      `<div class="item-sub">${escapeHtml(copy.unitPricePrefix)}: ${escapeHtml(formatNum(unitPrice, lang))} ${escapeHtml(copy.currency)}</div>`,
    );
  }
  if (note) {
    subLines.push(
      `<div class="item-sub">${escapeHtml(copy.itemNotePrefix)}: ${escapeHtml(note)}</div>`,
    );
  }

  return `
    <div class="item-row">
      <div class="item-main">
        <span class="item-name">${title}</span>
        <span class="item-qty">${escapeHtml(formatNum(qty, lang))}</span>
        <span class="item-amt">${escapeHtml(formatNum(lineTotal, lang))}</span>
      </div>
      ${subLines.join("")}
    </div>
  `;
}

/**
 * Generates a pure-typography, emoji-free, image-free 80mm Customer Receipt HTML document.
 */
export function buildCustomerReceiptHtml(
  order: ReceiptOrder,
  options?: { lang?: ReceiptLang; origin?: string },
): string {
  const lang: ReceiptLang = options?.lang ?? "fa";
  const dir: "rtl" | "ltr" = lang === "en" ? "ltr" : "rtl";
  const origin =
    options?.origin ??
    (typeof window !== "undefined" ? window.location.origin : "");

  const data = getPreparedOrderData(order, lang);
  const { copy } = data;

  const itemsHtml = data.hasBothChannels
    ? `
      <div class="channel-heading">${escapeHtml(copy.restaurantSection)}</div>
      ${data.restaurantItems.map((it) => renderItemHtml(it, lang, copy)).join("")}
      <div class="channel-heading">${escapeHtml(copy.shopSection)}</div>
      ${data.shopItems.map((it) => renderItemHtml(it, lang, copy)).join("")}
    `
    : data.shopItems.length > 0 && data.restaurantItems.length === 0
      ? `
        <div class="channel-heading">${escapeHtml(copy.shopSection)}</div>
        ${data.shopItems.map((it) => renderItemHtml(it, lang, copy)).join("")}
      `
      : data.items.map((it) => renderItemHtml(it, lang, copy)).join("");

  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(copy.invoiceTitle)} #${escapeHtml(data.orderCode)}</title>
  <style>${buildSharedReceiptStyles(dir, origin)}</style>
</head>
<body>
  <div class="paper-stage">
    <article class="receipt">
      <header class="header">
        <h1 class="brand-name">${escapeHtml(copy.brandTitle)}</h1>
        <div class="brand-sub">${escapeHtml(copy.brandSubtitle)}</div>
        <div class="doc-banner">
          <span class="doc-banner-title">${escapeHtml(copy.invoiceTitle)}</span>
          <span class="doc-banner-code">#${escapeHtml(data.orderCode)}</span>
        </div>
      </header>

      <div class="date-strip">
        <span>${escapeHtml(copy.dateLabel)}: ${escapeHtml(data.date)}</span>
        <span>${escapeHtml(copy.timeLabel)}: ${escapeHtml(data.time)}</span>
      </div>

      <section class="meta-block">
        <div class="meta-row">
          <span class="meta-label">${escapeHtml(copy.customerLabel)}</span>
          <span class="meta-val">${escapeHtml(order.customer_name || copy.guestName)}</span>
        </div>
        ${
          order.customer_phone
            ? `<div class="meta-row">
                <span class="meta-label">${escapeHtml(copy.phoneLabel)}</span>
                <span class="meta-val ltr">${escapeHtml(order.customer_phone)}</span>
              </div>`
            : ""
        }
        <div class="meta-row">
          <span class="meta-label">${escapeHtml(copy.orderTypeLabel)}</span>
          <span class="meta-val">${escapeHtml(data.orderTypeText)}</span>
        </div>
        ${
          order.order_type === "inter_city" && order.inter_city_city
            ? `<div class="meta-row">
                <span class="meta-label">${escapeHtml(copy.destinationCityLabel)}</span>
                <span class="meta-val">${escapeHtml(order.inter_city_city)}</span>
              </div>`
            : ""
        }
        <div class="meta-row">
          <span class="meta-label">${escapeHtml(copy.paymentMethodLabel)}</span>
          <span class="meta-val">${escapeHtml(data.paymentMethodText)}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">${escapeHtml(copy.paymentStatusLabel)}</span>
          <span class="meta-val">${escapeHtml(data.paymentStatusText)}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">${escapeHtml(copy.orderStatusLabel)}</span>
          <span class="meta-val">${escapeHtml(data.orderStatusText)}</span>
        </div>
        ${
          order.delivery_address
            ? `<div class="address-box">
                <div class="address-label">${escapeHtml(copy.addressLabel)}:</div>
                <div>${escapeHtml(order.delivery_address)}</div>
              </div>`
            : ""
        }
      </section>

      <section class="items-section">
        <div class="items-head">
          <span>${escapeHtml(copy.itemHeader)}</span>
          <span class="col-qty">${escapeHtml(copy.qtyHeader)}</span>
          <span class="col-amt">${escapeHtml(copy.amountHeader)}</span>
        </div>
        ${itemsHtml}
      </section>

      <section class="totals-section">
        <div class="total-row">
          <span>${escapeHtml(copy.subtotalLabel)} (${escapeHtml(formatNum(data.totalItemsQty, lang))} ${escapeHtml(copy.itemsCountUnit)})</span>
          <b>${escapeHtml(formatNum(data.subtotal, lang))} ${escapeHtml(copy.currency)}</b>
        </div>
        ${
          data.totalShopGrams > 0
            ? `<div class="total-row">
                <span>${escapeHtml(copy.totalWeightLabel)}</span>
                <b>${escapeHtml(formatWeight(data.totalShopGrams, lang))}</b>
              </div>`
            : ""
        }
        ${
          data.deliveryFee > 0
            ? `<div class="total-row">
                <span>${escapeHtml(copy.deliveryFeeLabel)}</span>
                <b>${escapeHtml(formatNum(data.deliveryFee, lang))} ${escapeHtml(copy.currency)}</b>
              </div>`
            : ""
        }
        <div class="payable-box">
          <span class="payable-label">${escapeHtml(copy.payableTotalLabel)}</span>
          <span class="payable-val">${escapeHtml(formatNum(data.payable, lang))} ${escapeHtml(copy.currency)}</span>
        </div>
      </section>

      ${
        order.notes
          ? `<section class="notes-box">
              <div class="notes-title">${escapeHtml(copy.orderNotesTitle)}:</div>
              <div>${escapeHtml(order.notes)}</div>
            </section>`
          : ""
      }

      <footer class="footer">
        <div class="footer-primary">${escapeHtml(copy.footerPrimary)}</div>
        <div class="footer-secondary">${escapeHtml(copy.footerSecondary)}</div>
      </footer>
    </article>
  </div>
</body>
</html>`;
}

/**
 * Generates a pure-typography, emoji-free, image-free 80mm Kitchen Ticket HTML document.
 */
export function buildKitchenReceiptHtml(
  order: ReceiptOrder,
  options?: { origin?: string },
): string {
  const lang: ReceiptLang = "fa";
  const dir: "rtl" | "ltr" = "rtl";
  const origin =
    options?.origin ??
    (typeof window !== "undefined" ? window.location.origin : "");

  const data = getPreparedOrderData(order, lang);
  const { copy } = data;

  const renderKitchenRow = (it: ReceiptItem) => {
    const qty = Number(it.quantity || 1);
    const title = escapeHtml(getItemTitle(it, "fa"));
    const variant = getItemVariantLabel(it, "fa");
    const note = getItemNote(it);
    const metaParts: string[] = [];
    if (variant) {
      metaParts.push(`وزن: ${escapeHtml(variant)}`);
    }
    if (note) {
      metaParts.push(`توضیح: ${escapeHtml(note)}`);
    }
    return `
      <div class="kitchen-item">
        <div>
          <div class="kitchen-item-title">${title}</div>
          ${metaParts.map((m) => `<div class="kitchen-item-meta">${m}</div>`).join("")}
        </div>
        <div class="kitchen-qty-pill">x${escapeHtml(formatNum(qty, "fa"))}</div>
      </div>
    `;
  };

  const itemsBlock = data.hasBothChannels
    ? `
      <div class="channel-heading">${escapeHtml(copy.restaurantSection)}</div>
      ${data.restaurantItems.map(renderKitchenRow).join("")}
      <div class="channel-heading">${escapeHtml(copy.shopSection)}</div>
      ${data.shopItems.map(renderKitchenRow).join("")}
    `
    : data.shopItems.length > 0 && data.restaurantItems.length === 0
      ? `
        <div class="channel-heading">${escapeHtml(copy.shopSection)}</div>
        ${data.shopItems.map(renderKitchenRow).join("")}
      `
      : data.items.map(renderKitchenRow).join("");

  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>فیش آشپزخانه #${escapeHtml(data.orderCode)}</title>
  <style>${buildSharedReceiptStyles(dir, origin)}</style>
</head>
<body>
  <div class="paper-stage">
    <article class="receipt">
      <div class="kitchen-hero">
        <div class="kitchen-title">فیش آشپزخانه و بسته‌بندی</div>
        <div class="kitchen-code">#${escapeHtml(data.orderCode)}</div>
      </div>

      <div class="kitchen-service-box">
        ${escapeHtml(data.orderTypeText)}
      </div>

      <div class="date-strip">
        <span>تاریخ: ${escapeHtml(data.date)}</span>
        <span>ساعت: ${escapeHtml(data.time)}</span>
      </div>

      <section class="meta-block">
        <div class="meta-row">
          <span class="meta-label">مشتری</span>
          <span class="meta-val">${escapeHtml(order.customer_name || copy.guestName)}</span>
        </div>
        ${
          order.customer_phone
            ? `<div class="meta-row">
                <span class="meta-label">تلفن</span>
                <span class="meta-val ltr">${escapeHtml(order.customer_phone)}</span>
              </div>`
            : ""
        }
        ${
          order.order_type === "inter_city" && order.inter_city_city
            ? `<div class="meta-row">
                <span class="meta-label">شهر مقصد</span>
                <span class="meta-val">${escapeHtml(order.inter_city_city)}</span>
              </div>`
            : ""
        }
        <div class="meta-row">
          <span class="meta-label">تعداد کل اقلام</span>
          <span class="meta-val">${escapeHtml(formatNum(data.totalItemsQty, "fa"))} قلم</span>
        </div>
        ${
          order.delivery_address
            ? `<div class="address-box">
                <div class="address-label">آدرس تحویل:</div>
                <div>${escapeHtml(order.delivery_address)}</div>
              </div>`
            : ""
        }
      </section>

      <section class="items-section">
        ${itemsBlock}
      </section>

      ${
        order.notes
          ? `<section class="notes-box">
              <div class="notes-title">یادداشت مهم مشتری:</div>
              <div>${escapeHtml(order.notes)}</div>
            </section>`
          : ""
      }

      <footer class="footer">
        <div class="footer-primary">لطفاً پیش از تحویل، اقلام و توضیحات را بررسی نمایید</div>
        <div class="footer-secondary">وضعیت فعلی: ${escapeHtml(data.orderStatusText)}</div>
      </footer>
    </article>
  </div>
</body>
</html>`;
}

/**
 * Opens a clean print popup window for an 80mm receipt HTML document.
 * Returns false if the browser blocked the popup.
 */
export function openReceiptPrintWindow(html: string): boolean {
  if (typeof window === "undefined") return false;
  const win = window.open("", "_blank", "width=420,height=720");
  if (!win) return false;
  win.document.open();
  win.document.write(html);
  win.document.close();

  const triggerPrint = () => {
    try {
      win.focus();
      win.print();
    } catch {
      // Ignore print cancellation errors
    }
  };

  if (win.document.fonts && typeof win.document.fonts.ready?.then === "function") {
    win.document.fonts.ready.then(() => {
      setTimeout(triggerPrint, 120);
    });
  } else {
    setTimeout(triggerPrint, 250);
  }
  return true;
}

/**
 * Inline pure-typography 80mm Customer Receipt preview component (zero images, zero emojis).
 */
export function Receipt80mm({
  order,
  lang = "fa",
}: {
  order: ReceiptOrder;
  lang?: ReceiptLang;
}) {
  const dir: "rtl" | "ltr" = lang === "en" ? "ltr" : "rtl";
  const data = getPreparedOrderData(order, lang);
  const { copy } = data;

  const renderReactRow = (item: ReceiptItem, idx: number) => {
    const qty = Number(item.quantity || 1);
    const unitPrice = getItemUnitPrice(item);
    const lineTotal = getItemLineTotal(item);
    const variant = getItemVariantLabel(item, lang);
    const note = getItemNote(item);
    return (
      <div
        key={idx}
        className="py-1.5 border-b border-dotted border-black/40 last:border-b-0"
      >
        <div className="grid grid-cols-[1fr_32px_72px] gap-1 items-baseline text-[11px]">
          <span className="font-extrabold break-words">
            {getItemTitle(item, lang)}
          </span>
          <span className="text-center font-extrabold">
            {formatNum(qty, lang)}
          </span>
          <span
            className={`font-extrabold whitespace-nowrap ${dir === "rtl" ? "text-left" : "text-right"}`}
          >
            {formatNum(lineTotal, lang)}
          </span>
        </div>
        {variant && (
          <div className="text-[9.5px] text-neutral-700 mt-0.5 ps-2">
            {copy.weightPrefix}: {variant}
          </div>
        )}
        {qty > 1 && unitPrice > 0 && (
          <div className="text-[9.5px] text-neutral-700 mt-0.5 ps-2">
            {copy.unitPricePrefix}: {formatNum(unitPrice, lang)} {copy.currency}
          </div>
        )}
        {note && (
          <div className="text-[9.5px] text-neutral-700 mt-0.5 ps-2">
            {copy.itemNotePrefix}: {note}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      dir={dir}
      className="mx-auto w-full max-w-[304px] bg-white text-black border border-neutral-300 shadow-sm p-4 leading-relaxed select-text"
      style={{ fontFamily: "Vazirmatn, Tahoma, sans-serif" }}
    >
      <div className="text-center pb-3 border-b-2 border-black">
        <div className="text-[16px] font-black">{copy.brandTitle}</div>
        <div
          dir="ltr"
          className="text-[8.5px] font-bold tracking-[0.22em] text-neutral-700 mt-0.5"
        >
          {copy.brandSubtitle}
        </div>
        <div className="mt-2.5 flex items-center justify-between bg-black text-white px-2.5 py-1.5 rounded-[2px]">
          <span className="text-[11.5px] font-extrabold">
            {copy.invoiceTitle}
          </span>
          <span
            dir="ltr"
            className="text-[11.5px] font-black tracking-wider font-mono"
          >
            #{data.orderCode}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] font-semibold py-2 border-b border-dashed border-black">
        <span>
          {copy.dateLabel}: {data.date}
        </span>
        <span>
          {copy.timeLabel}: {data.time}
        </span>
      </div>

      <div className="py-2.5 border-b-[1.5px] border-black text-[10.5px] space-y-1">
        <div className="flex justify-between gap-2">
          <span className="text-neutral-700 font-semibold">
            {copy.customerLabel}
          </span>
          <span className="font-extrabold">
            {order.customer_name || copy.guestName}
          </span>
        </div>
        {order.customer_phone && (
          <div className="flex justify-between gap-2">
            <span className="text-neutral-700 font-semibold">
              {copy.phoneLabel}
            </span>
            <span dir="ltr" className="font-extrabold">
              {order.customer_phone}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span className="text-neutral-700 font-semibold">
            {copy.orderTypeLabel}
          </span>
          <span className="font-extrabold">{data.orderTypeText}</span>
        </div>
        {order.order_type === "inter_city" && order.inter_city_city && (
          <div className="flex justify-between gap-2">
            <span className="text-neutral-700 font-semibold">
              {copy.destinationCityLabel}
            </span>
            <span className="font-extrabold">{order.inter_city_city}</span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span className="text-neutral-700 font-semibold">
            {copy.paymentMethodLabel}
          </span>
          <span className="font-extrabold">{data.paymentMethodText}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-neutral-700 font-semibold">
            {copy.paymentStatusLabel}
          </span>
          <span className="font-extrabold">{data.paymentStatusText}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-neutral-700 font-semibold">
            {copy.orderStatusLabel}
          </span>
          <span className="font-extrabold">{data.orderStatusText}</span>
        </div>
        {order.delivery_address && (
          <div className="mt-1.5 border border-black bg-neutral-50 px-2 py-1.5 text-[10px]">
            <div className="font-extrabold">{copy.addressLabel}:</div>
            <div>{order.delivery_address}</div>
          </div>
        )}
      </div>

      <div className="py-2 border-b-[1.5px] border-black">
        <div className="grid grid-cols-[1fr_32px_72px] gap-1 text-[10px] font-extrabold bg-neutral-100 border-y border-black px-1 py-1 mb-1">
          <span>{copy.itemHeader}</span>
          <span className="text-center">{copy.qtyHeader}</span>
          <span className={dir === "rtl" ? "text-left" : "text-right"}>
            {copy.amountHeader}
          </span>
        </div>

        {data.hasBothChannels ? (
          <>
            <div className="text-[9.5px] font-black bg-neutral-100 border-s-[3px] border-black px-1.5 py-0.5 my-1">
              {copy.restaurantSection}
            </div>
            {data.restaurantItems.map(renderReactRow)}
            <div className="text-[9.5px] font-black bg-neutral-100 border-s-[3px] border-black px-1.5 py-0.5 my-1">
              {copy.shopSection}
            </div>
            {data.shopItems.map(renderReactRow)}
          </>
        ) : data.shopItems.length > 0 && data.restaurantItems.length === 0 ? (
          <>
            <div className="text-[9.5px] font-black bg-neutral-100 border-s-[3px] border-black px-1.5 py-0.5 my-1">
              {copy.shopSection}
            </div>
            {data.shopItems.map(renderReactRow)}
          </>
        ) : (
          data.items.map(renderReactRow)
        )}
      </div>

      <div className="py-2.5 space-y-1 text-[10.5px]">
        <div className="flex justify-between">
          <span>
            {copy.subtotalLabel} ({formatNum(data.totalItemsQty, lang)}{" "}
            {copy.itemsCountUnit})
          </span>
          <b>
            {formatNum(data.subtotal, lang)} {copy.currency}
          </b>
        </div>
        {data.totalShopGrams > 0 && (
          <div className="flex justify-between">
            <span>{copy.totalWeightLabel}</span>
            <b>{formatWeight(data.totalShopGrams, lang)}</b>
          </div>
        )}
        {data.deliveryFee > 0 && (
          <div className="flex justify-between">
            <span>{copy.deliveryFeeLabel}</span>
            <b>
              {formatNum(data.deliveryFee, lang)} {copy.currency}
            </b>
          </div>
        )}
        <div className="mt-2 flex items-center justify-between bg-black text-white px-2.5 py-2 rounded-[2px]">
          <span className="text-[11.5px] font-extrabold">
            {copy.payableTotalLabel}
          </span>
          <span className="text-[13.5px] font-black whitespace-nowrap">
            {formatNum(data.payable, lang)} {copy.currency}
          </span>
        </div>
      </div>

      {order.notes && (
        <div className="mt-1.5 border border-dashed border-black px-2 py-1.5 text-[10px]">
          <div className="font-black mb-0.5">{copy.orderNotesTitle}:</div>
          <div>{order.notes}</div>
        </div>
      )}

      <div className="mt-3 pt-2.5 border-t-[3px] border-double border-black text-center">
        <div className="text-[10.5px] font-extrabold">{copy.footerPrimary}</div>
        <div className="text-[9.5px] font-semibold text-neutral-700 mt-0.5">
          {copy.footerSecondary}
        </div>
      </div>
    </div>
  );
}
