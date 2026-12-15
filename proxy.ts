// proxy.ts (Next.js 16: middleware → proxy)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SUPPORTED_LANGS = new Set(["fa", "ar", "en"]);

export default function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // مسیر ادمین — بررسی کوکی احراز هویت (بدون تغییر نسبت به قبل)
  if (pathname.startsWith("/admin")) {
    const cookies = request.headers.get("cookie") || "";
    const hasAuthCookie = cookies.includes("admin_auth=true");

    if (!hasAuthCookie) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // استخراج پارامتر ?lang= و انتقال آن از طریق هدر داخلی به RootLayout
  // تا تگ <html lang="..." dir="..."> و JSON-LD پایه روی خود سرور (SSR)
  // با زبان درخواستی (fa / ar / en) رندر شوند.
  const rawLang = searchParams.get("lang");
  const lang = rawLang && SUPPORTED_LANGS.has(rawLang) ? rawLang : "fa";

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-site-lang", lang);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    // همهٔ مسیرهای صفحه به‌جز فایل‌های استاتیک، تصاویر، فونت‌ها، robots و sitemap
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|manifest\\.json|icons/|fonts/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?)$).*)",
  ],
};
