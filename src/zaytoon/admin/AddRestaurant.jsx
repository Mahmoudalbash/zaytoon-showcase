"use client";
import { Fragment, useState } from "react";
import { localDay } from "../lib/dates";
import { PlanPicker, adminErrors, endOfDay, yearLater } from "./kit";
import { latinDigits } from "../lib/phone";
import { Button, DateInput, Field, Sheet, cx, inputClass } from "../ui/basics";
import { slugFrom } from "../lib/slug";
import { COUNTRIES } from "../lib/countries";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { PasswordField } from "../account/AuthLayout";
import { PLANS } from "../lib/plans";

export function AddRestaurant({ act, tx, lang, onClose, onDone }) {
  let [o, s] = useState({
      restaurant: "",
      slug: "",
      name: "",
      phone: "",
      email: "",
      password: "",
      price: "",
      amount: "",
    }),
    [l, i] = useState(false),
    [c, f] = useState("free"),
    [m, p] = useState("sa"),
    [x, T] = useState(() => localDay(yearLater(Date.now()))),
    [E, v] = useState(null),
    [g, y] = useState(false),
    S = (P, k) =>
      P === "phone"
        ? latinDigits(k)
        : P === "slug"
          ? k.toLowerCase().replace(/[^a-z0-9-]/g, "")
          : P === "price" || P === "amount"
            ? latinDigits(k).replace(/[^\d.]/g, "")
            : k,
    w = (P, k, $, A, R) => (
      <Field label={k} hint={R} error={E && $.includes(E) ? adminErrors(tx, E) : null}>
        <input
          dir={A ? "ltr" : undefined}
          inputMode={P === "price" || P === "amount" ? "decimal" : undefined}
          autoComplete="off"
          value={o[P]}
          onChange={(M) => {
            (P === "slug" && i(true),
              s({
                ...o,
                [P]: S(P, M.target.value),
                ...(P === "restaurant" &&
                  !l && {
                    slug: slugFrom(M.target.value),
                  }),
              }),
              v(null));
          }}
          className={cx(inputClass, A && "rtl:text-right")}
        />
      </Field>
    ),
    N = async () => {
      y(true);
      let P = c !== "free",
        k = await act("add", {
          ...o,
          country: m,
          plan: c,
          until: P ? endOfDay(x) : null,
          price: P ? Number(o.price || 0) : 0,
          amount: P ? Number(o.amount || 0) : 0,
        });
      (y(false), k.ok ? onDone(o.slug) : v(k.error ?? "network"));
    };
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("مطعم جديد", "New restaurant")}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <>
          {E && !["name", "slug", "slugtaken", "phone", "email", "taken", "password"].includes(E) && (
            <p role="alert" className="mb-3 text-sm font-semibold text-danger">
              {adminErrors(tx, E)}
            </p>
          )}
          <Button className="w-full" busy={g} onClick={N}>
            {tx("أضف المطعم", "Add restaurant")}
          </Button>
        </>
      }
    >
      <div className="space-y-4 p-5">
        {w("restaurant", tx("اسم المطعم", "Restaurant name"), ["name"])}
        {w(
          "slug",
          tx("رابط المنيو", "Menu link"),
          ["slug", "slugtaken"],
          true,
          tx("إنجليزي صغير، وما بيتغيّر بعدين", "Lowercase English, can't change later"),
        )}
        <Field label={tx("الدولة", "Country")} hint={tx("بتحدد العملة والتوقيت", "Sets the currency and time zone")}>
          <select value={m} onChange={(P) => p(P.target.value)} className={inputClass}>
            {COUNTRIES.map((P) => (
              <option key={P.id} value={P.id}>
                {P.name[lang]}
              </option>
            ))}
          </select>
        </Field>
        {w("name", tx("اسم صاحب المطعم", "Owner's name"), ["name"])}
        <PhoneField
          label={tx("واتساب المطعم", "Restaurant WhatsApp")}
          value={o.phone}
          onChange={(P) => {
            (s((k) => ({
              ...k,
              phone: P,
            })),
              v(null));
          }}
          home={m}
          lang={lang}
          wrong={lengthText(tx)}
          search={tx("دوّر على دولة", "Find a country")}
          bad={E === "phone"}
        />
        {w("email", tx("إيميل الدخول", "Sign-in email"), ["email", "taken"], true)}
        <Field
          label={tx("كلمة سر مؤقتة", "Temporary password")}
          hint={tx(
            `${8} أحرف على الأقل. صاحب المطعم بيغيّرها من حسابه`,
            `At least ${8} characters. The owner can change it`,
          )}
          error={E === "password" ? adminErrors(tx, E) : null}
        >
          <PasswordField
            tx={tx}
            autoComplete="new-password"
            value={o.password}
            onChange={(P) => {
              (s({
                ...o,
                password: P,
              }),
                v(null));
            }}
          />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("الباقة", "Plan")}</p>
          <PlanPicker
            value={c}
            onPick={(P) => {
              (f(P),
                s({
                  ...o,
                  price: P === "free" ? "" : String(PLANS[P].yearlyUsd),
                }));
            }}
            lang={lang}
            label={tx("الباقة", "Plan")}
          />
        </div>
        {c !== "free" && (
          <>
            <Field label={tx("بتنتهي بتاريخ", "Ends on")}>
              <DateInput value={x} onChange={(P) => T(P)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              {w("price", tx("السعر المتفق ($)", "Agreed price ($)"), [], true)}
              {w("amount", tx("دفع هلق ($)", "Paid now ($)"), [], true, tx("فاضي = لسا ما دفع", "Empty = nothing yet"))}
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
