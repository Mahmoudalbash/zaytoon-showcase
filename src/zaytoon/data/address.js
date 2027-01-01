// Where the Laravel API lives, and the addresses of its pictures.
const ROOT = (
  process.env.NEXT_PUBLIC_LARAVEL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.zaytoon.site/api"
).replace(/\/$/, "");
export const API = `${ROOT}/v2`;

// ── Pictures ────────────────────────────────────────────────────────────────

const stored = (src) => /^https?:\/\/[^/]+(\/storage\/.+)$/.exec(src)?.[1];

/** One of our own pictures at the width the screen needs. */
export const resized = (src, width) => {
  const path = src && stored(src);
  return path && /\.(jpe?g|png|webp)$/i.test(path) ? `${API}/image?src=${encodeURIComponent(path)}&w=${width}` : src;
};

/** The same picture from an address a canvas may read. */
export const readable = (src) => {
  const path = src && stored(src);
  return path ? `${API}/image?src=${encodeURIComponent(path)}&w=1280&canvas=1` : src;
};
