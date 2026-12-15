import type { Metadata } from "next";
import { Suspense } from "react";
import HomeContent from "./HomeContent";
import {
  BRAND,
  DEFAULT_DESCRIPTION_BY_LANG,
  PAGE_SEO,
  SEO_DEFAULTS,
  SEO_LANGUAGE_DIRS,
  absLocalizedUrl,
  buildPageJsonLd,
  buildPageMetadataForPath,
  parseSeoLanguage,
  type SeoLanguage,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = (await searchParams) ?? {};
  return buildPageMetadataForPath("/", parseSeoLanguage(params.lang));
}

const NOSCRIPT_LABELS: Record<
  SeoLanguage,
  {
    heading: string;
    quickAccess: string;
    menu: string;
    branches: string;
    about: string;
    checkout: string;
  }
> = {
  fa: {
    heading: `${BRAND.fa} ${SEO_DEFAULTS.city}`,
    quickAccess: "دسترسی سریع",
    menu: "منوی غذا، نوشیدنی و فروشگاه سوغات",
    branches: "شعبه‌ها، آدرس و تلفن تماس",
    about: "درباره رستوران و فروشگاه وطندار",
    checkout: "سبد خرید و ثبت سفارش آنلاین",
  },
  ar: {
    heading: `${BRAND.ar} ${SEO_DEFAULTS.cityAr}`,
    quickAccess: "وصول سريع",
    menu: "قائمة الطعام ومتجر الهدايا والمكسرات",
    branches: "الفروع والعناوين وأرقام الهاتف",
    about: "عن مطعم ومتجر وطندار",
    checkout: "السلة وإتمام الطلب عبر الإنترنت",
  },
  en: {
    heading: `${BRAND.en} ${SEO_DEFAULTS.cityEn}`,
    quickAccess: "Quick Access",
    menu: "Restaurant Menu & Souvenir Shop",
    branches: "Branches, Addresses & Phone Numbers",
    about: "About Vatandar Restaurant & Shop",
    checkout: "Cart & Online Checkout",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const language = parseSeoLanguage(params.lang);
  const pageJsonLd = buildPageJsonLd("/", language);
  const labels = NOSCRIPT_LABELS[language];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />

      <Suspense>
        <HomeContent />
      </Suspense>

      {/* محتوای سه‌زبانه برای خزنده‌ها و مرورگرهای بدون جاوااسکریپت */}
      <noscript>
        <main
          dir={SEO_LANGUAGE_DIRS[language]}
          style={{
            padding: "2rem 1.5rem",
            lineHeight: 1.9,
            fontFamily: "Vazirmatn, Tahoma, sans-serif",
          }}
        >
          <h1>{labels.heading}</h1>
          <p>{DEFAULT_DESCRIPTION_BY_LANG[language]}</p>

          <h2>{labels.quickAccess}</h2>
          <ul>
            <li>
              <a href={absLocalizedUrl("/menu", language)}>{labels.menu}</a>
            </li>
            <li>
              <a href={absLocalizedUrl("/branches", language)}>
                {labels.branches}
              </a>
            </li>
            <li>
              <a href={absLocalizedUrl("/about", language)}>{labels.about}</a>
            </li>
            <li>
              <a href={absLocalizedUrl("/checkout", language)}>
                {labels.checkout}
              </a>
            </li>
          </ul>
          <nav aria-label="Language alternates">
            <a href={absLocalizedUrl("/", "fa")}>فارسی</a> ·{" "}
            <a href={absLocalizedUrl("/", "ar")}>العربية</a> ·{" "}
            <a href={absLocalizedUrl("/", "en")}>English</a>
          </nav>
          <p>{PAGE_SEO.home[language].description}</p>
        </main>
      </noscript>
    </>
  );
}
