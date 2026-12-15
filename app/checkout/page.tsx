import type { Metadata } from "next";
import CheckoutPage from "./CheckoutPage";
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
  return buildPageMetadataForPath("/checkout", parseSeoLanguage(params.lang));
}

export default async function CheckoutRoute({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = (await searchParams) ?? {};
  const language = parseSeoLanguage(params.lang);
  const pageJsonLd = buildPageJsonLd("/checkout", language);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      <CheckoutPage />
    </>
  );
}
