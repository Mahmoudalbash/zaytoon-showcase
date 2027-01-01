"use client";
import { Fragment } from "react";
import { Card, SwitchRow, useDash } from "./kit";
import { PLANS } from "../lib/plans";
import { LANGUAGES, languageOf, menuLanguages } from "../lib/languages";
import { Field, Money, cx, inputClass } from "../ui/basics";
import { CURRENCIES, toMinor } from "../lib/money";
import { CheckIcon, InfoIcon } from "../ui/icons";

export function OrderingTab({ value, set }) {
  let { db, tx, lang } = useDash(),
    o = db.restaurant.currency,
    i = db.items[0],
    l = PLANS[db.restaurant.plan].maxLanguages,
    u = menuLanguages({
      languages: value.languages,
      plan: db.restaurant.plan,
    }),
    c = (f) => {
      let m = LANGUAGES.map((p) => p.code).filter((p) => p !== "ar" && (p === f ? !u.includes(p) : u.includes(p)));
      set({
        languages: {
          ...value.languages,
          enabled: m,
          default: m.includes(value.languages.default) ? value.languages.default : "ar",
        },
      });
    };
  return (
    <>
      <Card
        title={tx("عملة المطعم", "Restaurant currency")}
        text={tx(
          "إعداد واحد لكل المبالغ: المنيو، الكاشير، الرسائل والإحصائيات",
          "One setting for every amount: menu, cashier, messages and statistics",
        )}
      >
        <select
          aria-label={tx("العملة", "Currency")}
          value={value.currency}
          onChange={(f) =>
            set({
              currency: f.target.value,
            })
          }
          className={inputClass}
        >
          {Object.entries(CURRENCIES).map(([f, m]) => (
            <option key={f} value={f}>
              {m.name[lang]}
              {" ("}
              {m.symbol[lang]})
            </option>
          ))}
        </select>
        {value.currency !== o && i && (
          <p role="status" className="mt-3 flex gap-2 rounded-xl bg-alert-soft p-3 text-sm leading-6 text-alert">
            <InfoIcon size={18} className="mt-0.5 shrink-0" />
            <span>
              {tx("ما منحوّل الأسعار. الرقم بيضل نفسه:", "We don't convert prices. The number stays the same:")}{" "}
              <Money v={toMinor(i.price, o)} c={o} lang={lang} /> {tx("بيصير", "becomes")}{" "}
              <Money v={toMinor(i.price, value.currency)} c={value.currency} lang={lang} />
              {". "}
              {tx("الطلبات القديمة بتضل بعملتها.", "Past orders keep their currency.")}
            </span>
          </p>
        )}
      </Card>
      <Card
        title={tx("لغات المنيو", "Menu languages")}
        text={
          l > 1
            ? tx(
                `مختار ${u.length} من ${l}. اللغة المطفية بتختفي من عند الزبون، وترجماتها بتضل محفوظة.`,
                `${u.length} of ${l} selected. Turning a language off hides it from customers and keeps its translations.`,
              )
            : tx(
                "الباقة المجانية لغة وحدة. باقي اللغات من البرونزية.",
                "The Free plan has one language. More start with Bronze.",
              )
        }
      >
        <ul className="grid gap-2 sm:grid-cols-2">
          {LANGUAGES.map((f) => {
            let m = u.includes(f.code);
            return (
              <li key={f.code}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={m}
                  disabled={f.code === "ar" || (!m && u.length >= l)}
                  onClick={() => c(f.code)}
                  className={cx(
                    "flex min-h-12 w-full items-center gap-3 rounded-xl border px-3.5 py-1.5 text-start transition",
                    m ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2 disabled:opacity-50",
                  )}
                >
                  <span
                    className={cx(
                      "grid size-6 shrink-0 place-items-center rounded-md border",
                      m ? "border-brand bg-brand text-on-brand" : "border-muted/50",
                    )}
                  >
                    {m && <CheckIcon size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <bdi className="block font-semibold" lang={f.html ?? f.code}>
                      {f.native}
                    </bdi>
                    <span className="block text-xs text-muted">
                      {f[lang]}
                      {f.code === "ar" && ` · ${tx("أساسية", "always on")}`}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {u.length > 1 && (
          <div className="mt-3">
            <SwitchRow
              checked={value.languages.hideIncomplete}
              onChange={(f) =>
                set({
                  languages: {
                    ...value.languages,
                    hideIncomplete: f,
                  },
                })
              }
              label={tx("أخفي اللغة لحين ما تكتمل ترجمتها", "Hide a language until it's fully translated")}
            />
            <div className="pt-3">
              <Field label={tx("اللغة اللي بيفتح عليها المنيو", "Default language")}>
                <select
                  value={u.includes(value.languages.default) ? value.languages.default : "ar"}
                  onChange={(f) =>
                    set({
                      languages: {
                        ...value.languages,
                        default: f.target.value,
                      },
                    })
                  }
                  className={inputClass}
                >
                  {u.map((f) => (
                    <option key={f} value={f}>
                      {languageOf(f).native}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}
