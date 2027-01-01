"use client";
import { useState } from "react";
import { formatMoney } from "../lib/money";
import { cx } from "../ui/basics";

export const financeNames = (e) => ({
  ads: e("إعلانات", "Ads"),
  people: e("رواتب ومستقلين", "Salaries & freelancers"),
  server: e("سيرفر واشتراكات", "Server & subscriptions"),
  shoot: e("تصوير ومواصلات", "Shoots & transport"),
  partners: e("أرباح الشركاء", "Partners' profit"),
  repay: e("تسديد دين لمالك", "Paying back an owner"),
  invest: e("استثمار", "Investment"),
  capital: e("مصاري حطوها الشركاء", "Money the partners put in"),
  reserve: e("احتياط", "Reserve"),
  service: e("خدمات تسويق", "Marketing services"),
  other: e("شي تاني", "Other"),
  menu: e("المنيو الإلكتروني", "Digital menu"),
  social: e("إدارة حسابات", "Account management"),
  campaigns: e("حملات إعلانية لزبون", "Ad campaigns for a client"),
  video: e("تصوير وفيديو", "Photo & video"),
  design: e("تصميم وهوية", "Design & branding"),
  web: e("مواقع وبرمجة", "Websites & software"),
});

export function FinanceChart({ rows, lang, tx }) {
  let [n, r] = useState(null),
    o = Math.max(1, ...rows.flatMap((f) => [f.income, f.spent])),
    unit = rows[0]?.unit ?? "month",
    s = (f) =>
      new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-GB", {
        ...(unit === "day" && { day: "numeric" }),
        ...(unit !== "year" && { month: "long" }),
        year: "numeric",
      }).format(f),
    short = (f) => {
      let d = new Date(f);
      return unit === "year"
        ? d.getFullYear()
        : unit === "day"
          ? `${d.getDate()}/${d.getMonth() + 1}`
          : `${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`;
    },
    every = Math.ceil(rows.length / 8),
    l = (f) => formatMoney(f, "USD", lang),
    i = (f) => (
      <span className="flex h-full w-full max-w-5 flex-col justify-end gap-[2px]">
        {f.other > 0 && (
          <span
            className="rounded-t-[4px] bg-info-solid"
            style={{
              height: `max(4px, ${(f.other / o) * 100}%)`,
            }}
          />
        )}
        {(f.menu > 0 || !f.other) && (
          <span
            className={cx(!f.other && "rounded-t-[4px]", f.menu ? "bg-brand" : "bg-line")}
            style={{
              height: f.menu ? `max(4px, ${(f.menu / o) * 100}%)` : 2,
            }}
          />
        )}
      </span>
    ),
    c = (f, m) => (
      <span
        className={cx("block w-full max-w-5 rounded-t-[4px]", f ? m : "bg-line")}
        style={{
          height: f ? `max(4px, ${(f / o) * 100}%)` : 2,
        }}
      />
    );
  return (
    <figure>
      <figcaption className="mb-14 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-brand" />
          {tx("المنيو", "Menu")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-info-solid" />
          {tx("شغل تاني", "Other work")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] bg-alert-solid" />
          {tx("مصاريف", "Expenses")}
        </span>
      </figcaption>
      <div dir="ltr" className="relative flex h-40 items-stretch gap-1" aria-hidden onPointerLeave={() => r(null)}>
        {rows.map((f, m) => (
          <div
            key={f.at}
            onPointerEnter={() => r(m)}
            onPointerDown={() => r(m)}
            className={cx(
              "flex min-w-0 flex-1 items-end justify-center gap-[2px] rounded-t-lg",
              n === m && "bg-surface-2",
            )}
          >
            {i(f)}
            {c(f.spent, "bg-alert-solid")}
          </div>
        ))}
        {n !== null && (
          <div
            dir="auto"
            className="num pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-xs font-semibold leading-5 text-bg shadow-float"
            style={{
              left: `clamp(5rem, ${((n + 0.5) / rows.length) * 100}%, calc(100% - 5rem))`,
            }}
          >
            {s(rows[n].at)}
            <br />
            {tx("المنيو", "Menu")} {l(rows[n].menu)}
            {" · "}
            {tx("شغل تاني", "Other work")} {l(rows[n].other)}
            <br />
            {tx("مصاريف", "Expenses")} {l(rows[n].spent)}
            {" · "}
            {tx("الباقي", "Left")} {l(rows[n].income - rows[n].spent)}
          </div>
        )}
      </div>
      <div dir="ltr" className="num mt-1.5 flex gap-1 border-t border-line pt-1.5 text-[.7rem] text-muted" aria-hidden>
        {rows.map((f, m) => (
          <span key={f.at} className="flex min-w-0 flex-1 justify-center">
            <span className="whitespace-nowrap">{(rows.length - 1 - m) % every === 0 && short(f.at)}</span>
          </span>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>{tx("الدخل والمصاريف", "Income and expenses")}</caption>
          <thead>
            <tr>
              <th>{tx("التاريخ", "Date")}</th>
              <th>{tx("دخل", "Income")}</th>
              <th>{tx("مصاريف", "Expenses")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.at}>
                <th scope="row">{s(f.at)}</th>
                <td>{l(f.income)}</td>
                <td>{l(f.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
