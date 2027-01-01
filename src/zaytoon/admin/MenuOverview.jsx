"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { forecast, menuFigures } from "./figures";
import { PLANS } from "../lib/plans";
import { formatMoney } from "../lib/money";
import { Money, cx } from "../ui/basics";
import { DarkFigure, DarkFigures } from "./kit2";
import { AdminCard, PlanBadge, TrendBars } from "./kit";
import { PLAN_IDS } from "../ui/PlanCards";

export function MenuMoney({ data, tx, lang, href }) {
  let r = menuFigures(data),
    [o, s] = useState(100),
    [l, i] = useState(0),
    [c, f] = useState("silver"),
    m = forecast(r, o, l, Math.round(PLANS[c].yearlyUsd * 100)),
    p = (v) => formatMoney(v, "USD", lang),
    x = (v) =>
      new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-GB", {
        month: "long",
        year: "numeric",
      }).format(v),
    T = (v, g, y) => (
      <div className={cx("flex items-center justify-between gap-3 py-2.5", y && "text-lg font-bold")}>
        <dt>{v}</dt>
        <dd className={cx("num shrink-0", y ? (g < 0 ? "text-danger" : "text-brand-ink") : "font-semibold")}>
          <Money v={g} c="USD" lang={lang} />
        </dd>
      </div>
    ),
    E = (v, g, y, S, w, N) => (
      <label className="block">
        <span className="flex justify-between gap-3 text-sm font-medium">
          <span>{v}</span>
          <b className="num">{y}</b>
        </span>
        <input
          type="range"
          min={0}
          max={w}
          step={N}
          value={g}
          onChange={(P) => S(Number(P.target.value))}
          className="h-11 w-full cursor-pointer accent-[var(--brand)]"
        />
      </label>
    );
  return (
    <div className="mb-5 space-y-5">
      <DarkFigures>
        <DarkFigure
          lang={lang}
          label={tx("مشتركين دافعين", "Paying subscribers")}
          value={String(r.subs)}
          note={tx(
            `و${r.free} على المجانية · ${r.fresh} جداد هالشهر`,
            `and ${r.free} on Free · ${r.fresh} new this month`,
          )}
        />
        <DarkFigure
          lang={lang}
          label={tx("قيمتهم بالسنة", "Worth per year")}
          value={r.yearly}
          note={
            <>
              {tx("بالشهر تقريباً", "About, per month")} <Money v={Math.round(r.yearly / 12)} c="USD" lang={lang} />
            </>
          }
        />
        <DarkFigure
          lang={lang}
          label={tx("وصلنا آخر 12 شهر", "Received, last 12 months")}
          value={r.paid}
          note={
            <>
              {tx("مصاريف المنيو", "Menu costs")} <Money v={r.costs} c="USD" lang={lang} />
            </>
          }
        />
        <DarkFigure
          lang={lang}
          label={tx("ربح المنيو", "Menu profit")}
          value={r.paid - r.costs}
          note={tx("آخر 12 شهر", "Last 12 months")}
        />
      </DarkFigures>
      <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <AdminCard
          title={tx("تجديدات السنة الجاية", "Renewals over the next 12 months")}
          text={tx(`المتوقع ${p(r.renewals)} إذا الكل جدّد`, `${p(r.renewals)} if everyone renews`)}
        >
          <div className="pt-10">
            <TrendBars
              label={tx("التجديدات بالشهر", "Renewals by month")}
              rows={r.months.map((v) => ({
                key: x(v.at),
                short: `${new Date(v.at).getMonth() + 1}/${String(new Date(v.at).getFullYear()).slice(2)}`,
                value: v.cents,
                text: p(v.cents),
                tip: (
                  <>
                    {x(v.at)}
                    <br />
                    {p(v.cents)}
                    {" · "}
                    {v.count} {tx("تجديد", "renewals")}
                  </>
                ),
              }))}
            />
          </div>
          {r.undated > 0 && (
            <p className="mt-3 rounded-xl bg-alert-soft px-3.5 py-2.5 text-sm font-medium leading-6 text-alert">
              {tx(
                `${r.undated} مشترك بلا تاريخ انتهاء، فمش محسوبين هون. حطلهم تاريخ من صفحة المطعم.`,
                `${r.undated} subscribers have no end date, so they aren't counted here. Set one on the restaurant's page.`,
              )}
            </p>
          )}
        </AdminCard>
        <AdminCard title={tx("المشتركين حسب الباقة", "Subscribers by plan")}>
          <ul className="divide-y divide-line">
            {PLAN_IDS.toReversed().map((v) => {
              let g = r.plans.find((y) => y.plan === v);
              return (
                <li key={v} className="flex items-center gap-3 py-2.5">
                  <PlanBadge plan={v} lang={lang} />
                  <span className="num flex-1 text-sm font-semibold">
                    {g.count} {tx("مطعم", "restaurants")}
                  </span>
                  <Money v={g.cents} c="USD" lang={lang} className="font-bold" />
                </li>
              );
            })}
            <li className="flex items-center gap-3 py-2.5">
              <span className="rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-bold text-muted">
                {tx("فروع زيادة", "Extra branches")}
              </span>
              <span className="num flex-1 text-sm font-semibold">
                {r.branches} {tx("فرع", "branches")}
              </span>
              <Money v={r.branchCents} c="USD" lang={lang} className="font-bold" />
            </li>
          </ul>
          <p className="num mt-2 border-t border-line pt-3 text-sm text-muted">
            {tx("متوسط المشترك بالسنة", "Average per subscriber")}{" "}
            <Money v={r.average} c="USD" lang={lang} className="font-bold text-ink" />
            {r.lost > 0 && (
              <>
                {" · "}
                {tx(`${r.lost} خلص اشتراكهم وما جددوا`, `${r.lost} ended and didn't renew`)}
              </>
            )}
          </p>
        </AdminCard>
      </div>
      <AdminCard
        title={tx("كم رح نربح بالسنة الجاية؟", "What will we earn next year?")}
        text={tx(
          "حرّك الأرقام وشوف. هاد توقّع، مش مبلغ مضمون.",
          "Move the numbers and see. This is an estimate, not guaranteed money.",
        )}
      >
        <div className="grid gap-x-8 gap-y-5 pt-1 lg:grid-cols-2">
          <div className="space-y-4">
            {E(tx("كم بالمية رح يجددوا؟", "What share will renew?"), o, `${o}%`, s, 100, 5)}
            {E(tx("كم مشترك جديد كل شهر؟", "New subscribers each month?"), l, String(l), i, 30, 1)}
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("على أي باقة؟", "On which plan?")}</p>
              <div
                role="radiogroup"
                aria-label={tx("باقة المشتركين الجداد", "Plan of new subscribers")}
                className="grid grid-cols-3 gap-2"
              >
                {["bronze", "silver", "gold"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={c === v}
                    onClick={() => f(v)}
                    className={cx(
                      "min-h-11 rounded-xl border-2 text-sm font-semibold",
                      c === v ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:border-muted",
                    )}
                  >
                    {PLANS[v].name[lang]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <dl aria-live="polite" className="divide-y divide-line rounded-2xl bg-surface-2 px-4 py-1.5">
            {T(tx("تجديدات", "Renewals"), m.renew)}
            {T(
              <>
                {tx("مشتركين جداد", "New subscribers")} <span className="num text-sm text-muted">({l * 12})</span>
              </>,
              m.added,
            )}
            {T(
              <Link href={"/admin?tab=payments"} className="underline underline-offset-4">
                {tx("باقي عند المطاعم هلق", "Owed by restaurants now")}
              </Link>,
              m.owed,
            )}
            {T(
              <>
                {tx("ناقص مصاريف المنيو", "Minus menu costs")}{" "}
                <span className="text-sm text-muted">{tx("(متل آخر 12 شهر)", "(same as last 12 months)")}</span>
              </>,
              -m.costs,
            )}
            {T(tx("الربح المتوقع", "Expected profit"), m.profit, true)}
            <p className="num py-2.5 text-sm text-muted">
              {tx(`وبيصيروا ${m.subs} مشترك دافع`, `With ${m.subs} paying subscribers`)}
            </p>
          </dl>
        </div>
      </AdminCard>
    </div>
  );
}
