"use client";
import { Fragment, useState } from "react";
import { Card, useDash } from "./kit";
import { dayToMs, localDay, longDate, payMethodNames } from "../lib/dates";
import { PLANS } from "../lib/plans";
import { account } from "../data/account";
import { Button, DateInput, Field, Money, cx, inputClass } from "../ui/basics";
import { CrownIcon } from "../ui/icons";
import { latinDigits } from "../lib/phone";

export function AiTab() {
  let { db, tx, lang, toast, openPlans } = useDash(),
    o = db.billing,
    [i, l] = useState(false),
    [u, c] = useState(""),
    [f, m] = useState("transfer"),
    [p, y] = useState(() => localDay(Date.now())),
    [S, v] = useState(""),
    [w, b] = useState(null),
    [x, k] = useState(false);
  if (!o) return null;
  let I = PLANS[db.restaurant.plan].name[lang],
    E = () => {
      (c(o.due > 0 ? String(o.due / 100) : ""), b(null), l(true));
    },
    z = async () => {
      if (!(Number(u) > 0)) return b(tx("اكتب المبلغ", "Enter the amount"));
      k(true);
      let C = await account.reportPayment({
        amount: Number(u),
        method: f,
        at: dayToMs(p),
        note: S,
      });
      if ((k(false), !C.ok))
        return b(
          C.error === "limit"
            ? tx(
                "عندك 3 دفعات ناطرة التأكيد. انطر لنأكدها",
                "You have 3 payments waiting. Please wait for us to confirm them",
              )
            : tx("ما قدرنا نبعتها، جرّب من جديد", "We couldn't send it, try again"),
        );
      (l(false),
        v(""),
        toast(tx("وصلنا إشعارك، ومنأكده أول ما توصل الدفعة", "Received. We'll confirm once the payment arrives")));
    };
  return (
    <>
      <Card
        title={tx("اشتراكي", "My plan")}
        action={
          <Button variant="soft" onClick={openPlans}>
            <CrownIcon size={17} /> {tx("الباقات", "Plans")}
          </Button>
        }
      >
        <p className="text-2xl font-bold">{I}</p>
        <p className="num mt-1 leading-7 text-muted">
          {o.lapsed
            ? tx(
                `خلص اشتراك ${PLANS[o.lapsed].name.ar}. بياناتك محفوظة وبترجع مع التجديد`,
                `Your ${PLANS[o.lapsed].name.en} plan ended. Your data is safe and returns when you renew`,
              )
            : o.until
              ? tx(`لحد ${longDate(o.until, "ar")}`, `Until ${longDate(o.until, "en")}`)
              : tx("بلا تاريخ انتهاء", "No end date")}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-surface-2 p-4">
          <p className="flex-1 font-semibold">
            {o.due > 0 ? (
              <>
                {tx("باقي عليك", "You owe")} <Money v={o.due} c="USD" lang={lang} className="text-lg font-bold" />
              </>
            ) : (
              tx("حسابك خالص، ما عليك شي", "You're all settled")
            )}
          </p>
          {!i && <Button onClick={E}>{tx("بلّغ عن دفعة", "Report a payment")}</Button>}
        </div>
        {i && (
          <form
            className="mt-4 space-y-4"
            onSubmit={(C) => {
              (C.preventDefault(), z());
            }}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={tx("المبلغ ($)", "Amount ($)")}>
                <input
                  inputMode="decimal"
                  dir="ltr"
                  value={u}
                  onChange={(C) => {
                    (c(latinDigits(C.target.value).replace(/[^\d.]/g, "")), b(null));
                  }}
                  className={cx(inputClass, "num")}
                />
              </Field>
              <Field label={tx("طريقة الدفع", "Method")}>
                <select value={f} onChange={(C) => m(C.target.value)} className={inputClass}>
                  {Object.entries(payMethodNames(tx)).map(([C, O]) => (
                    <option key={C} value={C}>
                      {O}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label={tx("التاريخ", "Date")}>
                <DateInput value={p} max={localDay(Date.now())} onChange={(C) => y(C)} />
              </Field>
            </div>
            <Field label={tx("رقم الحوالة أو ملاحظة", "Transfer number or note")}>
              <input value={S} maxLength={200} onChange={(C) => v(C.target.value)} className={inputClass} />
            </Field>
            {w && (
              <p role="alert" className="text-sm font-semibold text-danger">
                {w}
              </p>
            )}
            <div className="flex gap-2">
              <Button type="submit" busy={x}>
                {tx("ابعت الإشعار", "Send")}
              </Button>
              <Button variant="ghost" onClick={() => l(false)}>
                {tx("إلغاء", "Cancel")}
              </Button>
            </div>
          </form>
        )}
      </Card>
      <Card title={tx("كشف الحساب", "Statement")}>
        {o.entries.length ? (
          <ul className="divide-y divide-line">
            {o.entries.map((C) => (
              <li key={C.id} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {C.type === "charge" ? tx("مستحق", "Charge") : tx("دفعة", "Payment")}
                    {C.kind === "branch" && (
                      <span className="font-normal text-muted">
                        {" · "}
                        {tx("فرع إضافي", "Extra branch")}
                      </span>
                    )}
                    {C.kind === "plan" && C.plan !== "free" && (
                      <span className="font-normal text-muted">
                        {" · "}
                        {PLANS[C.plan].name[lang]}
                      </span>
                    )}
                  </p>
                  <p className="num text-sm text-muted">
                    {[longDate(C.at, lang), payMethodNames(tx)[C.method], C.note].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {C.status === "pending" && (
                  <span className="rounded-lg bg-alert-soft px-2 py-0.5 text-xs font-semibold text-alert">
                    {tx("ناطرة التأكيد", "Awaiting confirmation")}
                  </span>
                )}
                <Money
                  v={C.cents}
                  c="USD"
                  lang={lang}
                  className={cx("font-bold", C.type === "payment" && "text-brand-ink")}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{tx("ما في حركات بعد", "Nothing yet")}</p>
        )}
      </Card>
    </>
  );
}
