"use client";
import { Fragment, useState } from "react";
import { minutesOf } from "../lib/time";
import { Card, Segments, SwitchRow, useDash } from "./kit";
import { Button, Field, IconButton, cx, inputClass } from "../ui/basics";
import {
  CopyCheckIcon,
  InfoIcon,
  MoonIcon,
  PlusIcon,
  TriangleExclamationPointIcon,
  WandSparklesIcon,
  XIcon,
} from "../ui/icons";
import { shiftsOverlap } from "../lib/restaurantActions";
import { WEEKDAYS, clockTime } from "../lib/orderTexts";
import { staffActions } from "../data/hooks";

export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

export const DAY_MINUTES = 1440;

export const asClock = (e) => {
  let t = ((e % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export function hourText(e, t) {
  let a = minutesOf(e),
    n = Math.floor(a / 60),
    r = `${n % 12 || 12}:${String(a % 60).padStart(2, "0")}`;
  return t === "en"
    ? `${r} ${n < 12 ? "AM" : "PM"}${n === 0 ? " (midnight)" : n === 12 ? " (noon)" : ""}`
    : `${r} ${n < 4 ? "بالليل" : n < 12 ? "الصبح" : n < 15 ? "الظهر" : n < 18 ? "العصر" : "المسا"}`;
}

export const shiftLength = (e) => {
  let t = minutesOf(e.to) - minutesOf(e.from);
  return t <= 0 ? t + DAY_MINUTES : t;
};

export const same = (e, t) => JSON.stringify(e) === JSON.stringify(t);

export function useShiftText() {
  let { tx, lang } = useDash();
  return {
    span: (n) => {
      let r = Math.floor(n / 60),
        o = n % 60;
      return tx(
        [r && (r === 1 ? "ساعة" : r === 2 ? "ساعتين" : r < 11 ? `${r} ساعات` : `${r} ساعة`), o && `${o} دقيقة`]
          .filter(Boolean)
          .join(" و"),
        [r && `${r} h`, o && `${o} min`].filter(Boolean).join(" "),
      );
    },
    at: (n) => hourText(n, lang),
  };
}

export function TimeField({ value, after, label, onChange }) {
  let { tx } = useDash(),
    { span, at } = useShiftText(),
    l = after === undefined ? 240 : minutesOf(after),
    c = Array.from(
      {
        length: 96,
      },
      (f, m) => l + (after === undefined ? m : m + 1) * 15,
    )
      .map((f) => ({
        m: after === undefined ? f : Math.ceil(f / 15) * 15,
      }))
      .map(({ m }) => asClock(m))
      .filter((f, m, p) => p.indexOf(f) === m && (after === undefined || f !== after));
  return (
    value && !c.includes(value) && c.unshift(value),
    (
      <select
        aria-label={label}
        value={value}
        onChange={(f) => onChange(f.target.value)}
        className={cx(inputClass, "num min-w-0 px-2.5 text-[.95rem]")}
      >
        {!value && <option value="">{tx("اختر", "Choose")}</option>}
        {c.map((f) => (
          <option key={f} value={f}>
            {at(f)}
            {after !== undefined && f !== after
              ? ` · ${span(
                  shiftLength({
                    from: after,
                    to: f,
                  }),
                )}`
              : ""}
          </option>
        ))}
      </select>
    )
  );
}

export function DayShifts({ shifts, onChange, name, keepOne }) {
  let { tx } = useDash(),
    { span } = useShiftText(),
    i = shifts.length === 1 && shifts[0].from !== "" && shifts[0].from === shifts[0].to,
    l = (c, f) =>
      onChange(
        shifts.map((m, p) =>
          p === c
            ? {
                ...m,
                ...f,
              }
            : m,
        ),
      ),
    u = () => {
      let c = shifts.at(-1),
        f = c ? minutesOf(c.to) + 180 : 540;
      onChange([
        ...shifts,
        {
          from: asClock(f),
          to: asClock(f + (c ? 300 : 480)),
        },
      ]);
    };
  return i ? (
    <div className="flex min-h-11 flex-wrap items-center gap-3">
      <p className="font-semibold text-brand-ink">{tx("مفتوح 24 ساعة", "Open 24 hours")}</p>
      <Button
        variant="ghost"
        className="px-3"
        onClick={() =>
          onChange([
            {
              from: "09:00",
              to: "23:00",
            },
          ])
        }
      >
        {tx("حدّد ساعات", "Set hours")}
      </Button>
    </div>
  ) : (
    <div className="space-y-2.5">
      {shifts.map((c, f) => (
        <div key={f} className="rounded-xl bg-surface-2 p-3">
          <div className="flex items-end gap-2">
            <div className="grid min-w-0 flex-1 grid-cols-[repeat(auto-fit,minmax(min(100%,10.5rem),1fr))] gap-2">
              <Field label={tx("بفتح", "Opens")}>
                <TimeField
                  label={`${name} ${tx("بفتح", "opens")}`}
                  value={c.from}
                  onChange={(m) =>
                    l(f, {
                      from: m,
                    })
                  }
                />
              </Field>
              <Field label={tx("بسكّر", "Closes")}>
                <TimeField
                  label={`${name} ${tx("بسكّر", "closes")}`}
                  value={c.to}
                  after={c.from}
                  onChange={(m) =>
                    l(f, {
                      to: m,
                    })
                  }
                />
              </Field>
            </div>
            {!(keepOne && shifts.length === 1) && (
              <IconButton
                label={tx("احذف الشفت", "Remove shift")}
                onClick={() => onChange(shifts.filter((m, p) => p !== f))}
              >
                <XIcon size={17} />
              </IconButton>
            )}
          </div>
          <p className="num mt-2 flex items-center gap-1.5 text-sm text-muted">
            {span(shiftLength(c))}
            {minutesOf(c.to) <= minutesOf(c.from) && (
              <>
                <MoonIcon size={14} />{" "}
                {tx(
                  "بيخلص بعد نص الليل، وبيضل محسوب على نفس اليوم",
                  "Ends after midnight and still counts as the same day",
                )}
              </>
            )}
          </p>
        </div>
      ))}
      <div className="flex flex-wrap gap-1">
        {shifts.length < 4 && (
          <Button variant="soft" onClick={u}>
            <PlusIcon size={16} /> {shifts.length ? tx("فترة تانية", "Another shift") : tx("أضف دوام", "Add hours")}
          </Button>
        )}
        <Button
          variant="ghost"
          className="text-muted"
          onClick={() =>
            onChange([
              {
                from: "05:00",
                to: "05:00",
              },
            ])
          }
        >
          {tx("مفتوح 24 ساعة", "Open 24 hours")}
        </Button>
      </div>
    </div>
  );
}

export function HoursTab({ value, set }) {
  let { db, tx, lang, now, toast } = useDash(),
    { at } = useShiftText(),
    u = db.restaurant,
    { hours } = value,
    f = WEEK_ORDER.filter((E) => hours[E]?.length),
    m = hours[f[0]] ?? [
      {
        from: "09:00",
        to: "23:00",
      },
    ],
    p = f.every((E) => same(hours[E], m)),
    [y, S] = useState(!p),
    v = y || !p,
    w = (E, z = f) =>
      set({
        hours: Object.fromEntries(WEEK_ORDER.map((C) => [C, z.includes(C) ? structuredClone(E) : []])),
      }),
    b = (E, z) =>
      set({
        hours: {
          ...hours,
          [E]: z,
        },
      }),
    x = shiftsOverlap(hours),
    k = (E) => `${v ? `${WEEKDAYS[E.day][lang]} ` : ""}${at(E.shift.from)} – ${at(E.shift.to)}`,
    I = () => {
      let E = x.fix,
        z = hours[E.day].filter((C) => C.from && C.to)[E.index];
      set({
        hours: Object.fromEntries(
          WEEK_ORDER.map((C) => [
            C,
            (hours[C] ?? []).map((O) =>
              O.from === z.from && O.to === z.to
                ? {
                    ...O,
                    [E.end]: E.time,
                  }
                : O,
            ),
          ]),
        ),
      });
    };
  return (
    <>
      <Card>
        <SwitchRow
          checked={!u.paused}
          onChange={(E) => {
            (staffActions.updateRestaurant({
              paused: !E,
            }),
              toast(
                E
                  ? tx("رجع استلام الطلبات", "Ordering is back on")
                  : tx("توقف استلام الطلبات. المنيو ضل للتصفح", "Ordering paused. The menu stays browsable"),
              ));
          }}
          label={tx("استلام الطلبات شغّال", "Accepting orders")}
          hint={tx(
            "طفّيه لو انزحم المطبخ. بينطبق فوراً بدون حفظ",
            "Turn off when the kitchen is slammed. Applies right away",
          )}
        />
      </Card>
      <Card
        title={tx("ساعات العمل", "Opening hours")}
        text={tx("بتسكّر وبترجع تفتح بنفس اليوم؟ أضف فترة تانية.", "Close and reopen the same day? Add another shift.")}
        action={
          u.hoursReviewedAt === null && (
            <Button
              variant="soft"
              onClick={() => {
                (staffActions.updateRestaurant({
                  hours: u.hours,
                }),
                  toast(tx("تمام، انحسبت مراجعتك", "Great, marked as reviewed")));
              }}
            >
              <CopyCheckIcon size={17} /> {tx("راجعتها، صحيحة", "Reviewed, correct")}
            </Button>
          )
        }
      >
        <Segments
          label={tx("الدوام", "Schedule")}
          value={v ? "each" : "same"}
          onChange={(E) => {
            (S(E === "each"), E === "same" && !p && w(m));
          }}
          options={[
            {
              id: "same",
              label: tx("نفس الدوام كل يوم", "Same every day"),
            },
            {
              id: "each",
              label: tx("كل يوم لحاله", "Different days"),
            },
          ]}
        />
        {x && (
          <div role="alert" className="mt-4 rounded-xl bg-danger-soft p-4 text-sm leading-6 text-danger">
            <p className="flex gap-2 font-semibold">
              <TriangleExclamationPointIcon size={18} className="mt-0.5 shrink-0" />
              <span className="num">
                {tx("في فترتين داخلات ببعض:", "Two shifts overlap:")}
                {" «"}
                {k(x.first)}
                {"» "}
                {tx("و", "and")}
                {" «"}
                {k(x.second)}»
              </span>
            </p>
            {x.fix ? (
              <Button className="mt-3" onClick={I}>
                <WandSparklesIcon size={17} /> {tx("قصدك", "Did you mean")} {at(x.fix.time)}
                {tx("؟ عدّلها", "? Fix it")}
              </Button>
            ) : (
              <p className="mt-1">
                {tx("خلّي الأولى تخلص قبل ما تبلّش التانية.", "Make the first one end before the second starts.")}
              </p>
            )}
          </div>
        )}
        {v ? (
          <ul className="mt-4 divide-y divide-line">
            {WEEK_ORDER.map((E) => {
              let z = hours[E] ?? [];
              return (
                <li key={E} className="py-3 last:pb-0">
                  <SwitchRow
                    checked={z.length > 0}
                    onChange={(C) => b(E, C ? structuredClone(m) : [])}
                    label={<b>{WEEKDAYS[E][lang]}</b>}
                    hint={z.length ? undefined : tx("إجازة", "Closed")}
                  />
                  {z.length > 0 && (
                    <div className="mt-1">
                      <DayShifts name={WEEKDAYS[E][lang]} shifts={z} onChange={(C) => b(E, C)} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-4 space-y-5">
            <DayShifts
              name={tx("كل يوم", "Every day")}
              shifts={m}
              keepOne
              onChange={(E) => w(E, f.length ? f : WEEK_ORDER)}
            />
            <div>
              <p className="mb-2 text-sm font-medium">
                {tx("أيام الدوام (اضغط على يوم الإجازة لتشيله)", "Working days (tap a day off to remove it)")}
              </p>
              <div className="flex flex-wrap gap-2">
                {WEEK_ORDER.map((E) => {
                  let z = f.includes(E);
                  return (
                    <button
                      key={E}
                      type="button"
                      aria-pressed={z}
                      onClick={() => w(m, z ? f.filter((C) => C !== E) : [...f, E])}
                      className={cx(
                        "min-h-11 rounded-xl border px-4 text-sm font-semibold",
                        z ? "border-brand bg-brand-soft text-brand-ink" : "border-line text-muted line-through",
                      )}
                    >
                      {WEEKDAYS[E][lang]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <p className="mt-5 flex gap-2 rounded-xl bg-surface-2 p-3.5 text-sm leading-6 text-muted">
          <InfoIcon size={18} className="mt-0.5 shrink-0" />
          {tx(
            "برا هالساعات المنيو للتصفح بس. ويوم الكاشير وترقيم الطلبات بيتبعوها كمان، فطلب الساعة 1 بالليل بيتبع يوم أمس.",
            "Outside these hours the menu is browse-only. The cashier's day and order numbers follow them too, so a 1 AM order belongs to the day before.",
          )}
        </p>
      </Card>
      <Card>
        <Field
          label={tx("المنطقة الزمنية", "Time zone")}
          hint={`${tx("الساعة عندك هلق", "Your time now")}: ${clockTime(now, value.timezone, lang)}`}
        >
          <select
            value={value.timezone}
            onChange={(E) =>
              set({
                timezone: E.target.value,
              })
            }
            className={inputClass}
          >
            {[
              ["Asia/Riyadh", tx("الرياض", "Riyadh")],
              ["Asia/Damascus", tx("دمشق", "Damascus")],
              ["Asia/Dubai", tx("دبي", "Dubai")],
              ["Asia/Amman", tx("عمّان", "Amman")],
              ["Asia/Beirut", tx("بيروت", "Beirut")],
              ["Asia/Kuwait", tx("الكويت", "Kuwait")],
              ["Africa/Cairo", tx("القاهرة", "Cairo")],
              ["Europe/Istanbul", tx("اسطنبول", "Istanbul")],
            ].map(([E, z]) => (
              <option key={E} value={E}>
                {z}
              </option>
            ))}
          </select>
        </Field>
      </Card>
    </>
  );
}
