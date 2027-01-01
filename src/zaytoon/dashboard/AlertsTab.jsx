"use client";
import { Fragment } from "react";
import { Card, NumberInput, PlanGate, SwitchRow, useDash } from "./kit";
import { businessDate } from "../lib/time";
import { salesTotals } from "../lib/reports";
import { SOUNDS, playSound, wakeAudio } from "../staff/sounds";
import { Field, Money, cx } from "../ui/basics";
import { PlayIcon } from "../ui/icons";
import { TestTag } from "./PaymentTab";
import { shortDate } from "../lib/orderTexts";

export function AlertsTab({ value, set }) {
  let { db, tx, lang, now } = useDash(),
    i = value.alerts,
    l = (f) =>
      set({
        alerts: {
          ...i,
          ...f,
        },
      }),
    u = businessDate(db.restaurant, now),
    c = salesTotals(
      db.orders.filter((f) => !f.deleted && f.businessDate === u),
      db.restaurant.currency,
    );
  return (
    <>
      <Card
        title={tx("صوت الطلب الجديد", "New-order sound")}
        text={tx(
          "بالكاشير وباللوحة. بيبلش ناعم وبيعلى شوي شوي لحين ما ينفتح الطلب.",
          "In the cashier and dashboard. It starts soft and grows louder until the order is opened.",
        )}
      >
        <PlanGate feature="orderAlerts">
          <div role="radiogroup" aria-label={tx("النغمة", "Tone")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {Object.keys(SOUNDS).map((f) => (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={i.tone === f}
                onClick={() => {
                  (l({
                    tone: f,
                  }),
                    wakeAudio().then(() => playSound(f, i.volume)));
                }}
                className={cx(
                  "rounded-xl border-2 p-3 text-start transition",
                  i.tone === f ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
                )}
              >
                <span className="flex items-center justify-between font-bold">
                  {SOUNDS[f].name[lang]}
                  <PlayIcon size={16} className="text-brand-ink" />
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-muted">{SOUNDS[f].mood[lang]}</span>
              </button>
            ))}
          </div>
          <label className="mb-3 mt-4 flex min-h-11 items-center gap-4">
            <span className="shrink-0 text-sm font-medium">{tx("مستوى الصوت", "Volume")}</span>
            <input
              type="range"
              min={10}
              max={100}
              step={10}
              value={i.volume}
              onChange={(f) =>
                l({
                  volume: Number(f.target.value),
                })
              }
              onPointerUp={() => {
                wakeAudio().then(() => playSound(i.tone, i.volume));
              }}
              className="h-11 min-w-0 flex-1 accent-[var(--brand)]"
            />
            <span className="num w-11 text-end text-sm font-semibold">{i.volume}%</span>
          </label>
          <SwitchRow
            checked={i.repeatSound}
            onChange={(f) =>
              l({
                repeatSound: f,
              })
            }
            label={tx("كرّر صوت الطلب الجديد لحين ما ينفتح", "Repeat the new-order sound until it's opened")}
            hint={tx("إذا طفيته بيرن مرة وحدة لكل طلب", "When off it rings once per order")}
          />
          <div className="mt-3 max-w-xs">
            <Field
              label={tx("اعتبر الطلب متأخر بعد (دقيقة)", "Treat an order as late after (min)")}
              hint={tx(
                "بيتغير لونه بالكاشير، وبيطلعلك تنبيه باللوحة",
                "It changes colour for the cashier and alerts you here",
              )}
            >
              <NumberInput
                value={i.lateMinutes}
                onChange={(f) =>
                  l({
                    lateMinutes: f ?? 0,
                  })
                }
              />
            </Field>
          </div>
        </PlanGate>
      </Card>
      <Card title={tx("على جوالك", "On your phone")} action={<TestTag />}>
        <SwitchRow
          checked={i.whatsapp}
          onChange={(f) =>
            l({
              whatsapp: f,
            })
          }
          label={tx("رسالة الطلب بالواتساب", "Order message on WhatsApp")}
          hint={tx(
            "الزبون بيبعتها من رقمه. زيتون مش وسيط",
            "Sent by the customer from their number. Zaytoon isn't in the middle",
          )}
        />
        <SwitchRow
          checked={false}
          disabled
          onChange={() => {}}
          label={`${tx("تنبيه تلغرام", "Telegram alert")} · ${tx("قريباً", "Soon")}`}
          hint={tx("لسا ما اشتغل. منخبرك أول ما يجهز", "Not live yet. We'll tell you as soon as it's ready")}
        />
        <SwitchRow
          checked={false}
          disabled
          onChange={() => {}}
          label={`${tx("ملخص آخر اليوم", "End-of-day summary")} · ${tx("قريباً", "Soon")}`}
          hint={tx("لسا ما اشتغل. بيوصل بعد آخر شفت", "Not live yet. It will arrive after your last shift")}
        />
        {false && (
          <div className="mt-3 rounded-2xl rounded-ss-sm bg-[#d9f3c4] p-4 text-sm leading-7 text-[#1d2a14]">
            <p className="font-bold">
              {tx("ملخص", "Summary for")} {shortDate(u, lang)}
            </p>
            <p className="num">
              {c.count} {tx("طلب", "orders")}
              {" · "}
              <Money v={c.total} c={db.restaurant.currency} lang={lang} />
              {" · "}
              {tx("المتوسط", "average")} <Money v={c.average} c={db.restaurant.currency} lang={lang} />
            </p>
          </div>
        )}
      </Card>
    </>
  );
}
