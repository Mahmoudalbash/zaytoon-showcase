"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { DEFAULT_LOCALE, isLocale, localeFromPath, type Locale } from "@/lib/locales";
import { siteCopy } from "@/lib/siteCopy";

/** Texts, direction and language-aware links for the marketing pages. */
export function useSite() {
  const { t, dir, language, displayLang } = useLanguage();
  const pathname = usePathname();

  const locale: Locale =
    localeFromPath(pathname) ?? (isLocale(displayLang) ? displayLang : DEFAULT_LOCALE);
  const href = (path: string) => (path === "/" ? `/${locale}` : `/${locale}${path}`);

  return { t, dir, language, locale, href, copy: siteCopy[language] };
}
