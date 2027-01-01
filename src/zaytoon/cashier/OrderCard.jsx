"use client";
import { startsAt } from "../lib/schedule";
import { waitLevel, waitText } from "./wait";
import { ChevronLeftIcon, ChevronRightIcon, MessageSquareExclamationPointIcon } from "../ui/icons";
import { Money, cx } from "../ui/basics";
import { orderNo } from "../lib/orderTexts";
import { PaymentBadge, TypeBadge, WhenText, nextStepText } from "../ui/orderStatus";
import { businessDate } from "../lib/time";

export function OrderCard({ order, r: a, now, late, lang, tx, unseen, disabled, onOpen, onNext }) {
  let m = Math.max(0, Math.floor((now - startsAt(order, a)) / 6e4)),
    h = waitLevel(m, late),
    Icon = lang === "ar" ? ChevronLeftIcon : ChevronRightIcon,
    x = lang === "ar" ? "، " : ", ",
    C = [order.note, ...order.lines.map((E) => E.note && `${E.name[lang]}: ${E.note}`)].filter(Boolean),
    I = order.lines.reduce((E, S) => E + S.qty, 0);
  return (
    <article
      className={cx(
        "relative animate-[rise_.3s_ease-out] overflow-hidden rounded-2xl border bg-surface shadow-card",
        unseen ? "border-alert-solid" : "border-line",
      )}
    >
      <div className="h-1.5 bg-surface-2" aria-hidden>
        <div
          className={cx("h-full transition-[width] duration-1000", h.bar)}
          style={{
            width: `${h.fill}%`,
          }}
        />
      </div>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${tx("افتح الطلب", "Open order")} ${orderNo(order.no)}`}
        className="block w-full p-4 pb-3 text-start transition hover:bg-surface-2/50"
      >
        <span className="flex items-center gap-2.5">
          <span dir="ltr" className="num text-2xl font-bold">
            {orderNo(order.no)}
          </span>
          {unseen && (
            <span className="animate-[ring_1.2s_infinite] whitespace-nowrap rounded-full bg-alert-solid px-2.5 py-0.5 text-xs font-bold text-on-alert">
              {order.scheduledFor ? tx("إجا وقته", "Time to start") : tx("وصل هلق", "Just in")}
            </span>
          )}
          <span className={cx("num ms-auto text-base font-bold", h.text)}>{waitText(m, tx)}</span>
        </span>
        <span className="mt-2 flex flex-wrap items-center gap-2">
          <WhenText order={order} r={a} now={now} lang={lang} />
          {order.businessDate < businessDate(a, now) && (
            <span className="rounded-lg bg-alert-soft px-2 py-1 text-xs font-bold text-alert">
              {tx("من اليوم السابق", "From the last day")}
            </span>
          )}
          <TypeBadge order={order} lang={lang} />
          <PaymentBadge order={order} tx={tx} />
          {order.customer.name && (
            <span className="truncate text-sm font-medium text-muted">{order.customer.name}</span>
          )}
        </span>
        {C.length > 0 && (
          <span className="mt-3 flex gap-2 rounded-xl border border-alert-solid/50 bg-alert-soft p-2.5 text-sm font-semibold leading-6 text-alert">
            <MessageSquareExclamationPointIcon size={18} className="mt-0.5 shrink-0" />
            <span>{C.join(" · ")}</span>
          </span>
        )}
        <span className="mt-3 block space-y-1.5">
          {order.lines.slice(0, 4).map((E, S) => (
            <span key={S} className="flex gap-2 leading-6">
              <span className="num grid h-6 min-w-7 shrink-0 place-items-center rounded-md bg-surface-2 px-1 text-sm font-bold">
                {E.qty}×
              </span>
              <span className="min-w-0">
                <span className="font-semibold">{E.name[lang]}</span>
                {E.details.length > 0 && (
                  <span className="block text-sm text-muted">{E.details.map((L) => L[lang]).join(x)}</span>
                )}
                {E.without.length > 0 && (
                  <span className="block text-sm font-semibold text-danger">
                    {tx("بدون", "No")} {E.without.map((L) => L[lang]).join(x)}
                  </span>
                )}
              </span>
            </span>
          ))}
          {order.lines.length > 4 && (
            <span className="block text-sm font-semibold text-muted">
              +{order.lines.length - 4} {tx("أصناف تانية", "more")}
            </span>
          )}
        </span>
        <span className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
          <span className="num text-sm text-muted">
            {I} {tx("قطع", "items")}
          </span>
          <Money v={order.totals.total} c={order.currency} lang={lang} className="text-lg font-bold" />
        </span>
      </button>
      <div className="p-3 pt-0">
        <button
          type="button"
          disabled={disabled}
          onClick={onNext}
          className={cx(
            "flex min-h-14 w-full items-center justify-center gap-2 rounded-xl text-base font-bold transition active:scale-[.98] disabled:opacity-50",
            order.status === "completed"
              ? "bg-brand-soft text-brand-ink"
              : "bg-brand text-on-brand hover:bg-brand-hover",
          )}
        >
          {nextStepText(tx, order)} <Icon size={20} />
        </button>
      </div>
    </article>
  );
}
