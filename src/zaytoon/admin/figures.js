"use client";
import { peopleOf } from "./finance";
import { GRACE_DAYS, PLANS, renewalState } from "../lib/plans";

export const FINANCE_RANGES = ["week", "month", "year", "all"];

export const monthsBack = (e, t) => {
  let a = new Date(e);
  return new Date(a.getFullYear(), a.getMonth() - t, 1).getTime();
};

const daysBack = (now, days) => {
  let day = new Date(now);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate() - days).getTime();
};

const sum = (rows) => rows.reduce((total, row) => total + row.cents, 0);
const between = (rows, from, to = Infinity) => rows.filter((row) => row.at >= from && row.at < to);
const groupBy = (rows, key) => {
  let groups = new Map();
  for (let row of rows) groups.set(key(row), [...(groups.get(key(row)) ?? []), row]);
  return groups;
};
const isDraw = (row) => ["partners", "reserve", "invest"].includes(row.kind);

/** Everything the company earned and spent. A payment copied from the old page is in the entries already. */
function companyRows(data) {
  let paid = data.ledger.filter((row) => row.type === "payment" && row.status === "ok" && !row.copied);
  return {
    menu: [...paid, ...data.moves.filter((row) => row.type === "in" && row.kind === "menu")],
    other: data.moves.filter((row) => row.type === "in" && row.kind !== "menu"),
    spent: data.moves.filter((row) => row.type === "out"),
  };
}

const startOf = (data) => {
  let { menu, other, spent } = companyRows(data);
  return [...menu, ...other, ...spent].reduce((first, row) => (row.at > 0 ? Math.min(first, row.at) : first), data.now);
};

function buckets(data, range) {
  let { now } = data;
  if (range === "week" || range === "month") {
    let days = range === "week" ? 7 : 30;
    return Array.from({ length: days }, (_, i) => ({
      at: daysBack(now, days - 1 - i),
      to: daysBack(now, days - 2 - i),
      unit: "day",
    }));
  }
  let first = new Date(startOf(data)),
    today = new Date(now),
    since = (today.getFullYear() - first.getFullYear()) * 12 + today.getMonth() - first.getMonth() + 1;
  if (range === "all" && since > 24)
    return Array.from({ length: today.getFullYear() - first.getFullYear() + 1 }, (_, i) => ({
      at: new Date(first.getFullYear() + i, 0, 1).getTime(),
      to: new Date(first.getFullYear() + i + 1, 0, 1).getTime(),
      unit: "year",
    }));
  let months = range === "all" ? Math.max(since, 6) : 12;
  return Array.from({ length: months }, (_, i) => ({
    at: monthsBack(now, months - 1 - i),
    to: monthsBack(now, months - 2 - i),
    unit: "month",
  }));
}

export function moneyFigures(data, range) {
  let rows = companyRows(data),
    bars = buckets(data, range).map((bar) => {
      let menu = sum(between(rows.menu, bar.at, bar.to)),
        other = sum(between(rows.other, bar.at, bar.to));
      return { ...bar, menu, other, income: menu + other, spent: sum(between(rows.spent, bar.at, bar.to)) };
    }),
    from = range === "all" ? 0 : bars[0].at,
    menu = between(rows.menu, from),
    other = between(rows.other, from),
    spent = between(rows.spent, from),
    byKind = (list) =>
      [...groupBy(list, (row) => row.kind)]
        .map(([kind, group]) => ({ kind, cents: sum(group) }))
        .filter((row) => row.cents)
        .sort((a, b) => b.cents - a.cents),
    draws = sum(spent.filter(isDraw)),
    income = sum(menu) + sum(other),
    total = sum(spent);
  return {
    restaurants: sum(menu),
    other: sum(other),
    income,
    spent: total,
    work: total - draws,
    draws,
    profit: income - total + draws,
    net: income - total,
    bars,
    kinds: byKind(spent),
    sources: byKind([...menu.map((row) => ({ ...row, kind: "menu" })), ...other]),
    clients: [...groupBy(other.filter((row) => row.client.trim()), (row) => row.client.trim())]
      .map(([name, group]) => ({ name, cents: sum(group) }))
      .sort((a, b) => b.cents - a.cents)
      .slice(0, 6),
  };
}

/** One line per calendar year, newest first, from the first entry on. */
export function yearFigures(data) {
  let { menu, other, spent } = companyRows(data),
    last = new Date(data.now).getFullYear(),
    first = new Date(startOf(data)).getFullYear();
  return Array.from({ length: last - first + 1 }, (_, i) => {
    let year = last - i,
      inYear = (rows) => sum(between(rows, new Date(year, 0, 1).getTime(), new Date(year + 1, 0, 1).getTime())),
      a = inYear(menu),
      b = inYear(other),
      c = inYear(spent);
    return { year, menu: a, other: b, income: a + b, spent: c, draws: inYear(spent.filter(isDraw)), net: a + b - c };
  });
}

/** What is in the till now: all income minus all spending, minus what was put aside. */
export function tillFigures(data) {
  let { menu, other, spent } = companyRows(data),
    income = sum(menu) + sum(other),
    out = sum(spent),
    reserved = sum(data.funds.reserve);
  return {
    since: startOf(data),
    income,
    out,
    invested: sum(spent.filter((row) => row.invest)),
    reserved,
    free: income - out - reserved,
  };
}

/** Per person: what they paid out of pocket and got back, profit taken, and costs under their name. */
export function peopleFigures(data) {
  let people = new Map(),
    add = (names, key, cents) => {
      let list = peopleOf(names);
      for (let name of list) {
        let row = people.get(name) ?? { name, took: 0, spent: 0, put: 0, own: 0, back: 0 };
        row[key] += cents / list.length;
        people.set(name, row);
      }
    };
  for (let row of data.moves) add(
      row.paidBy,
      row.type === "in" ? "put" : ({ partners: "took", repay: "back" }[row.kind] ?? "spent"),
      row.cents,
    );
  // An expense without a name is still owed to somebody, so it is not left out of the totals.
  for (let row of data.owners) add(row.paidBy || "؟", "own", row.cents);
  return [...people.values()]
    .map((row) => ({ ...row, owed: Math.max(0, Math.round(row.own - row.back)) }))
    .sort((a, b) => b.owed - a.owed || b.took + b.spent - (a.took + a.spent));
}

/** The restaurants' payments in one calendar year, and who paid nothing in it. */
export function paidInYear(data, year) {
  let paid = data.ledger.filter(
      (row) => row.type === "payment" && row.status === "ok" && new Date(row.at).getFullYear() === year,
    ),
    slugs = new Set(paid.map((row) => row.slug));
  return {
    paid,
    cents: sum(paid),
    unpaid: data.restaurants.filter((row) => !row.sample && !row.parent && row.plan !== "free" && !slugs.has(row.slug)),
  };
}

export function menuFigures(e) {
  let { now } = e,
    a = e.restaurants.filter((S) => !S.sample && !S.suspended),
    n = a.filter((S) => !S.parent),
    r = n.filter((S) => S.plan !== "free"),
    o = (S, w) =>
      e.ledger.find((N) => N.slug === S && N.type === "charge" && N.kind === "plan" && N.plan === w && N.cents > 0)
        ?.cents ?? Math.round(PLANS[w].yearlyUsd * 100),
    s = Math.round(e.plans.extraBranch * 100),
    l = a.filter((S) => S.parent && S.renews !== null && renewalState(S.renews, now) !== "off"),
    i = Object.keys(PLANS).map((S) => {
      let w = r.filter((N) => N.plan === S);
      return {
        plan: S,
        count: S === "free" ? n.length - r.length : w.length,
        cents: w.reduce((N, P) => N + o(P.slug, S), 0),
      };
    }),
    c = Array.from(
      {
        length: 12,
      },
      (S, w) => ({
        at: monthsBack(now, -w),
        cents: 0,
        count: 0,
      }),
    ),
    f = 0,
    m = (S, w) => {
      if (S === null) return void f++;
      let N = Math.max(S, now),
        P = c.findLast((k) => k.at <= N);
      N < monthsBack(now, -12) && ((P.cents += w), P.count++);
    };
  for (let S of r) m(S.until, o(S.slug, S.plan));
  for (let S of l) m(S.renews, s);
  let p = monthsBack(now, 11),
    x = (S) => S.reduce((w, N) => w + N.cents, 0),
    T = new Set(e.restaurants.filter((S) => !S.sample).map((S) => S.slug)),
    E = x(e.ledger.filter((S) => S.type === "payment" && S.status === "ok" && S.at >= p && (T.has(S.slug) || e.gone?.[S.slug]))),
    v = x(e.moves.filter((S) => S.type === "out" && S.part === "menu" && S.at >= p)),
    g = n.reduce((S, w) => S + Math.max(0, w.due), 0),
    y = monthsBack(now, 0);
  return {
    subs: r.length,
    free: n.length - r.length,
    total: n.length,
    fresh: n.filter((S) => S.createdAt >= y).length,
    lost: n.filter((S) => S.lapsed).length,
    branches: l.length,
    branchCents: l.length * s,
    plans: i,
    yearly: x(i) + l.length * s,
    average: r.length ? Math.round(x(i) / r.length) : 0,
    months: c,
    renewals: x(c),
    undated: f,
    owed: g,
    paid: E,
    costs: v,
    grace: GRACE_DAYS,
  };
}

export function forecast(e, t, a, n) {
  let r = Math.round((e.renewals * t) / 100),
    o = a * 12 * n,
    s = e.owed + r + o;
  return {
    renew: r,
    added: o,
    owed: e.owed,
    income: s,
    costs: e.costs,
    profit: s - e.costs,
    subs: Math.round((e.subs * t) / 100) + a * 12,
  };
}
