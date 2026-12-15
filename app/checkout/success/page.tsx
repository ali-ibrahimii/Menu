import type { Metadata } from "next";
import CheckoutSuccessClient from "./CheckoutSuccessClient";
import {
  buildPageMetadata,
  PAGE_SEO,
  parseSeoLanguage,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = (await searchParams) ?? {};
  const language = parseSeoLanguage(params.lang);
  const base = buildPageMetadata(
    "/checkout/success",
    language,
    PAGE_SEO.checkout[language],
  );
  // صفحهٔ تأیید نهایی، صفحه‌ای تراکنشی و وابسته به سفارش است؛ برای ایندکس
  // جست‌وجو مناسب نیست، اما متادیتای چندزبانهٔ استاندارد را دارد.
  return { ...base, robots: { index: false, follow: false } };
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const rawOrderId =
    typeof params.order_id === "string" ? params.order_id : null;

  return <CheckoutSuccessClient orderId={rawOrderId} />;
}
