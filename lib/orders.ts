import { supabase } from "@/lib/supabaseClient";
import type { CartItem } from "@/stores/cartStore";

/** انواع سفارش‌هایی که پنل مدیریت هم از آن‌ها پشتیبانی می‌کند */
export type OrderType = "dine_in" | "delivery" | "inter_city";
export type PaymentMethod = "cash" | "online";

export type CheckoutForm = {
  customerName: string;
  phone: string;
  orderType: OrderType;
  tableNumber: string;
  deliveryAddress: string;
  interCityCity: string;
  paymentMethod: PaymentMethod;
  notes: string;
};

export type OrderTotals = {
  subtotal: number;
  deliveryFee: number;
  finalPrice: number;
};

export type OrderItemSnapshot = {
  id: string;
  variant_id: string | null;
  name_fa: string;
  name_ar: string;
  name_en: string;
  price: number;
  quantity: number;
  weight_grams: number | null;
  variant_label_fa: string | null;
  variant_label_ar: string | null;
  variant_label_en: string | null;
  image_url: string;
  is_store_item: boolean;
  notes: string | null;
};

/**
 * هزینه ارسال پیش‌فرض. می‌توانید این مقدار را در پایگاه داده یا یک جدول
 * delivery_fees جداگانه مدیریت کنید؛ چون الان در schema سفارش فقط یک عدد
 * برای هر سفارش وجود دارد.
 */
export const DELIVERY_FEE_TOMAN = 0;

/** زیر این مبلغ سفارش تحویل‌دار هزینه ارسال دارد (برای فعال‌سازی «ارسال رایگان») */
export const FREE_DELIVERY_MINIMUM_TOMAN = 0;

export function getEmptyCheckoutForm(): CheckoutForm {
  return {
    customerName: "",
    phone: "",
    orderType: "dine_in",
    tableNumber: "",
    deliveryAddress: "",
    interCityCity: "",
    paymentMethod: "cash",
    notes: "",
  };
}

function safeAmount(value: number): number {
  return Number.isFinite(value) && value > 0 ? value : 0;
}

/** قیمت‌ها و زیرنیم‌ها را از یک نقطه محاسبه می‌کند تا داشبورد، سبد و فاکتور هرگز اختلاف نداشته باشند. */
export function calculateTotals(
  items: CartItem[],
  orderType: OrderType,
): OrderTotals {
  const subtotal = items.reduce(
    (total, item) => total + safeAmount(item.price) * Math.max(1, safeAmount(item.quantity)),
    0,
  );

  const freeDeliveryApplied =
    orderType === "delivery" && subtotal >= FREE_DELIVERY_MINIMUM_TOMAN;
  const deliveryFee =
    orderType === "delivery" && !freeDeliveryApplied ? DELIVERY_FEE_TOMAN : 0;

  return {
    subtotal,
    deliveryFee,
    finalPrice: subtotal + deliveryFee,
  };
}

/** تقسیم سبد به «منوی رستوران» و «محصولات فروشگاهی» برای نمایش و بازرسی. */
export function splitCartItems(items: CartItem[]) {
  return {
    restaurantItems: items.filter((item) => !item.is_store_item),
    shopItems: items.filter((item) => item.is_store_item),
  };
}

/**
 * مجموع وزن محصولات فروشگاهیِ وزن‌دار در سبد (به گرم).
 * برای نمایش در سبد خرید، خلاصه سفارش و هماهنگی ارسال بین‌شهری مفید است.
 */
export function computeShopTotalWeightGrams(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    if (!item.is_store_item) return sum;
    const grams = safeAmount(item.weight_grams ?? 0);
    const qty = Math.max(1, safeAmount(item.quantity));
    return sum + grams * qty;
  }, 0);
}

/** snapshot دقیق آیتم‌ها در لحظه ثبت؛ بعداً تغییر قیمت/نام در سبد فاکتور را عوض نمی‌کند. */
export function serializeOrderItems(items: CartItem[]): OrderItemSnapshot[] {
  return items.map((item) => ({
    id: item.id,
    variant_id: item.variant_id ?? null,
    name_fa: item.name_fa,
    name_ar: item.name_ar,
    name_en: item.name_en,
    price: safeAmount(item.price),
    quantity: Math.max(1, safeAmount(item.quantity)),
    weight_grams: item.weight_grams ?? null,
    variant_label_fa: item.variant_label_fa ?? null,
    variant_label_ar: item.variant_label_ar ?? null,
    variant_label_en: item.variant_label_en ?? null,
    image_url: item.image_url,
    is_store_item: Boolean(item.is_store_item),
    notes: item.notes ?? null,
  }));
}

/**
 * اعتبارسنجی گام‌به‌گام. کلیدهای برگشتی با کلیدهای ترجمه یکی‌اند تا
 * صفحه بتواند خطا را مستقیماً کنار فیلد نشان دهد.
 */
export function validateCheckout(form: CheckoutForm, items: CartItem[]): string[] {
  const errors: string[] = [];

  if (!form.customerName.trim()) errors.push("checkoutCustomerName");

  if (form.orderType === "delivery") {
    if (!form.deliveryAddress.trim()) errors.push("checkoutDeliveryAddress");
    if (!form.phone.trim()) errors.push("checkoutPhone");
  }

  if (form.orderType === "inter_city") {
    if (!form.interCityCity.trim()) errors.push("checkoutInterCityCity");
    if (!form.phone.trim()) errors.push("checkoutPhone");
  }

  if (items.length === 0) errors.push("checkoutEmpty");

  return errors;
}

export function validateCheckoutStep(
  step: number,
  form: CheckoutForm,
  items: CartItem[],
): string[] {
  if (items.length === 0) return ["checkoutEmpty"];

  if (step === 1) {
    const errors: string[] = [];
    if (!form.customerName.trim()) errors.push("checkoutCustomerName");
    if (form.orderType !== "dine_in" && !form.phone.trim()) {
      errors.push("checkoutPhone");
    }
    return errors;
  }

  if (step === 2) {
    const errors: string[] = [];
    if (form.orderType === "delivery") {
      if (!form.deliveryAddress.trim()) errors.push("checkoutDeliveryAddress");
      if (!form.phone.trim()) errors.push("checkoutPhone");
    }
    if (form.orderType === "inter_city") {
      if (!form.interCityCity.trim()) errors.push("checkoutInterCityCity");
      if (!form.phone.trim()) errors.push("checkoutPhone");
    }
    return errors;
  }

  return [];
}

const DEVICE_ID_KEY = "watandar_device_id";

/** همان شناسه‌ی دستگاهی که VisitTracker برای آمار بازدید استفاده می‌کند. */
export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(DEVICE_ID_KEY);
    if (existing) return existing;

    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let generated = "";
    for (let i = 0; i < 16; i += 1) {
      generated += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    window.localStorage.setItem(DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return "";
  }
}

export type SubmitOrderResult = {
  orderId: string | null;
  error: string | null;
};

export async function submitOrder({
  form,
  items,
  branchId,
  deviceId,
}: {
  form: CheckoutForm;
  items: CartItem[];
  branchId?: string | null;
  deviceId?: string;
}): Promise<SubmitOrderResult> {
  const totals = calculateTotals(items, form.orderType);
  const payload = {
    device_id: deviceId ?? getOrCreateDeviceId(),
    customer_name: form.customerName.trim(),
    customer_phone: form.phone.trim() || null,
    order_type: form.orderType,
    table_number:
      form.orderType === "dine_in" ? form.tableNumber.trim() || null : null,
    delivery_address:
      form.orderType === "dine_in"
        ? null
        : form.deliveryAddress.trim() || null,
    inter_city_city:
      form.orderType === "inter_city"
        ? form.interCityCity.trim() || null
        : null,
    total_price: totals.subtotal,
    delivery_fee: totals.deliveryFee,
    final_price: totals.finalPrice,
    status: "pending",
    payment_method: form.paymentMethod,
    // مقدار مجاز در constraint دیتابیس (orders_payment_status_check): "pending" (نه "unpaid")
    payment_status: "pending",
    notes: form.notes.trim() || null,
    is_printed: false,
    branch_id: branchId ?? null,
    items: serializeOrderItems(items),
  };

  try {
    const { data, error } = await supabase
      .from("orders")
      .insert(payload)
      .select("id")
      .single();

    if (error) {
      return {
        orderId: null,
        error: error.message || "خطا در ثبت سفارش",
      };
    }

    const orderId =
      typeof (data as { id?: unknown } | null)?.id === "string"
        ? ((data as { id: string }).id)
        : null;

    return { orderId, error: null };
  } catch (error) {
    return {
      orderId: null,
      error:
        error instanceof Error && error.message
          ? error.message
          : "خطا در ثبت سفارش",
    };
  }
}

export function formatOrderNumber(orderId: string | null | undefined): string {
  if (!orderId) return "—";
  return `#${orderId.slice(0, 8).toUpperCase()}`;
}
