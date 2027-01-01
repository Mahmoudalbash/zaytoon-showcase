import "@/app/globals.css";
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, LOCALES, type Locale } from '@/lib/locales';

type Props = { params: Promise<{ lang: string }> };

export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

const META: Record<Locale, { title: string; description: string }> = {
  ar: { title: 'زيتون | Zaytoon', description: 'منصة طلبات للمطاعم ومواقع للأعمال الصغيرة.' },
  nl: {
    title: 'Zaytoon | Digitale menukaarten en websites',
    description: 'Bestelplatform voor restaurants en websites voor kleine bedrijven.',
  },
  en: {
    title: 'Zaytoon | Digital menus and websites',
    description: 'Ordering platform for restaurants and websites for small businesses.',
  },
};

const OG_LOCALE: Record<Locale, string> = { ar: 'ar_SY', nl: 'nl_NL', en: 'en_US' };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : 'ar';

  return {
    ...META[locale],
    openGraph: {
      ...META[locale],
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
  };
}

// Only app/layout.tsx may render <html>, so the lang and dir attributes are set
// there by a small inline script, before the page is drawn.
export default async function LangLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return children;
}
