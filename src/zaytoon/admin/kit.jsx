"use client";
import { useState } from "react";
import { DAY } from "../dashboard/advice";
import { accountErrors } from "../data/account";
import { menuUrl } from "../data/setup";
import { Money, cx } from "../ui/basics";
import { PLANS } from "../lib/plans";
import { longDate } from "../lib/dates";
import { PLAN_IDS } from "../ui/PlanCards";
import { CheckIcon, CopyIcon } from "../ui/icons";

export const daysAgo = (e, t, a) => {
  let n = Math.floor((t - e) / DAY);
  return n <= 0
    ? a("اليوم", "today")
    : n === 1
      ? a("مبارح", "yesterday")
      : n < 60
        ? a(`من ${n} يوم`, `${n} days ago`)
        : a(`من ${Math.round(n / 30)} شهر`, `${Math.round(n / 30)} months ago`);
};

/** A restaurant's name, also after it was removed. */
export const placeName = (data, slug) =>
  data.restaurants.find((r) => r.slug === slug)?.name ?? data.gone?.[slug] ?? slug ?? "";

export const adminErrors = (e, t) =>
  ({
    confirm: e("الاسم اللي كتبته مش مطابق", "What you typed doesn't match"),
    sample: e("هاد مطعم المثال، والموقع بيستعمله. ما بينحذف", "This is the sample restaurant the website uses. It can't be deleted"),
    aikey: e("جوجل رفضت المفتاح. انسخه كامل من AI Studio", "Google rejected the key. Copy all of it from AI Studio"),
    branchkey: e(
      "انضاف الفرع، بس كلمة السر مستعملة لفرع تاني. حطله غيرها",
      "The branch was added, but that password is already used. Set a different one",
    ),
    number: e("في رقم غير صحيح", "One of the numbers is invalid"),
    who: e("اكتب مين دفع", "Enter who paid"),
    photo: e("الصورة ما زبطت، جرّب غيرها", "That picture did not work, try another"),
    note: e("اكتب عن شو", "Enter what it was for"),
    available: e("المبلغ أكبر من المتاح بالصندوق", "That is more than what is left in the till"),
    dates: e("تاريخ الانتهاء لازم يكون لقدّام", "The end date must be in the future"),
    missing: e("ما لقيناه، حدّث الصفحة", "Not found, refresh the page"),
    domain: e("الدومين غير صحيح. اكتبه متل menu.example.com", "Invalid domain. Write it like menu.example.com"),
    domaintaken: e("هالدومين مربوط بمطعم تاني", "Another restaurant uses that domain"),
    url: e("الرابط لازم يبدأ بـ https:// وبدون مسار", "The link must start with https:// and have no path"),
  })[t ?? ""] ??
  accountErrors(e, t) ??
  e("ما زبط، جرّب من جديد", "That didn't work, try again");

export const requestNames = (e) => ({
  plan: e("اشتراك", "Subscription"),
  branch: e("فرع إضافي", "Extra branch"),
  photos: e("صور ذكاء", "AI photos"),
  design: e("تصميم أو تجهيز", "Design or setup"),
  other: e("شي تاني", "Other"),
});

export const endOfDay = (e) => (e ? new Date(`${e}T23:59:59`).getTime() : null);

export const yearLater = (e) => new Date(e).setFullYear(new Date(e).getFullYear() + 1);

export const adminMenuUrl = (e) =>
  e.parent ? `${menuUrl(e.parent)}?branch=${e.slug}` : menuUrl(e.slug, e.domainState === "live" ? e.domain : null);

export const isEnding = (e, t) => e.plan !== "free" && e.until !== null && e.until < t + 30 * DAY;

export const isQuiet = (e, t) =>
  e.plan !== "free" && !e.suspended && e.createdAt < t - 7 * DAY && (e.lastAny ?? e.lastOrder ?? 0) < t - 7 * DAY;

export const PLAN_COLORS = {
  free: "bg-surface-2 text-muted",
  bronze: "bg-[#f6e2d0] text-[#7a4416] dark:bg-[#40291a] dark:text-[#edb98c]",
  silver: "bg-[#e3e9f1] text-[#38485c] dark:bg-[#2a333f] dark:text-[#bccbdd]",
  gold: "bg-[#fdeeb5] text-[#665000] dark:bg-[#3d3210] dark:text-[#f0d267]",
};

export const PlanBadge = ({ plan, lang }) => (
  <span className={cx("inline-block shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold", PLAN_COLORS[plan])}>
    {PLANS[plan].name[lang]}
  </span>
);

export const Tag = ({ children, tone }) => (
  <span
    className={cx(
      "inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-semibold",
      tone === "bad"
        ? "bg-danger-soft text-danger"
        : tone === "warn"
          ? "bg-alert-soft text-alert"
          : tone === "good"
            ? "bg-brand-soft text-brand-ink"
            : "bg-surface-2 text-muted",
    )}
  >
    {children}
  </span>
);

export function PlaceState({ row, now, tx, lang }) {
  if (row.lapsed)
    return (
      <span className="text-sm font-semibold text-danger">
        {tx(`خلصت ${PLANS[row.lapsed].name.ar}`, `${PLANS[row.lapsed].name.en} ended`)}
      </span>
    );
  if (row.plan === "free") return <span className="text-sm text-muted">–</span>;
  if (row.until === null) return <span className="text-sm text-muted">{tx("بلا تاريخ انتهاء", "No end date")}</span>;
  let r = Math.ceil((row.until - now) / DAY);
  return (
    <span className={cx("num text-sm", r < 0 ? "font-semibold text-danger" : r <= 30 && "font-semibold text-alert")}>
      {r < 0
        ? tx(`خلص من ${-r} يوم`, `Ended ${-r} days ago`)
        : r <= 30
          ? tx(`باقي ${r} يوم`, `${r} days left`)
          : tx(`لحد ${longDate(row.until, lang)}`, `Until ${longDate(row.until, lang)}`)}
    </span>
  );
}

export function Balance({ cents, tx, lang }) {
  return cents === 0 ? (
    <span className="text-sm text-muted">{tx("خالص", "Settled")}</span>
  ) : (
    <span className={cx("text-sm font-semibold", cents > 0 ? "text-danger" : "text-brand-ink")}>
      {cents > 0 ? tx("عليه", "Owes") : tx("إله", "Credit")} <Money v={Math.abs(cents)} c="USD" lang={lang} />
    </span>
  );
}

export const AdminCard = ({ title, text, action, children, className }) => (
  <section className={cx("min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5", className)}>
    {title && (
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div>
          <h2 className="font-bold">{title}</h2>
          {text && <p className="text-sm leading-6 text-muted">{text}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const AdminHead = ({ title, text, children }) => (
  <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold">{title}</h1>
      {text && <p className="mt-0.5 max-w-prose leading-7 text-muted">{text}</p>}
    </div>
    {children && <div className="flex flex-wrap gap-2">{children}</div>}
  </header>
);

export const Nothing = ({ children }) => (
  <p className="rounded-2xl border border-dashed border-line px-4 py-12 text-center text-muted">{children}</p>
);

export function PlanPicker({ value, onPick, lang, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2">
      {PLAN_IDS.map((r) => (
        <button
          key={r}
          type="button"
          role="radio"
          aria-checked={value === r}
          onClick={() => onPick(r)}
          className={cx(
            "min-h-11 rounded-xl border-2 px-0.5 text-xs font-semibold sm:text-sm",
            value === r ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:border-muted",
          )}
        >
          {PLANS[r].name[lang]}
        </button>
      ))}
    </div>
  );
}

export function CopyText({ text, label, tx, className }) {
  let [r, o] = useState("");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          (await navigator.clipboard.writeText(text), o("ok"));
        } catch {
          o("bad");
        }
        setTimeout(() => o(""), 1800);
      }}
      aria-label={label ?? `${tx("انسخ", "Copy")} ${text}`}
      title={text}
      className={cx(
        "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-surface-2",
        r === "bad" && "text-danger",
        className,
      )}
    >
      {r === "ok" ? <CheckIcon size={17} className="text-brand-ink" /> : <CopyIcon size={17} />}
      {r === "ok" ? tx("انتسخ", "Copied") : r === "bad" ? tx("ما انتسخ", "Not copied") : label}
    </button>
  );
}

export function TrendBars({ rows, label, height = "h-40" }) {
  let [n, r] = useState(null),
    o = Math.max(1, ...rows.map((i) => i.value)),
    s = Math.ceil(rows.length / 8),
    l = n === null ? null : rows[n];
  return (
    <figure className="relative">
      <div
        dir="ltr"
        className={cx("relative flex items-stretch gap-[2px]", height)}
        aria-hidden
        onPointerLeave={() => r(null)}
      >
        {rows.map((i, c) => (
          <div
            key={i.key}
            onPointerEnter={() => r(c)}
            onPointerDown={() => r(c)}
            className="flex min-w-0 flex-1 cursor-default flex-col justify-end"
          >
            <div
              className={cx(
                "mx-auto w-full max-w-9 rounded-t-[4px] transition-colors",
                i.value ? (n === c ? "bg-brand-hover" : "bg-brand") : "bg-line",
              )}
              style={{
                height: i.value ? `max(4px, ${(i.value / o) * 100}%)` : 2,
              }}
            />
          </div>
        ))}
        {l && (
          <div
            dir="auto"
            className="num pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-ink px-3 py-2 text-center text-xs font-semibold leading-5 text-bg shadow-float"
            style={{
              left: `clamp(4rem, ${((n + 0.5) / rows.length) * 100}%, calc(100% - 4rem))`,
            }}
          >
            {l.tip}
          </div>
        )}
      </div>
      <div
        dir="ltr"
        className="num mt-1.5 flex gap-[2px] border-t border-line pt-1.5 text-[.7rem] text-muted"
        aria-hidden
      >
        {rows.map((i, c) => (
          <span key={i.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap last:justify-end">
            {(c % s === 0 && rows.length - 1 - c >= s) || c === rows.length - 1 ? i.short : ""}
          </span>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <tbody>
            {rows.map((i) => (
              <tr key={i.key}>
                <th scope="row">{i.key}</th>
                <td>{i.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export const dayMonth = (e) => `${Number(e.slice(8))}/${Number(e.slice(5, 7))}`;

export function exportCsv(e, t) {
  let a = (r) => `"${(typeof r == "string" && /^[=+\-@\t]/.test(r) ? `'${r}` : String(r)).replaceAll('"', '""')}"`,
    n = document.createElement("a");
  ((n.href = URL.createObjectURL(
    new Blob(
      [
        `﻿${t.map((r) => r.map(a).join(",")).join(`\r
`)}`,
      ],
      {
        type: "text/csv",
      },
    ),
  )),
    (n.download = e),
    n.click(),
    setTimeout(() => URL.revokeObjectURL(n.href), 1e3));
}
