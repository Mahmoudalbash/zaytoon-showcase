"use client";
import { Fragment, useEffect, useState } from "react";
import { useStaffDb } from "../data/hooks";
import { balanceOf, loyaltyOn, memberByPhone, rewardCost } from "../lib/loyalty";
import { OpenCard } from "./OpenCard";
import { NEXT_STATUS, PaymentBadge, TypeBadge, nextStepText, statusNames } from "../ui/orderStatus";
import { Button, Money, Sheet, cx } from "../ui/basics";
import { clockTime, orderNo, readyText, statusMessage } from "../lib/orderTexts";
import { CalendarClockIcon, ExternalLinkIcon, MapPinIcon, MessageCircleIcon, PhoneIcon } from "../ui/icons";
import { mapsLink } from "../lib/mapLinks";
import { LineDetails, Totals } from "../ui/orderParts";
import { WhatsAppSheet } from "../ui/WhatsApp";

export const SHEET_STEPS = ["new", "preparing", "ready", "completed"];

export function CustomerCard({ order, tx }) {
  let a = useStaffDb(),
    n = a && memberByPhone(a, order.customer.phone);
  return a ? (
    n ? (
      <p className="num flex justify-between rounded-xl bg-brand-soft px-4 py-3 text-sm font-semibold text-brand-ink">
        <span>{tx("عضو ولاء", "Loyalty member")}</span>
        <span dir="ltr">
          {balanceOf(a, n.id, a.restaurant.loyalty.mode)}
          {" / "}
          {rewardCost(a.restaurant.loyalty)}
        </span>
      </p>
    ) : (
      <details className="rounded-xl border border-line">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 text-sm font-semibold text-brand-ink">
          {tx("سجّله ببرنامج الولاء", "Add to the loyalty program")}
        </summary>
        <div className="p-4 pt-2">
          <OpenCard tx={tx} phone={order.customer.phone} name={order.customer.name} onDone={() => {}} />
        </div>
      </details>
    )
  ) : null;
}

export function OrderSheet({ order, r: t, lang, tx, disabled, onClose, onStatus, children }) {
  let [u, c] = useState(false),
    [f, m] = useState(false);
  if (
    (useEffect(() => {
      (c(false), m(false));
    }, [order?.id]),
    !order)
  )
    return null;
  let p = statusNames(tx),
    y = NEXT_STATUS[order.status],
    S = (
      <div className="flex gap-2">
        {order.status !== "cancelled" &&
          (u ? (
            // It waits for an answer: were it to close by itself, "ready" would sit under a slow finger.
            <>
              <Button variant="outline" className="min-h-14" disabled={disabled} onClick={() => c(false)}>
                {tx("لا، خلّيه", "No, keep it")}
              </Button>
              <Button
                variant="danger"
                className="min-h-14 flex-1"
                disabled={disabled}
                onClick={() => onStatus(order, "cancelled")}
              >
                {tx("متأكد؟ ألغِ الطلب", "Sure? Cancel it")}
              </Button>
            </>
          ) : (
            <Button variant="outline" className="text-danger" disabled={disabled} onClick={() => c(true)}>
              {tx("إلغاء الطلب", "Cancel order")}
            </Button>
          ))}
        {y && !u && (
          <Button className="min-h-14 flex-1 text-base" disabled={disabled} onClick={() => onStatus(order, y)}>
            {nextStepText(tx, order)}
          </Button>
        )}
      </div>
    );
  return (
    <>
      <Sheet
        open
        onClose={onClose}
        title={`${tx("طلب", "Order")} ${orderNo(order.no)}`}
        closeLabel={tx("إغلاق", "Close")}
        variant="side"
        footer={S}
      >
        <div className="space-y-5 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex flex-wrap gap-2">
              <TypeBadge order={order} lang={lang} />
              <PaymentBadge order={order} tx={tx} />
            </span>
            <span className="num text-sm text-muted">{clockTime(order.createdAt, t.timezone, lang)}</span>
          </div>
          {order.scheduledFor && (
            <p className="num flex items-center gap-2.5 rounded-xl bg-brand-soft p-3 font-semibold text-brand-ink">
              <CalendarClockIcon size={20} className="shrink-0" /> {tx("مطلوب", "Wanted")}
              {": "}
              {readyText(order.scheduledFor, Date.now(), t.timezone, lang)}
            </p>
          )}
          {order.note && (
            <p className="rounded-xl border border-alert-solid/50 bg-alert-soft p-3 font-semibold leading-7 text-alert">
              {order.note}
            </p>
          )}
          {(order.customer.name || order.customer.phone) && (
            <section className="rounded-2xl bg-surface-2 p-4">
              <p className="font-bold">{order.customer.name}</p>
              {order.customer.phone && (
                <p className="num mt-0.5 text-muted">
                  <bdi dir="ltr">{order.customer.phone}</bdi>
                </p>
              )}
              {order.customer.address && (
                <p className="mt-2 flex gap-2 text-sm leading-6">
                  <MapPinIcon size={17} className="mt-0.5 shrink-0 text-brand-ink" /> {order.customer.address}
                </p>
              )}
              {order.customer.km !== undefined && (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
                  <span className="num font-semibold">
                    {tx(`بيبعد ${order.customer.km} كم`, `${order.customer.km} km away`)}
                  </span>
                  {order.customer.location && (
                    <a
                      href={mapsLink(order.customer.location)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-ink"
                    >
                      <ExternalLinkIcon size={16} /> {tx("افتح الموقع بالخرائط", "Open in maps")}
                    </a>
                  )}
                </p>
              )}
              {order.customer.phone && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${order.customer.phone}`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-surface text-sm font-semibold"
                  >
                    <PhoneIcon size={17} /> {tx("اتصال", "Call")}
                  </a>
                  <Button variant="soft" className="bg-surface" onClick={() => m(true)}>
                    <MessageCircleIcon size={17} /> {tx("واتساب", "WhatsApp")}
                  </Button>
                </div>
              )}
            </section>
          )}
          {loyaltyOn(t) && order.customer.phone && <CustomerCard key={order.id} order={order} tx={tx} />}
          <ul className="divide-y divide-line">
            {order.lines.map((v, w) => (
              <li key={w} className="flex gap-3 py-3 first:pt-0">
                <span className="num text-lg font-bold text-brand-ink">{v.qty}×</span>
                <div className="flex-1">
                  <p className="font-semibold">{v.name[lang]}</p>
                  <LineDetails line={v} lang={lang} />
                </div>
                <Money v={v.total} c={order.currency} lang={lang} className="font-semibold" />
              </li>
            ))}
          </ul>
          <Totals totals={order.totals} c={order.currency} lang={lang} couponCode={order.coupon?.code} />
          <section>
            <h3 className="mb-2 text-sm font-semibold">{tx("تعديل الحالة يدوياً", "Set status manually")}</h3>
            {(order.status === "cancelled" || order.estimated) && (
              <p className="mb-2 text-sm text-muted">
                {order.estimated
                  ? tx("انغلق لحاله بعد المهلة (تقديري)", "Closed automatically (estimated)")
                  : tx("الطلب ملغي. اختر حالة لترجّعه", "Cancelled. Pick a status to restore it")}
              </p>
            )}
            <div role="radiogroup" className="grid grid-cols-2 gap-2">
              {SHEET_STEPS.map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={order.status === v}
                  disabled={disabled}
                  onClick={() => order.status !== v && onStatus(order, v)}
                  className={cx(
                    "min-h-11 rounded-xl border text-sm font-semibold transition disabled:opacity-50",
                    order.status === v ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                  )}
                >
                  {p[v]}
                </button>
              ))}
            </div>
          </section>
          {children}
        </div>
      </Sheet>
      <WhatsAppSheet
        open={f}
        onClose={() => m(false)}
        to={order.customer.name || order.customer.phone}
        message={statusMessage(order, t)}
        lang={lang}
        phone={order.customer.phone}
        note={tx("بيفتح واتساب بهالرسالة، وإنت بتضغط إرسال.", "WhatsApp opens with this message and you press send.")}
      />
    </>
  );
}

export const HISTORY_DAYS = 62;

export const ORDER_FILTERS = ["new", "preparing", "ready", "completed", "cancelled"];
