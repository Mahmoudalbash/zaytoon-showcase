"use client";
import { Money, cx } from "../ui/basics";

export const DarkFigure = ({ label, value, note, lang }) => (
  <div
    className={
      "border-white/15 p-4 max-lg:odd:border-e max-lg:[&:nth-child(-n+2)]:border-b sm:p-5 lg:border-e lg:last:border-e-0"
    }
  >
    <p className="text-sm text-white/80">{label}</p>
    <p className="num mt-1 text-2xl font-bold sm:text-3xl">
      {typeof value == "number" ? <Money v={value} c="USD" lang={lang} /> : value}
    </p>
    <p className="num mt-1 text-xs leading-5 text-white/75">{note}</p>
  </div>
);

export const DarkFigures = ({ children }) => (
  <section className="grid grid-cols-2 overflow-hidden rounded-3xl bg-deep text-white lg:grid-cols-4">
    {children}
  </section>
);

export function KindBars({ rows, color, lang, empty }) {
  let r = Math.max(1, ...rows.map((s) => s.cents)),
    o = rows.reduce((s, l) => s + l.cents, 0);
  return rows.length ? (
    <ul className="space-y-3 pt-1">
      {rows.map((s) => (
        <li key={s.key}>
          <p className="flex justify-between gap-3 text-sm">
            <span className="min-w-0 truncate">{s.name}</span>
            <span className="num shrink-0">
              <Money v={s.cents} c="USD" lang={lang} className="font-bold" />{" "}
              <span className="text-muted" dir="ltr">
                {Math.round((s.cents / o) * 100)}%
              </span>
            </span>
          </p>
          <span aria-hidden className="mt-1 block h-2 overflow-hidden rounded-full bg-surface-2">
            <span
              className={cx("block h-full rounded-full", color)}
              style={{
                width: `${(s.cents / r) * 100}%`,
              }}
            />
          </span>
        </li>
      ))}
    </ul>
  ) : (
    <p className="py-8 text-center leading-7 text-muted">{empty}</p>
  );
}
