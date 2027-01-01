"use client";
import { useEffect, useState } from "react";
import { usePref } from "../ui/preferences";
import { isInstalled } from "./AppInvite";
import { replaceUrl } from "../lib/nav";
import { APP_SOURCE } from "../lib/menuApp";
import { HOUR } from "./useCart";

export const REFERRERS = [
  [/instagram\./, "instagram"],
  [/facebook\.|fb\./, "facebook"],
  [/tiktok\./, "tiktok"],
  [/snapchat\./, "snapchat"],
];

export function useSource(e, t) {
  let [a, n] = usePref(`zaytoon-attr-${e}`, null),
    [, r] = usePref(`zaytoon-coupon-${e}`, null),
    [o, i] = useState(false);
  if (
    (useEffect(() => {
      if ((isInstalled() && i(true), t.coupon)) {
        r({
          code: t.coupon.trim().toUpperCase(),
          at: Date.now(),
        });
        let f = new URL(window.location.href);
        (f.searchParams.delete("coupon"), replaceUrl(f));
      }
      if (t.src === APP_SOURCE || (a && Date.now() - a.at < 168 * HOUR)) return;
      let u = document.referrer && new URL(document.referrer).host !== window.location.host ? document.referrer : "",
        c = t.src?.slice(0, 30) || REFERRERS.find(([f]) => f.test(u))?.[1];
      c &&
        n({
          source: c,
          ad: t.ad?.slice(0, 40),
          at: Date.now(),
        });
    }, []),
    o)
  )
    return {
      source: APP_SOURCE,
      ad: undefined,
    };
  let l = a && Date.now() - a.at < 168 * HOUR;
  return {
    source: l ? a.source : "direct",
    ad: l ? a.ad : undefined,
  };
}
