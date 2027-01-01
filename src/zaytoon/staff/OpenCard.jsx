"use client";
import { Fragment, useState } from "react";
import { staffActions, useStaffDb } from "../data/hooks";
import { COUNTRIES, countryOf } from "../lib/countries";
import { Button, Field, inputClass } from "../ui/basics";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { ConsentBox } from "../menu/Loyalty";
import { staffError } from "./errors";

export function OpenCard({ tx, phone, name, onDone }) {
  let [r, o] = useState(phone ?? ""),
    [i, l] = useState(name ?? ""),
    [u, c] = useState(""),
    [f, m] = useState(false),
    [p, y] = useState(null),
    [S, v] = useState(false),
    w = useStaffDb(),
    b = w ? countryOf(w.restaurant) : COUNTRIES[0],
    x = async () => {
      v(true);
      let k = await staffActions.joinLoyalty({
        phone: r,
        pin: u,
        name: i,
        consent: f,
      });
      if ((v(false), !k.ok)) return y(k.error);
      onDone(k.value.name || k.value.phone);
    };
  return (
    <form
      className="space-y-4"
      onSubmit={(k) => {
        (k.preventDefault(), x());
      }}
    >
      {!phone && (
        <>
          <Field label={tx("الاسم", "Name")}>
            <input value={i} onChange={(k) => l(k.target.value)} className={inputClass} />
          </Field>
          <PhoneField
            label={tx("رقم الجوال", "Phone")}
            value={r}
            onChange={(k) => {
              (o(k), y(null));
            }}
            home={b.id}
            lang={tx("ar", "en")}
            search={tx("دوّر على دولة", "Find a country")}
            wrong={lengthText(tx)}
            bad={p === "phone"}
          />
        </>
      )}
      <ConsentBox
        label={tx("خلّي الزبون يختار رمز من 4 أرقام", "Let the customer choose a 4-digit PIN")}
        value={u}
        onChange={(k) => {
          (c(k), y(null));
        }}
      />
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={f}
          onChange={(k) => {
            (m(k.target.checked), y(null));
          }}
          className="size-5 shrink-0 accent-[var(--brand)]"
        />{" "}
        {tx("الزبون وافق نحفظ رقمه لبرنامج الولاء", "The customer agreed to us keeping their number for loyalty")}
      </label>
      {p && (
        <p role="alert" className="text-sm text-danger">
          {staffError(tx, p)}
        </p>
      )}
      <Button type="submit" busy={S}>
        {tx("سجّله", "Add")}
      </Button>
    </form>
  );
}
