"use client";
import { useState } from "react";
import { cx } from "./basics";

export function chartScale(e, t = 3) {
  if (e <= 0) return [0, 1];
  let a = e / t,
    n = 10 ** Math.floor(Math.log10(a)),
    r = [1, 2, 2.5, 5, 10].map((o) => o * n).find((o) => o >= a && Number.isInteger(o)) ?? Math.ceil(a);
  return Array.from(
    {
      length: Math.ceil(e / r) + 1,
    },
    (o, i) => i * r,
  );
}

export function BarChart({ data, format, label, tip }) {
  let [r, o] = useState(null),
    i = chartScale(Math.max(...data.map((c) => c.value))),
    l = i[i.length - 1],
    u = Math.ceil(data.length / 7);
  return (
    <figure aria-label={label} className="flex gap-2">
      <div className="flex h-52 flex-col-reverse justify-between text-xs text-muted" aria-hidden>
        {i.map((c) => (
          <span key={c} className="-my-2">
            {format(c)}
          </span>
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-52" onPointerLeave={() => o(null)}>
          {i.map((c) => (
            <span
              key={c}
              className="absolute inset-x-0 border-t border-line"
              style={{
                bottom: `${(c / l) * 100}%`,
              }}
            />
          ))}
          <div className="absolute inset-0 flex items-end">
            {data.map((c, f) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.label}
                onPointerEnter={() => o(f)}
                onFocus={() => o(f)}
                onBlur={() => o(null)}
                onClick={() => o(f)}
                className="group flex h-full min-w-0 flex-1 cursor-default items-end justify-center px-px outline-offset-0"
              >
                <span
                  className={cx(
                    "w-full max-w-6 rounded-t bg-brand transition-opacity",
                    r !== null && r !== f && "opacity-45",
                  )}
                  style={{
                    height: `${Math.max(c.value ? 0.8 : 0, (c.value / l) * 100)}%`,
                  }}
                />
              </button>
            ))}
          </div>
          {r !== null && data[r] && (
            <div
              role="status"
              className="pointer-events-none absolute -top-2 z-10 w-max max-w-48 -translate-y-full rounded-xl bg-ink px-3 py-2 text-xs leading-5 text-bg shadow-float"
              style={{
                insetInlineStart: `${Math.min(72, (r / data.length) * 100)}%`,
              }}
            >
              <p className="font-bold">{data[r].label}</p>
              {tip(data[r].id)}
            </div>
          )}
        </div>
        <div className="mt-2 flex text-xs text-muted" aria-hidden>
          {data.map((c, f) => (
            <span key={c.id} className="relative h-5 min-w-0 flex-1">
              {f % u === 0 && (
                <span className="num absolute start-0 whitespace-nowrap">{c.label.split(" ").at(-1)}</span>
              )}
            </span>
          ))}
        </div>
      </div>
    </figure>
  );
}

export function RankBars({ rows, className }) {
  let a = Math.max(1, ...rows.map((n) => n.value));
  return (
    <ul className={cx("space-y-3", className)}>
      {rows.map((n) => (
        <li key={n.id}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate font-medium">{n.label}</span>
            <span className="num shrink-0 font-bold">
              {n.text}
              {n.note && <span className="ms-2 font-normal text-muted">{n.note}</span>}
            </span>
          </div>
          <div className="h-2.5 rounded bg-surface-2">
            <div
              className="h-full rounded bg-brand"
              style={{
                width: `${(n.value / a) * 100}%`,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HeatGrid({ grid, days, hours, cellLabel, legend }) {
  let [o, i] = useState(null),
    l = Math.max(1, ...grid.flat()),
    u = (c) =>
      c ? `color-mix(in oklab, var(--brand) ${Math.round(14 + (c / l) * 86)}%, var(--surface))` : "var(--surface-2)";
  return (
    <figure onPointerLeave={() => i(null)}>
      <div className="overflow-x-auto pb-1">
        <div
          className="grid min-w-[34rem] gap-0.5"
          style={{
            gridTemplateColumns: `4.5rem repeat(${hours.length}, minmax(0, 1fr))`,
          }}
        >
          {grid.map((c, f) => (
            <div key={f} className="contents">
              <span className="self-center text-xs text-muted">{days[f]}</span>
              {hours.map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-label={cellLabel(f, m, c[m])}
                  onPointerEnter={() => i(cellLabel(f, m, c[m]))}
                  onFocus={() => i(cellLabel(f, m, c[m]))}
                  onClick={() => i(cellLabel(f, m, c[m]))}
                  className="h-7 cursor-default rounded-[3px]"
                  style={{
                    background: u(c[m]),
                  }}
                />
              ))}
            </div>
          ))}
          <span />
          {hours.map((c, f) => (
            <span key={c} className="num text-center text-[.7rem] text-muted">
              {f % 2 === 0 ? c : ""}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="mt-2 flex min-h-6 items-center justify-between gap-3 text-xs text-muted">
        <span className="num font-semibold text-ink">{o}</span>
        <span className="flex items-center gap-1.5">
          {legend[0]}
          {[0, 0.33, 0.66, 1].map((c) => (
            <span
              key={c}
              className="size-3.5 rounded-[3px]"
              style={{
                background: u(c * l),
              }}
            />
          ))}
          {legend[1]}
        </span>
      </figcaption>
    </figure>
  );
}
