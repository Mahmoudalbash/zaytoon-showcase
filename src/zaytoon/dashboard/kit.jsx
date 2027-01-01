"use client";
import { Fragment, createContext, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckIcon,
  ChevronDownIcon,
  CircleExclamationPointIcon,
  CircleQuestionMarkIcon,
  CopyIcon,
  GripVerticalIcon,
  ImagePlusIcon,
  LockIcon,
  TrashIcon,
} from "../ui/icons";
import { Button, EmptyState, IconButton, Sheet, cx, inputClass } from "../ui/basics";
import { PLANS, planFor, planHas } from "../lib/plans";
import { latinDigits } from "../lib/phone";
import { isRtl, languageOf, menuLanguages } from "../lib/languages";
import { usePref } from "../ui/preferences";
import { account } from "../data/account";

export const DashContext = createContext(null);

export function useDash() {
  let e = useContext(DashContext);
  if (!e) throw new Error("useDash خارج اللوحة");
  return e;
}

export function saveErrors(e, t) {
  return {
    name: e("اكتب الاسم", "Enter a name"),
    price: e(
      "السعر غير صحيح. السعر قبل الخصم لازم يكون أكبر من السعر الحالي",
      "Check the price. The old price must be higher than the current one",
    ),
    plan: e("هالميزة مش ضمن باقتك", "This isn't in your plan"),
    limit: e(
      "وصلت لحد الأصناف بباقتك. رقّي الباقة لتضيف أكتر",
      "You reached your plan's item limit. Upgrade to add more",
    ),
    options: e(
      "كمّل أسماء وأسعار الخيارات والإضافات، أو احذف الفاضي",
      "Complete option names and prices, or remove empty ones",
    ),
    combo: e(
      "الكومبو بده خانتين على الأقل، وبكل خانة اسم وصنف",
      "A combo needs at least two slots, each with a name and an item",
    ),
    photo: e("ما قدرنا نقرأ الصورة", "We couldn't read that image"),
    code: e("الكود أحرف إنجليزية وأرقام بس، بدون فراغات", "Use English letters and digits only, no spaces"),
    taken: e("هالاسم أو الكود مستخدم قبل", "That name or code is already in use"),
    value: e("قيمة الخصم غير صحيحة", "Check the discount value"),
    dates: e("تاريخ النهاية لازم يكون بعد البداية", "The end date must be after the start"),
    missing: e("ما لقيناه، يمكن انحذف", "Not found, it may have been deleted"),
    target: e("اختر القسم", "Choose a category"),
    shift: e("كمّل وقت البداية والنهاية لكل شفت", "Set a start and end for every shift"),
    overlap: e("في شفتات داخلة ببعض. عدّل الأوقات", "Some shifts overlap. Adjust the times"),
    nohours: e("لازم شفت واحد على الأقل بالأسبوع", "Add at least one shift in the week"),
    phone: e("رقم الجوال غير صحيح", "Check the phone number"),
    pixel: e("هالمعرّف مش مظبوط، انسخه من جديد", "This ID doesn't look right, copy it again"),
    types: e("اختر نوع طلب واحد على الأقل", "Choose at least one order type"),
    number: e("في رقم غير صحيح", "One of the numbers is invalid"),
    tax: e("اكتب نسبة الضريبة، لازم تكون أكبر من صفر", "Enter the tax rate, it must be above zero"),
    contrast: e(
      "الألوان قريبة من بعض وما بتنقرأ. اضغط «عدّل الألوان» وبتتناسق لحالها",
      `These colours are too close to read. Press "Fix colours" and they'll sort themselves out`,
    ),
    distance: e(
      "أسعار التوصيل لازم تكون أرقام صحيحة بدون فواصل، والحد الأقصى أكبر من المسافة الأساسية",
      "Delivery prices must be whole numbers, and the limit must be above the base distance",
    ),
    loyalty: e("راجع أرقام برنامج الولاء، لازم تكون أكبر من صفر", "Check the loyalty numbers, they must be above zero"),
    location: e("موقع المطعم غير صحيح", "Check the restaurant's location"),
    color: e("كود اللون غير صحيح", "Invalid colour code"),
    google: e(
      "هاد مش رابط تقييم من جوجل. انسخه من ملفك التجاري على جوجل",
      "That isn't a Google review link. Copy it from your Google Business Profile",
    ),
    social: e(
      "في رابط سوشيال مش صحيح. اكتب اسم الحساب بس، أو الصق رابطه من نفس المنصة",
      "One of the social links isn't right. Type just the account name, or paste its link from that platform",
    ),
    lowprice: e("في صنف سعره بيصير صفر أو أقل", "One of the prices would drop to zero or less"),
    url: e("الرابط لازم يبدأ بـ https://", "The link must start with https://"),
  }[t];
}

export function PageHead({ title, text, help, children }) {
  let { tx } = useDash();
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="flex items-center gap-1 text-2xl font-bold">
          {title}
          {help && (
            <Link
              href={`/dashboard/help?a=${help}`}
              aria-label={tx("شرح هالصفحة", "Help for this page")}
              title={tx("شرح هالصفحة", "Help for this page")}
              className="grid size-11 place-items-center rounded-xl text-muted hover:bg-surface-2"
            >
              <CircleQuestionMarkIcon size={19} />
            </Link>
          )}
        </h1>
        {text && <p className="mt-0.5 max-w-prose leading-7 text-muted">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

export function Card({ title, text, action, children, className }) {
  return (
    <section className={cx("min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-5", className)}>
      {title && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold">{title}</h2>
            {text && <p className="mt-0.5 text-sm leading-6 text-muted">{text}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function FoldCard({ title, text, state, children, open }) {
  return (
    <details open={open} className="group min-w-0 rounded-2xl border border-line bg-surface">
      <summary
        className={
          "flex min-h-16 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden"
        }
      >
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{title}</span>
          {text && <span className="block text-sm leading-6 text-muted">{text}</span>}
        </span>
        {state && (
          <span className="shrink-0 rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted">{state}</span>
        )}
        <ChevronDownIcon size={20} className="shrink-0 text-muted transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-line p-4 sm:p-5">{children}</div>
    </details>
  );
}

export function PageTabs({ links }) {
  return (
    <nav className="mb-5 inline-flex gap-1 rounded-2xl bg-surface-2 p-1">
      {links.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.on ? "page" : undefined}
          className={cx(
            "flex min-h-11 items-center rounded-xl px-5 text-sm font-semibold",
            t.on ? "bg-surface text-brand-ink shadow-card" : "text-muted hover:text-ink",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}

export function useTab(e, t = "tab") {
  let a = useSearchParams().get(t);
  return a && e.includes(a) ? a : e[0];
}

export function TabBar({ tabs, value, param = "tab" }) {
  let n = useRef(null);
  return (
    useEffect(() => {
      n.current?.querySelector("[aria-current=page]")?.scrollIntoView({
        block: "nearest",
        inline: "center",
      });
    }, [value]),
    (
      <nav
        ref={n}
        className="no-scrollbar -mx-4 mb-5 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0"
      >
        {tabs.map((r) => (
          <Link
            key={r.id}
            href={`?${param}=${r.id}`}
            scroll={false}
            aria-current={value === r.id ? "page" : undefined}
            className={cx(
              "flex h-12 shrink-0 items-center border-b-[3px] px-3.5 text-sm font-semibold",
              value === r.id ? "border-brand text-brand-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {r.label}
          </Link>
        ))}
      </nav>
    )
  );
}

export function useParamAction(e, t) {
  let a = useSearchParams(),
    n = useRouter(),
    r = a.get(e);
  useEffect(() => {
    r &&
      (t(r),
      n.replace(window.location.pathname, {
        scroll: false,
      }));
  }, [r]);
}

export function PlanTag({ feature }) {
  let { lang } = useDash();
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-alert-soft px-2.5 py-1 text-xs font-semibold text-alert">
      <LockIcon size={12} /> {PLANS[planFor(feature)].name[lang]}
    </span>
  );
}

export function UpgradeBox({ feature, title, text }) {
  let { tx, lang, openPlans } = useDash(),
    i = PLANS[planFor(feature)].name[lang];
  return (
    <EmptyState
      art={
        <span className="grid size-28 place-items-center rounded-full bg-brand-soft text-brand-ink">
          <LockIcon size={40} />
        </span>
      }
      title={title}
      text={text}
    >
      <Button onClick={openPlans}>{tx(`رقّي للباقة ${i}`, `Upgrade to ${i}`)}</Button>
    </EmptyState>
  );
}

export function PlanGate({ feature, children }) {
  let { db, tx, lang, openPlans } = useDash();
  return planHas(db.restaurant.plan, feature) ? (
    <>{children}</>
  ) : (
    <div className="relative">
      <div inert className="pointer-events-none select-none opacity-45">
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <Button onClick={openPlans} className="shadow-float">
          <LockIcon size={16} /> {tx("متوفرة بالباقة", "Available on")} {PLANS[planFor(feature)].name[lang]}
        </Button>
      </div>
    </div>
  );
}

export function SwitchRow({ checked, onChange, label, hint, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center gap-4 py-1.5 text-start disabled:opacity-50"
    >
      <span className="flex-1">
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-sm leading-6 text-muted">{hint}</span>}
      </span>
      <Switch on={checked} />
    </button>
  );
}

export const Switch = ({ on }) => (
  <span
    className={cx(
      "flex h-7 w-12 shrink-0 rounded-full p-1 transition",
      on ? "justify-end bg-brand" : "justify-start bg-muted/40",
    )}
  >
    <span className="size-5 rounded-full bg-white shadow" />
  </span>
);

export function NumberInput({ value, onChange, className, whole, ...r }) {
  let [o, i] = useState(value === undefined ? "" : String(value));
  return (
    useEffect(() => {
      i((l) => (l !== "" && Number(l) === value ? l : value === undefined ? "" : String(value)));
    }, [value]),
    (
      <input
        {...r}
        inputMode="decimal"
        dir="ltr"
        value={o}
        className={cx(inputClass, "num rtl:text-right", className)}
        onChange={(l) => {
          let u = latinDigits(l.target.value)
            .replace(whole ? /\..*|\D/g : /[^\d.]/g, "")
            .replace(/(\..*)\./g, "$1");
          (i(u), onChange(u === "" || u === "." ? undefined : Number(u)));
        }}
      />
    )
  );
}

export function TextPair({ label, value, onChange, area, hint, error, small, placeholder }) {
  let { db, tx } = useDash(),
    f = menuLanguages(db.restaurant).slice(1),
    [m, p] = usePref("zaytoon-edit-lang", "en"),
    y = f.includes(m) ? m : f[0],
    S = f.length > 1,
    v = (b) => {
      let { native, html } = languageOf(b),
        I = {
          dir: isRtl(b) ? "rtl" : "ltr",
          lang: html ?? b,
          value: value[b] ?? "",
          "aria-label": `${label} (${native})`,
          placeholder: b === "ar" ? (placeholder ?? "عربي") : native,
          className: cx(
            inputClass,
            small && "min-h-11 py-2 text-sm",
            b !== "ar" && S && (isRtl(b) ? "pl-24" : "pr-24"),
          ),
        };
      return area ? (
        <textarea
          rows={2}
          {...I}
          onChange={(E) =>
            onChange({
              ...value,
              [b]: E.target.value,
            })
          }
        />
      ) : (
        <input
          {...I}
          onChange={(E) =>
            onChange({
              ...value,
              [b]: E.target.value,
            })
          }
        />
      );
    },
    w = y && !!value.ar.trim() && !value[y]?.trim();
  return (
    <div>
      {!small && (
        <span className="mb-1.5 flex items-center gap-2 text-sm font-medium">
          {label}
          {w && (
            <span className="text-xs font-normal text-alert">
              {tx(`ناقص ${languageOf(y).ar}`, `${languageOf(y).en} missing`)}
            </span>
          )}
        </span>
      )}
      <div className={cx("grid gap-2", y && "grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))]")}>
        {v("ar")}
        {y && (
          <div className="relative">
            {v(y)}
            {S && (
              <select
                aria-label={tx("لغة الخانة التانية", "Second field language")}
                title={tx("بدّل اللغة", "Change language")}
                value={y}
                onChange={(b) => p(b.target.value)}
                className={cx(
                  "absolute top-0 h-11 w-[5.5rem] cursor-pointer truncate rounded-xl bg-transparent px-1.5 text-xs font-semibold text-brand-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                  isRtl(y) ? "left-0" : "right-0",
                )}
              >
                {f.map((b) => (
                  <option key={b} value={b}>
                    {languageOf(b).native}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

export function Segments({ value, options, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((r) => (
        <button
          key={r.id}
          type="button"
          role="radio"
          aria-checked={value === r.id}
          onClick={() => onChange(r.id)}
          className={cx(
            "flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition",
            value === r.id ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
          )}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

export const unsaved = {
  current: false,
};

export function useDraft(e) {
  let [t, a] = useState(null),
    n = t ?? e,
    r = t !== null && JSON.stringify(t) !== JSON.stringify(e);
  return (
    useEffect(() => {
      if (((unsaved.current = r), !r)) return;
      let o = (i) => i.preventDefault();
      return (
        addEventListener("beforeunload", o),
        () => {
          ((unsaved.current = false), removeEventListener("beforeunload", o));
        }
      );
    }, [r]),
    {
      value: n,
      dirty: r,
      set: (o) =>
        a((i) => ({
          ...(i ?? e),
          ...o,
        })),
      revert: () => a(null),
    }
  );
}

export function SaveBar({ dirty, onSave, onRevert, error }) {
  let { tx } = useDash();
  return dirty ? (
    <div
      data-savebar
      className="fixed inset-x-3 bottom-20 z-30 mx-auto max-w-2xl animate-[rise_.2s_ease-out] rounded-2xl border border-line bg-surface p-3 shadow-float lg:bottom-5"
    >
      {error && (
        <p role="alert" className="mb-2 flex items-center gap-2 px-2 text-sm font-semibold text-danger">
          <CircleExclamationPointIcon size={17} className="shrink-0" /> {error}
        </p>
      )}
      <div className="flex items-center gap-2">
        <p className="flex-1 ps-2 text-sm font-semibold">{tx("عندك تغييرات غير محفوظة", "You have unsaved changes")}</p>
        <Button variant="ghost" onClick={onRevert}>
          {tx("تراجع", "Discard")}
        </Button>
        <Button onClick={onSave}>{tx("حفظ ونشر", "Save & publish")}</Button>
      </div>
    </div>
  ) : null;
}

export function ConfirmSheet({ open, title, text, action, onConfirm, onClose, children, disabled }) {
  let { tx } = useDash();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            {tx("رجوع", "Go back")}
          </Button>
          <Button variant="danger" className="flex-1" disabled={disabled} onClick={onConfirm}>
            {action}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 p-5">
        {text && <p className="leading-7">{text}</p>}
        {children}
      </div>
    </Sheet>
  );
}

export function SortableList({ items, onReorder, render, label }) {
  let { tx } = useDash(),
    o = useRef(null),
    [i, l] = useState(null),
    u = i?.order ?? items.map((y) => y.id),
    c = u.map((y) => items.find((S) => S.id === y)).filter((y) => y !== undefined),
    f = useRef({
      move: (y) => {},
      drop: () => {},
    }),
    m = i !== null;
  (useEffect(() => {
    if (!m) return;
    let y = (w) => f.current.move(w),
      S = () => f.current.drop(),
      v = () => l(null);
    return (
      addEventListener("pointermove", y),
      addEventListener("pointerup", S),
      addEventListener("pointercancel", v),
      () => {
        (removeEventListener("pointermove", y),
          removeEventListener("pointerup", S),
          removeEventListener("pointercancel", v));
      }
    );
  }, [m]),
    (f.current.move = (y) => {
      if (!i || !o.current) return;
      let w = [...o.current.children]
          .filter((x) => x.dataset.id !== i.id)
          .filter((x) => y.clientY > x.getBoundingClientRect().top + x.offsetHeight / 2).length,
        b = i.order.filter((x) => x !== i.id);
      (b.splice(w, 0, i.id),
        b.join() !== i.order.join() &&
          l({
            ...i,
            order: b,
          }),
        y.clientY < 90 && scrollBy(0, -12),
        y.clientY > innerHeight - 110 && scrollBy(0, 12));
    }),
    (f.current.drop = () => {
      (i && i.order.join() !== items.map((y) => y.id).join() && onReorder(i.order), l(null));
    }));
  let p = (y, S) => {
    let v = y.key === "ArrowUp" ? -1 : y.key === "ArrowDown" ? 1 : 0,
      w = u.indexOf(S);
    if (!v || w + v < 0 || w + v >= u.length) return;
    y.preventDefault();
    let b = [...u];
    (b.splice(w, 1), b.splice(w + v, 0, S), onReorder(b));
  };
  return (
    <ul ref={o} className="divide-y divide-line">
      {c.map((y) => (
        <li
          key={y.id}
          data-id={y.id}
          className={cx("transition-colors", i?.id === y.id && "relative z-10 rounded-xl bg-brand-soft shadow-card")}
        >
          {render(
            y,
            <button
              type="button"
              aria-label={tx(`رتّب ${label(y)}. اسحب أو استعمل الأسهم`, `Reorder ${label(y)}. Drag or use arrow keys`)}
              className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-xl text-muted hover:bg-surface-2 active:cursor-grabbing"
              onPointerDown={(S) =>
                S.button === 0 &&
                l({
                  id: y.id,
                  order: items.map((v) => v.id),
                })
              }
              onKeyDown={(S) => p(S, y.id)}
            >
              <GripVerticalIcon size={19} />
            </button>,
          )}
        </li>
      ))}
    </ul>
  );
}

export async function shrinkPhoto(e, t) {
  let a = await createImageBitmap(e),
    n = Math.min(1, t / Math.max(a.width, a.height)),
    r = document.createElement("canvas");
  return (
    (r.width = Math.round(a.width * n)),
    (r.height = Math.round(a.height * n)),
    r.getContext("2d").drawImage(a, 0, 0, r.width, r.height),
    r.toDataURL("image/webp", 0.8)
  );
}

export function PhotoInput({ label, max, busy, setBusy, onChange, many, camera }) {
  let { tx, toast } = useDash();
  return (
    <input
      type="file"
      accept="image/*"
      multiple={many}
      capture={camera ? "environment" : undefined}
      className="sr-only"
      disabled={busy}
      aria-label={label}
      onChange={async (c) => {
        let f = [...(c.target.files ?? [])].slice(0, many ? 20 : 1);
        if (((c.target.value = ""), !!f.length)) {
          setBusy(true);
          for (let m of f)
            try {
              onChange(await shrinkPhoto(m, max));
            } catch {
              toast(saveErrors(tx, "photo"), {
                bad: true,
              });
            }
          setBusy(false);
        }
      }}
    />
  );
}

export function PhotoField({ label, value, onChange }) {
  let { tx } = useDash(),
    [r, o] = useState(false);
  return (
    <div className="relative shrink-0">
      <label
        title={label}
        className={cx(
          "grid size-14 cursor-pointer place-items-center overflow-hidden rounded-xl border bg-surface text-brand-ink focus-within:ring-2 focus-within:ring-brand",
          value ? "border-line" : "border-dashed border-muted/60 hover:bg-brand-soft",
          r && "opacity-60",
        )}
      >
        {value ? <img src={value} alt="" className="size-full object-cover" /> : <ImagePlusIcon size={20} />}
        <PhotoInput label={label} max={320} busy={r} setBusy={o} onChange={onChange} />
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange(undefined)}
          className="mx-auto block min-h-8 text-xs font-semibold text-muted hover:text-danger"
        >
          {tx("شيلها", "Remove")}
        </button>
      )}
    </div>
  );
}

export function ColorField({ label, value, onChange, max, fallback, className }) {
  let { tx } = useDash(),
    [l, u] = useState(false);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <div className="flex flex-wrap items-center gap-3">
        <div className={cx("shrink-0 overflow-hidden border border-line", className)}>
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : fallback}
        </div>
        <div className="flex gap-1">
          <label
            className={cx(
              "inline-flex min-h-11 cursor-pointer whitespace-nowrap items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink focus-within:ring-2 focus-within:ring-brand",
              l && "opacity-60",
            )}
          >
            <ImagePlusIcon size={18} /> {value ? tx("بدّل", "Replace") : tx("ارفع صورة", "Upload")}
            <PhotoInput label={label} max={max} busy={l} setBusy={u} onChange={onChange} />
          </label>
          {value && (
            <IconButton label={tx("احذف الصورة", "Remove image")} onClick={() => onChange(null)}>
              <TrashIcon size={18} />
            </IconButton>
          )}
        </div>
      </div>
    </div>
  );
}

export function CopyRow({ text, label, className }) {
  let { tx, toast } = useDash(),
    [o, i] = useState(false);
  return (
    <Button
      variant="soft"
      className={className}
      onClick={async () => {
        try {
          (await navigator.clipboard.writeText(text), i(true), setTimeout(() => i(false), 1800));
        } catch {
          toast(tx("ما قدرنا ننسخ. حدّد النص وانسخه يدوياً", "Couldn't copy. Select the text and copy it"), {
            bad: true,
          });
        }
      }}
    >
      {o ? <CheckIcon size={17} /> : <CopyIcon size={17} />} {o ? tx("انتسخ", "Copied") : label}
    </Button>
  );
}

export function downloadBlob(e, t) {
  let a = document.createElement("a");
  ((a.href = URL.createObjectURL(t)), (a.download = e), a.click(), setTimeout(() => URL.revokeObjectURL(a.href), 5e3));
}

export function toCsv(e) {
  let t = (a) => {
    let n = a == null ? "" : String(a);
    return (
      typeof a == "string" && /^[=@\t]|^[+-](?!\d+$)/.test(n) && (n = `'${n}`),
      /[",\n]/.test(n) ? `"${n.replaceAll('"', '""')}"` : n
    );
  };
  return `﻿${e.map((a) => a.map(t).join(",")).join(`\r
`)}`;
}

export const downloadCsv = (e, t) =>
  downloadBlob(
    `${e}.csv`,
    new Blob([toCsv(t)], {
      type: "text/csv;charset=utf-8",
    }),
  );

export function useEnterBranch() {
  let e = useRouter(),
    { toast, tx } = useDash();
  return async (n, r = "/dashboard") => {
    if (unsaved.current)
      return toast(tx("احفظ تعديلاتك أول، وبعدها بدّل الفرع", "Save your changes before switching"), {
        bad: true,
      });
    (await account.switchBranch(n))
      ? e.push(r)
      : toast(tx("ما قدرنا نفتح الفرع، جرّب من جديد", "We couldn't open the branch, try again"), {
          bad: true,
        });
  };
}
