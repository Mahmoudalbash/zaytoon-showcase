import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/locales";

const BASE_URL = "https://zaytoon.site";
const PAGES = ["", "/services", "/work", "/about", "/contact", "/advertising"];

export default function sitemap(): MetadataRoute.Sitemap {
  const localized = PAGES.flatMap((page) =>
    LOCALES.map((locale) => ({
      url: `${BASE_URL}/${locale}${page}`,
      alternates: {
        languages: Object.fromEntries(LOCALES.map((l) => [l, `${BASE_URL}/${l}${page}`])),
      },
    })),
  );
  return [...localized, { url: `${BASE_URL}/menu` }];
}
