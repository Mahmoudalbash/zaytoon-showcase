import type { Metadata } from "next";
import { isLocale, LOCALES } from "@/lib/locales";

/** Same page as "/", in the language of the address. */
export { default } from "../page";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return {
    alternates: {
      canonical: `/${isLocale(lang) ? lang : "ar"}`,
      languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])),
    },
  };
}
