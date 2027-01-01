"use client";
import { Fragment, useState } from "react";
import { PLAN_IDS } from "../ui/PlanCards";
import { latinDigits } from "../lib/phone";
import { AdminCard, adminErrors } from "./kit";
import { Button, Field, cx, inputClass } from "../ui/basics";
import { PLANS } from "../lib/plans";

export function PlansPage({ data, act, tx, lang, say }) {
  let o = () => ({
      extra: String(data.plans.extraBranch),
      rows: Object.fromEntries(
        PLAN_IDS.map((T) => {
          let E = data.plans.plans[T];
          return [
            T,
            {
              price: String(E.yearlyUsd),
              items: E.maxItems === null ? "" : String(E.maxItems),
              langs: String(E.maxLanguages),
              photos: String(E.photos),
            },
          ];
        }),
      ),
    }),
    [s, l] = useState(o),
    [i, c] = useState(false),
    f = (T, E, v) =>
      l({
        ...s,
        rows: {
          ...s.rows,
          [T]: {
            ...s.rows[T],
            [E]: latinDigits(v).replace(/[^\d.]/g, ""),
          },
        },
      }),
    m = (T) => (T.trim() ? Number(T) : NaN),
    p = async () => {
      let T = {
        extraBranch: m(s.extra),
        plans: Object.fromEntries(
          PLAN_IDS.map((v) => [
            v,
            {
              yearlyUsd: m(s.rows[v].price),
              maxItems: s.rows[v].items ? m(s.rows[v].items) : null,
              maxLanguages: m(s.rows[v].langs),
              photos: m(s.rows[v].photos),
            },
          ]),
        ),
      };
      c(true);
      let E = await act("plans", {
        value: T,
      });
      (c(false),
        say(
          E.ok
            ? tx("انحفظت، والأسعار الجديدة ظاهرة بالموقع", "Saved. The new prices are live on the site")
            : adminErrors(tx, E.error),
          !E.ok,
        ));
    },
    x = (T, E, v, g) => (
      <Field label={T} hint={g}>
        <input
          inputMode="decimal"
          dir="ltr"
          value={E}
          onChange={(y) => v(y.target.value)}
          className={cx(inputClass, "num")}
        />
      </Field>
    );
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">{tx("الباقات", "Plans")}</h1>
      <p className="mb-5 max-w-prose leading-7 text-muted">
        {tx(
          "السعر بالدولار بالسنة. تغييره بيظهر بالموقع فوراً، وما بيأثر على اشتراكات مدفوعة من قبل. الحدود بتتغير عند كل المطاعم.",
          "Prices are USD per year. Changes show on the site right away and don't affect plans already paid. Limits change for every restaurant.",
        )}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PLAN_IDS.map((T) => (
          <AdminCard
            key={T}
            title={PLANS[T].name[lang]}
            action={
              <span className="num text-sm text-muted">
                {data.restaurants.filter((E) => E.plan === T && !E.sample).length} {tx("مطعم", "restaurants")}
              </span>
            }
          >
            <div className="space-y-3">
              {x(tx("السعر بالسنة ($)", "Price per year ($)"), s.rows[T].price, (E) => f(T, "price", E))}
              {x(
                tx("أقصى عدد أصناف", "Item limit"),
                s.rows[T].items,
                (E) => f(T, "items", E),
                tx("فاضي = بلا حد", "Empty = unlimited"),
              )}
              {x(
                tx("لغات المنيو", "Menu languages"),
                s.rows[T].langs,
                (E) => f(T, "langs", E),
                tx("من 1 لـ15", "1 to 15"),
              )}
              {x(
                tx("صور الذكاء", "AI photos"),
                s.rows[T].photos,
                (E) => f(T, "photos", E),
                tx("مرة وحدة، مش كل شهر", "Once, not monthly"),
              )}
            </div>
          </AdminCard>
        ))}
      </div>
      <div className="mt-4 max-w-xs">
        {x(tx("سعر الفرع الإضافي بالسنة ($)", "Extra branch per year ($)"), s.extra, (T) =>
          l({
            ...s,
            extra: latinDigits(T).replace(/[^\d.]/g, ""),
          }),
        )}
      </div>
      <Button className="mt-5" busy={i} onClick={p}>
        {tx("احفظ الباقات", "Save plans")}
      </Button>
    </>
  );
}
