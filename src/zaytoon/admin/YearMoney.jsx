"use client";
import { useState } from "react";
import Link from "next/link";
import { paidInYear, tillFigures, yearFigures } from "./figures";
import { longDate } from "../lib/dates";
import { AdminCard, Nothing } from "./kit";
import { DarkFigure, DarkFigures } from "./kit2";
import { Money, cx } from "../ui/basics";

/** Since the first day: what came in, what went out and what is free to use. */
export function TillNow({ data, tx, lang }) {
  let till = tillFigures(data);
  return (
    <DarkFigures>
      <DarkFigure
        lang={lang}
        label={tx("كل الدخل من أول ما بلشنا", "All income since we started")}
        value={till.income}
        note={tx(`من ${longDate(till.since, "ar")}`, `Since ${longDate(till.since, "en")}`)}
      />
      <DarkFigure
        lang={lang}
        label={tx("كل اللي انصرف", "All spending")}
        value={till.out}
        note={tx("مع أرباح الشركاء والاستثمار", "With partners' profit and investments")}
      />
      <DarkFigure
        lang={lang}
        label={tx("استثمار واحتياط", "Invested and set aside")}
        value={till.invested + till.reserved}
        note={
          <>
            {tx("استثمار", "Invested")} <Money v={till.invested} c="USD" lang={lang} />
            {" · "}
            {tx("احتياط", "Reserve")} <Money v={till.reserved} c="USD" lang={lang} />
          </>
        }
      />
      <DarkFigure
        lang={lang}
        label={tx("المتاح بالصندوق هلق", "Available now")}
        value={till.free}
        note={tx("بعد كل المصاريف والاحتياط", "After all spending and the reserve")}
      />
    </DarkFigures>
  );
}

export function YearTable({ data, tx, lang }) {
  let rows = yearFigures(data),
    total = rows.reduce((sum, row) => Object.fromEntries(Object.keys(row).map((key) => [key, sum[key] + row[key]]))),
    columns = [
      ["income", tx("الدخل", "Income")],
      ["spent", tx("المصاريف", "Spending")],
      ["net", tx("الصافي", "Net")],
      ["menu", tx("دخل المنيو", "Menu income")],
      ["draws", tx("أرباح الشركاء واستثمار", "Partners' profit & investments")],
    ],
    line = (row, name, strong) => (
      <tr key={name} className={cx("border-t border-line", strong && "font-bold")}>
        <th scope="row" className="num py-3 pe-4 text-start font-bold">
          {name}
        </th>
        {columns.map(([key]) => (
          <td
            key={key}
            className={cx("num py-3 pe-4", key === "net" && "font-bold", key === "net" && (row.net < 0 ? "text-danger" : "text-brand-ink"))}
          >
            <Money v={row[key]} c="USD" lang={lang} />
          </td>
        ))}
      </tr>
    );
  return (
    <AdminCard title={tx("كل سنة لحالها", "Year by year")} text={tx("من أول حركة مسجّلة لليوم", "From the first entry until today")}>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-sm">
          <thead>
            <tr className="text-muted">
              <th className="pb-2 pe-4 text-start font-medium">{tx("السنة", "Year")}</th>
              {columns.map(([key, name]) => (
                <th key={key} className="pb-2 pe-4 text-start font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => line(row, String(row.year)))}
            {rows.length > 1 && line(total, tx("المجموع", "Total"), true)}
          </tbody>
        </table>
      </div>
    </AdminCard>
  );
}

export function PaidByYear({ data, tx, lang, href }) {
  let now = new Date(data.now).getFullYear(),
    years = [
      ...new Set([now, ...data.ledger.filter((row) => row.type === "payment").map((row) => new Date(row.at).getFullYear())]),
    ].sort((a, b) => b - a),
    [year, setYear] = useState(now),
    { paid, cents, unpaid } = paidInYear(data, year),
    sums = new Map();
  for (let row of paid) sums.set(row.slug, (sums.get(row.slug) ?? 0) + row.cents);
  let name = (slug) => data.restaurants.find((row) => row.slug === slug)?.name ?? data.gone?.[slug] ?? slug;
  return (
    <AdminCard
      title={tx("دفعات المطاعم بالسنة", "Restaurant payments by year")}
      action={
        <Money v={cents} c="USD" lang={lang} className="text-lg font-bold text-brand-ink" />
      }
    >
      <div role="radiogroup" aria-label={tx("السنة", "Year")} className="mb-4 flex flex-wrap gap-2">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            role="radio"
            aria-checked={y === year}
            onClick={() => setYear(y)}
            className={cx(
              "num min-h-11 rounded-xl border px-4 text-sm font-semibold",
              y === year ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
            )}
          >
            {y}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div>
          <h3 className="mb-1 text-sm font-semibold text-muted">{tx("دفعوا", "Paid")}</h3>
          {sums.size ? (
            <ul className="divide-y divide-line">
              {[...sums]
                .sort((a, b) => b[1] - a[1])
                .map(([slug, amount]) => (
                  <li key={slug} className="flex min-h-11 items-center justify-between gap-3 py-2">
                    <Link href={href(slug, "money")} className="min-w-0 truncate font-semibold hover:text-brand-ink">
                      {name(slug)}
                    </Link>
                    <Money v={amount} c="USD" lang={lang} className="font-bold" />
                  </li>
                ))}
            </ul>
          ) : (
            <Nothing>{tx("ما في دفعات بهالسنة", "No payments in this year")}</Nothing>
          )}
        </div>
        <div>
          <h3 className="mb-1 text-sm font-semibold text-muted">
            {tx(`مشتركين وما في إلهم دفعة بـ${year}`, `Subscribed, no payment in ${year}`)}
          </h3>
          {unpaid.length ? (
            <ul className="divide-y divide-line">
              {unpaid.map((row) => (
                <li key={row.slug} className="flex min-h-11 items-center py-2">
                  <Link href={href(row.slug, "money")} className="min-w-0 truncate font-semibold hover:text-brand-ink">
                    {row.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>{tx("كلهم دفعوا", "Everyone paid")}</Nothing>
          )}
        </div>
      </div>
    </AdminCard>
  );
}
