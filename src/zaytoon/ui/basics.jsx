"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { useTheme } from "./preferences";
import { MoonIcon, SunIcon, XIcon } from "./icons";
import { moneyParts } from "../lib/money";

export function Button({ variant = "primary", busy, className, children, ...r }) {
  return (
    <button
      type="button"
      {...r}
      disabled={r.disabled || busy}
      aria-busy={busy}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition active:scale-[.98] disabled:opacity-50 disabled:active:scale-100",
        BUTTON_LOOKS[variant],
        className,
      )}
    >
      {busy ? (
        <span className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        children
      )}
    </button>
  );
}

export function IconButton({ label, className, children, ...n }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...n}
      className={cx(
        "inline-grid size-11 shrink-0 place-items-center rounded-xl transition hover:bg-surface-2 active:scale-95 disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function ThemeKeeper() {
  return (useTheme(), null);
}

export function ThemeToggle({ lang, className }) {
  let [a, n] = useTheme();
  return (
    <IconButton label={lang === "ar" ? "تبديل الوضع الداكن" : "Toggle dark mode"} onClick={n} className={className}>
      {a === "dark" ? <SunIcon size={19} /> : <MoonIcon size={19} />}
    </IconButton>
  );
}

export function Money({ v, c, lang, className }) {
  let { digits, symbol } = moneyParts(v, c, lang);
  return (
    <bdi dir={lang === "ar" ? "rtl" : "ltr"} className={cx("num whitespace-nowrap", className)}>
      {lang !== "ar" && <span className="text-[.75em] font-medium opacity-75">{symbol} </span>}
      <span dir="ltr">{digits}</span>
      {lang === "ar" && <span className="text-[.75em] font-medium opacity-75"> {symbol}</span>}
    </bdi>
  );
}

export function Sheet({ open, onClose, title, children, footer, variant, closeLabel, bare }) {
  let u = useRef(null);
  return (
    useEffect(() => {
      let c = u.current;
      if (c && (open && !c.open && c.showModal(), !open && c.open && c.close(), !!open))
        return (
          (document.documentElement.style.overflow = "hidden"),
          () => {
            document.documentElement.style.overflow = "";
          }
        );
    }, [open]),
    (
      <dialog
        ref={u}
        aria-label={title}
        className={cx("sheet", variant && `sheet-${variant}`)}
        onCancel={(c) => {
          (c.preventDefault(), onClose());
        }}
        onClick={(c) => c.target === c.currentTarget && onClose()}
      >
        {open && (
          <>
            {bare ? (
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full bg-surface/90 text-ink shadow-card backdrop-blur"
              >
                <XIcon size={20} />
              </button>
            ) : (
              <header className="flex shrink-0 items-center justify-between gap-3 border-b border-line py-2 pe-2 ps-5">
                <h2 className="text-lg font-bold">{title}</h2>
                <IconButton label={closeLabel} onClick={onClose}>
                  <XIcon size={20} />
                </IconButton>
              </header>
            )}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            {footer && (
              <footer className="shrink-0 border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                {footer}
              </footer>
            )}
          </>
        )}
      </dialog>
    )
  );
}

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? (
        <span role="alert" className="mt-1 block text-sm text-danger">
          {error}
        </span>
      ) : (
        hint && <span className="mt-1 block text-xs text-muted">{hint}</span>
      )}
    </label>
  );
}

export function DateInput({ value, onChange, max = "2099-12-31", className, ...r }) {
  let [o, i] = useState(value);
  return (
    useEffect(() => i(value), [value]),
    (
      <input
        {...r}
        type="date"
        max={max}
        value={o}
        className={cx(inputClass, "num", className)}
        onBlur={() => i(value)}
        onChange={(l) => {
          let u = l.target.value;
          (i(u), (!u || Number(u.slice(0, 4)) >= 2e3) && onChange(u));
        }}
      />
    )
  );
}

export function Stepper({ value, onChange, min = 1, label, small }) {
  let o = cx(
    "grid place-items-center rounded-lg text-xl leading-none text-brand-ink transition hover:bg-brand-soft disabled:opacity-30",
    small ? "size-11 text-lg" : "size-11",
  );
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-xl border border-line bg-surface">
      <button type="button" className={o} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="−1">
        −
      </button>
      <span className="num min-w-7 text-center font-semibold" aria-live="polite">
        {value}
      </span>
      <button type="button" className={o} onClick={() => onChange(value + 1)} disabled={value >= 50} aria-label="+1">
        +
      </button>
    </div>
  );
}

export function EmptyState({ art, title, text, children }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center px-6 py-12 text-center">
      <div className="mb-4 size-28">{art}</div>
      <p className="text-lg font-bold">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted">{text}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export const cx = (...e) => e.filter(Boolean).join(" ");

export const BUTTON_LOOKS = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover",
  soft: "bg-brand-soft text-brand-ink hover:brightness-95",
  outline: "border border-line bg-surface text-ink hover:bg-surface-2",
  ghost: "text-ink hover:bg-surface-2",
  danger: "bg-danger-soft text-danger hover:brightness-95",
};

export const inputClass =
  "w-full min-h-11 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25";
