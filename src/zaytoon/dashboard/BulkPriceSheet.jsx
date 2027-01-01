"use client";
import { Fragment, useState } from "react";
import { NumberInput, Segments, SwitchRow, saveErrors, useDash } from "./kit";
import { validChange } from "../lib/social";
import { bulkPrice, roundingSteps } from "../lib/prices";
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from "../ui/icons";
import { staffActions } from "../data/hooks";
import { Button, Field, Money, Sheet, cx, inputClass } from "../ui/basics";
import { CURRENCIES, formatMoney, toMinor } from "../lib/money";
import { ItemPhoto } from "../ui/foodArt";

export function BulkPriceSheet({ start, onClose }) {
  let { db, lang, tx, toast } = useDash(),
    i = db.restaurant.currency,
    [l, u] = useState(start),
    [c, f] = useState("up"),
    [m, p] = useState("percent"),
    [y, S] = useState(),
    [v, w] = useState(0),
    [b, x] = useState(true),
    [k, I] = useState(null),
    E = {
      mode: m,
      value: (y ?? 0) * (c === "up" ? 1 : -1),
      round: v,
      extras: m === "percent" && b,
    },
    z = validChange(E, i),
    C = (Q) => Q.name[lang] || Q.name.ar,
    O = db.categories
      .map((Q) => ({
        x: Q,
        items: db.items.filter((K) => K.categoryId === Q.id),
      }))
      .filter((Q) => Q.items.length),
    T = new Map(z ? db.items.filter((Q) => l.includes(Q.id)).map((Q) => [Q.id, bulkPrice(Q, E, i)]) : []),
    A = [...T.values()].filter((Q) => Q === null).length,
    B = (Q, K) => {
      (u((q) => (K ? [...new Set([...q, ...Q])] : q.filter((P) => !Q.includes(P)))), I(null));
    },
    M = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon,
    R = () => {
      let Q = {
          items: db.items,
          categories: db.categories,
        },
        K = staffActions.bulkPrice(l, E);
      if (!K.ok) return I(saveErrors(tx, K.error));
      (onClose(),
        toast(tx(`تغيّر سعر ${l.length} صنف`, `${l.length} prices updated`), {
          undo: () => staffActions.restoreMenu(Q),
        }));
    },
    V = "size-5 shrink-0 accent-[var(--brand)]";
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("عدّل الأسعار سوا", "Change prices together")}
      closeLabel={tx("إغلاق", "Close")}
      variant="wide"
      footer={
        <>
          {(k || A > 0) && (
            <p role="alert" className="mb-3 text-sm font-semibold text-danger">
              {k ??
                tx(
                  `${A} صنف بيصير سعره صفر أو أقل. خفّف المبلغ أو شيلهم من القائمة`,
                  `${A} items would drop to zero or less. Lower the amount or untick them`,
                )}
            </p>
          )}
          <Button className="w-full" disabled={!z || !l.length || A > 0} onClick={R}>
            {l.length
              ? z
                ? tx(`احفظ ${l.length} سعر جديد`, `Save ${l.length} new prices`)
                : tx("اكتب قديش التغيير", "Enter the change")
              : tx("اختر الأصناف", "Choose items")}
          </Button>
        </>
      }
    >
      <div className="grid items-start gap-5 p-4 sm:p-5 md:grid-cols-[17rem_1fr]">
        <div className="space-y-4 md:sticky md:top-0">
          <Segments
            label={tx("رفع أو تخفيض", "Raise or lower")}
            value={c}
            onChange={f}
            options={[
              {
                id: "up",
                label: (
                  <>
                    <ArrowUpIcon size={17} /> {tx("ارفع", "Raise")}
                  </>
                ),
              },
              {
                id: "down",
                label: (
                  <>
                    <ArrowDownIcon size={17} /> {tx("خفّض", "Lower")}
                  </>
                ),
              },
            ]}
          />
          <Segments
            label={tx("طريقة الحساب", "How")}
            value={m}
            onChange={p}
            options={[
              {
                id: "percent",
                label: tx("نسبة %", "Percent %"),
              },
              {
                id: "amount",
                label: tx("مبلغ", "Amount"),
              },
            ]}
          />
          <Field
            label={
              m === "percent"
                ? tx("كم بالمية؟", "How many percent?")
                : `${tx("كم المبلغ؟", "How much?")} (${CURRENCIES[i].symbol[lang]})`
            }
          >
            <NumberInput
              value={y}
              placeholder="0"
              onChange={(Q) => {
                (S(Q), I(null));
              }}
              className="text-lg! font-bold"
            />
          </Field>
          <Field label={tx("قرّب السعر", "Round prices")}>
            <select value={v} onChange={(Q) => w(Number(Q.target.value))} className={inputClass}>
              <option value={0}>{tx("بلا تقريب", "No rounding")}</option>
              {roundingSteps(i).map((Q) => (
                <option key={Q} value={Q}>
                  {tx("لأقرب", "To the nearest")} {formatMoney(toMinor(Q, i), i, lang)}
                </option>
              ))}
            </select>
          </Field>
          {m === "percent" && (
            <SwitchRow
              checked={b}
              onChange={x}
              label={tx("مع الأحجام والإضافات", "Include sizes and extras")}
              hint={tx("نفس النسبة على زيادة كل حجم وإضافة", "The same percent on each size and extra")}
            />
          )}
          <p className="text-sm leading-6 text-muted">
            {tx(
              "الطلبات القديمة ما بتتغيّر، وفيك تتراجع بعد الحفظ.",
              "Past orders don't change, and you can undo after saving.",
            )}
          </p>
        </div>
        <div className="min-w-0">
          <label className="mb-3 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-brand-soft px-3.5 font-semibold text-brand-ink">
            <input
              type="checkbox"
              className={V}
              checked={l.length === db.items.length}
              onChange={(Q) =>
                B(
                  db.items.map((K) => K.id),
                  Q.target.checked,
                )
              }
            />
            <span className="flex-1">{tx("كل الأصناف", "All items")}</span>
            <span className="num text-sm">
              {l.length}/{db.items.length}
            </span>
          </label>
          <div className="space-y-3">
            {O.map(({ x: Q, items }) => {
              let q = items.filter((P) => l.includes(P.id)).length;
              return (
                <section key={Q.id} className="overflow-hidden rounded-2xl border border-line">
                  <label className="flex min-h-12 cursor-pointer items-center gap-3 border-b border-line bg-surface-2 px-3.5 font-semibold">
                    <input
                      type="checkbox"
                      className={V}
                      checked={q === items.length}
                      ref={(P) => {
                        P && (P.indeterminate = q > 0 && q < items.length);
                      }}
                      onChange={(P) =>
                        B(
                          items.map((se) => se.id),
                          P.target.checked,
                        )
                      }
                    />
                    <span className="flex-1">{C(Q)}</span>
                    <span className="num text-sm text-muted">
                      {q}/{items.length}
                    </span>
                  </label>
                  <ul className="divide-y divide-line">
                    {items.map((P) => {
                      let se = T.get(P.id);
                      return (
                        <li key={P.id}>
                          <label className="flex min-h-14 cursor-pointer items-center gap-3 px-3.5 py-1.5">
                            <input
                              type="checkbox"
                              className={V}
                              checked={l.includes(P.id)}
                              onChange={(de) => B([P.id], de.target.checked)}
                            />
                            <ItemPhoto item={P} className="size-10 shrink-0 rounded-lg max-sm:hidden" />
                            <span className="min-w-0 flex-1 text-sm font-medium leading-5">{C(P)}</span>
                            <span className="flex shrink-0 items-center gap-1.5 text-sm">
                              <Money
                                v={toMinor(P.price, i)}
                                c={i}
                                lang={lang}
                                className={cx(se !== undefined ? "text-muted" : "font-semibold")}
                              />
                              {se !== undefined && (
                                <>
                                  <M size={14} className="text-muted" />
                                  {se ? (
                                    <Money
                                      v={toMinor(se.price, i)}
                                      c={i}
                                      lang={lang}
                                      className="font-bold text-brand-ink"
                                    />
                                  ) : (
                                    <b className="text-danger">{tx("ما بيصير", "Too low")}</b>
                                  )}
                                </>
                              )}
                            </span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </Sheet>
  );
}
