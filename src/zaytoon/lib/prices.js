import { CURRENCIES } from "./money";

export function changedPrice(e, t, a) {
  let n = t.mode === "percent" ? e * (1 + t.value / 100) : e + t.value,
    { decimals } = CURRENCIES[a],
    o = t.round ? Math.round(Number((n / t.round).toFixed(6))) * t.round : n;
  return Number(Number(o.toFixed(6)).toFixed(decimals));
}

export function bulkPrice(e, t, a) {
  let n = changedPrice(e.price, t, a);
  if (!(n > 0)) return null;
  let r = e.oldPrice === undefined ? undefined : changedPrice(e.oldPrice, t, a),
    o = {
      ...e,
      price: n,
      oldPrice: r !== undefined && r > n ? r : undefined,
    };
  if (!t.extras || t.mode !== "percent") return o;
  let i = (u) =>
      u &&
      Math.max(
        0,
        changedPrice(
          u,
          {
            ...t,
            round: 0,
          },
          a,
        ),
      ),
    l = (u) =>
      u?.map((c) => ({
        ...c,
        price: i(c.price),
      }));
  return {
    ...o,
    options: e.options?.map((u) => ({
      ...u,
      choices: l(u.choices),
    })),
    extras: l(e.extras),
    combo: e.combo?.map((u) => ({
      ...u,
      items: u.items.map((c) => ({
        ...c,
        delta: i(c.delta),
      })),
    })),
  };
}

export const roundingSteps = (e) =>
  CURRENCIES[e].decimals === 0 ? [100, 500, 1e3] : CURRENCIES[e].decimals === 3 ? [0.05, 0.1, 0.25] : [0.25, 0.5, 1];
