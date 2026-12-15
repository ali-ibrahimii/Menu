# راهنمای سئو سه‌زبانه — رستوران و فروشگاه سوغات وطندار

این سند معماری سئوی فنی و سه‌زبانهٔ سایت (فارسی / عربی / انگلیسی) را در همهٔ صفحات توضیح می‌دهد و چک‌لیست اتصال به گوگل سرچ کنسول و پروفایل کسب‌وکار گوگل را در اختیار شما می‌گذارد.

---

## ۱) معماری سئوی سه‌زبانه روی تمام صفحات

سایت از سه زبان **فارسی (`fa-IR`، پیش‌فرض و `x-default`)**، **عربی (`ar`)** و **انگلیسی (`en`)** پشتیبانی می‌کند و هر صفحهٔ عمومی در هر سه زبان به‌صورت کامل روی سرور (SSR) رندر می‌شود:

| صفحه | مسیر پایه (فارسی) | نسخهٔ عربی | نسخهٔ انگلیسی | وضعیت ایندکس | اسکیمای اختصاصی صفحه |
|---|---|---|---|---|---|
| خانه | `/` | `/?lang=ar` | `/?lang=en` | `index, follow` | `WebPage` + `BreadcrumbList` |
| منو و فروشگاه | `/menu` | `/menu?lang=ar` | `/menu?lang=en` | `index, follow` | `CollectionPage` + `BreadcrumbList` |
| شعبه‌ها | `/branches` | `/branches?lang=ar` | `/branches?lang=en` | `index, follow` | `WebPage` + `BreadcrumbList` |
| درباره ما | `/about` | `/about?lang=ar` | `/about?lang=en` | `index, follow` | `AboutPage` + `BreadcrumbList` |
| ثبت سفارش | `/checkout` | `/checkout?lang=ar` | `/checkout?lang=en` | `index, follow` | `CheckoutPage` + `BreadcrumbList` |
| تأیید سفارش | `/checkout/success` | `/checkout/success?lang=ar` | `/checkout/success?lang=en` | `noindex, nofollow` | — |
| سفارش‌های من | `/my-orders` | — | — | `noindex, nofollow` + مسدود در `robots.txt` | — |
| ورود / پنل مدیریت | `/login`, `/admin/*` | — | — | `noindex, nofollow` + مسدود در `robots.txt` | — |

### چک‌لیست فنی پیاده‌سازی‌شده
- **رندر سروری `<html lang>` و `<html dir>`:** فایل `proxy.ts` پارامتر `?lang=` را می‌خواند و از طریق هدر `x-site-lang` به `app/layout.tsx` می‌فرستد تا خروجی HTML سرور برای `?lang=en` دقیقاً `<html lang="en" dir="ltr">`، برای `?lang=ar` دقیقاً `<html lang="ar" dir="rtl">` و برای پیش‌فرض `<html lang="fa-IR" dir="rtl">` باشد.
- **عناوین مستقل در هر زبان (`title.absolute`):** در `lib/seo.ts` عنوان هر صفحه در هر زبان به‌صورت مستقل تعریف شده تا پسوند فارسی هرگز به نسخه‌های انگلیسی و عربی اضافه نشود.
- **تگ‌های `canonical` و `hreflang` هم‌خوان:** تمام صفحات عمومی دارای `canonical` خودارجاع برای هر زبان و چهار تگ `rel="alternate"` (`fa-IR`، `ar`، `en` و `x-default`) هستند. همین آدرس‌ها عیناً در `/sitemap.xml` نیز با تگ `xhtml:link` منتشر می‌شوند.
- **Open Graph و Twitter Card محلی‌شده:** `og:locale` متناسب با زبان صفحه (`fa_IR` / `ar_AR` / `en_US`)، `og:locale:alternate` برای دو زبان دیگر، `og:site_name` محلی‌شده و تصویر استاندارد `1200×630` (`/og-image.jpg`).
- **دادهٔ ساخت‌یافتهٔ دوکاناله (رستوران + فروشگاه سوغات):**
  - `WebSite` با `inLanguage: ["fa", "ar", "en"]` و `SearchAction` متصل به `/menu?q={search_term_string}`.
  - `Organization` با نام‌های جایگزین سه‌زبانه و `contactPoint` با `availableLanguage: ["fa", "ar", "en"]`.
  - شعبه‌های رستوران به‌عنوان `schema.org/Restaurant` متصل به `Menu` و `MenuItem` (با `alternateName` سه‌زبانه) و شعبه‌های فروشگاهی (`SHOP_BRANCH_SLUGS`) به‌عنوان `["Store", "LocalBusiness"]` متصل به `OfferCatalog` و `Product` با واحد کیلوگرم (`unitCode: "KGM"`).
  - `AggregateRating` واقعی از نظرات تأییدشدهٔ جدول `reviews`.
- **پشتیبانی از خزنده‌های بدون جاوااسکریپت:** بلوک `<noscript>` در `app/page.tsx` به هر سه زبان رندر می‌شود و شامل لینک‌های داخلی به `/menu`، `/branches`، `/about`، `/checkout` و نسخه‌های زبانی است.
- **بهینه‌سازی عملکرد و منابع:** فونت متغیر وزیرمتن self-host با `next/font`، آیکن‌های سبک، تصویر OG بهینه و حذف هدر `X-Powered-By`.

---

## ۲) دامنهٔ اصلی (مهم‌ترین قدم فنی در استقرار)

تمام آدرس‌های `canonical`، `hreflang`، `sitemap.xml` و JSON-LD از یک متغیر محیطی خوانده می‌شوند:

```env
NEXT_PUBLIC_SITE_URL=https://دامنه-اصلی-شما
```

- در Vercel: **Settings → Environment Variables** این مقدار را ست کنید و دوباره Deploy بگیرید.
- اگر دامنهٔ اختصاصی دارید (مثلاً `vatandar.ir`)، دامنهٔ `vatandar-menu.vercel.app` را با Redirect 301 به دامنهٔ اصلی بفرستید تا محتوای تکراری (Duplicate Content) ایجاد نشود.

---

## ۳) گوگل سرچ کنسول (Google Search Console)

1. وارد <https://search.google.com/search-console> شوید و دامنهٔ اصلی را ثبت کنید (تأییدیهٔ متا در `app/layout.tsx` و فایل `public/googleec72074d61f7d798.html` از قبل موجود است).
2. از منوی **Sitemaps** آدرس `https://دامنه/sitemap.xml` را ثبت کنید.
3. آدرس‌های اصلی (`/`, `/branches`, `/menu`, `/about`, `/checkout`) و نسخه‌های زبانی آن‌ها را با **URL Inspection → Request Indexing** بررسی کنید.
4. در بخش **Performance** عملکرد کلیدواژه‌های فارسی، عربی و انگلیسی (از جمله کلیدواژه‌های رستوران و فروشگاه سوغات/خشکبار) را رصد کنید.

---

## ۴) پروفایل کسب‌وکار گوگل (Google Business Profile)

برای دیده‌شدن در جست‌وجوهای محلی مشهد و نقشهٔ گوگل:
1. در <https://business.google.com> پروفایل «رستوران وطندار» و در صورت تمایل پروفایل مستقل «فروشگاه سوغات وطندار» را ثبت کنید.
2. دسته‌بندی اصلی: `Afghan restaurant` / `Restaurant` و برای مغازه: `Nut store` / `Souvenir store`.
3. آدرس دقیق، تلفن، ساعت کاری، تصاویر واقعی و لینک وب‌سایت را وارد کنید.

---

## ۵) مدیریت مرکزی سئو در کد

همهٔ تنظیمات سئو در **`lib/seo.ts`** متمرکز است:
- `SITE_URL`: خوانده‌شده از `NEXT_PUBLIC_SITE_URL`.
- `BRAND` و `SEO_DEFAULTS`: نام برند به ۳ زبان، شهر، مختصات جغرافیایی، ساعت کاری و تبدیل تومان→ریال.
- `PAGE_SEO`: عنوان، توضیحات، کلیدواژه‌ها و برچسب Breadcrumb برای هر ۵ صفحهٔ عمومی در هر ۳ زبان (`fa`، `ar`، `en`).
- `buildPageMetadataForPath` و `buildPageJsonLd`: تولید خودکار متادیتا و اسکیمای هر صفحه.
- `getSeoData` + `buildJsonLd`: خواندن دادهٔ زندهٔ شعبه‌ها، غذاها، محصولات فروشگاهی و نظرات از Supabase (با کش ۱ ساعتهٔ `unstable_cache`).

---

## ۶) تست‌های سریع بعد از هر دیپلوی

- تست Rich Results و JSON-LD: <https://search.google.com/test/rich-results>
- تست سرعت و Core Web Vitals: <https://pagespeed.web.dev>
- تست پیش‌نمایش اشتراک‌گذاری (OG / Twitter): <https://www.opengraph.xyz>
- بررسی دستی آدرس‌ها:
  - `/robots.txt` و `/sitemap.xml`
  - `/menu`، `/menu?lang=ar` و `/menu?lang=en` (بررسی `<html lang/dir>`، `<title>`، `canonical` و `hreflang`)
