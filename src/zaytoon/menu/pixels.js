"use client";
import { planHas } from "../lib/plans";
import { fromMinor } from "../lib/money";

export const PIXELS = ["meta", "tiktok", "snapchat", "google"];

export const PIXEL_EVENTS = {
  view: {
    meta: "PageView",
    tiktok: "Pageview",
    snapchat: "PAGE_VIEW",
    google: "page_view",
  },
  item: {
    meta: "ViewContent",
    tiktok: "ViewContent",
    snapchat: "VIEW_CONTENT",
    google: "view_item",
  },
  cart: {
    meta: "AddToCart",
    tiktok: "AddToCart",
    snapchat: "ADD_CART",
    google: "add_to_cart",
  },
  checkout: {
    meta: "InitiateCheckout",
    tiktok: "InitiateCheckout",
    snapchat: "START_CHECKOUT",
    google: "begin_checkout",
  },
  order: {
    meta: "Purchase",
    tiktok: "Purchase",
    snapchat: "PURCHASE",
    google: "purchase",
  },
};

export const PIXEL_RULES = {
  meta: /^\d{8,20}$/,
  tiktok: /^[A-Z0-9]{10,30}$/,
  snapchat: /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/,
  google: /^G-[A-Z0-9]{5,15}$/,
};

export const PIXEL_SNIPPETS = {
  meta: /fbq\(\s*['"]init['"]\s*,\s*['"](\d+)|facebook\.com\/tr\?id=(\d+)/,
  tiktok: /ttq\.load\(\s*['"]([A-Z0-9]+)/,
  snapchat: /snaptr\(\s*['"]init['"]\s*,\s*['"]([0-9a-fA-F-]+)/,
  google: /(G-[A-Z0-9]+)/,
};

export const isPixelId = (e, t) => PIXEL_RULES[e].test(t);

export function pixelIdFrom(e, t) {
  let a = PIXEL_SNIPPETS[e].exec(t),
    n = (a?.[1] ?? a?.[2] ?? t).trim().slice(0, 60);
  return e === "snapchat" ? n.toLowerCase() : e === "meta" ? n : n.toUpperCase();
}

export const activePixels = (e) =>
  Object.fromEntries(PIXELS.filter((t) => isPixelId(t, e[t] ?? "")).map((t) => [t, e[t]]));

export const CLICK_PARAMS = /^(fbclid|ttclid|sccid|gclid|gbraid|wbraid|utm_\w+)$/i;

export let pixelFrame = null;

export function openPixelFrame(e) {
  if (pixelFrame?.slug === e) return pixelFrame;
  pixelFrame?.el.remove();
  let t = new URLSearchParams([...new URLSearchParams(window.location.search)].filter(([r]) => CLICK_PARAMS.test(r))),
    a = document.createElement("iframe"),
    n = {
      slug: e,
      el: a,
      ready: false,
      queue: [],
    };
  return (
    (a.hidden = true),
    (a.title = ""),
    a.setAttribute("aria-hidden", "true"),
    (a.referrerPolicy = "origin"),
    (a.src = `/menu/${e}/px?${t}`),
    (a.onload = () => {
      n.ready = true;
      for (let r of n.queue.splice(0)) a.contentWindow?.postMessage(r, "*");
    }),
    document.body.append(a),
    (pixelFrame = n)
  );
}

export function sendPixel(e, t, { value, items, ref } = {}) {
  if (!planHas(e.plan, "pixels") || !Object.keys(activePixels(e.tracking)).length) return;
  let o = openPixelFrame(e.slug),
    i = {
      type: "zaytoon-px",
      event: t,
      currency: e.currency,
      value: value === undefined ? undefined : fromMinor(value, e.currency),
      items: items ?? [],
      ref: ref,
    };
  o.ready ? o.el.contentWindow?.postMessage(i, "*") : o.queue.push(i);
}

export function sendPurchase(e, t, a = Date.now()) {
  if (t.status === "cancelled" || a - t.createdAt > 6 * 36e5) return;
  let n = `zaytoon-px-${e.slug}`,
    r = `${e.slug}-${t.businessDate}-${t.no}`;
  try {
    let o = JSON.parse(localStorage.getItem(n) ?? "[]");
    if (o.includes(r)) return;
    localStorage.setItem(n, JSON.stringify([...o, r].slice(-20)));
  } catch {}
  sendPixel(e, "order", {
    value: t.totals.total,
    items: t.lines.map((o) => ({
      id: o.itemId,
      qty: o.qty,
    })),
    ref: r,
  });
}
