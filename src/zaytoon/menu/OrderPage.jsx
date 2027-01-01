"use client";
import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarClockIcon,
  CheckIcon,
  ChefHatIcon,
  CircleXIcon,
  MessageCircleIcon,
  PackageCheckIcon,
  PhoneIcon,
  ReceiptTextIcon,
  StarIcon,
} from "../ui/icons";
import { menuActions, useMenu, useNow } from "../data/hooks";
import { useMenuLanguage, usePref } from "../ui/preferences";
import { customerText } from "../texts/customer";
import { sendPurchase } from "./pixels";
import { MenuClosed } from "./MenuPage";
import { Themed } from "../ui/social";
import { Button, EmptyState, Money, ThemeToggle, cx } from "../ui/basics";
import { WhatsAppSheet, whatsappLink } from "../ui/WhatsApp";
import { clockTime, orderMessage, orderNo, readyText, typeName } from "../lib/orderTexts";
import { pickText } from "../lib/languages";
import { LineDetails, Totals } from "../ui/orderParts";
import { FoodArt } from "../ui/foodArt";
import { planHas } from "../lib/plans";
import { isWaiting } from "../lib/schedule";
import { loyaltyOn } from "../lib/loyalty";
import { LoyaltyCard, LoyaltyEarned } from "./Loyalty";
import { canCancel } from "../lib/orders";
import { PAY_METHODS } from "../lib/payment";
import { AppInvite } from "./AppInvite";

export const ORDER_STEPS = ["new", "preparing", "ready", "completed"];

export const STEP_ICONS = {
  new: ReceiptTextIcon,
  preparing: ChefHatIcon,
  ready: PackageCheckIcon,
  completed: CheckIcon,
  cancelled: CircleXIcon,
};

export function OrderPage({ slug, id, table }) {
  let { db, status } = useMenu(slug, id),
    o = useNow(),
    [i, l] = usePref("zaytoon-reviewed", null),
    { lang } = useMenuLanguage(db),
    [c, f] = useState(false),
    [m, p] = useState(false),
    y = customerText(lang),
    S = `/menu/${slug}/${table ? `?table=${encodeURIComponent(table)}` : ""}`,
    v = db?.orders.find((R) => R.id === id);
  if (
    (useEffect(() => {
      db && v && sendPurchase(db.restaurant, v);
    }, [v?.id]),
    status === "missing" || status === "suspended")
  )
    return <MenuClosed stopped={status === "suspended"} />;
  if (!db)
    return (
      <div className="mx-auto max-w-lg space-y-4 p-5">
        <div className="skeleton h-56 rounded-3xl" />
        <div className="skeleton h-40 rounded-2xl" />
      </div>
    );
  let w = db.restaurant,
    b = v,
    x = (
      <Link
        href={S}
        className="inline-flex min-h-11 items-center rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
      >
        {y("backToMenu")}
      </Link>
    ),
    k = db.pending.find((R) => R.id === id && R.whatsapp === "waiting");
  if (!b && k)
    return (
      <Themed r={w}>
        <div className="mx-auto max-w-lg px-4 pb-10">
          <header className="flex items-center justify-between py-3">
            {x}
            <ThemeToggle lang={lang} />
          </header>
          <section className="rounded-3xl bg-alert-soft px-6 py-8 text-center text-alert">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-surface">
              <MessageCircleIcon size={30} />
            </span>
            <h1 className="mt-4 text-2xl font-bold">{y("wa_title")}</h1>
            <p className="mt-2 text-lg font-semibold leading-8">{y("wa_text")}</p>
          </section>
          <a
            href={whatsappLink(w.whatsapp || w.phone, orderMessage(k, w, lang))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              menuActions(slug).sendOrder(id);
            }}
            className="mt-4 flex min-h-15 items-center justify-center gap-2.5 rounded-2xl bg-[#128c4a] px-6 text-lg font-bold text-white"
          >
            <MessageCircleIcon size={22} /> {y("wa_send")}
          </a>
          <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-bold">{y("yourOrder")}</h2>
            <ul className="my-4 divide-y divide-line border-y border-line">
              {k.lines.map((R, V) => (
                <li key={V} className="flex gap-3 py-3">
                  <span className="num font-bold text-brand-ink">{R.qty}×</span>
                  <div className="flex-1">
                    <p className="font-medium">{pickText(R.name, lang)}</p>
                    <LineDetails line={R} lang={lang} />
                  </div>
                  <Money v={R.total} c={k.currency} lang={lang} />
                </li>
              ))}
            </ul>
            <Totals totals={k.totals} c={k.currency} lang={lang} couponCode={k.coupon?.code} />
          </section>
        </div>
      </Themed>
    );
  if (!b)
    return (
      <EmptyState
        art={<FoodArt kind="soup" className="size-28 rounded-full" />}
        title={y("orderMissing")}
        text={y("orderMissingText")}
      >
        {x}
      </EmptyState>
    );
  let I = !planHas(w.plan, "ordersPage"),
    E = ORDER_STEPS.indexOf(b.status),
    z = b.status === "cancelled",
    C = isWaiting(b, w, o),
    O = C ? CalendarClockIcon : STEP_ICONS[b.status],
    T = b.status === "completed" && !!w.googleReview && planHas(w.plan, "googleReview"),
    B =
      z && b.log.at(-1)?.by.kind === "customer"
        ? y("sub_cancelled_own")
        : C
          ? y("sub_scheduled")
          : b.status === "ready"
            ? y(`sub_ready_${b.type}`)
            : y(`sub_${b.status}`),
    M = (R) => b.log.findLast((V) => V.to === R)?.at;
  return (
    <Themed r={w}>
      <div className="mx-auto max-w-lg px-4 pb-10">
        <header className="flex items-center justify-between py-3">
          {x}
          <ThemeToggle lang={lang} />
        </header>
        <section
          aria-live="polite"
          className={cx(
            "rounded-3xl px-6 py-8 text-center",
            z ? "bg-danger-soft text-danger" : "bg-brand text-on-brand",
          )}
        >
          <span
            key={b.status}
            className={cx(
              "mx-auto grid size-16 animate-[rise_.35s_ease-out] place-items-center rounded-full",
              z ? "bg-surface" : "bg-on-brand/15",
            )}
          >
            <O size={30} />
          </span>
          <h1 className="mt-4 text-2xl font-bold">{y(I && !z ? "wa_sent" : C ? "st_scheduled" : `st_${b.status}`)}</h1>
          <p className="mt-2 leading-7 opacity-90">
            {I && !z ? y("wa_sentText") : B}
            {!I && b.status === "preparing" && (
              <span className="num">
                {" "}
                {w.eta[b.type]} {y("minutes")}
              </span>
            )}
          </p>
          <p className="num mt-5 text-4xl font-bold" dir="ltr">
            {orderNo(b.no)}
          </p>
          {b.scheduledFor && !z && b.status !== "completed" && (
            <p className="num mx-auto mt-4 w-fit rounded-xl bg-on-brand/15 px-4 py-2 font-semibold">
              {y("scheduledFor")}
              {": "}
              {readyText(b.scheduledFor, o, w.timezone, lang)}
            </p>
          )}
        </section>
        {T && (
          <section className="mt-4 rounded-2xl border border-line bg-surface p-5 text-center">
            {i?.includes(b.id) ? (
              <p className="font-semibold">{y("reviewThanks")}</p>
            ) : (
              <>
                <h2 className="text-lg font-bold">{y("reviewTitle")}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">{y("reviewText")}</p>
                <a
                  href={w.googleReview}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => l([...(i ?? []), b.id].slice(-50))}
                  className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-on-brand"
                >
                  <StarIcon size={19} /> {y("reviewButton")}
                </a>
              </>
            )}
          </section>
        )}
        {loyaltyOn(w) && b.customer.phone && !z && <LoyaltyEarned db={db} order={b} lang={lang} />}
        {!z && !I && (
          <ol className="mt-5 grid grid-cols-4">
            {ORDER_STEPS.map((R, V) => {
              let Q = V <= E,
                K = Q && M(R);
              return (
                <li key={R} aria-current={V === E ? "step" : undefined} className="relative text-center">
                  {V > 0 && <span className={cx("absolute end-1/2 top-3.5 h-1 w-full", Q ? "bg-brand" : "bg-line")} />}
                  <span
                    className={cx(
                      "relative z-10 mx-auto grid size-8 place-items-center rounded-full text-sm font-bold",
                      V === E && b.status !== "completed" && "ring-4 ring-brand/25",
                      Q ? "bg-brand text-on-brand" : "bg-line text-muted",
                    )}
                  >
                    {Q ? <CheckIcon size={17} strokeWidth={3} /> : <span className="num">{V + 1}</span>}
                  </span>
                  <span className={cx("mt-2 block px-1 text-xs leading-5", Q ? "font-semibold" : "text-muted")}>
                    {y(`st_${R}`)}
                  </span>
                  {K && <span className="num block text-xs text-muted">{clockTime(K, w.timezone, lang)}</span>}
                </li>
              );
            })}
          </ol>
        )}
        {!I && <p className="mt-4 text-center text-xs text-muted">{y("live")}</p>}
        <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
          <Button onClick={() => f(true)}>
            <MessageCircleIcon size={19} /> {y("whatsapp")}
          </Button>
          <a
            href={`tel:${w.phone}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold"
          >
            <PhoneIcon size={18} /> {y("call")}
          </a>
        </div>
        <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{y("yourOrder")}</h2>
            <span className="text-sm font-semibold text-brand-ink">
              {typeName(b.type, lang)}
              {b.table && (
                <span className="num">
                  {" · "}
                  {y("table")} {b.table}
                </span>
              )}
            </span>
          </div>
          <ul className="my-4 divide-y divide-line border-y border-line">
            {b.lines.map((R, V) => (
              <li key={V} className="flex gap-3 py-3">
                <span className="num font-bold text-brand-ink">{R.qty}×</span>
                <div className="flex-1">
                  <p className="font-medium">{pickText(R.name, lang)}</p>
                  <LineDetails line={R} lang={lang} />
                </div>
                <Money v={R.total} c={b.currency} lang={lang} />
              </li>
            ))}
          </ul>
          <Totals totals={b.totals} c={b.currency} lang={lang} couponCode={b.coupon?.code} />
          {canCancel(b) && (
            <Button
              variant="ghost"
              className="mt-3 w-full text-danger"
              onClick={() => {
                if (!m) return p(true);
                (p(false), menuActions(slug).cancelOwn(id));
              }}
            >
              {y(m ? "cancelSure" : "cancelOwn")}
            </Button>
          )}
          {b.payment?.status === "paid" && (
            <p className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-sm font-semibold text-brand-ink">
              <CheckIcon size={17} /> {y("pay_paid")}
              {b.payment.method &&
                ` · ${PAY_METHODS.find((R) => R.id === b.payment.method)[lang === "ar" ? "ar" : "en"]}`}
              <bdi dir="ltr" className="num ms-auto text-xs font-normal text-muted">
                {b.payment.ref}
              </bdi>
            </p>
          )}
        </section>
        {loyaltyOn(w) && b.customer.phone && !z && (
          <div className="mt-5">
            <LoyaltyCard db={db} lang={lang} phone={b.customer.phone} name={b.customer.name} />
          </div>
        )}
        {!z && (
          <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <AppInvite app={w.app} lang={lang} at="order" busy={c} />
          </div>
        )}
        <WhatsAppSheet
          open={c}
          onClose={() => f(false)}
          to={pickText(w.name, lang)}
          message={orderMessage(b, w, lang)}
          lang={lang}
          phone={w.whatsapp || w.phone}
        />
      </div>
    </Themed>
  );
}
