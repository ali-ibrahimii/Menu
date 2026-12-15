import type { MetadataRoute } from "next";
import { absUrl, buildLanguageAlternates } from "@/lib/seo";

/** بازتولید sitemap هر یک ساعت (همراه با کش دادهٔ سئو) */
export const revalidate = 3600;

/**
 * sitemap.xml — همهٔ صفحه‌های عمومی و ایندکس‌شدنی با پیوندهای hreflang سه‌زبانه.
 * آدرس‌ها مستقیماً از buildLanguageAlternates در lib/seo.ts ساخته می‌شوند
 * تا ۱۰۰٪ با تگ‌های <link rel="alternate"> در <head> منطبق باشند.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  return [
    {
      url: absUrl("/"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
      alternates: { languages: buildLanguageAlternates("/") },
    },
    {
      url: absUrl("/branches"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
      alternates: { languages: buildLanguageAlternates("/branches") },
    },
    {
      url: absUrl("/menu"),
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
      alternates: { languages: buildLanguageAlternates("/menu") },
    },
    {
      url: absUrl("/about"),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
      alternates: { languages: buildLanguageAlternates("/about") },
    },
    {
      // صفحهٔ ثبت سفارش برای جست‌وجوهای «سفارش آنلاین» عمومی است؛
      // صفحهٔ تأیید نهایی (/checkout/success) عمداً noindex دارد.
      url: absUrl("/checkout"),
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
      alternates: { languages: buildLanguageAlternates("/checkout") },
    },
  ];
}
