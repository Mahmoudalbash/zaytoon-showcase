"use client";
import { customerText } from "../texts/customer";
import { deliverySlots } from "../lib/schedule";
import { addDays, zonedParts } from "../lib/time";
import { clockTime, shortDate } from "../lib/orderTexts";
import { cx, inputClass } from "../ui/basics";
import { CalendarClockIcon, ZapIcon } from "../ui/icons";

export function SchedulePicker({ db, now, type, lang, value, onChange, error }) {
  let l = customerText(lang),
    u = db.restaurant,
    c = deliverySlots(u, now, db.demo.open);
  if (!c.length) return null;
  let f = c.find((S) => value !== undefined && S.times.includes(value)) ?? c[0],
    m = zonedParts(now, u.timezone).date,
    p = (S, v) => (v === 0 && S <= m ? l("today") : S === addDays(m, 1) ? l("tomorrow") : shortDate(S, lang)),
    y = "flex min-h-14 items-center gap-2.5 rounded-xl border px-3.5 text-start text-sm font-semibold transition";
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{l("when")}</legend>
      <div role="radiogroup" className="grid grid-cols-2 gap-2">
        <button
          type="button"
          role="radio"
          aria-checked={value === undefined}
          onClick={() => onChange(undefined)}
          className={cx(
            y,
            value === undefined ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
          )}
        >
          <ZapIcon size={18} className="shrink-0" />
          <span>
            {l("whenNow")}
            <span className="num block text-xs font-normal text-muted">
              {"~ "}
              {u.eta[type]} {l("minutes")}
            </span>
          </span>
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={value !== undefined}
          onClick={() => value === undefined && onChange(c[0].times[0])}
          className={cx(
            y,
            value !== undefined ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
          )}
        >
          <CalendarClockIcon size={18} className="shrink-0" />
          {l("whenLater")}
        </button>
      </div>
      {value !== undefined && (
        <div className="mt-2 flex flex-wrap gap-2">
          {c.length > 1 && (
            <select
              aria-label={l("day")}
              value={f.date}
              onChange={(S) => onChange(c.find((v) => v.date === S.target.value).times[0])}
              className={cx(inputClass, "w-auto min-w-32 flex-1")}
            >
              {c.map((S, v) => (
                <option key={S.date} value={S.date}>
                  {p(S.date, v)}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label={l("time")}
            value={f.times.includes(value) ? value : ""}
            onChange={(S) => onChange(Number(S.target.value))}
            className={cx(inputClass, "num w-auto min-w-32 flex-1")}
          >
            {!f.times.includes(value) && <option value="">{l("pickTime")}</option>}
            {f.times.map((S) => (
              <option key={S} value={S}>
                {clockTime(S, u.timezone, lang)}
                {zonedParts(S, u.timezone).date > f.date && f.date >= m ? ` (${l("afterMidnight")})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
