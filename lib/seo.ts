/**
 * lib/seo.ts
 * ---------------------------------------------------------------------------
 * تنظیمات مرکزی سئوی حرفه‌ای سه‌زبانه (فارسی / عربی / انگلیسی) +
 * سازندهٔ Structured Data (JSON-LD) برای رستوران و فروشگاه سوغات وطندار
 *
 * پوشش دو کانال فروش:
 *  ۱) رستوران وطندار (غذاهای افغانی و ایرانی، کباب، صبحانه، کافه) → schema.org/Restaurant + Menu
 *  ۲) فروشگاه سوغات وطندار (آجیل، خشکبار، زعفران، فروش وزنی)       → schema.org/Store + OfferCatalog
 *
 * نکتهٔ مهم دربارهٔ دامنه:
 *  دامنهٔ اصلی سایت از متغیر محیطی NEXT_PUBLIC_SITE_URL خوانده می‌شود.
 *  در Vercel (Settings → Environment Variables) مقدار آن را روی دامنهٔ اصلی
 *  خود بگذارید، مثلاً:  NEXT_PUBLIC_SITE_URL=https://vatandar.ir
 * ---------------------------------------------------------------------------
 */

import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { createServerClient } from "@/lib/supabaseServer";
import { isShopBranchSlug } from "@/lib/shopWeights";

/* ------------------------------- تنظیمات پایه ------------------------------ */

/** دامنهٔ canonical سایت (بدون / انتهایی) */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://vatandar-menu.vercel.app"
).replace(/\/+$/, "");

/** تبدیل مسیر نسبی به آدرس مطلق سایت */
export const absUrl = (path = "/"): string =>
  `${SITE_URL}${path === "/" ? "" : path.startsWith("/") ? path : `/${path}`}`;

/**
 * ساخت آدرس مطلق یک مسیر با پارامتر زبان (برای هم‌خوانی ۱۰۰٪ بین
 * canonical، hreflang در <head> و sitemap.xml).
 */
export const absLocalizedUrl = (
  path: string,
  language: SeoLanguage,
): string => {
  const normalized = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  if (language === "fa") return absUrl(normalized);
  if (normalized === "/") return `${SITE_URL}/?lang=${language}`;
  return `${SITE_URL}${normalized}?lang=${language}`;
};

export const BRAND = {
  fa: "رستوران و فروشگاه وطندار",
  en: "Vatandar Restaurant & Shop",
  ar: "مطعم ومتجر وطندار",
  shortFa: "وطندار",
  restaurantFa: "رستوران وطندار",
  shopFa: "فروشگاه سوغات وطندار",
} as const;

/**
 * مقادیر پیش‌فرض کسب‌وکار.
 * اگر ساعت کاری یا محدودهٔ قیمتی واقعی فرق دارد، فقط همین‌جا تغییر دهید.
 */
export const SEO_DEFAULTS = {
  city: "مشهد",
  cityEn: "Mashhad",
  cityAr: "مشهد",
  region: "خراسان رضوی",
  country: "IR",
  /** ISO 3166-2 — استان خراسان رضوی */
  geoRegion: "IR-09",
  geoPosition: "36.299265;59.640879",
  cuisines: ["Afghan", "Iranian", "Breakfast", "Cafe"],
  priceRange: "$$",
  currenciesAccepted: "IRR",
  paymentAccepted: "نقدی، کارت بانکی",
  /** ساعت کاری به میلادی/۲۴ساعته برای schema.org */
  opens: "12:00",
  closes: "23:00",
  /** قیمت‌ها در دیتابیس به «تومان» هستند؛ برای schema.org به ریال تبدیل می‌کنیم */
  tomanToRial: 10,
} as const;

export const DEFAULT_DESCRIPTION =
  "منوی آنلاین رستوران و فروشگاه سوغات وطندار مشهد؛ سفارش آنلاین غذای افغانی و ایرانی، کباب، صبحانه و نوشیدنی، به‌همراه خرید آنلاین آجیل، خشکبار و سوغات وزنی با ارسال شهری و بین‌شهری.";

export const DEFAULT_DESCRIPTION_BY_LANG: Record<SeoLanguage, string> = {
  fa: DEFAULT_DESCRIPTION,
  ar: "القائمة الإلكترونية لمطعم ومتجر هدايا وطندار في مشهد؛ طلب الأطباق الأفغانية والإيرانية الأصيلة والكباب والفطور، إلى جانب شراء المكسرات والفواكه المجففة بالوزن مع التوصيل داخل مشهد وإلى المدن الأخرى.",
  en: "Official online menu & souvenir shop of Vatandar Restaurant in Mashhad. Order authentic Afghan and Iranian dishes, kebabs and breakfast, or buy weight-based nuts, dried fruits and souvenirs with local and nationwide shipping.",
};

export const KEYWORDS = [
  "رستوران وطندار",
  "وطندار",
  "رستوران وطندار مشهد",
  "فروشگاه سوغات وطندار",
  "آجیل و خشکبار وطندار مشهد",
  "منوی آنلاین رستوران وطندار",
  "سفارش آنلاین غذا مشهد",
  "غذای افغانی مشهد",
  "غذای ایرانی مشهد",
  "کباب و چلوکباب مشهد",
  "صبحانه مشهد",
  "خرید آنلاین سوغات مشهد",
  "فروش وزنی آجیل و خشکبار",
  "رستوران خانوادگی مشهد",
  "منوی دیجیتال رستوران",
];

/* ============================== سئوی چندزبانه ============================== */

export type SeoLanguage = "fa" | "ar" | "en";

export const SEO_LANGUAGE_TAGS: Record<SeoLanguage, string> = {
  fa: "fa-IR",
  ar: "ar",
  en: "en",
};

export const SEO_OG_LOCALES: Record<SeoLanguage, string> = {
  fa: "fa_IR",
  ar: "ar_AR",
  en: "en_US",
};

export const SEO_LANGUAGE_LABELS: Record<SeoLanguage, string> = {
  fa: "فارسی",
  ar: "العربية",
  en: "English",
};

export const SEO_LANGUAGE_DIRS: Record<SeoLanguage, "rtl" | "ltr"> = {
  fa: "rtl",
  ar: "rtl",
  en: "ltr",
};

export type LocalizedSeoContent = {
  title: string;
  description: string;
  keywords: string[];
  breadcrumbLabel: string;
};

/**
 * متادیتای کامل سه‌زبانه برای همهٔ صفحه‌های عمومی سایت.
 * عناوین با title.absolute ثبت می‌شوند تا پسوند فارسی هرگز به نسخه‌های
 * عربی و انگلیسی اضافه نشود.
 */
export const PAGE_SEO: Record<string, Record<SeoLanguage, LocalizedSeoContent>> =
  {
    home: {
      fa: {
        title: "رستوران و فروشگاه سوغات وطندار مشهد | منوی آنلاین و ثبت سفارش",
        description:
          "منوی دیجیتال رستوران وطندار و فروشگاه سوغات و خشکبار مشهد؛ مشاهدهٔ قیمت روز غذاهای افغانی و ایرانی، انتخاب وزن آجیل و سوغات و ثبت سفارش آنلاین حضوری، بیرون‌بر و ارسال بین‌شهری.",
        keywords: [
          "رستوران وطندار مشهد",
          "فروشگاه سوغات وطندار",
          "منوی آنلاین رستوران وطندار",
          "سفارش آنلاین غذا مشهد",
          "غذای افغانی مشهد",
          "خرید آنلاین آجیل و خشکبار مشهد",
        ],
        breadcrumbLabel: "خانه",
      },
      ar: {
        title: "مطعم ومتجر هدايا وطندار مشهد | القائمة الإلكترونية والطلب أونلاين",
        description:
          "القائمة الرقمية لمطعم وطندار ومتجر المكسرات والهدايا في مشهد؛ أطباق أفغانية وإيرانية أصيلة بأسعار اليوم، وشراء المكسرات والفواكه المجففة بالوزن مع الطلب عبر الإنترنت.",
        keywords: [
          "مطعم وطندار مشهد",
          "متجر هدايا وطندار",
          "قائمة مطعم وطندار",
          "طعام أفغاني في مشهد",
          "مكسرات وفواكه مجففة مشهد",
          "طلب طعام عبر الإنترنت مشهد",
        ],
        breadcrumbLabel: "الرئيسية",
      },
      en: {
        title: "Vatandar Restaurant & Souvenir Shop Mashhad | Online Menu & Order",
        description:
          "Explore Vatandar Restaurant & Souvenir Shop in Mashhad: authentic Afghan & Iranian dishes with daily prices, plus weight-based nuts, dried fruits & souvenirs available for online ordering.",
        keywords: [
          "Vatandar Restaurant Mashhad",
          "Vatandar Souvenir Shop",
          "Afghan restaurant Mashhad",
          "Iranian food Mashhad",
          "Mashhad nuts and dried fruits",
          "order food online Mashhad",
        ],
        breadcrumbLabel: "Home",
      },
    },
    menu: {
      fa: {
        title: "منوی غذا و فروشگاه سوغات وطندار | قیمت روز و سفارش آنلاین",
        description:
          "منوی کامل رستوران وطندار مشهد با قیمت روز (غذای افغانی و ایرانی، کباب، صبحانه و نوشیدنی) و فهرست محصولات فروشگاهی وزنی (آجیل، خشکبار و سوغات) با امکان افزودن مستقیم به سبد خرید.",
        keywords: [
          "منوی رستوران وطندار",
          "قیمت غذای روز مشهد",
          "غذای افغانی مشهد",
          "منوی فروشگاه سوغات وطندار",
          "خرید آنلاین خشکبار وزنی",
          "سفارش آنلاین غذای افغانی",
        ],
        breadcrumbLabel: "منو و فروشگاه",
      },
      ar: {
        title: "قائمة الطعام ومتجر وطندار مشهد | الأسعار اليومية والطلب أونلاين",
        description:
          "القائمة الكاملة لمطعم وطندار في مشهد بأسعار اليوم: أطباق أفغانية وإيرانية، كباب، مقبلات، فطور ومشروبات، إضافة إلى منتجات المتجر الموزونة من المكسرات والهدايا.",
        keywords: [
          "قائمة مطعم وطندار",
          "أسعار الطعام في مشهد",
          "طعام أفغاني مشهد",
          "متجر المكسرات وطندار",
          "فواكه مجففة بالوزن مشهد",
        ],
        breadcrumbLabel: "القائمة والمتجر",
      },
      en: {
        title: "Vatandar Menu & Souvenir Shop | Daily Prices & Online Ordering",
        description:
          "Browse the full Vatandar Restaurant menu in Mashhad with daily prices — Afghan & Iranian dishes, kebabs, breakfast & drinks — plus our weighted souvenir shop for nuts and dried fruits.",
        keywords: [
          "Vatandar Restaurant menu",
          "Mashhad restaurant prices",
          "Afghan food menu Mashhad",
          "Vatandar nuts and souvenirs",
          "buy dried fruit online Mashhad",
        ],
        breadcrumbLabel: "Menu & Shop",
      },
    },
    branches: {
      fa: {
        title: "شعبات رستوران و فروشگاه وطندار مشهد | آدرس، تلفن و مسیریابی",
        description:
          "فهرست کامل شعبات رستوران وطندار و شعبهٔ فروشگاه سوغات (آجیل و خشکبار) در مشهد؛ آدرس دقیق، شماره تماس، ساعت کاری، نقشه و ورود به منوی اختصاصی هر شعبه.",
        keywords: [
          "شعبات رستوران وطندار",
          "آدرس رستوران وطندار مشهد",
          "تلفن رستوران وطندار",
          "آدرس فروشگاه سوغات وطندار",
          "شعبه آجیل فروشی وطندار",
        ],
        breadcrumbLabel: "شعبه‌ها",
      },
      ar: {
        title: "فروع مطعم ومتجر وطندار في مشهد | العناوين، الهواتف والموقع",
        description:
          "تعرّف على فروع مطعم وطندار وفرع متجر الهدايا والمكسرات في مشهد مع العناوين الدقيقة، أرقام الهاتف، ساعات العمل وخريطة الوصول لقائمة كل فرع.",
        keywords: [
          "فروع مطعم وطندار",
          "عنوان مطعم وطندار مشهد",
          "هاتف مطعم وطندار",
          "فرع متجر هدايا وطندار",
        ],
        breadcrumbLabel: "الفروع",
      },
      en: {
        title: "Vatandar Restaurant & Shop Branches in Mashhad | Address & Phone",
        description:
          "Find all Vatandar Restaurant branches and the Vatandar Souvenir & Nuts Shop in Mashhad with exact addresses, phone numbers, opening hours and directions.",
        keywords: [
          "Vatandar Restaurant branches",
          "Vatandar Mashhad address",
          "Vatandar phone number",
          "Vatandar souvenir shop Mashhad",
        ],
        breadcrumbLabel: "Branches",
      },
    },
    about: {
      fa: {
        title: "درباره رستوران و فروشگاه وطندار مشهد | داستان، کیفیت و گالری تصاویر",
        description:
          "داستان بیش از یک دهه میزبانی در رستوران وطندار مشهد؛ طبخ اصیل غذاهای افغانی و ایرانی، فضای خانوادگی، فروشگاه سوغات و خشکبار درجه‌یک و گالری تصاویر شعبه‌ها.",
        keywords: [
          "درباره رستوران وطندار",
          "رستوران افغانی مشهد",
          "رستوران خانوادگی مشهد",
          "داستان رستوران وطندار",
          "سوغات و خشکبار وطندار",
        ],
        breadcrumbLabel: "درباره ما",
      },
      ar: {
        title: "عن مطعم ومتجر وطندار مشهد | قصتنا، الأجواء ومعرض الصور",
        description:
          "قصة أكثر من عقد من الضيافة في مطعم وطندار بمشهد؛ مطبخ أفغاني وإيراني أصيل، أجواء عائلية دافئة، متجر المكسرات والهدايا ومعرض صور الفروع.",
        keywords: [
          "عن مطعم وطندار",
          "مطعم أفغاني في مشهد",
          "مطعم عائلي في مشهد",
          "معرض صور مطعم وطندار",
        ],
        breadcrumbLabel: "عنّا",
      },
      en: {
        title: "About Vatandar Restaurant & Shop Mashhad | Our Story & Gallery",
        description:
          "Discover the story of Vatandar Restaurant in Mashhad: over a decade of authentic Afghan & Iranian hospitality, family atmosphere, quality souvenir shop and photo gallery.",
        keywords: [
          "About Vatandar Restaurant",
          "Afghan hospitality Mashhad",
          "family restaurant Mashhad",
          "Vatandar photo gallery",
        ],
        breadcrumbLabel: "About Us",
      },
    },
    checkout: {
      fa: {
        title: "ثبت سفارش آنلاین رستوران و فروشگاه وطندار | سبد خرید و تسویه",
        description:
          "تکمیل سبد خرید و ثبت سفارش آنلاین غذا از رستوران وطندار و محصولات وزنی فروشگاه سوغات؛ امکان تحویل حضوری، ارسال با پیک در مشهد و ارسال بین‌شهری.",
        keywords: [
          "ثبت سفارش رستوران وطندار",
          "سفارش آنلاین غذا مشهد",
          "خرید آنلاین سوغات وطندار",
          "ارسال بین شهری آجیل و خشکبار",
        ],
        breadcrumbLabel: "ثبت سفارش",
      },
      ar: {
        title: "إتمام الطلب أونلاين | مطعم ومتجر وطندار مشهد",
        description:
          "أكمل سلة التسوق وسجّل طلبك عبر الإنترنت من مطعم وطندار أو منتجات المتجر الموزونة؛ خيارات الاستلام داخل الفرع، التوصيل في مشهد والشحن لمدن أخرى.",
        keywords: [
          "طلب مطعم وطندار أونلاين",
          "إتمام الطلب مشهد",
          "شراء مكسرات وطندار أونلاين",
        ],
        breadcrumbLabel: "تسجيل الطلب",
      },
      en: {
        title: "Online Checkout | Vatandar Restaurant & Souvenir Shop Mashhad",
        description:
          "Complete your order from Vatandar Restaurant and our weight-based Souvenir Shop in Mashhad. Choose dine-in, local delivery, or inter-city shipping.",
        keywords: [
          "order Vatandar Restaurant online",
          "Mashhad food delivery checkout",
          "Vatandar shop online order",
        ],
        breadcrumbLabel: "Checkout",
      },
    },
  };

/** زبان را از پارامتر ?lang= (رشته یا آرایه) می‌خواند؛ مقدار ناشناس → فارسی. */
export function parseSeoLanguage(value: unknown): SeoLanguage {
  const first = Array.isArray(value) ? value[0] : value;
  if (first === "ar" || first === "en") return first;
  return "fa";
}

/** ساخت پیوندهای hreflang برای یک مسیر. مسیر پایه همیشه فارسی است. */
export function buildLanguageAlternates(path: string) {
  return {
    "fa-IR": absLocalizedUrl(path, "fa"),
    ar: absLocalizedUrl(path, "ar"),
    en: absLocalizedUrl(path, "en"),
    "x-default": absLocalizedUrl(path, "fa"),
  };
}

/**
 * متادیتای یکسان و استاندارد برای هر صفحه در هر زبان.
 * استفاده از `title: { absolute: content.title }` مانع از اضافه شدن
 * پسوند فارسی `| رستوران وطندار` روی صفحات عربی و انگلیسی می‌شود.
 */
export function buildPageMetadata(
  path: string,
  language: SeoLanguage,
  content: LocalizedSeoContent,
  canonicalPath?: string,
): Metadata {
  const canonical = canonicalPath
    ? absUrl(canonicalPath)
    : absLocalizedUrl(path, language);
  const ogLocale = SEO_OG_LOCALES[language];
  const alternateLocale = (["fa", "ar", "en"] as SeoLanguage[])
    .filter((l) => l !== language)
    .map((l) => SEO_OG_LOCALES[l]);

  return {
    title: { absolute: content.title },
    description: content.description,
    keywords: content.keywords,
    alternates: {
      canonical,
      languages: buildLanguageAlternates(path),
    },
    openGraph: {
      type: "website",
      siteName: BRAND[language],
      title: content.title,
      description: content.description,
      url: canonical,
      locale: ogLocale,
      alternateLocale,
      images: [
        {
          url: absUrl("/og-image.jpg"),
          width: 1200,
          height: 630,
          alt: content.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [absUrl("/og-image.jpg")],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      language,
      "geo.region": SEO_DEFAULTS.geoRegion,
      "geo.placename":
        language === "en"
          ? SEO_DEFAULTS.cityEn
          : language === "ar"
            ? SEO_DEFAULTS.cityAr
            : SEO_DEFAULTS.city,
    },
  };
}

/** راهنمای تولید متادیتا در صفحه‌ها. */
export function buildPageMetadataForPath(
  path: string,
  language: SeoLanguage,
): Metadata {
  const key = path === "/" ? "home" : path.replace(/^\/+/, "");
  const content = PAGE_SEO[key]?.[language] ?? PAGE_SEO.home[language];
  return buildPageMetadata(path, language, content);
}

/* --------------------------------- تایپ‌ها -------------------------------- */

export type SeoBranch = {
  slug: string | null;
  name_fa: string | null;
  name_en: string | null;
  name_ar: string | null;
  address_fa: string | null;
  address_en: string | null;
  phone_1: string | null;
  phone_2: string | null;
  latitude: string | null;
  longitude: string | null;
  instagram: string | null;
};

export type SeoFood = {
  name_fa: string | null;
  name_en: string | null;
  name_ar: string | null;
  price: number | null;
  category: string | null;
  is_store_item: boolean;
};

export type SeoData = {
  branches: SeoBranch[];
  /** دسته‌بندی‌ها به‌ترتیب نمایش */
  categories: { slug: string | null; name: string | null }[];
  /** آیتم‌های موجود برای schema.org/Menu و schema.org/OfferCatalog */
  foods: SeoFood[];
  /** میانگین امتیاز واقعی کاربران از جدول reviews */
  rating: { average: number; count: number } | null;
  social: { instagram: string | null; whatsapp: string | null };
};

/* --------------------------- خواندن داده از دیتابیس ------------------------ */

type DbRow = Record<string, unknown>;
const str = (v: unknown): string | null =>
  typeof v === "string" && v.trim() !== "" ? v : null;
const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

const EMPTY_SEO_DATA: SeoData = {
  branches: [],
  categories: [],
  foods: [],
  rating: null,
  social: { instagram: null, whatsapp: null },
};

async function fetchSeoData(): Promise<SeoData> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return EMPTY_SEO_DATA;
  }

  try {
    const db = createServerClient();

    const [branchesRes, categoriesRes, foodsRes, reviewsRes, infoRes] =
      await Promise.all([
        db
          .from("branches")
          .select(
            "slug,name_fa,name_en,name_ar,address_fa,address_en,phone_1,phone_2,latitude,longitude,Instagram",
          )
          .eq("is_active", true),
        db.from("categories").select("slug,name").order("order_number", {
          ascending: true,
          nullsFirst: false,
        }),
        db
          .from("foods")
          .select(
            "name_fa,name_en,name_ar,price,category,is_available,is_store_item",
          )
          .limit(2000),
        db.from("reviews").select("rating").eq("is_approved", true).limit(5000),
        db
          .from("restaurant_info")
          .select("instagram_url,whatsapp_number")
          .eq("is_active", true)
          .limit(1),
      ]);

    const branches: SeoBranch[] = (branchesRes.data ?? []).map((row) => {
      const b = row as DbRow;
      return {
        slug: str(b.slug),
        name_fa: str(b.name_fa),
        name_en: str(b.name_en),
        name_ar: str(b.name_ar),
        address_fa: str(b.address_fa),
        address_en: str(b.address_en),
        phone_1: str(b.phone_1),
        phone_2: str(b.phone_2),
        latitude: str(b.latitude),
        longitude: str(b.longitude),
        instagram: str(b.Instagram),
      };
    });

    const categories = (categoriesRes.data ?? []).map((row) => {
      const c = row as DbRow;
      return {
        slug: str(c.slug),
        name: str(c.name),
      };
    });

    const foods: SeoFood[] = (foodsRes.data ?? [])
      .filter((row) => (row as DbRow).is_available !== false)
      .map((row) => {
        const f = row as DbRow;
        return {
          name_fa: str(f.name_fa),
          name_en: str(f.name_en),
          name_ar: str(f.name_ar),
          price: num(f.price),
          category: str(f.category),
          is_store_item: Boolean(f.is_store_item),
        };
      });

    const ratings = (reviewsRes.data ?? [])
      .map((row) => Number((row as DbRow).rating))
      .filter((n: number) => Number.isFinite(n) && n > 0);

    const rating =
      ratings.length > 0
        ? {
            average:
              Math.round(
                (ratings.reduce((a: number, b: number) => a + b, 0) /
                  ratings.length) *
                  10,
              ) / 10,
            count: ratings.length,
          }
        : null;

    const info = ((infoRes.data ?? [])[0] ?? null) as DbRow | null;

    return {
      branches,
      categories,
      foods,
      rating,
      social: {
        instagram: str(info?.instagram_url),
        whatsapp: str(info?.whatsapp_number),
      },
    };
  } catch (err) {
    console.error("[seo] failed to load SEO data:", err);
    return EMPTY_SEO_DATA;
  }
}

/** نسخهٔ کش‌شده (یک ساعت) — برای layout و صفحات */
export const getSeoData = unstable_cache(fetchSeoData, ["vatandar-seo-data"], {
  revalidate: 60 * 60,
  tags: ["seo-data"],
});

/* ------------------------------ سازندهٔ JSON-LD ---------------------------- */

const DAY_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

type Json = Record<string, unknown>;

function pickLocalizedName(
  item: { name_fa: string | null; name_en: string | null; name_ar: string | null },
  language: SeoLanguage,
  fallback: string,
): string {
  if (language === "en") return item.name_en || item.name_fa || fallback;
  if (language === "ar") return item.name_ar || item.name_fa || fallback;
  return item.name_fa || item.name_en || fallback;
}

function buildMenuNode(data: SeoData, language: SeoLanguage): Json | null {
  const restaurantFoods = data.foods.filter((f) => !f.is_store_item);
  if (restaurantFoods.length === 0) return null;

  const byCategory = new Map<string, Json[]>();
  for (const food of restaurantFoods) {
    const key = food.category ?? "سایر";
    const list = byCategory.get(key) ?? [];
    if (list.length >= 40) continue;
    const primaryName = pickLocalizedName(food, language, food.name_fa || "Item");
    const alternates = [food.name_fa, food.name_en, food.name_ar].filter(
      (n): n is string => Boolean(n && n !== primaryName),
    );
    list.push({
      "@type": "MenuItem",
      name: primaryName,
      ...(alternates.length > 0 ? { alternateName: alternates } : {}),
      offers: {
        "@type": "Offer",
        price:
          food.price != null ? food.price * SEO_DEFAULTS.tomanToRial : undefined,
        priceCurrency: SEO_DEFAULTS.currenciesAccepted,
        availability: "https://schema.org/InStock",
        url: absLocalizedUrl("/menu", language),
      },
    });
    byCategory.set(key, list);
  }

  const sections: Json[] = [];
  for (const [name, items] of byCategory) {
    if (sections.length >= 15) break;
    if (items.length === 0) continue;
    sections.push({
      "@type": "MenuSection",
      name,
      inLanguage: SEO_LANGUAGE_TAGS[language],
      hasMenuItem: items,
    });
  }
  if (sections.length === 0) return null;

  return {
    "@type": "Menu",
    "@id": `${SITE_URL}/#menu`,
    name:
      language === "en"
        ? "Vatandar Restaurant Menu"
        : language === "ar"
          ? "قائمة مطعم وطندار"
          : `منوی ${BRAND.restaurantFa}`,
    alternateName: [BRAND.fa, BRAND.en, BRAND.ar],
    inLanguage: ["fa", "ar", "en"],
    hasMenuSection: sections,
  };
}

/**
 * کاتالوگ محصولات فروشگاهی (وزنی / سوغات) — جدا از منوی رستوران
 * تا موتورهای جست‌وجو محصولات وزنی را به‌صورت Product با واحد کیلوگرم بشناسند.
 */
function buildShopCatalogNode(
  data: SeoData,
  language: SeoLanguage,
): Json | null {
  const shopProducts = data.foods.filter((f) => f.is_store_item);
  if (shopProducts.length === 0) return null;

  const items: Json[] = shopProducts.slice(0, 60).map((product) => {
    const primaryName = pickLocalizedName(
      product,
      language,
      product.name_fa || "Product",
    );
    const alternates = [product.name_fa, product.name_en, product.name_ar].filter(
      (n): n is string => Boolean(n && n !== primaryName),
    );
    return {
      "@type": "Offer",
      price:
        product.price != null
          ? product.price * SEO_DEFAULTS.tomanToRial
          : undefined,
      priceCurrency: SEO_DEFAULTS.currenciesAccepted,
      availability: "https://schema.org/InStock",
      url: absLocalizedUrl("/menu", language),
      eligibleQuantity: {
        "@type": "QuantitativeValue",
        value: 1,
        unitCode: "KGM",
      },
      itemOffered: {
        "@type": "Product",
        name: primaryName,
        ...(alternates.length > 0 ? { alternateName: alternates } : {}),
        category: product.category || "Souvenirs & Nuts",
      },
    };
  });

  return {
    "@type": "OfferCatalog",
    "@id": `${SITE_URL}/#shop-catalog`,
    name:
      language === "en"
        ? "Vatandar Souvenir, Nuts & Dried Fruits Shop"
        : language === "ar"
          ? "متجر هدايا ومكسرات وطندار"
          : BRAND.shopFa,
    itemListElement: items,
  };
}

function buildBranchNode(
  branch: SeoBranch | null,
  index: number,
  orgId: string,
  menuId: string | null,
  shopCatalogId: string | null,
  rating: SeoData["rating"],
  sameAs: string[],
  language: SeoLanguage,
): Json {
  const slug = branch?.slug || `branch-${index + 1}`;
  const isShop = isShopBranchSlug(branch?.slug);
  const lat = Number(branch?.latitude);
  const lng = Number(branch?.longitude);
  const addressText =
    language === "en"
      ? branch?.address_en || branch?.address_fa || SEO_DEFAULTS.cityEn
      : branch?.address_fa || SEO_DEFAULTS.city;
  const mapsQuery = encodeURIComponent(`${BRAND.fa} ${addressText}`);
  const primaryName = branch
    ? pickLocalizedName(branch, language, BRAND[language])
    : BRAND[language];
  const alternates = branch
    ? [branch.name_fa, branch.name_en, branch.name_ar].filter(
        (n): n is string => Boolean(n && n !== primaryName),
      )
    : [BRAND.fa, BRAND.en, BRAND.ar].filter((n) => n !== primaryName);

  const node: Json = {
    "@type": isShop ? ["Store", "LocalBusiness"] : "Restaurant",
    "@id": `${SITE_URL}/#branch-${slug}`,
    name: primaryName,
    ...(alternates.length > 0 ? { alternateName: alternates } : {}),
    description: DEFAULT_DESCRIPTION_BY_LANG[language],
    url: absLocalizedUrl("/branches", language),
    image: absUrl("/og-image.jpg"),
    telephone: branch?.phone_1 || undefined,
    priceRange: SEO_DEFAULTS.priceRange,
    currenciesAccepted: SEO_DEFAULTS.currenciesAccepted,
    paymentAccepted: SEO_DEFAULTS.paymentAccepted,
    address: {
      "@type": "PostalAddress",
      streetAddress: addressText,
      addressLocality:
        language === "en" ? SEO_DEFAULTS.cityEn : SEO_DEFAULTS.city,
      addressRegion: SEO_DEFAULTS.region,
      addressCountry: SEO_DEFAULTS.country,
    },
    hasMap: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [...DAY_OF_WEEK],
        opens: SEO_DEFAULTS.opens,
        closes: SEO_DEFAULTS.closes,
      },
    ],
    parentOrganization: { "@id": orgId },
    sameAs,
  };

  if (!isShop) {
    node.servesCuisine = SEO_DEFAULTS.cuisines;
    node.acceptsReservations = true;
    if (menuId) node.hasMenu = { "@id": menuId };
  } else if (shopCatalogId) {
    node.hasOfferCatalog = { "@id": shopCatalogId };
  }

  if (Number.isFinite(lat) && Number.isFinite(lng) && (lat || lng)) {
    node.geo = {
      "@type": "GeoCoordinates",
      latitude: lat,
      longitude: lng,
    };
  }

  // امتیاز واقعی کاربران روی شعبهٔ اصلی (نود اول)
  if (index === 0 && rating) {
    node.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating.average,
      reviewCount: rating.count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return node;
}

/**
 * گراف کامل Structured Data در لایهٔ ریشه:
 * WebSite (با SearchAction سه‌زبانه) + Organization +
 * شعبه‌های Restaurant و Store (فروشگاه سوغات) + Menu + OfferCatalog
 */
export function buildJsonLd(
  data: SeoData,
  language: SeoLanguage = "fa",
): Json {
  const orgId = `${SITE_URL}/#organization`;
  const websiteId = `${SITE_URL}/#website`;

  const instagram =
    data.social.instagram ||
    data.branches.find((b) => b.instagram)?.instagram ||
    null;
  const sameAs = [instagram].filter(Boolean) as string[];

  const menuNode = buildMenuNode(data, language);
  const menuId = menuNode ? `${SITE_URL}/#menu` : null;

  const shopCatalogNode = buildShopCatalogNode(data, language);
  const shopCatalogId = shopCatalogNode ? `${SITE_URL}/#shop-catalog` : null;

  const branchNodes =
    data.branches.length > 0
      ? data.branches.map((b, i) =>
          buildBranchNode(
            b,
            i,
            orgId,
            menuId,
            shopCatalogId,
            data.rating,
            sameAs,
            language,
          ),
        )
      : [
          buildBranchNode(
            null,
            0,
            orgId,
            menuId,
            shopCatalogId,
            data.rating,
            sameAs,
            language,
          ),
        ];

  const firstPhone = data.branches.find((b) => b.phone_1)?.phone_1 || null;

  const searchTarget =
    language === "fa"
      ? `${SITE_URL}/menu?q={search_term_string}`
      : `${SITE_URL}/menu?lang=${language}&q={search_term_string}`;

  const graph: Json[] = [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: SITE_URL,
      name: BRAND[language],
      alternateName: [BRAND.fa, BRAND.en, BRAND.ar, BRAND.shortFa],
      inLanguage: ["fa", "ar", "en"],
      description: DEFAULT_DESCRIPTION_BY_LANG[language],
      publisher: { "@id": orgId },
      image: absUrl("/og-image.jpg"),
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: searchTarget,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": orgId,
      name: BRAND[language],
      alternateName: [BRAND.fa, BRAND.en, BRAND.ar, BRAND.restaurantFa, BRAND.shopFa],
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: absUrl("/icons/icon-512.png"),
        width: 512,
        height: 512,
      },
      image: absUrl("/og-image.jpg"),
      sameAs,
      ...(firstPhone
        ? {
            contactPoint: {
              "@type": "ContactPoint",
              telephone: firstPhone,
              contactType: "customer service",
              availableLanguage: ["fa", "ar", "en"],
            },
          }
        : {}),
    },
    ...branchNodes,
  ];

  if (menuNode) graph.push(menuNode);
  if (shopCatalogNode) graph.push(shopCatalogNode);

  return { "@context": "https://schema.org", "@graph": graph };
}

/**
 * Structured Data اختصاصی هر صفحه (WebPage + BreadcrumbList به سه زبان).
 * روی تک‌تک صفحات عمومی (/, /menu, /branches, /about, /checkout) تزریق می‌شود
 * تا هر صفحه در زبان انتخاب‌شده ساختار کامل Breadcrumb و نوع صفحه داشته باشد.
 */
export function buildPageJsonLd(
  path: "/" | "/menu" | "/branches" | "/about" | "/checkout",
  language: SeoLanguage,
): Json {
  const key = path === "/" ? "home" : path.slice(1);
  const content = PAGE_SEO[key]?.[language] ?? PAGE_SEO.home[language];
  const homeContent = PAGE_SEO.home[language];
  const pageUrl = absLocalizedUrl(path, language);
  const homeUrl = absLocalizedUrl("/", language);
  const breadcrumbId = `${pageUrl}#breadcrumb`;

  const webPageType =
    path === "/menu"
      ? "CollectionPage"
      : path === "/about"
        ? "AboutPage"
        : path === "/checkout"
          ? "CheckoutPage"
          : "WebPage";

  const breadcrumbItems: Json[] = [
    {
      "@type": "ListItem",
      position: 1,
      name: homeContent.breadcrumbLabel,
      item: homeUrl,
    },
  ];

  if (path !== "/") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: content.breadcrumbLabel,
      item: pageUrl,
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": webPageType,
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: content.title,
        description: content.description,
        inLanguage: SEO_LANGUAGE_TAGS[language],
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": breadcrumbId },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absUrl("/og-image.jpg"),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: breadcrumbItems,
      },
    ],
  };
}
