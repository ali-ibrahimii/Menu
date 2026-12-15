import type { Metadata } from "next";
import AboutPageClient from "./AboutPageClient";
import {
  buildPageJsonLd,
  buildPageMetadataForPath,
  parseSeoLanguage,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = (await searchParams) ?? {};
  return buildPageMetadataForPath("/about", parseSeoLanguage(params.lang));
}

export default async function AboutRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const language = parseSeoLanguage(params.lang);
  const pageJsonLd = buildPageJsonLd("/about", language);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <AboutPageClient />
    </>
  );
}
