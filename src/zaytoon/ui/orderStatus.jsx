"use client";
import { isWaiting } from "../lib/schedule";
import { cx } from "./basics";
import { CalendarClockIcon, CreditCardIcon } from "./icons";
import { TYPE_NAMES, readyText } from "../lib/orderTexts";
import { TYPE_ICONS } from "./orderParts";

export const staffText = (e) => (t, a) => (e === "ar" ? t : a);

export const NEXT_STATUS = {
  new: "preparing",
  preparing: "ready",
  ready: "completed",
};

export const statusNames = (e) => ({
  new: e("جديد", "New"),
  preparing: e("قيد التحضير", "Preparing"),
  ready: e("جاهز", "Ready"),
  completed: e("مكتمل", "Completed"),
  cancelled: e("ملغي", "Cancelled"),
});

export const statusLabel = (e, t, a, n) => (isWaiting(t, a, n) ? e("مجدول", "Scheduled") : statusNames(e)[t.status]);

export const STATUS_LOOKS = {
  new: {
    soft: "bg-alert-soft text-alert",
    solid: "bg-alert-solid text-on-alert",
  },
  preparing: {
    soft: "bg-info-soft text-info",
    solid: "bg-info-solid text-white",
  },
  ready: {
    soft: "bg-brand-soft text-brand-ink",
    solid: "bg-brand text-on-brand",
  },
  completed: {
    soft: "bg-surface-2 text-muted",
    solid: "bg-muted text-surface",
  },
  cancelled: {
    soft: "bg-danger-soft text-danger",
    solid: "bg-danger text-surface",
  },
};

export const StatusBadge = ({ order, r: t, now, tx, className }) => (
  <span
    className={cx(
      "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold",
      STATUS_LOOKS[order.status].soft,
      className,
    )}
  >
    <span aria-hidden className={cx("size-1.5 rounded-full", STATUS_LOOKS[order.status].solid)} />
    {statusLabel(tx, order, t, now)}
    {order.estimated && ` · ${tx("تقديري", "est.")}`}
  </span>
);

export function WhenText({ order, r, now, lang }) {
  return order.scheduledFor ? (
    <span className="num inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-soft px-2.5 py-1 text-sm font-bold text-brand-ink">
      <CalendarClockIcon size={16} /> {readyText(order.scheduledFor, now, r.timezone, lang)}
    </span>
  ) : null;
}

export function PaymentBadge({ order, tx }) {
  if (!order.payment) return null;
  let a = order.payment.status === "paid",
    n = a
      ? tx("مدفوع", "Paid")
      : order.payment.status === "refunded"
        ? tx("انرجع المبلغ", "Refunded")
        : tx("لسا ما دفع", "Not paid yet");
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-sm font-semibold",
        a ? "bg-brand text-on-brand" : "bg-surface-2 text-muted",
      )}
    >
      {a && <CreditCardIcon size={15} />} {n}
    </span>
  );
}

export const nextStepText = (e, t) =>
  ({
    new: e("أكّد وابدأ التحضير", "Confirm & start"),
    preparing: e("صار جاهز", "Mark ready"),
    ready: t.type === "delivery" ? e("انطلق وتسلّم", "Delivered") : e("تم التسليم", "Handed over"),
    completed: "",
    cancelled: "",
  })[t.status];

export function TypeBadge({ order, lang }) {
  let Icon = TYPE_ICONS[order.type];
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-surface-2 px-2.5 py-1 text-sm font-semibold">
      <Icon size={16} />
      {TYPE_NAMES[order.type][lang]}
      {order.table && (
        <span className="num">
          {"· "}
          {lang === "ar" ? "طاولة" : "Table"} {order.table}
        </span>
      )}
    </span>
  );
}

export const FilterChip = ({ on, className, ...a }) => (
  <button
    type="button"
    aria-pressed={on}
    {...a}
    className={cx(
      "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition",
      on ? "bg-brand text-on-brand" : "bg-surface text-muted hover:text-ink",
      className,
    )}
  />
);
