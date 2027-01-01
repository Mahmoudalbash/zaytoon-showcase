"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { AdminCard, PlanBadge, Tag, daysAgo, isQuiet } from "./kit";
import { COUNTRIES } from "../lib/countries";
import { cx } from "../ui/basics";

export const HOME_RANGES = ["day", "week", "month", "all"];

export const sumOf = (e, t) => e.reduce((a, n) => a + n[t], 0);

export function signupsBy(e, t, a) {
  return e.restaurants
    .filter((n) => !n.sample && !n.parent && (!a || n.country === a))
    .map((n) => {
      let r = [n, ...e.restaurants.filter((c) => c.parent === n.slug)],
        [o, s] =
          t === "day"
            ? [sumOf(r, "ordersToday"), sumOf(r, "ordersYesterday")]
            : t === "week"
              ? [sumOf(r, "orders7"), sumOf(r, "orders7Before")]
              : t === "month"
                ? [sumOf(r, "orders30"), sumOf(r, "orders30Before")]
                : [sumOf(r, "orders"), null],
        l = Math.max(0, ...r.map((c) => c.lastOrder ?? 0)) || null,
        i =
          isQuiet(
            {
              ...n,
              lastOrder: l,
            },
            e.now,
          ) ||
          (n.plan !== "free" &&
            !n.suspended &&
            sumOf(r, "orders30Before") >= 10 &&
            sumOf(r, "orders30") < sumOf(r, "orders30Before") / 2);
      return {
        r: n,
        now: o,
        before: s,
        last: l,
        watch: i,
      };
    })
    .sort((n, r) => r.now - n.now || (r.last ?? 0) - (n.last ?? 0));
}

export function OverviewPage({ data, tx, lang, href }) {
  let [r, o] = useState("month"),
    [s, l] = useState(""),
    [i, c] = useState(false),
    f = signupsBy(data, r, s),
    m = COUNTRIES.filter((w) => data.restaurants.some((N) => !N.sample && N.country === w.id)),
    p = {
      day: tx("اليوم", "Today"),
      week: tx("7 أيام", "7 days"),
      month: tx("30 يوم", "30 days"),
      all: tx("الكل", "All time"),
    },
    x = f.reduce((w, N) => w + N.now, 0),
    T = r === "all" ? null : f.reduce((w, N) => w + (N.before ?? 0), 0),
    E = f.filter((w) => w.now > 0).length,
    v = Math.max(1, ...f.map((w) => w.now)),
    g = (w, N) => {
      if (N === null) return <span className="text-muted">–</span>;
      let P = w - N;
      return (
        <span className={cx("num font-semibold", P > 0 ? "text-brand-ink" : P < 0 ? "text-danger" : "text-muted")}>
          <bdi dir="ltr">{P > 0 ? `+${P}` : P}</bdi>
        </span>
      );
    },
    y = "sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_4rem_8.5rem]",
    S = (w, N, P) => (
      <div className="min-w-0 px-3 first:ps-0 sm:px-5">
        <p className="text-xs leading-5 text-muted sm:text-sm">{w}</p>
        <p className="num text-2xl font-bold sm:text-3xl">{N}</p>
        <p className="num text-xs leading-5 text-muted">{P}</p>
      </div>
    );
  return (
    <AdminCard
      title={tx("نشاط المطاعم", "Restaurant activity")}
      action={
        <div className="flex max-w-full flex-wrap gap-2">
          <div role="radiogroup" aria-label={tx("الفترة", "Period")} className="flex rounded-xl bg-surface-2 p-1">
            {HOME_RANGES.map((w) => (
              <button
                key={w}
                type="button"
                role="radio"
                aria-checked={r === w}
                onClick={() => o(w)}
                className={cx(
                  "min-h-11 min-w-11 rounded-lg px-3 text-sm font-semibold transition",
                  r === w ? "bg-brand text-on-brand" : "text-muted hover:text-ink",
                )}
              >
                {p[w]}
              </button>
            ))}
          </div>
          {m.length > 1 && (
            <select
              value={s}
              onChange={(w) => l(w.target.value)}
              aria-label={tx("الدولة", "Country")}
              className="min-h-11 rounded-xl border border-line bg-surface px-3 text-sm font-semibold"
            >
              <option value="">{tx("كل الدول", "All countries")}</option>
              {m.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name[lang]}
                </option>
              ))}
            </select>
          )}
        </div>
      }
    >
      <div className="my-4 grid grid-cols-3 divide-x divide-line">
        {S(
          tx("طلبات الزباين", "Customer orders"),
          x,
          T === null
            ? tx("من أول يوم", "since day one")
            : r === "day"
              ? tx(`مبارح لهالوقت ${T}`, `${T} by this time yesterday`)
              : tx(`المدة اللي قبلها ${T}`, `${T} the period before`),
        )}
        {S(tx("مطاعم وصلها طلبات", "Restaurants with orders"), E, tx(`من ${f.length} مطعم`, `of ${f.length}`))}
        {S(
          tx("بدها متابعة", "Need a call"),
          f.filter((w) => w.watch).length,
          tx("مشتركين طلباتهم قلّت أو وقفت", "paying, with fewer or no orders"),
        )}
      </div>
      {f.length ? (
        <>
          <div className={cx("hidden gap-4 border-b border-line pb-2 text-xs font-semibold text-muted sm:grid", y)}>
            <span>{tx("المطعم", "Restaurant")}</span>
            <span>{tx("الطلبات", "Orders")}</span>
            <span>{tx("الفرق", "Change")}</span>
            <span>{tx("آخر طلب", "Last order")}</span>
          </div>
          <ul className="divide-y divide-line">
            {f.slice(0, i ? undefined : 8).map(({ r: w, now, before, last, watch }) => (
              <li key={w.slug}>
                <Link
                  href={href(w.slug)}
                  className={cx(
                    "grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-2.5 hover:bg-surface-2/60",
                    y,
                  )}
                >
                  <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <b className="max-w-full truncate">{w.brand}</b>
                    <PlanBadge plan={w.plan} lang={lang} />
                    {s === "" && m.length > 1 && (
                      <span className="text-xs text-muted">
                        {COUNTRIES.find((A) => A.id === w.country)?.name[lang]}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2 max-sm:hidden">
                      <span
                        className="block h-full rounded-full bg-brand"
                        style={{
                          width: `${(now / v) * 100}%`,
                        }}
                      />
                    </span>
                    <b className="num min-w-8 text-end sm:text-start">{now}</b>
                  </span>
                  <span className="text-sm max-sm:order-last max-sm:text-end">{g(now, before)}</span>
                  <span className="num flex flex-wrap items-center gap-1.5 text-sm text-muted">
                    {last ? daysAgo(last, data.now, tx) : tx("ولا طلب", "None yet")}
                    {watch && <Tag tone="warn">{tx("بده متابعة", "Needs a call")}</Tag>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {f.length > 8 && (
            <button
              type="button"
              onClick={() => c(!i)}
              className="mt-2 min-h-11 w-full rounded-xl text-sm font-semibold text-brand-ink hover:bg-surface-2"
            >
              {i ? tx("أول 8 بس", "Top 8 only") : tx(`شوف الـ${f.length} كلهم`, `Show all ${f.length}`)}
            </button>
          )}
        </>
      ) : (
        <p className="py-6 text-center text-muted">{tx("لسا ما في مطاعم", "No restaurants yet")}</p>
      )}
    </AdminCard>
  );
}
