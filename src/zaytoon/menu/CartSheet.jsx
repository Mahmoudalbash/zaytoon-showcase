"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { customerText, errorKey } from "../texts/customer";
import { usePref } from "../ui/preferences";
import { newId } from "../lib/menuApp";
import { canPayLater, canPayOnline } from "../lib/payment";
import { countryOf } from "../lib/countries";
import { latinDigits, normalizePhone } from "../lib/phone";
import { planHas } from "../lib/plans";
import { suggestions } from "../lib/cart";
import { isRtl, pickText } from "../lib/languages";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgePercentIcon,
  CreditCardIcon,
  GiftIcon,
  HandCoinsIcon,
  PlusIcon,
  TrashIcon,
} from "../ui/icons";
import { menuActions } from "../data/hooks";
import { payments } from "../data/pay";
import { Button, EmptyState, Field, IconButton, Money, Sheet, Stepper, cx, inputClass } from "../ui/basics";
import { FoodArt, ItemPhoto } from "../ui/foodArt";
import { fill, typeName } from "../lib/orderTexts";
import { formatMoney, toMinor } from "../lib/money";
import { LineDetails, TYPE_ICONS, Totals } from "../ui/orderParts";
import { byId } from "../lib/orders";
import { PhoneField } from "../ui/PhoneField";
import { LocationPicker } from "./LocationPicker";
import { SchedulePicker } from "./SchedulePicker";
import { loyaltyOn } from "../lib/loyalty";
import { LoyaltyCard, loyaltyBalanceText } from "./Loyalty";

export function CartSheet({ open, onClose, db, now, cart, lang, table, isOpen, attribution, onEdit, onPick, onTrack }) {
  let p = customerText(lang),
    y = useRouter(),
    S = db.restaurant,
    v = S.currency,
    [w, b] = useState("cart"),
    [x, k] = usePref(`zaytoon-customer-${S.slug}`, null),
    [I, E] = useState(NO_CUSTOMER),
    [z, C] = useState(""),
    [O, T] = useState(""),
    [A, B] = useState(),
    [M, R] = useState(null),
    V = M ?? x !== null,
    [, Q] = usePref(`zaytoon-last-order-${S.slug}`, null),
    [K, q] = useState(""),
    [P, se] = useState(null),
    de = useRef(newId()),
    [Le, Ge] = useState(false),
    [st, Ae] = useState("later"),
    lt = canPayOnline(S),
    ne = lt ? (canPayLater(S) ? st : "online") : "later",
    Y = countryOf(S),
    Me = normalizePhone(I.phone, Y.dial),
    [Z, ye] = useState(null);
  (useEffect(() => {
    x && (E(x), x.location && cart.setLocation(x.location));
  }, [x]),
    useEffect(() => {
      open || (b("cart"), se(null));
    }, [open]));
  let { type } = cart,
    nt = cart.needsLocation && !cart.quote?.ok,
    vt = planHas(S.plan, "upsell")
      ? suggestions(
          cart.priced.map((he) => he.sel),
          db,
        )
      : [],
    _e2 = isRtl(lang) ? ArrowRightIcon : ArrowLeftIcon,
    J = type !== "dine_in" || (cart.coupon && cart.coupon.kind !== "tracking" && !cart.couponProblem),
    Ze = (he) => {
      (E((ha) => ({
        ...ha,
        ...he,
      })),
        he.phone !== undefined && cart.setRewardPin(null),
        se(null));
    },
    $r = (...he) => (P && P !== "network" && he.includes(P) ? p(errorKey(P)) : null);
  async function ue() {
    if ((J || I.phone) && !Me) return se(type !== "dine_in" && !I.name.trim() ? "name" : "phone");
    if (cart.needsLocation && !cart.location) return se("location");
    if (cart.quote && !cart.quote.ok) return se(cart.quote.error);
    Ge(true);
    let he = await menuActions(S.slug).placeOrder(
      {
        expected: nt ? undefined : (Z ?? cart.totals.total),
        type: type,
        table: table ?? (Number(latinDigits(z)) || undefined),
        name: I.name,
        phone: I.phone,
        address: I.address,
        location: cart.location ?? undefined,
        note: O,
        scheduledFor: type === "dine_in" ? undefined : A,
        lines: cart.priced.map(({ sel: { key, ...rn } }) => rn),
        couponCode: cart.couponProblem ? undefined : (cart.couponCode ?? undefined),
        source: table && attribution.source === "direct" ? "qr" : attribution.source,
        ad: attribution.ad,
        lang: lang,
        pay: ne,
        rewardPin: cart.rewardPin && cart.rewardValue > 0 ? cart.rewardPin : undefined,
      },
      de.current,
    );
    if (((he.ok || he.error !== "network") && (de.current = newId()), !he.ok))
      return (Ge(false), ye("total" in he ? he.total : null), se(he.error));
    if (
      (ye(null),
      (type !== "dine_in" || I.phone) &&
        k(
          V
            ? {
                ...I,
                phone: he.value.customer.phone,
                location: type === "delivery" ? (cart.location ?? undefined) : I.location,
              }
            : null,
        ),
      he.value.payment?.status === "awaiting")
    ) {
      let { url } = S.payment.provider
        ? await payments.start(S.slug, he.value.id, table ? String(table) : undefined)
        : {};
      return url
        ? (addEventListener(
            "pageshow",
            () => {
              (Ge(false), onClose());
            },
            {
              once: true,
            },
          ),
          location.assign(url))
        : (Ge(false), onClose(), y.push(`/menu/${S.slug}/pay/${he.value.id}${table ? `?table=${table}` : ""}`));
    }
    (Ge(false),
      Q(he.value.id),
      onTrack("order", he.value.totals.total),
      B(undefined),
      cart.clear(),
      cart.clearCoupon(),
      onClose(),
      y.push(`/menu/${S.slug}/order/${he.value.id}${table ? `?table=${table}` : ""}`));
  }
  if (!cart.priced.length)
    return (
      <Sheet open={open} onClose={onClose} title={p("cart")} closeLabel={p("close")} variant="side">
        <EmptyState
          art={<FoodArt kind="combo" className="size-28 rounded-full" />}
          title={p("cartEmpty")}
          text={p("cartEmptyText")}
        >
          <Button onClick={onClose}>{p("backToMenu")}</Button>
        </EmptyState>
      </Sheet>
    );
  let Nt = P && !["name", "phone", "address", "table", "schedule", "location", "far"].includes(P),
    io = (
      <>
        {Nt && (
          <p role="alert" className="mb-3 rounded-xl bg-danger-soft p-3 text-sm font-medium text-danger">
            {P === "price" && Z !== null
              ? fill(p("e_price"), {
                  v: formatMoney(Z, v, lang),
                })
              : p(errorKey(P))}
          </p>
        )}
        {cart.paused && (
          <p role="status" className="mb-3 text-center text-sm font-medium text-alert">
            {p("e_paused")}
          </p>
        )}
        {w === "cart" ? (
          <>
            <Button
              className="w-full justify-between text-base"
              disabled={cart.hasBroken || cart.paused || !isOpen}
              onClick={() => {
                (b("details"), onTrack("checkout", cart.totals.total));
              }}
            >
              <span>{p(isOpen ? "checkout" : "closedNow")}</span>
              <Money v={cart.totals.total} c={v} lang={lang} className="font-bold" />
            </Button>
          </>
        ) : (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => b("cart")} aria-label={p("back")} className="px-3">
              <_e2 size={20} />
            </Button>
            <Button
              className="flex-1 justify-between text-base"
              busy={Le}
              disabled={!isOpen || cart.paused}
              onClick={ue}
            >
              <span>{p(ne === "online" ? "pay_title" : "confirm")}</span>
              <Money v={cart.totals.total} c={v} lang={lang} className="font-bold" />
            </Button>
          </div>
        )}
      </>
    ),
    Js = table ? (
      <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-4 py-3 font-semibold text-brand-ink">
        <TYPE_ICONS.dine_in size={19} /> {p("table")} <span className="num">{table}</span>
      </p>
    ) : (
      <div role="radiogroup" aria-label={p("howOrder")} className="grid auto-cols-fr grid-flow-col gap-2">
        {cart.types.map((he) => {
          let Ha = TYPE_ICONS[he],
            rn = !cart.live.includes(he);
          return (
            <button
              key={he}
              type="button"
              role="radio"
              aria-checked={type === he}
              disabled={rn}
              onClick={() => {
                (cart.setType(he), se(null));
              }}
              className={cx(
                "flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border text-sm font-semibold transition",
                type === he ? "border-brand bg-brand-soft text-brand-ink" : "border-line text-muted hover:bg-surface-2",
                rn && "opacity-60",
              )}
            >
              <Ha size={20} /> {typeName(he, lang)}
              {rn && <span className="text-xs font-medium text-alert">{p("type_paused")}</span>}
            </button>
          );
        })}
      </div>
    );
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={p(w === "cart" ? "cart" : "details")}
      closeLabel={p("close")}
      variant="side"
      footer={io}
    >
      {w === "cart" ? (
        <div className="space-y-6 p-5">
          <section aria-label={p("howOrder")}>{Js}</section>
          <ul className="divide-y divide-line">
            {cart.priced.map(({ sel, line }) => {
              let rn = byId(db.items, sel.itemId);
              return (
                <li key={sel.key} className="flex gap-3 py-4 first:pt-0">
                  {rn && <ItemPhoto item={rn} dim={!line} className="size-16 shrink-0 rounded-xl" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <h3 className="font-semibold leading-6">{rn ? pickText(rn.name, lang) : "?"}</h3>
                      {line ? (
                        <Money v={line.total} c={v} lang={lang} className="font-semibold" />
                      ) : (
                        <span className="shrink-0 text-sm font-semibold text-danger">{p("soldOut")}</span>
                      )}
                    </div>
                    {line && <LineDetails line={line} lang={lang} />}
                    <div className="mt-2 flex items-center gap-1">
                      {line && (
                        <Stepper
                          small
                          value={sel.qty}
                          onChange={(Tg) => cart.setQty(sel.key, Tg)}
                          label={p("quantity")}
                        />
                      )}
                      {line && (
                        <Button variant="ghost" className="px-3 text-brand-ink" onClick={() => onEdit(sel)}>
                          {p("edit")}
                        </Button>
                      )}
                      <IconButton
                        label={`${p("remove")} ${rn ? pickText(rn.name, lang) : ""}`}
                        className="ms-auto text-muted hover:text-danger"
                        onClick={() => cart.remove(sel.key)}
                      >
                        <TrashIcon size={18} />
                      </IconButton>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {vt.length > 0 && (
            <section>
              <h3 className="mb-3 font-bold">{p("addWith")}</h3>
              <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
                {vt.map((he) => (
                  <button
                    key={he.id}
                    type="button"
                    onClick={() => onPick(he)}
                    aria-label={`${p("add")} ${pickText(he.name, lang)}`}
                    className="w-32 shrink-0 overflow-hidden rounded-xl border border-line text-start transition hover:border-brand active:scale-[.98]"
                  >
                    <ItemPhoto w={400} item={he} className="h-20" />
                    <span className="block p-2.5">
                      <span className="block truncate text-sm font-semibold">{pickText(he.name, lang)}</span>
                      <span className="mt-1 flex items-center justify-between text-sm text-brand-ink">
                        <Money v={toMinor(he.price, v)} c={v} lang={lang} />
                        <PlusIcon size={18} strokeWidth={2.5} />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {planHas(S.plan, "coupons") &&
            (cart.couponCode ? (
              <div
                className={cx(
                  "flex items-center gap-3 rounded-xl p-3 ps-4",
                  cart.couponProblem ? "bg-alert-soft text-alert" : "bg-brand-soft text-brand-ink",
                )}
              >
                <BadgePercentIcon size={20} className="shrink-0" />
                <p className="flex-1 text-sm font-semibold">
                  {cart.couponProblem ? (
                    <>
                      {p(`e_coupon_${cart.couponProblem}`)}
                      {cart.couponProblem === "min" && cart.coupon?.minOrder ? (
                        <>
                          {" "}
                          <Money v={toMinor(cart.coupon.minOrder, v)} c={v} lang={lang} />
                        </>
                      ) : (
                        ""
                      )}
                    </>
                  ) : (
                    <>
                      {p("couponOn")} <bdi>{cart.couponCode}</bdi>
                    </>
                  )}
                </p>
                <Button variant="ghost" className="px-3" onClick={cart.clearCoupon}>
                  {p("remove")}
                </Button>
              </div>
            ) : (
              <details className="rounded-xl border border-line">
                <summary className="flex min-h-12 items-center px-4 text-sm font-semibold">{p("haveCoupon")}</summary>
                <form
                  className="flex gap-2 p-3 pt-0"
                  onSubmit={(he) => {
                    (he.preventDefault(), K.trim() && cart.applyCoupon(K), q(""));
                  }}
                >
                  <input
                    dir="ltr"
                    aria-label={p("haveCoupon")}
                    value={K}
                    onChange={(he) => q(he.target.value)}
                    placeholder="SALEM10"
                    className={cx(inputClass, "uppercase")}
                  />
                  <Button type="submit" variant="soft">
                    {p("apply")}
                  </Button>
                </form>
              </details>
            ))}
          <Totals totals={cart.totals} c={v} lang={lang} couponCode={cart.couponCode} pendingFee={nt} />
        </div>
      ) : (
        <form
          id="checkout"
          className="space-y-4 p-5"
          onSubmit={(he) => {
            (he.preventDefault(), ue());
          }}
        >
          {Js}
          {type === "dine_in" && !table && (
            <Field label={p("tableNo")} error={$r("table")} hint={p("tableHint")}>
              <input
                inputMode="numeric"
                value={z}
                onChange={(he) => {
                  (C(latinDigits(he.target.value).replace(/\D/g, "").slice(0, 3)), se(null));
                }}
                className={cx(inputClass, "num max-w-32 text-center text-xl font-bold")}
              />
            </Field>
          )}
          {type !== "dine_in" && (
            <Field label={p("name")} error={$r("name")}>
              <input
                autoComplete="name"
                value={I.name}
                onChange={(he) =>
                  Ze({
                    name: he.target.value,
                  })
                }
                className={inputClass}
              />
            </Field>
          )}
          <PhoneField
            label={p(J ? "phone" : "phoneTable")}
            value={I.phone}
            onChange={(he) =>
              Ze({
                phone: he,
              })
            }
            home={Y.id}
            lang={lang}
            search={p("search")}
            optional={!J}
            bad={P === "phone"}
            error={$r("coupon_used")}
            wrong={(he) => p("e_phone").replace("05xxxxxxxx", `⁦${he}⁩`)}
          />
          {cart.needsLocation && cart.quote && (
            <LocationPicker
              r={S}
              value={cart.location}
              quote={cart.quote}
              lang={lang}
              error={$r("location")}
              onChange={(he) => {
                (cart.setLocation(he), se(null));
              }}
            />
          )}
          {type === "delivery" && (
            <Field label={p("addr_more")} error={$r("address")}>
              <textarea
                rows={2}
                autoComplete="street-address"
                value={I.address}
                onChange={(he) =>
                  Ze({
                    address: he.target.value,
                  })
                }
                placeholder={p("addressPh")}
                className={inputClass}
              />
            </Field>
          )}
          {type !== "dine_in" && (
            <SchedulePicker
              db={db}
              now={now}
              type={type}
              lang={lang}
              value={A}
              onChange={(he) => {
                (B(he), se(null));
              }}
              error={$r("schedule")}
            />
          )}
          {loyaltyOn(S) &&
            (Me ? (
              <LoyaltyCard
                key={Me}
                db={db}
                lang={lang}
                phone={Me}
                name={I.name}
                using={!!cart.rewardPin}
                rewardValue={cart.rewardValue}
                onReward={(he) => {
                  (cart.setRewardPin(he), se(null));
                }}
              />
            ) : (
              <p className="flex items-center gap-2.5 rounded-xl bg-brand-soft px-3.5 py-3 text-sm font-semibold text-brand-ink">
                <GiftIcon size={18} className="shrink-0" /> {loyaltyBalanceText(db, lang)}
              </p>
            ))}
          {lt && (
            <div>
              <p className="mb-1.5 text-sm font-medium">{p("pay_how")}</p>
              <div role="radiogroup" aria-label={p("pay_how")} className="grid auto-cols-fr grid-flow-col gap-2">
                {[
                  ["later", HandCoinsIcon, p(type === "dine_in" ? "pay_here" : "pay_cash")],
                  ["online", CreditCardIcon, p("pay_online")],
                ]
                  .filter(([he]) => he === "online" || canPayLater(S))
                  .map(([he, Ha, rn]) => (
                    <button
                      key={he}
                      type="button"
                      role="radio"
                      aria-checked={ne === he}
                      onClick={() => {
                        (Ae(he), se(null));
                      }}
                      className={cx(
                        "flex min-h-14 items-center justify-center gap-2 rounded-xl border px-2 text-sm font-semibold transition",
                        ne === he
                          ? "border-brand bg-brand-soft text-brand-ink"
                          : "border-line text-muted hover:bg-surface-2",
                      )}
                    >
                      <Ha size={19} className="shrink-0" /> {rn}
                    </button>
                  ))}
              </div>
            </div>
          )}
          <Field label={p("orderNote")}>
            <textarea rows={2} maxLength={200} value={O} onChange={(he) => T(he.target.value)} className={inputClass} />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={V}
                onChange={(he) => R(he.target.checked)}
                className="size-5 accent-[var(--brand)]"
              />{" "}
              {p("remember")}
            </label>
            {x && (
              <Button
                variant="ghost"
                className="px-3 text-danger"
                onClick={() => {
                  (k(null), E(NO_CUSTOMER), cart.setLocation(null));
                }}
              >
                {p("forget")}
              </Button>
            )}
          </div>
          <div className="rounded-2xl bg-surface-2 p-4">
            <Totals totals={cart.totals} c={v} lang={lang} couponCode={cart.couponCode} pendingFee={nt} />
          </div>
          <button type="submit" hidden />
        </form>
      )}
    </Sheet>
  );
}

export const NO_CUSTOMER = {
  name: "",
  phone: "",
  address: "",
};
