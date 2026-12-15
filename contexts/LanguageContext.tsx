"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Language = "fa" | "ar" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

const STORAGE_KEY = "language";
const QUERY_KEY = "lang";

function normalizeLanguage(value: string | null | undefined): Language | null {
  if (value === "fa" || value === "ar" || value === "en") return value;
  return null;
}

function readClientLanguage(fallback: Language): Language {
  if (typeof window === "undefined") return fallback;
  try {
    const params = new URLSearchParams(window.location.search);
    // اولویت ۱: پارامتر ?lang= در آدرس (برای لینک‌های اشتراکی و سئوی چندزبانه)
    const queryLanguage = normalizeLanguage(params.get(QUERY_KEY));
    if (queryLanguage) return queryLanguage;
    // اولویت ۲: ترجیح ذخیره‌شده در مرورگر کاربر
    return (
      normalizeLanguage(window.localStorage.getItem(STORAGE_KEY)) ?? fallback
    );
  } catch {
    return fallback;
  }
}

function applyDocumentLanguage(language: Language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang =
    language === "en" ? "en" : language === "ar" ? "ar" : "fa-IR";
  document.documentElement.dir = language === "en" ? "ltr" : "rtl";
}

export function LanguageProvider({
  children,
  initialLanguage = "fa",
}: {
  children: React.ReactNode;
  initialLanguage?: Language;
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage);

  useEffect(() => {
    let cancelled = false;
    const syncFromClient = () => {
      if (cancelled) return;
      const resolved = readClientLanguage(initialLanguage);
      setLanguageState((prev) => (prev === resolved ? prev : resolved));
      applyDocumentLanguage(resolved);
    };

    // پس از هیدریشن، در صورت وجود ترجیح ذخیره‌شده در localStorage هماهنگ می‌کنیم
    queueMicrotask(syncFromClient);
    window.addEventListener("popstate", syncFromClient);
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", syncFromClient);
    };
  }, [initialLanguage]);

  useEffect(() => {
    applyDocumentLanguage(language);
  }, [language]);

  const handleSetLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      const url = new URL(window.location.href);
      if (next === "fa") {
        url.searchParams.delete(QUERY_KEY);
      } else {
        url.searchParams.set(QUERY_KEY, next);
      }
      window.history.replaceState(
        {},
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
    } catch {
      // اگر history محدود باشد، زبان همچنان عوض می‌شود.
    }
    applyDocumentLanguage(next);
  }, []);

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage: handleSetLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
