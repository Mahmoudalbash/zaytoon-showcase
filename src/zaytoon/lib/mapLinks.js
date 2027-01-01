import { isPoint } from "./distance";

export function pointFromText(e) {
  let t = e.trim().slice(0, 3e3);
  try {
    t = decodeURIComponent(t);
  } catch {}
  t = t.replace(/\+/g, " ");
  for (let a of MAP_PATTERNS) {
    let n = a.exec(t),
      r = n && {
        lat: Number(n[1]),
        lng: Number(n[2]),
      };
    if (isPoint(r) && (r.lat || r.lng)) return r;
  }
  return null;
}

export function isMapLink(e) {
  let t = /https?:\/\/[^\s<>"]+/.exec(e)?.[0];
  try {
    let a = new URL(t ?? "");
    return a.protocol === "https:" &&
      !a.port &&
      !a.username &&
      SHORT_LINK_HOSTS.includes(a.hostname) &&
      (a.hostname !== "goo.gl" || a.pathname.startsWith("/maps")) &&
      (!a.hostname.endsWith("google.com") || a.hostname === "maps.google.com" || a.pathname.startsWith("/maps"))
      ? a
      : null;
  } catch {
    return null;
  }
}

export const NUMBER = "(-?\\d{1,3}(?:\\.\\d+)?)";

export const MAP_PATTERNS = [
  new RegExp(`!3d${NUMBER}!4d${NUMBER}`),
  new RegExp(`[?&](?:ll|coordinate|q|query|daddr|destination|sll|center)=(?:loc:)?\\s*${NUMBER}\\s*,\\s*${NUMBER}`),
  new RegExp(`@${NUMBER},${NUMBER}`),
  new RegExp(`/(?:search|place|dir)/(?:[^?]*/)?\\s*${NUMBER}\\s*,\\s*${NUMBER}`),
  /^\s*(-?\d{1,2}\.\d{4,})\s*[,،]\s*(-?\d{1,3}\.\d{4,})\s*$/,
];

export const SHORT_LINK_HOSTS = [
  "maps.app.goo.gl",
  "goo.gl",
  "maps.apple",
  "maps.apple.com",
  "maps.google.com",
  "www.google.com",
  "google.com",
];

export const onApple = () =>
  typeof navigator < "u" &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));

export const googleMapsLink = (e) => `https://maps.google.com/?q=${e.lat.toFixed(5)},${e.lng.toFixed(5)}`;

export const mapsLink = (e) =>
  onApple()
    ? `https://maps.apple.com/?ll=${e.lat.toFixed(5)},${e.lng.toFixed(5)}&q=${e.lat.toFixed(5)},${e.lng.toFixed(5)}`
    : googleMapsLink(e);
