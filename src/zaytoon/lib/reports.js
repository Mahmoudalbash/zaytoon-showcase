import { addDays, dayWindow, weekdayOf, zonedParts } from "./time";

export const rangeDays = (e) => Math.round((Date.parse(e.to) - Date.parse(e.from)) / 864e5) + 1;

export function rangeBefore(e) {
  let t = rangeDays(e);
  return {
    from: addDays(e.from, -t),
    to: addDays(e.from, -1),
  };
}

export const daysOf = (e) =>
  Array.from(
    {
      length: rangeDays(e),
    },
    (t, a) => addDays(e.from, a),
  );

export const inRange = (e, t) => t >= e.from && t <= e.to;

export const ordersIn = (e, t) => e.filter((a) => !a.deleted && inRange(t, a.businessDate));

export function salesTotals(e, t) {
  let a = e.filter((o) => o.status !== "cancelled"),
    n = a.filter((o) => o.currency === t),
    r = n.reduce((o, i) => o + i.totals.total, 0);
  return {
    count: a.length,
    total: r,
    average: n.length ? Math.round(r / n.length) : 0,
    discount: n.reduce((o, i) => o + i.totals.discount, 0),
    cancelled: e.length - a.length,
    estimated: a.filter((o) => o.estimated).length,
    otherCurrency: a.length - n.length,
  };
}

export const percentChange = (e, t) => (t ? Math.round(((e - t) / t) * 100) : null);

export function salesByDay(e, t, a) {
  let n = new Map(
    daysOf(t).map((r) => [
      r,
      {
        date: r,
        total: 0,
        count: 0,
      },
    ]),
  );
  for (let r of e) {
    let o = n.get(r.businessDate);
    !o || r.status === "cancelled" || (o.count++, r.currency === a && (o.total += r.totals.total));
  }
  return [...n.values()];
}

export function salesByType(e, t) {
  return ["dine_in", "delivery", "pickup"].map((a) => ({
    type: a,
    ...salesTotals(
      e.filter((n) => n.type === a),
      t,
    ),
  }));
}

export function topItems(e, t) {
  let a = new Map();
  for (let n of e)
    if (n.status !== "cancelled")
      for (let r of n.lines) {
        let o = a.get(r.itemId) ?? {
          itemId: r.itemId,
          name: r.name,
          qty: 0,
          total: 0,
        };
        ((o.qty += r.qty), n.currency === t && (o.total += r.total), a.set(r.itemId, o));
      }
  return [...a.values()].sort((n, r) => r.qty - n.qty);
}

export function busyHours(e, t) {
  let a = Array.from(
    {
      length: 7,
    },
    () => new Array(24).fill(0),
  );
  for (let n of e)
    n.status !== "cancelled" &&
      a[weekdayOf(n.businessDate)][Number(zonedParts(n.createdAt, t.timezone).time.slice(0, 2))]++;
  return a;
}

export function salesBySource(e, t, a) {
  let n = (o, i, l, u) => {
    let c = salesTotals(l, a),
      f = u.reduce((m, p) => m + p.views, 0);
    return {
      source: o,
      ad: i,
      visits: f,
      carts: u.reduce((m, p) => m + p.carts, 0),
      orders: c.count,
      total: c.total,
      discount: c.discount,
      average: c.average,
      conversion: f ? (c.count / f) * 100 : null,
      ads: [],
    };
  };
  return [...new Set([...e.map((o) => o.source), ...t.map((o) => o.source)])]
    .map((o) => {
      let i = e.filter((f) => f.source === o),
        l = t.filter((f) => f.source === o),
        u = n(o, undefined, i, l),
        c = new Set([...i.map((f) => f.ad), ...l.map((f) => f.ad)].filter((f) => f !== undefined));
      return (
        (u.ads = [...c]
          .map((f) =>
            n(
              o,
              f,
              i.filter((m) => m.ad === f),
              l.filter((m) => m.ad === f),
            ),
          )
          .sort((f, m) => m.orders - f.orders)),
        u
      );
    })
    .sort((o, i) => i.orders - o.orders || i.visits - o.visits);
}

export function cashierReport(e, t) {
  let a = new Map();
  for (let n of e) {
    let r = new Set(),
      o = true;
    for (let i of n.log) {
      let l = i.from === null && i.by.kind !== "customer";
      if (i.from === null && !l) continue;
      let u = i.by.kind === "auto" ? "auto" : (i.by.id ?? `${i.by.kind}:${i.by.name}`),
        c = a.get(u) ?? {
          key: u,
          name: i.by.name,
          handled: 0,
          confirmed: 0,
          completed: 0,
          cancelled: 0,
          reply: null,
          total: 0,
          replies: [],
        };
      (a.set(u, c),
        r.has(u) || c.handled++,
        r.add(u),
        o && !l && !n.scheduledFor && i.by.kind !== "auto" && c.replies.push((i.at - n.createdAt) / 6e4),
        l || (o = false),
        !(i.note === "undo" || l) &&
          (i.from === "new" && i.to === "preparing" && c.confirmed++,
          i === n.log[n.log.length - 1] &&
            i.to === n.status &&
            (i.to === "cancelled" && c.cancelled++,
            i.to === "completed" && (c.completed++, n.currency === t && (c.total += n.totals.total)))));
    }
  }
  return [...a.values()]
    .map(({ replies, ...r }) => ({
      ...r,
      reply: replies.length ? replies.reduce((o, i) => o + i, 0) / replies.length : null,
    }))
    .sort((n, r) => +(n.key === "auto") - +(r.key === "auto") || r.handled - n.handled);
}

export const visitsIn = (e, t) => e.filter((a) => inRange(t, a.date));

export function visitFunnel(e, t) {
  let a = (r) => e.reduce((o, i) => o + i[r], 0),
    n = t.filter((r) => r.status !== "cancelled" && r.source !== "manual").length;
  return {
    views: a("views"),
    visitors: a("visitors"),
    items: a("items"),
    carts: a("carts"),
    checkouts: a("checkouts"),
    orders: n,
  };
}

export function dailySummary(e, t, a) {
  let n = e.restaurant,
    r = addDays(t, -1),
    o = e.orders.filter((v) => !v.deleted),
    i = salesTotals(
      o.filter((v) => v.businessDate === t),
      n.currency,
    ),
    l = salesTotals(
      o.filter((v) => v.businessDate === r && v.createdAt <= a - 864e5),
      n.currency,
    ),
    u = (v) => Number(zonedParts(v, n.timezone).time.slice(0, 2)),
    c = dayWindow(n, r),
    f = c ? u(c.start) : 0,
    m = (u(a) - f + 24) % 24,
    p = e.visitHours[r] ?? [],
    y = Array.from(
      {
        length: m + 1,
      },
      (v, w) => p[(f + w) % 24] ?? 0,
    ).reduce((v, w) => v + w, 0),
    S = visitsIn(e.visits, {
      from: t,
      to: t,
    }).reduce((v, w) => v + w.views, 0);
  return {
    today: {
      ...i,
      visits: S,
    },
    before: {
      ...l,
      visits: y,
    },
  };
}
