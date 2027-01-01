// Supported marketing-site locales (the /[lang] routes).
export const LOCALES = ['ar', 'nl', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'ar';

export const isLocale = (value: string | undefined): value is Locale =>
  (LOCALES as readonly string[]).includes(value ?? '');

/** "/nl/about" → "nl"; "/about" → null */
export function localeFromPath(pathname: string | null): Locale | null {
  const first = pathname?.split('/')[1];
  return isLocale(first) ? first : null;
}

/** "/nl/about" → "/about"; "/nl" → "/" */
export function withoutLocale(pathname: string | null): string {
  const path = pathname ?? '/';
  const locale = localeFromPath(path);
  return locale ? path.slice(locale.length + 1) || '/' : path;
}
