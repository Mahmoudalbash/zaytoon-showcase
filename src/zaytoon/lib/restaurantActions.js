import { PIXELS, isPixelId } from "../menu/pixels";
import { PLANS, planHas } from "./plans";
import { appNameProblem, cleanSocial, validChange } from "./social";
import { bulkPrice } from "./prices";
import { moveStock } from "./orders";
import { settleLoyalty } from "./loyaltyActions";
import { guessPhone } from "./phone";
import { countryOf } from "./countries";
import { parseLook } from "./describe";
import { isHex, themeProblems } from "./theme";
import { isPoint } from "./distance";
import { isReviewLink } from "./schedule";
import { businessDate, minutesOf, zonedParts } from "./time";

export function upsert(e, t) {
  let a = e.findIndex((n) => n.id === t.id);
  a < 0 ? e.push(t) : (e[a] = t);
}

export function saveItem(e, t) {
  let a = !e.items.some((i) => i.id === t.id),
    n = PLANS[e.restaurant.plan].maxItems;
  if (a && n !== null && e.items.length >= n) return fail("limit");
  if (!hasName(t)) return fail("name");
  if (!e.categories.some((i) => i.id === t.categoryId)) return fail("target");
  if (!isAmount(t.price) || (t.oldPrice !== undefined && !(t.oldPrice > t.price))) return fail("price");
  if (
    t.options?.some(
      (i) => !hasName(i) || !i.choices.length || i.choices.some((l) => !hasName(l) || !isAmount(l.price)),
    ) ||
    t.options?.some((i) => i.choices.some((l) => l.calories !== undefined && !isAmount(l.calories))) ||
    [...(t.extras ?? []), ...(t.without ?? [])].some((i) => !hasName(i) || !isAmount(i.price))
  )
    return fail("options");
  if (t.combo) {
    if (!planHas(e.restaurant.plan, "combos")) return fail("plan");
    let i = (l) => l !== t.id && e.items.some((u) => u.id === l && !u.combo);
    if (
      t.combo.length < 2 ||
      t.combo.some((l) => !hasName(l) || !l.items.length || l.items.some((u) => !i(u.itemId) || !isAmount(u.delta)))
    )
      return fail("combo");
  }
  let r = [...new Set(Array.isArray(t.alsoIn) ? t.alsoIn : [])].filter(
      (i) => i !== t.categoryId && e.categories.some((l) => l.id === i),
    ),
    o = {
      ...t,
      alsoIn: r.length ? r : undefined,
    };
  return (upsert(e.items, o), done(o));
}

export function bulkChangePrices(e, t, a) {
  let n = e.restaurant.currency;
  if (!validChange(a, n)) return fail("number");
  let r = new Set(Array.isArray(t) ? t : []),
    o = e.items.map((l) => (r.has(l.id) ? bulkPrice(l, a, n) : l));
  if (o.some((l) => l === null)) return fail("lowprice");
  let i = e.items.filter((l) => r.has(l.id)).length;
  return i ? ((e.items = o), done(i)) : fail("missing");
}

export function deleteItem(e, t) {
  e.items = e.items.filter((a) => a.id !== t);
  for (let a of e.items)
    (a.suggested && (a.suggested = a.suggested.filter((n) => n !== t)),
      a.combo &&
        (a.combo = a.combo.map((n) => ({
          ...n,
          items: n.items.filter((r) => r.itemId !== t),
        }))));
}

export function reorder(e, t, a) {
  let n = e[t],
    r = a.map((l) => n.find((u) => u.id === l)).filter((l) => l !== undefined),
    o = 0,
    i = n.map((l) => (a.includes(l.id) ? r[o++] : l));
  t === "items" ? (e.items = i) : (e.categories = i);
}

export function saveCategory(e, t) {
  return hasName(t) ? (upsert(e.categories, t), done(t)) : fail("name");
}

export function deleteCategory(e, t, a) {
  let n = e.items.filter((r) => r.categoryId === t);
  if (n.length) {
    if (!a || a === t || !e.categories.some((r) => r.id === a)) return fail("target");
    for (let r of n) r.categoryId = a;
  }
  for (let r of e.items) {
    if (!r.alsoIn) continue;
    let o = r.alsoIn.filter((i) => i !== t && i !== r.categoryId);
    r.alsoIn = o.length ? o : undefined;
  }
  return ((e.categories = e.categories.filter((r) => r.id !== t)), done(true));
}

export function saveCoupon(e, t) {
  if (!planHas(e.restaurant.plan, "coupons")) return fail("plan");
  let a = t.code.trim().toUpperCase();
  if (!t.label.trim()) return fail("name");
  if (!/^[A-Z0-9]{3,20}$/.test(a)) return fail("code");
  if (e.coupons.some((r) => r.code === a && r.id !== t.id)) return fail("taken");
  if ((t.kind === "percent" && !(t.value > 0 && t.value <= 100)) || (t.kind === "fixed" && !(t.value > 0)))
    return fail("value");
  if ([t.minOrder, t.maxDiscount, t.maxUses].some((r) => r !== undefined && !(isAmount(r) && r > 0)))
    return fail("number");
  if (t.startsAt && t.endsAt && t.endsAt <= t.startsAt) return fail("dates");
  if (t.types && !t.types.length) return fail("types");
  let n = {
    ...t,
    code: a,
  };
  return (upsert(e.coupons, n), done(n));
}

export function saveAdLink(e, t) {
  if (!planHas(e.restaurant.plan, "sourceStats")) return fail("plan");
  let a = t.ad.trim().toLowerCase().replace(/\s+/g, "-");
  return t.label.trim()
    ? /^[a-z0-9-]{1,40}$/.test(a)
      ? e.adLinks.some((n) => n.source === t.source && n.ad === a && n.id !== t.id)
        ? fail("taken")
        : (upsert(e.adLinks, {
            ...t,
            ad: a,
          }),
          done({
            ...t,
            ad: a,
          }))
      : fail("code")
    : fail("name");
}

export function saveCashier(e, t) {
  if (!planHas(e.restaurant.plan, "cashiers")) return fail("plan");
  let a = t.name.trim();
  return a
    ? e.cashiers.some((n) => n.name === a && n.id !== t.id)
      ? fail("taken")
      : (upsert(e.cashiers, {
          ...t,
          name: a,
        }),
        done({
          ...t,
          name: a,
        }))
    : fail("name");
}

export function setOrderDeleted(e, t, a, n) {
  let r = e.orders.find((o) => o.id === t);
  return !r || r.deleted
    ? fail("missing")
    : isPaidOpen(r)
      ? fail("paid")
      : (r.status !== "cancelled" && moveStock(e, r, -1),
        (r.deleted = {
          at: n,
          by: a,
        }),
        settleLoyalty(e, r, n),
        done(r));
}

export function restoreOrder(e, t, a) {
  let n = e.orders.find((r) => r.id === t);
  return n?.deleted
    ? ((n.deleted = undefined), n.status !== "cancelled" && moveStock(e, n, 1), settleLoyalty(e, n, a), done(n))
    : fail("missing");
}

export function shiftsOverlap(e) {
  let t = [0, 1, 2, 3, 4, 5, 6]
    .flatMap((a) =>
      (e[a] ?? [])
        .filter((n) => n.from && n.to)
        .map((n, r) => ({
          day: a,
          index: r,
          shift: n,
          a: shiftSpan(n)[0] + a * 1440,
          b: shiftSpan(n)[1] + a * 1440,
        })),
    )
    .sort((a, n) => a.a - n.a);
  for (let a = 0; a < t.length; a++) {
    let n = t[a],
      r = t[(a + 1) % t.length];
    if (!(n.b <= r.a + (a + 1 < t.length ? 0 : 7 * 1440))) {
      for (let [o, i] of [
        [n, "to"],
        [r, "from"],
        [n, "from"],
        [r, "to"],
      ]) {
        let l = halfDayLater(o.shift[i]),
          u = Object.fromEntries(
            Object.entries(e).map(([c, f]) => [
              c,
              f.map((m) =>
                m.from === o.shift.from && m.to === o.shift.to
                  ? {
                      ...m,
                      [i]: l,
                    }
                  : m,
              ),
            ]),
          );
        if (!hoursProblem(u))
          return {
            first: n,
            second: r,
            fix: {
              day: o.day,
              index: o.index,
              end: i,
              time: l,
            },
          };
      }
      return {
        first: n,
        second: r,
      };
    }
  }
  return null;
}

export function hoursProblem(e) {
  if (!Object.values(e).some((a) => a.length)) return "nohours";
  let t = [];
  for (let a = 0; a < 7; a++)
    for (let n of e[a] ?? []) {
      if (!/^\d\d:\d\d$/.test(n.from) || !/^\d\d:\d\d$/.test(n.to)) return "shift";
      let [r, o] = shiftSpan(n);
      t.push([r + a * 1440, o + a * 1440]);
    }
  t.sort((a, n) => a[0] - n[0]);
  for (let a = 0; a < t.length; a++) {
    let n = a + 1 < t.length ? t[a + 1][0] : t[0][0] + 10080;
    if (t[a][1] > n) return "overlap";
  }
  return null;
}

export function updateRestaurant(e, t, a) {
  let n = {
    ...e.restaurant,
    ...t,
  };
  if (!hasName(n)) return fail("name");
  if (t.hours) {
    let i = hoursProblem(t.hours);
    if (i) return fail(i);
    n.hoursReviewedAt = a;
  }
  for (let i of ["phone", "whatsapp"]) {
    if (t[i] === undefined || (i === "whatsapp" && !t[i].trim())) continue;
    let l = guessPhone(t[i], countryOf(n).dial);
    if (!l) return fail("phone");
    n[i] = l;
  }
  if (
    (t.setupHidden !== undefined &&
      (n.setupHidden = (Array.isArray(t.setupHidden) ? t.setupHidden : [])
        .filter((i) => typeof i == "string")
        .slice(0, 30)),
    t.photoLook !== undefined && (n.photoLook = parseLook(t.photoLook).key),
    t.orderTypes)
  ) {
    if (!Object.values(n.orderTypes).some(Boolean)) return fail("types");
    n.typePause = Object.fromEntries(
      Object.entries(n.typePause).filter(([i]) => n.orderTypes[i] === e.restaurant.orderTypes[i]),
    );
  }
  if (t.loyalty) {
    let i = t.loyalty,
      l = (u, c) => Number.isInteger(u) && u > 0 && u <= c;
    if (
      !l(i.stamps, 50) ||
      !l(i.points, 1e5) ||
      !(i.spendPerPoint > 0) ||
      (i.reward.kind === "amount" ? !(i.reward.value > 0) : !e.items.some((u) => u.id === i.reward.itemId && !u.combo))
    )
      return fail("loyalty");
  }
  if (
    [n.tables, n.deliveryFee, n.tax.rate, n.graceMinutes, n.alerts.lateMinutes, ...Object.values(n.eta)].some(
      (i) => !isAmount(i),
    ) ||
    n.tax.rate > 100 ||
    !Number.isInteger(n.tables) ||
    n.tables > 200
  )
    return fail("number");
  if (t.tax && n.tax.enabled && !(n.tax.rate > 0)) return fail("tax");
  if (t.theme) {
    if (![t.theme.primary, t.theme.background, t.theme.text, t.theme.button ?? t.theme.primary].every(isHex))
      return fail("color");
    if (themeProblems(t.theme).length) return fail("contrast");
  }
  if (n.badges.some((i) => !isHex(i.color) || !(i.text.ar.trim() || i.text.en.trim()))) return fail("name");
  if (t.delivery) {
    let { location, baseKm, baseFee, perKm, maxKm } = t.delivery;
    if (!isPoint(location)) return fail("location");
    let m = (p) => Number.isInteger(p) && p >= 0;
    if (![baseKm, baseFee, perKm].every(m) || baseKm < 1 || (maxKm !== null && (!m(maxKm) || maxKm < baseKm)))
      return fail("distance");
  }
  if (!(n.alerts.volume >= 0 && n.alerts.volume <= 100)) return fail("number");
  let o = n.schedule;
  if (
    ![o.minPrepMinutes, o.leadMinutes, o.daysAhead].every((i) => isAmount(i) && Number.isInteger(i)) ||
    o.daysAhead > 7 ||
    o.minPrepMinutes > 1440 ||
    o.leadMinutes > 1440
  )
    return fail("number");
  if (
    t.googleReview !== undefined &&
    ((n.googleReview = t.googleReview.trim()), n.googleReview && !isReviewLink(n.googleReview))
  )
    return fail("google");
  if (t.social !== undefined) {
    let i = cleanSocial(t.social);
    if ("bad" in i) return fail("social");
    n.social = i.value;
  }
  if (t.app !== undefined) {
    if (!planHas(e.restaurant.plan, "menuApp")) return fail("plan");
    let i = appNameProblem(t.app);
    if ("bad" in i) return fail(i.bad);
    n.app = i.value;
  }
  if (t.tracking && PIXELS.some((id) => n.tracking[id] && !isPixelId(id, n.tracking[id]))) return fail("pixel");
  return n.tracking.webhook && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(n.tracking.webhook)
    ? fail("url")
    : (Object.assign(e.restaurant, n), done(e.restaurant));
}

export function trackVisit(e, t, a) {
  let n = e.restaurant,
    r = businessDate(n, a),
    o = e.visits.find((i) => i.date === r && i.source === t.source && i.ad === t.ad);
  if (
    (o ||
      e.visits.push(
        (o = {
          date: r,
          source: t.source,
          ad: t.ad,
          views: 0,
          visitors: 0,
          items: 0,
          carts: 0,
          checkouts: 0,
        }),
      ),
    t.type === "view")
  ) {
    (o.views++, t.newVisitor && o.visitors++, t.first && (o.phones = (o.phones ?? 0) + 1));
    let i = (e.visitHours[r] ??= new Array(24).fill(0));
    i[Number(zonedParts(a, n.timezone).time.slice(0, 2))]++;
  }
  (t.type === "item" && o.items++,
    t.type === "cart" && o.carts++,
    t.type === "checkout" && o.checkouts++,
    (e.events = [
      {
        at: a,
        type: t.type,
        label: t.label ?? "",
        value: t.value,
        currency: t.value === undefined ? undefined : n.currency,
      },
      ...e.events,
    ].slice(0, 20)));
}

export const fail = (e) => ({
  ok: false,
  error: e,
});

export const done = (e) => ({
  ok: true,
  value: e,
});

export const isAmount = (e) => typeof e == "number" && Number.isFinite(e) && e >= 0;

export const hasName = (e) => !!(e.name.ar.trim() || e.name.en.trim());

export const isPaidOpen = (e) => e.payment?.status === "paid" && e.status !== "completed";

export const MAX_AD_LINKS = 30;

export const shiftSpan = (e) => {
  let t = minutesOf(e.from),
    a = minutesOf(e.to);
  return [t, a <= t ? a + 1440 : a];
};

export const halfDayLater = (e) => `${String((Number(e.slice(0, 2)) + 12) % 24).padStart(2, "0")}${e.slice(2)}`;
