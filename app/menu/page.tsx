import type { Metadata } from "next";
import MenuPageClient from "./MenuPageClient";
import {
  buildPageJsonLd,
  buildPageMetadataForPath,
  parseSeoLanguage,
} from "@/lib/seo";

// متادیتا و JSON-LD برای هر ?lang= به‌صورت سروری محاسبه می‌شود.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = (await searchParams) ?? {};
  return buildPageMetadataForPath("/menu", parseSeoLanguage(params.lang));
}

export default async function MenuRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const language = parseSeoLanguage(params.lang);
  const initialQuery = typeof params.q === "string" ? params.q : "";
  const pageJsonLd = buildPageJsonLd("/menu", language);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <MenuPageClient initialQuery={initialQuery} />
    </>
  );
}
