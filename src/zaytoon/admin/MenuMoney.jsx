"use client";
import { Fragment, useState } from "react";
import { FINANCE_RANGES, moneyFigures } from "./figures";
import { TillNow, YearTable } from "./YearMoney";
import { Money, cx } from "../ui/basics";
import { DarkFigure, DarkFigures, KindBars } from "./kit2";
import { AdminCard } from "./kit";
import { FinanceChart, financeNames } from "./financeKinds";

export function CompanyMoney({ data, tx, lang }) {
  let [n, r] = useState("year"),
    o = moneyFigures(data, n),
    s = {
      week: tx("7 أيام", "7 days"),
      month: tx("30 يوم", "30 days"),
      year: tx("سنة", "12 months"),
      all: tx("من الأول", "All time"),
    };
  return (
    <div className="mb-5 space-y-5">
      <TillNow data={data} tx={tx} lang={lang} />
      <div role="radiogroup" aria-label={tx("الفترة", "Period")} className="flex w-fit rounded-xl bg-surface-2 p-1">
        {FINANCE_RANGES.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={n === l}
            onClick={() => r(l)}
            className={cx(
              "min-h-11 rounded-lg px-3.5 text-sm font-semibold transition",
              n === l ? "bg-brand text-on-brand" : "text-muted hover:text-ink",
            )}
          >
            {s[l]}
          </button>
        ))}
      </div>
      <DarkFigures>
        <DarkFigure
          lang={lang}
          label={tx("كل الدخل", "All income")}
          value={o.income}
          note={
            <>
              {tx("المنيو", "Menu")} <Money v={o.restaurants} c="USD" lang={lang} />
              {" · "}
              {tx("شغل تاني", "other")} <Money v={o.other} c="USD" lang={lang} />
            </>
          }
        />
        <DarkFigure
          lang={lang}
          label={tx("مصاريف الشغل", "Running costs")}
          value={o.work}
          note={tx("بلا أرباح الشركاء والاستثمار", "Without partners' profit and investments")}
        />
        <DarkFigure
          lang={lang}
          label={tx("الربح", "Profit")}
          value={o.profit}
          note={
            o.income > 0
              ? tx(
                  `${Math.round((o.profit / o.income) * 100)}% من الدخل`,
                  `${Math.round((o.profit / o.income) * 100)}% of income`,
                )
              : tx("ما في دخل بهالمدة", "No income in this period")
          }
        />
        <DarkFigure
          lang={lang}
          label={tx("الصافي", "Net")}
          value={o.net}
          note={
            <>
              {tx("بعد أرباح الشركاء والاستثمار", "After partners' profit and investments")} <Money v={o.draws} c="USD" lang={lang} />
            </>
          }
        />
      </DarkFigures>
      <AdminCard title={tx("الدخل والمصاريف", "Income and expenses")}>
        <FinanceChart rows={o.bars} lang={lang} tx={tx} />
      </AdminCard>
      <YearTable data={data} tx={tx} lang={lang} />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <AdminCard title={tx("من وين إجا الدخل", "Where income came from")} text={s[n]}>
          <KindBars
            lang={lang}
            color="bg-brand"
            rows={o.sources.map((l) => ({
              key: l.kind,
              name: financeNames(tx)[l.kind],
              cents: l.cents,
            }))}
            empty={tx("ما في دخل بهالمدة", "No income in this period")}
          />
        </AdminCard>
        <AdminCard title={tx("وين راحت المصاريف", "Where the money went")} text={s[n]}>
          <KindBars
            lang={lang}
            color="bg-alert-solid"
            rows={o.kinds.map((l) => ({
              key: l.kind,
              name: financeNames(tx)[l.kind],
              cents: l.cents,
            }))}
            empty={tx("ما في مصاريف بهالمدة", "No expenses in this period")}
          />
        </AdminCard>
        <AdminCard
          title={tx("أكتر زباين دفعوا", "Top clients")}
          text={tx("من الشغل برّا المنيو", "From work outside the menu")}
        >
          <KindBars
            lang={lang}
            color="bg-info-solid"
            rows={o.clients.map((l) => ({
              key: l.name,
              name: l.name,
              cents: l.cents,
            }))}
            empty={tx(
              "لما تسجّل دخل تاني اكتب اسم الزبون، وبيبيّن هون",
              "Add the client's name when you record other income and it shows here",
            )}
          />
        </AdminCard>
      </div>
    </div>
  );
}
