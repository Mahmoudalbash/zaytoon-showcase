"use client";
import { useMemo, useState } from "react";
import { usePref } from "../ui/preferences";
import { planHas } from "../lib/plans";
import { activeTypes, typePausedUntil } from "../lib/payment";
import { couponProblem, orderTotals, priceLine } from "../lib/cart";
import { deliveryQuote } from "../lib/distance";
import { loyaltyOn, rewardValue } from "../lib/loyalty";

export const HOUR = 36e5;

export const lineKey = (e) =>
  JSON.stringify([
    e.itemId,
    Object.entries(e.options).sort(),
    [...e.extras].sort(),
    [...e.without].sort(),
    Object.entries(e.combo).sort(),
    e.note.trim(),
  ]);

export const EMPTY_CART = {
  at: 0,
  lines: [],
};

export function useCart(e, t, a, n = false) {
  let { restaurant } = e,
    [o, i] = usePref(`zaytoon-cart-${restaurant.slug}${n ? "-preview" : ""}`, EMPTY_CART),
    [l, u] = usePref(`zaytoon-coupon-${restaurant.slug}`, null),
    [c, f] = usePref(`zaytoon-type-${restaurant.slug}`, null),
    m = t - o.at < 12 * HOUR ? o.lines : EMPTY_CART.lines,
    p = l && t - l.at < 24 * HOUR && planHas(restaurant.plan, "coupons") ? l.code : null,
    y = activeTypes(restaurant),
    S = y.filter((R) => !typePausedUntil(restaurant, R, t)),
    v = a ? "dine_in" : c && S.includes(c) ? c : S.includes("delivery") ? "delivery" : (S[0] ?? y[0]),
    w = useMemo(
      () =>
        m.map((R) => ({
          sel: R,
          line: priceLine(R, e, restaurant.currency),
        })),
      [m, e, restaurant.currency],
    ),
    b = w.flatMap((R) => (R.line ? [R.line] : [])),
    x = b.reduce((R, V) => R + V.total, 0),
    k = p ? e.coupons.find((R) => R.code === p) : undefined,
    I = p
      ? couponProblem(k, {
          subtotal: x,
          type: v,
          now: t,
          currency: restaurant.currency,
          orders: e.orders,
        })
      : null,
    [E, z] = useState(null),
    C =
      v === "delivery"
        ? deliveryQuote(restaurant, {
            location: E,
          })
        : null,
    [O, T] = useState(null),
    A = loyaltyOn(restaurant) ? rewardValue(restaurant, b) : 0,
    B = orderTotals(b, restaurant, v, I ? null : k, C ? (C.ok ? C.fee : 0) : undefined, O ? A : 0),
    M = (R) =>
      i(
        R.length
          ? {
              at: Date.now(),
              lines: R,
            }
          : null,
      );
  return {
    priced: w,
    totals: B,
    type: v,
    types: y,
    setType: f,
    coupon: k,
    couponCode: p,
    couponProblem: I,
    location: E,
    setLocation: z,
    quote: C,
    needsLocation: v === "delivery",
    live: S,
    paused: !S.includes(v),
    rewardPin: O,
    setRewardPin: T,
    rewardValue: A,
    count: m.reduce((R, V) => R + V.qty, 0),
    hasBroken: w.some((R) => !R.line),
    applyCoupon: (R) =>
      u({
        code: R.trim().toUpperCase(),
        at: Date.now(),
      }),
    clearCoupon: () => u(null),
    clear: () => M([]),
    remove: (R) => M(m.filter((V) => V.key !== R)),
    setQty: (R, V) =>
      M(
        m.map((Q) =>
          Q.key === R
            ? {
                ...Q,
                qty: V,
              }
            : Q,
        ),
      ),
    put(R, V) {
      let Q = lineKey(R),
        K = m.find((P) => P.key === Q && P.key !== V),
        q = K
          ? m
              .filter((P) => P.key !== V)
              .map((P) =>
                P === K
                  ? {
                      ...P,
                      qty: P.qty + R.qty,
                    }
                  : P,
              )
          : V
            ? m.map((P) =>
                P.key === V
                  ? {
                      ...R,
                      key: Q,
                    }
                  : P,
              )
            : [
                ...m,
                {
                  ...R,
                  key: Q,
                },
              ];
      M(q);
    },
  };
}
