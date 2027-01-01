"use client";
import { Fragment, useState } from "react";
import { customerText, errorKey } from "../texts/customer";
import { defaultLine, isAvailable, orderTotals, priceLine } from "../lib/cart";
import { deliveryQuote, pricedByDistance } from "../lib/distance";
import { latinDigits } from "../lib/phone";
import { staffActions } from "../data/hooks";
import { Button, Field, IconButton, Money, Sheet, Stepper, cx, inputClass } from "../ui/basics";
import { SearchIcon, TrashIcon } from "../ui/icons";
import { ItemPhoto } from "../ui/foodArt";
import { toMinor } from "../lib/money";
import { LineDetails, TYPE_ICONS, Totals } from "../ui/orderParts";
import { TYPE_NAMES } from "../lib/orderTexts";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { countryOf } from "../lib/countries";
import { SchedulePicker } from "../menu/SchedulePicker";
import { ItemSheet } from "../menu/ItemSheet";

export function NewOrderSheet({ db, now, lang, tx, by, onClose, onCreated }) {
  let i = customerText(lang),
    s = db.restaurant,
    f = s.currency,
    [m, h] = useState([]),
    [b, x] = useState(""),
    [C, I] = useState(null),
    [E, S] = useState(s.orderTypes.pickup ? "pickup" : s.orderTypes.dine_in ? "dine_in" : "delivery"),
    [L, _] = useState({
      table: "",
      name: "",
      phone: "",
      address: "",
      note: "",
    }),
    [v, N] = useState(null),
    [U, B] = useState(false),
    [z, te] = useState(),
    Q = m.map((P) => priceLine(P, db, f)),
    de = E === "delivery" && pricedByDistance(s),
    [xe, ya] = useState(""),
    Xe = xe && Number.isFinite(Number(xe)) ? Number(xe) : undefined,
    ce =
      E === "delivery"
        ? deliveryQuote(s, {
            km: Xe,
          })
        : null,
    Pe = orderTotals(
      Q.filter((P) => P !== null),
      s,
      E,
      null,
      ce ? (ce.ok ? ce.fee : 0) : undefined,
    ),
    ge = db.items.filter(
      (P) => isAvailable(P, db.items) && `${P.name.ar} ${P.name.en}`.toLowerCase().includes(b.trim().toLowerCase()),
    ),
    Ee = (P) => (oe) => {
      (_((Qe) => ({
        ...Qe,
        [P]: P === "table" ? latinDigits(oe.target.value) : oe.target.value,
      })),
        N(null));
    },
    Me = (P) => (v === P ? i(errorKey(P)) : null);
  async function X() {
    B(true);
    let P = await staffActions.placeOrder({
      type: E,
      ...L,
      km: Xe,
      table: Number(L.table) || undefined,
      lines: m,
      scheduledFor: E === "dine_in" ? undefined : z,
      source: "manual",
      lang: lang,
    });
    (B(false), P.ok ? onCreated(P.value) : N(P.error));
  }
  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={tx("طلب جديد يدوي", "New manual order")}
        closeLabel={tx("إغلاق", "Close")}
        variant="wide"
        footer={
          <>
            {v && !["table", "name", "phone", "address"].includes(v) && (
              <p role="alert" className="mb-3 text-sm font-semibold text-danger">
                {v === "location"
                  ? tx("اكتب كم كيلو بيبعد الزبون", "Enter how many km away the customer is")
                  : i(errorKey(v))}
              </p>
            )}
            <Button
              className="min-h-14 w-full justify-between text-base"
              busy={U}
              disabled={!m.length || Q.includes(null)}
              onClick={X}
            >
              <span>{tx("أضف الطلب", "Create order")}</span>
              <Money v={Pe.total} c={f} lang={lang} className="font-bold" />
            </Button>
          </>
        }
      >
        <div className="grid gap-5 p-5 md:grid-cols-2">
          <section>
            <label className="relative mb-3 block">
              <SearchIcon size={18} className="absolute start-3.5 top-3 text-muted" />
              <input
                type="search"
                value={b}
                onChange={(P) => x(P.target.value)}
                placeholder={i("search")}
                aria-label={i("search")}
                className={cx(inputClass, "ps-10")}
              />
            </label>
            <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto md:max-h-[52dvh]">
              {ge.map((P) => (
                <button
                  key={P.id}
                  type="button"
                  onClick={() =>
                    P.options?.length || P.combo?.length
                      ? I(P)
                      : h((oe) => {
                          let Qe = oe.findIndex(
                            (Z) => Z.itemId === P.id && !Z.extras.length && !Z.without.length && !Z.note,
                          );
                          return Qe < 0
                            ? [...oe, defaultLine(P, db.items)]
                            : oe.map((Z, ve) =>
                                ve === Qe
                                  ? {
                                      ...Z,
                                      qty: Z.qty + 1,
                                    }
                                  : Z,
                              );
                        })
                  }
                  className="flex min-h-14 items-center gap-2.5 rounded-xl border border-line p-2 text-start transition hover:border-brand active:scale-[.98]"
                >
                  <ItemPhoto item={P} className="size-10 shrink-0 rounded-lg" />
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-semibold leading-5">{P.name[lang]}</span>
                    <Money v={toMinor(P.price, f)} c={f} lang={lang} className="text-xs text-muted" />
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section className="space-y-4">
            {!m.length && (
              <p className="rounded-xl bg-surface-2 p-4 text-sm text-muted">
                {tx("اضغط على الأصناف لتضيفها للطلب", "Tap items to add them to the order")}
              </p>
            )}
            {m.length > 0 && (
              <ul className="divide-y divide-line">
                {m.map((P, oe) => {
                  let Qe = Q[oe];
                  return (
                    <li key={oe} className="py-2.5 first:pt-0">
                      <div className="flex items-center gap-2">
                        <p className="flex-1 text-sm font-semibold">{Qe?.name[lang] ?? i("soldOut")}</p>
                        <Stepper
                          small
                          value={P.qty}
                          label={i("quantity")}
                          onChange={(Z) =>
                            h((ve) =>
                              ve.map((ie, M) =>
                                M === oe
                                  ? {
                                      ...ie,
                                      qty: Z,
                                    }
                                  : ie,
                              ),
                            )
                          }
                        />
                        <IconButton label={i("remove")} onClick={() => h((Z) => Z.filter((ve, ie) => ie !== oe))}>
                          <TrashIcon size={17} />
                        </IconButton>
                      </div>
                      {Qe && <LineDetails line={Qe} lang={lang} />}
                    </li>
                  );
                })}
              </ul>
            )}
            <div role="radiogroup" className="grid grid-cols-3 gap-2">
              {["pickup", "dine_in", "delivery"]
                .filter((P) => s.orderTypes[P])
                .map((P) => {
                  let Oe = TYPE_ICONS[P];
                  return (
                    <button
                      key={P}
                      type="button"
                      role="radio"
                      aria-checked={E === P}
                      onClick={() => S(P)}
                      className={cx(
                        "flex min-h-12 items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold",
                        E === P ? "border-brand bg-brand-soft text-brand-ink" : "border-line text-muted",
                      )}
                    >
                      <Oe size={17} /> {TYPE_NAMES[P][lang]}
                    </button>
                  );
                })}
            </div>
            {E === "dine_in" ? (
              <Field label={i("tableNo")} error={Me("table")}>
                <input
                  inputMode="numeric"
                  value={L.table}
                  onChange={Ee("table")}
                  className={cx(inputClass, "num max-w-28 text-center font-bold")}
                />
              </Field>
            ) : (
              <div className="grid gap-4">
                <Field label={`${i("name")}${E === "pickup" ? ` (${i("optional")})` : ""}`} error={Me("name")}>
                  <input value={L.name} onChange={Ee("name")} className={inputClass} />
                </Field>
                <PhoneField
                  label={i(E === "pickup" ? "phoneTable" : "phone")}
                  value={L.phone}
                  onChange={(P) => {
                    (_((oe) => ({
                      ...oe,
                      phone: P,
                    })),
                      N(null));
                  }}
                  home={countryOf(s).id}
                  local
                  lang={lang}
                  search={tx("دوّر على دولة", "Find a country")}
                  wrong={lengthText(tx)}
                  bad={v === "phone"}
                  optional={E === "pickup"}
                />
              </div>
            )}
            {E === "delivery" && (
              <Field label={i("address")} error={Me("address")}>
                <input value={L.address} onChange={Ee("address")} className={inputClass} />
              </Field>
            )}
            {de && (
              <Field
                label={tx("كم كيلو بيبعد عن المطعم؟", "How many km from the restaurant?")}
                error={
                  ce && !ce.ok && ce.error === "far" ? tx("أبعد من حد التوصيل", "Beyond the delivery limit") : null
                }
              >
                <span className="flex items-center gap-3">
                  <input
                    inputMode="decimal"
                    dir="ltr"
                    value={xe}
                    onChange={(P) => {
                      (ya(latinDigits(P.target.value).replace(/[^\d.]/g, "")), N(null));
                    }}
                    className={cx(inputClass, "num max-w-28 text-center font-bold")}
                  />
                  {ce?.ok && (
                    <span className="text-sm font-semibold text-brand-ink">
                      {tx("التوصيل", "Delivery")} <Money v={toMinor(ce.fee, f)} c={f} lang={lang} />
                    </span>
                  )}
                </span>
              </Field>
            )}
            {E !== "dine_in" && (
              <SchedulePicker
                db={db}
                now={now}
                type={E}
                lang={lang}
                value={z}
                onChange={(P) => {
                  (te(P), N(null));
                }}
              />
            )}
            <Field label={i("orderNote")}>
              <input value={L.note} onChange={Ee("note")} className={inputClass} />
            </Field>
            {m.length > 0 && <Totals totals={Pe} c={f} lang={lang} pendingFee={de && !ce?.ok} />}
          </section>
        </div>
      </Sheet>
      <ItemSheet
        item={C}
        db={db}
        lang={lang}
        canOrder
        onClose={() => I(null)}
        onSubmit={(P) => {
          (h((oe) => [...oe, P]), I(null));
        }}
      />
    </>
  );
}
