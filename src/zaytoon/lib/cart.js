import { byId, isShown } from "./orders";
import { toMinor } from "./money";

export function isAvailable(e, t) {
  return e.available ? (e.combo ?? []).every((a) => a.items.some((n) => byId(t, n.itemId)?.available)) : false;
}

export function comboSaving(e, t) {
  if (!e.combo) return 0;
  let a = e.combo.reduce((n, r) => n + (byId(t, r.items[0]?.itemId)?.price ?? 0), 0);
  return Math.max(0, a - e.price);
}

export function defaultLine(e, t) {
  return {
    itemId: e.id,
    qty: 1,
    options: Object.fromEntries((e.options ?? []).map((a) => [a.id, a.choices[0].id])),
    extras: [],
    without: [],
    combo: Object.fromEntries(
      (e.combo ?? []).map((a) => [
        a.id,
        (a.items.find((n) => byId(t, n.itemId)?.available) ?? a.items[0])?.itemId ?? "",
      ]),
    ),
    note: "",
  };
}

export function priceLine(e, t, a) {
  let n = byId(t.items, e.itemId);
  if (!n || !isAvailable(n, t.items) || !Number.isInteger(e.qty) || e.qty < 1) return null;
  let r = (u) => toMinor(u, a),
    o = r(n.price),
    i = [];
  for (let u of n.options ?? []) {
    let c = u.choices.find((f) => f.id === e.options[u.id]);
    if (!c) return null;
    ((o += r(c.price)), i.push(c.name));
  }
  for (let u of n.combo ?? []) {
    let c = u.items.find((m) => m.itemId === e.combo[u.id]),
      f = c && byId(t.items, c.itemId);
    if (!c || !f?.available) return null;
    ((o += r(c.delta)), i.push(f.name));
  }
  for (let u of e.extras) {
    let c = n.extras?.find((f) => f.id === u);
    if (!c) return null;
    ((o += r(c.price)), i.push(Object.fromEntries(Object.entries(c.name).map(([f, m]) => [f, m && `+ ${m}`]))));
  }
  let l = (n.without ?? []).filter((u) => e.without.includes(u.id)).map((u) => u.name);
  return {
    itemId: n.id,
    name: n.name,
    qty: e.qty,
    unit: o,
    total: o * e.qty,
    details: i,
    without: l,
    note: e.note.trim(),
  };
}

export function couponProblem(e, t) {
  if (!e || !e.active || (e.startsAt && t.now < e.startsAt)) return "unknown";
  if (e.endsAt && t.now > e.endsAt) return "ended";
  if (e.types && !e.types.includes(t.type)) return "type";
  let a = t.orders.filter((n) => n.coupon?.code === e.code && n.status !== "cancelled" && !n.deleted);
  return e.maxUses && a.length >= e.maxUses
    ? "limit"
    : e.kind !== "tracking" && e.oncePerPhone && t.phone && a.some((n) => n.customer.phone === t.phone)
      ? "used"
      : e.minOrder && t.subtotal < toMinor(e.minOrder, t.currency)
        ? "min"
        : null;
}

export function orderTotals(e, t, a, n, r, o = 0) {
  let i = (S) => toMinor(S, t.currency),
    l = e.reduce((S, v) => S + v.total, 0),
    u = 0;
  (n?.kind === "percent" && (u = Math.round((l * n.value) / 100)),
    n?.kind === "fixed" && (u = i(n.value)),
    n?.maxDiscount && (u = Math.min(u, i(n.maxDiscount))),
    (u = Math.min(u, l)));
  let c = a === "delivery" ? i(r ?? t.deliveryFee) : 0,
    f = Math.min(o, l - u),
    m = l - u - f + c,
    p = t.tax.enabled ? t.tax.rate / 100 : 0,
    y = t.tax.inclusive ? Math.round(m - m / (1 + p)) : Math.round(m * p);
  return {
    subtotal: l,
    discount: u,
    ...(f > 0 && {
      reward: f,
    }),
    deliveryFee: c,
    tax: y,
    taxInclusive: t.tax.inclusive,
    total: t.tax.inclusive ? m : m + y,
  };
}

export function suggestions(e, t, a = 3) {
  let n = (f) => t.categories.find((m) => m.id === f.categoryId)?.role ?? "other",
    r = new Set(e.map((f) => f.itemId)),
    o = e.map((f) => byId(t.items, f.itemId)).filter((f) => !!f);
  if (!o.length) return [];
  let i = e
      .flatMap((f) => Object.values(f.combo))
      .map((f) => byId(t.items, f))
      .filter((f) => !!f),
    l = new Set([...o, ...i].map(n)),
    u = new Map(),
    c = (f) => {
      f && isShown(f, t.categories) && !r.has(f.id) && isAvailable(f, t.items) && u.size < a && u.set(f.id, f);
    };
  o.flatMap((f) => f.suggested ?? []).forEach((f) => c(byId(t.items, f)));
  for (let f of ["drink", "side"])
    l.has(f) ||
      [...u.values()].some((m) => n(m) === f) ||
      t.items
        .filter((m) => n(m) === f && !r.has(m.id) && isAvailable(m, t.items))
        .sort((m, p) => p.sold30 - m.sold30)
        .slice(0, 2)
        .forEach(c);
  return [...u.values()];
}

/**
 * What to offer next to an item while it is open: first what the owner chose, then what customers
 * really ordered with it. Too little of that? A side, a drink or a sauce that sells well.
 * Combos stay out: they are a meal of their own.
 */
export function boughtWith(item, db, max = 8) {
  let role = (f) => db.categories.find((m) => m.id === f.categoryId)?.role ?? "other",
    list = new Map(),
    fits = (f) =>
      !!f && f.id !== item.id && !f.combo?.length && isShown(f, db.categories) && isAvailable(f, db.items),
    take = (f) => {
      fits(f) && list.size < max && list.set(f.id, f);
    };
  (item.suggested ?? []).forEach((id) => take(byId(db.items, id)));
  let before = list.size;
  (item.with ?? []).forEach((id) => take(byId(db.items, id)));
  let real = list.size - before >= 2;
  if (list.size < 3)
    for (let kind of ["side", "drink", "sauce", "dessert"])
      kind !== role(item) &&
        db.items
          .filter((f) => role(f) === kind && fits(f))
          .sort((a, b) => b.sold30 - a.sold30)
          .slice(0, 3)
          .forEach(take);
  return { items: [...list.values()], real };
}

export function sellRanks(e) {
  let t = new Map(e.categories.filter((a) => !a.hidden).map((a) => [a.id, a.role]));
  return e.items
    .filter(
      (a) =>
        t.has(a.categoryId) &&
        a.available &&
        a.sold30 >= 5 &&
        t.get(a.categoryId) !== "drink" &&
        t.get(a.categoryId) !== "other",
    )
    .sort((a, n) => n.sold30 - a.sold30)
    .slice(0, 5)
    .map((a) => a.id);
}
