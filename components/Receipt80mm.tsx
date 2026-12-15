"use client";

import React from "react";

type ReceiptItem = {
  name_fa?: string;
  price: number;
  quantity: number;
  is_store_item?: boolean;
  variant_label_fa?: string | null;
  notes?: string | null;
};

type ReceiptOrder = {
  id?: string;
  created_at?: string;
  customer_name?: string;
  customer_phone?: string | null;
  order_type?: string;
  table_number?: string | null;
  delivery_address?: string | null;
  inter_city_city?: string | null;
  payment_method?: string;
  payment_status?: string;
  total_price?: number;
  delivery_fee?: number;
  final_price?: number;
  notes?: string | null;
  items?: ReceiptItem[];
};

// رسید 80mm برای پرینتر حرارتی — پشتیبانی از محصولات رستوران و محصولات فروشگاهی وزنی + ارسال بین‌شهری
export function Receipt80mm({ order }: { order: ReceiptOrder }) {
  const hasShopItems = (order.items || []).some((item) => item.is_store_item);
  const formattedDate = order.created_at
    ? new Date(order.created_at).toLocaleString("fa-IR")
    : "";

  return (
    <div
      id="print-receipt"
      style={{
        width: "300px",
        maxWidth: "80mm",
        background: "white",
        color: "black",
        fontFamily: "monospace, Tahoma",
        fontSize: "12px",
        lineHeight: "1.4",
        padding: "8px",
        direction: "rtl",
      }}
    >
      {/* هدر */}
      <div
        style={{
          textAlign: "center",
          borderBottom: "2px dashed black",
          paddingBottom: "8px",
          marginBottom: "8px",
        }}
      >
        <div style={{ fontWeight: "900", fontSize: "16px" }}>
          رستوران و فروشگاه وطندار
        </div>
        <div style={{ fontSize: "10px" }}>VATANDAR RESTAURANT &amp; SHOP</div>
        {formattedDate && (
          <div style={{ fontSize: "10px", marginTop: "4px" }}>
            {formattedDate}
          </div>
        )}
        <div style={{ fontSize: "10px" }}>
          شماره: #{order.id?.slice(0, 8)?.toUpperCase()}
        </div>
      </div>

      {/* اطلاعات مشتری */}
      <div style={{ fontSize: "11px", marginBottom: "8px", lineHeight: "1.6" }}>
        <div>مشتری: {order.customer_name}</div>
        {order.customer_phone && <div>تماس: {order.customer_phone}</div>}
        <div>
          نوع:{" "}
          {order.order_type === "delivery"
            ? "بیرون‌بر 🛵"
            : order.order_type === "inter_city"
              ? "ارسال به شهر دیگر 📦"
              : `حضوری - میز ${order.table_number || "-"}`}
        </div>
        {order.order_type === "inter_city" && order.inter_city_city && (
          <div>شهر مقصد: {order.inter_city_city}</div>
        )}
        {order.delivery_address && <div>آدرس: {order.delivery_address}</div>}
        {hasShopItems && (
          <div style={{ fontWeight: "bold", marginTop: "2px" }}>
            ★ شامل محصولات فروشگاهی (وزنی)
          </div>
        )}
        <div>
          پرداخت: {order.payment_method === "online" ? "آنلاین" : "نقدی"} -{" "}
          {order.payment_status === "paid"
            ? "پرداخت شده"
            : order.payment_status === "failed"
              ? "ناموفق"
              : order.payment_status === "refunded"
                ? "بازگشت وجه"
                : order.payment_status === "pending" ||
                    order.payment_status === "awaiting_payment"
                  ? "در انتظار پرداخت"
                  : order.payment_status || "در انتظار پرداخت"}
        </div>
      </div>

      <div
        style={{
          borderTop: "1px dashed black",
          borderBottom: "1px dashed black",
          padding: "6px 0",
          margin: "8px 0",
        }}
      >
        {(order.items || []).map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "11px",
              padding: "3px 0",
            }}
          >
            <span style={{ flex: 1 }}>
              {item.is_store_item ? "📦 " : "🍽️ "}
              {item.name_fa}
              {item.variant_label_fa ? ` (${item.variant_label_fa})` : ""} ×
              {item.quantity}
              {item.notes ? (
                <div style={{ fontSize: "10px", opacity: 0.8 }}>
                  یادداشت: {item.notes}
                </div>
              ) : null}
            </span>
            <span style={{ fontWeight: "bold" }}>
              {(item.price * item.quantity).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div style={{ fontSize: "11px" }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>جمع جزء</span>
          <span>{Number(order.total_price || 0).toLocaleString()}</span>
        </div>
        {Number(order.delivery_fee) > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ارسال</span>
            <span>{Number(order.delivery_fee).toLocaleString()}</span>
          </div>
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontWeight: "900",
            fontSize: "13px",
            borderTop: "1px solid black",
            marginTop: "4px",
            paddingTop: "4px",
          }}
        >
          <span>قابل پرداخت</span>
          <span>
            {Number(
              order.final_price || order.total_price || 0,
            ).toLocaleString()}{" "}
            تومان
          </span>
        </div>
      </div>

      {order.notes && (
        <div
          style={{
            marginTop: "8px",
            fontSize: "11px",
            borderTop: "1px dashed black",
            paddingTop: "6px",
          }}
        >
          <div style={{ fontWeight: "bold" }}>یادداشت:</div>
          <div>{order.notes}</div>
        </div>
      )}

      <div
        style={{
          textAlign: "center",
          marginTop: "12px",
          borderTop: "2px dashed black",
          paddingTop: "8px",
          fontSize: "10px",
        }}
      >
        <div>با تشکر از خرید شما</div>
        <div style={{ marginTop: "4px" }}>***</div>
      </div>
    </div>
  );
}

// تابع چاپ مطمئن — مشکل صفحه سفید را حل می‌کند
export function printReceiptDirect(order: ReceiptOrder) {
  const html = document.getElementById("print-receipt-hidden")?.innerHTML;
  if (!html) {
    alert("رسید پیدا نشد");
    return;
  }

  const win = window.open("", "_blank", "width=400,height=600");
  if (!win) {
    alert("پاپ‌آپ بلاک شده - لطفا پاپ‌آپ را فعال کنید");
    return;
  }

  win.document.write(`
    <html>
      <head>
        <title>Receipt ${order.id?.slice(0, 8)}</title>
        <style>
          @page { size: 80mm auto; margin: 0; }
          body { margin: 0; padding: 0; background: white; display: flex; justify-content: center; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        </style>
      </head>
      <body onload="window.print(); window.onafterprint = () => window.close();">
        ${html}
      </body>
    </html>
  `);
  win.document.close();
}
