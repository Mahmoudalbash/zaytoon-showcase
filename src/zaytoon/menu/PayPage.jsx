"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { menuActions, refreshMenu, useMenu, useNow } from "../data/hooks";
import { useMenuLanguage, usePref } from "../ui/preferences";
import { customerText, errorKey } from "../texts/customer";
import { payments } from "../data/pay";
import { MenuClosed } from "./MenuPage";
import { isRtl, pickText } from "../lib/languages";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  ShieldExclamationPointIcon,
} from "../ui/icons";
import { tooLate } from "../lib/orders";
import { Themed } from "../ui/social";
import { Button, EmptyState, Money, cx } from "../ui/basics";
import { FoodArt } from "../ui/foodArt";
import { PAY_WINDOW, activePayMethods } from "../lib/payment";
import { Totals } from "../ui/orderParts";

export function PayPage({ slug, id, table }) {
  let { db, status } = useMenu(slug, id),
    o = useNow(1e3),
    i = useRouter(),
    { lang } = useMenuLanguage(db),
    u = customerText(lang),
    [, c] = usePref(`zaytoon-cart-${slug}`, null),
    [, f] = usePref(`zaytoon-coupon-${slug}`, null),
    [, m] = usePref(`zaytoon-last-order-${slug}`, null),
    [p, y] = useState(null),
    [S, v] = useState(null),
    [w, b] = useState(null),
    x = table ? `?table=${encodeURIComponent(table)}` : "",
    k = !!db?.orders.some((K) => K.id === id),
    I = !!db?.restaurant.payment.provider,
    E = !!db?.pending.find((K) => K.id === id)?.payment?.invoice,
    [z, C] = useState(false);
  if (
    (useEffect(() => {
      !k || S === "no" || (S && !I) || (c(null), f(null), m(id), i.replace(`/menu/${slug}/order/${id}${x}`));
    }, [k, S, I, slug, id, x]),
    useEffect(() => {
      if (!I || !E || k) return;
      let K = true,
        q = async (se) => {
          if (document.hidden) return;
          se && C(true);
          let de = await payments.check(slug, id);
          K && (se && C(false), de === "paid" ? refreshMenu(slug) : de === "failed" && b((Le) => Le ?? "declined"));
        };
      q(true);
      let P = setInterval(() => {
        q();
      }, 5e3);
      return () => {
        ((K = false), clearInterval(P));
      };
    }, [I, E, k, slug, id]),
    status === "missing" || status === "suspended")
  )
    return <MenuClosed stopped={status === "suspended"} />;
  if (!db || k)
    return (
      <div className="mx-auto max-w-md space-y-4 p-5">
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    );
  let O = db.restaurant,
    T = db.pending.find((K) => K.id === id),
    A = (
      <Link
        href={`/menu/${slug}/${x}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
      >
        {isRtl(lang) ? <ArrowRightIcon size={17} /> : <ArrowLeftIcon size={17} />} {u("backToMenu")}
      </Link>
    );
  if (!T || tooLate(T, o))
    return (
      <Themed r={O}>
        <EmptyState
          art={<FoodArt kind="tea" className="size-28 rounded-full" />}
          title={u(T ? "pay_title" : "orderMissing")}
          text={u(T ? "pay_expired" : "orderMissingText")}
        >
          {A}
        </EmptyState>
      </Themed>
    );
  let B = activePayMethods(O),
    M = p ?? B[0]?.id,
    R = Math.max(0, Math.ceil((T.createdAt + PAY_WINDOW - o) / 1e3)),
    V = async () => {
      (v("yes"), b(null));
      let K = await payments.start(slug, id, table);
      if (K.url) return void location.assign(K.url);
      (v(null), K.paid ? refreshMenu(slug) : b(K.error ?? "network"));
    },
    Q = async (K) => {
      (v(K ? "yes" : "no"), b(null));
      let q = await menuActions(slug).payOrder(id, M, K);
      if (q.ok) {
        (c(null),
          f(null),
          m(id),
          menuActions(slug).track({
            type: "order",
            source: q.value.source,
            ad: q.value.ad,
            value: q.value.totals.total,
          }),
          i.replace(`/menu/${slug}/order/${id}${x}`));
        return;
      }
      (v(null), b(q.error));
    };
  return (
    <Themed r={O}>
      <div className="mx-auto max-w-md px-4 pb-10">
        <header className="flex items-center justify-between gap-3 py-3">
          {A}
          <p className="num text-sm text-muted">
            {u("pay_left")}{" "}
            <bdi dir="ltr" className="font-bold text-ink">
              {Math.floor(R / 60)}:{String(R % 60).padStart(2, "0")}
            </bdi>
          </p>
        </header>
        {!I && (
          <p
            role="note"
            className="flex gap-3 rounded-2xl bg-alert-soft p-4 text-sm font-semibold leading-6 text-alert"
          >
            <ShieldExclamationPointIcon size={20} className="mt-0.5 shrink-0" /> {u("pay_demo")}
          </p>
        )}
        <section className="mt-4 rounded-2xl border border-line bg-surface p-5">
          <h1 className="text-xl font-bold">{u("pay_title")}</h1>
          <p className="mb-4 text-sm text-muted">{pickText(O.name, lang)}</p>
          <Totals totals={T.totals} c={T.currency} lang={lang} couponCode={T.coupon?.code} />
          {I && (
            <p className="mt-5 flex gap-3 rounded-xl bg-brand-soft p-4 text-sm font-semibold leading-6 text-brand-ink">
              <ShieldCheckIcon size={20} className="mt-0.5 shrink-0" /> {u(z ? "pay_checking" : "pay_secure")}
            </p>
          )}
          {!I && (
            <div role="radiogroup" aria-label={u("pay_how")} className="mt-5 space-y-2">
              {B.map((K) => (
                <button
                  key={K.id}
                  type="button"
                  role="radio"
                  aria-checked={M === K.id}
                  onClick={() => y(K.id)}
                  className={cx(
                    "flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 text-start font-semibold transition",
                    M === K.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
                  )}
                >
                  <CreditCardIcon size={20} className="text-brand-ink" /> {lang === "ar" ? K.ar : K.en}
                </button>
              ))}
            </div>
          )}
          {w && (
            <p role="alert" className="mt-4 rounded-xl bg-danger-soft p-3 text-sm font-semibold leading-6 text-danger">
              {u(errorKey(w))}
            </p>
          )}
          <Button
            className="mt-5 min-h-14 w-full text-base"
            busy={S === "yes"}
            disabled={!!S || z || (!I && !M)}
            onClick={() => (I ? V() : Q(true))}
          >
            {u(w ? "pay_retry" : "pay_now")}{" "}
            <Money v={T.totals.total} c={T.currency} lang={lang} className="font-bold" />
          </Button>
          {!I && (
            <Button
              variant="ghost"
              className="mt-2 w-full text-muted"
              busy={S === "no"}
              disabled={!!S || !M}
              onClick={() => Q(false)}
            >
              {u("pay_decline")}
            </Button>
          )}
        </section>
      </div>
    </Themed>
  );
}
