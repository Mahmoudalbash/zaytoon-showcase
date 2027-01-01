"use client";
import { Fragment, useState } from "react";
import { Card, PlanGate, SwitchRow, useDash } from "./kit";
import { CURRENCIES, MAIN_CURRENCIES } from "../lib/money";
import { AccountTab } from "./AccountTab";
import { PayCompanies } from "./PayCompanies";
import { InfoIcon } from "../ui/icons";
import { PAY_METHODS } from "../lib/payment";
import { useSession } from "../ui/preferences";
import { account, accountErrors, useMe } from "../data/account";
import { Button, Field, cx, inputClass } from "../ui/basics";
import { PasswordField } from "../account/AuthLayout";

export function PaymentRules({ value, set }) {
  let { db, tx, lang } = useDash(),
    o = value.payment,
    i = (c) =>
      set({
        payment: {
          ...o,
          ...c,
        },
      }),
    l = MAIN_CURRENCIES.includes(value.currency),
    u = db.billing?.gateway;
  return (
    <>
      {!db.billing?.locked && <PayCompanies value={o.company ?? null} onPick={(c) => i({ company: c })} />}
      {!db.billing?.locked && (u || o.company === "moyasar") && <AccountTab />}
      {(u || o.company === "moyasar" || db.billing?.locked) && (
      <Card
        title={tx("الدفع عند الزبون", "What customers see")}
        text={tx(
          "الزبون بيدفع من المنيو، والطلب ما بيوصلك إلا بعد ما ينجح الدفع.",
          "Customers pay from the menu, and the order reaches you only after payment succeeds.",
        )}
      >
        <PlanGate feature="onlinePayment">
          {!l && (
            <p role="status" className="mb-3 flex gap-2 rounded-xl bg-alert-soft p-3 text-sm leading-6 text-alert">
              <InfoIcon size={18} className="mt-0.5 shrink-0" />{" "}
              {tx(
                `ميسر ما بتقبل ${CURRENCIES[value.currency].name.ar}، فالزر مخفي من عند الزبون.`,
                `Moyasar doesn't accept ${CURRENCIES[value.currency].name.en}, so customers don't see the option.`,
              )}
            </p>
          )}
          {l && value.currency !== MAIN_CURRENCIES[0] && (
            <p role="status" className="mb-3 flex gap-2 rounded-xl bg-alert-soft p-3 text-sm leading-6 text-alert">
              <InfoIcon size={18} className="mt-0.5 shrink-0" />{" "}
              {tx(
                "هالعملة لازم ميسر تفعّلها لحسابك. تواصل معهم قبل ما تشغّل الدفع.",
                "Moyasar must enable this currency on your account first.",
              )}
            </p>
          )}
          <SwitchRow
            checked={o.enabled}
            onChange={(c) =>
              i({
                enabled: c,
              })
            }
            label={tx("اقبل الدفع الإلكتروني", "Accept online payment")}
          />
          {o.enabled && (
            <div className="mt-3 divide-y divide-line border-t border-line">
              {!u &&
                PAY_METHODS.map((c) => (
                  <SwitchRow
                    key={c.id}
                    checked={o.methods[c.id]}
                    onChange={(f) =>
                      i({
                        methods: {
                          ...o.methods,
                          [c.id]: f,
                        },
                      })
                    }
                    label={c[lang]}
                  />
                ))}
              <SwitchRow
                checked={o.later}
                onChange={(c) =>
                  i({
                    later: c,
                  })
                }
                label={tx("خلّي الدفع عند الاستلام متاح كمان", "Also allow paying on receipt")}
                hint={tx(
                  "إذا طفيته، ما بيوصلك إلا طلبات مدفوعة. الطلب اليدوي من الكاشير ما بيتأثر",
                  "When off you only get paid orders. Manual cashier orders aren't affected",
                )}
              />
            </div>
          )}
          {u && (
            <p className="mt-3 text-sm leading-6 text-muted">
              {tx(
                "طرق الدفع (مدى، فيزا، Apple Pay) بتتحدد من حسابك بميسر.",
                "Payment methods (mada, Visa, Apple Pay) are set in your Moyasar account.",
              )}
            </p>
          )}
        </PlanGate>
      </Card>
      )}
    </>
  );
}

export function PaymentTab() {
  let { tx, toast } = useDash(),
    [a, n] = useSession(),
    r = useMe(),
    [o, i] = useState(a?.name ?? ""),
    [l, u] = useState(null),
    c = l ?? r.email,
    [f, m] = useState(""),
    [p, y] = useState(""),
    [S, v] = useState(null),
    [w, b] = useState(false),
    x = async () => {
      if (!o.trim()) return v("name");
      b(true);
      let k = await account.saveOwn({
        name: o,
        email: c,
        password: p,
        current: f,
      });
      if ((b(false), !k.ok)) return v(k.error);
      (n({
        ...a,
        name: o.trim(),
      }),
        r.reload(),
        m(""),
        y(""),
        toast(tx("انحفظ حسابك", "Account saved")));
    };
  return a?.acting ? (
    <Card title={tx("حساب الدخول", "Sign-in details")}>
      <p className="leading-7 text-muted">
        {tx(
          "إنت داخل كفريق زيتون. كلمة سر المالك بتتغير من لوحة الأدمن.",
          "You're here as the Zaytoon team. Change the owner's password from the admin panel.",
        )}
      </p>
    </Card>
  ) : (
    <Card
      title={tx("حساب الدخول", "Sign-in details")}
      text={tx(
        "هاد حسابك كصاحب مطعم. حسابات الكاشير بصفحتهم.",
        "This is your owner account. Cashier accounts have their own page.",
      )}
    >
      <form
        className="max-w-md space-y-5"
        onSubmit={(k) => {
          (k.preventDefault(), x());
        }}
      >
        <Field label={tx("اسمك", "Your name")} error={S === "name" ? tx("اكتب اسمك", "Enter your name") : null}>
          <input
            value={o}
            autoComplete="name"
            onChange={(k) => {
              (i(k.target.value), v(null));
            }}
            className={inputClass}
          />
        </Field>
        <Field label={tx("الإيميل", "Email")} error={S === "email" || S === "taken" ? accountErrors(tx, S) : null}>
          <input
            type="email"
            dir="ltr"
            autoComplete="username"
            value={c}
            onChange={(k) => {
              (u(k.target.value), v(null));
            }}
            className={cx(inputClass, "rtl:text-right")}
          />
        </Field>
        <Field
          label={tx(
            "كلمة سر جديدة (اتركها فاضية إذا ما بدك تغيّرها)",
            "New password (leave empty to keep the current one)",
          )}
          error={S === "password" ? accountErrors(tx, S) : null}
        >
          <PasswordField
            tx={tx}
            autoComplete="new-password"
            value={p}
            onChange={(k) => {
              (y(k), v(null));
            }}
          />
        </Field>
        <Field
          label={tx("كلمة السر الحالية", "Current password")}
          hint={tx("لنتأكد إنه إنت", "So we know it's you")}
          error={
            S === "wrong"
              ? tx("كلمة السر الحالية غلط", "The current password is wrong")
              : S && !["name", "email", "taken", "password"].includes(S)
                ? accountErrors(tx, S)
                : null
          }
        >
          <PasswordField
            tx={tx}
            autoComplete="current-password"
            value={f}
            onChange={(k) => {
              (m(k), v(null));
            }}
          />
        </Field>
        <Button type="submit" busy={w} disabled={!f}>
          {tx("احفظ حسابي", "Save my account")}
        </Button>
      </form>
    </Card>
  );
}

export function TestTag() {
  let { tx } = useDash();
  return (
    <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted">
      {tx("مش مربوط بعد", "Not connected yet")}
    </span>
  );
}
