/** Public address of the Laravel API. The one place where the default is written down. */
export const LARAVEL_API_URL =
  process.env.NEXT_PUBLIC_LARAVEL_API_URL || "https://api.zaytoon.site/api";

/** In the browser, calls go through the /laravel-api rewrite so they stay on our own domain. */
export const getApiBaseUrl = () =>
  typeof window !== "undefined" ? "/laravel-api" : LARAVEL_API_URL;
