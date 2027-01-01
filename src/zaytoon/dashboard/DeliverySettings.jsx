"use client";
import { Card, FoldCard, NumberInput, PlanGate, Segments, SwitchRow, useDash } from "./kit";
import { CURRENCIES, toMinor } from "../lib/money";
import { pricedByDistance, tieredFee } from "../lib/distance";
import { TYPE_NAMES } from "../lib/orderTexts";
import { Field, Money } from "../ui/basics";
import { countryOf, hasRealLocation, homeCountry } from "../lib/countries";
import { BranchMap } from "../ui/BranchMap";

export function DeliverySettings({ value, set }) {
  let { db, tx, lang } = useDash(),
    o = CURRENCIES[value.currency].symbol[lang],
    i = ["dine_in", "delivery", "pickup"],
    l = pricedByDistance({
      delivery: value.delivery,
      plan: db.restaurant.plan,
    });
  return (
    <PlanGate feature="orders">
      <div className="space-y-5">
        <Card
          title={tx("أنواع الطلب", "Order types")}
          text={tx(
            "النوع المطفي بيختفي من المنيو ومن الكاشير. فيك تطفيه بسرعة من لوحة التحكم كمان.",
            "A type that's off disappears from the menu and the cashier. You can also switch it quickly from Home.",
          )}
        >
          <div className="divide-y divide-line">
            {i.map((u) => (
              <div key={u} className="py-3 first:pt-0 last:pb-0">
                <SwitchRow
                  checked={value.orderTypes[u]}
                  onChange={(c) =>
                    set({
                      orderTypes: {
                        ...value.orderTypes,
                        [u]: c,
                      },
                    })
                  }
                  label={TYPE_NAMES[u][lang]}
                />
                {value.orderTypes[u] && (
                  <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <Field label={tx("الوقت المتوقع (دقيقة)", "Estimated time (min)")}>
                      <NumberInput
                        value={value.eta[u]}
                        onChange={(c) =>
                          set({
                            eta: {
                              ...value.eta,
                              [u]: c ?? 0,
                            },
                          })
                        }
                      />
                    </Field>
                    {u === "delivery" && !l && (
                      <Field label={`${tx("رسوم التوصيل", "Delivery fee")} (${o})`}>
                        <NumberInput
                          whole
                          value={value.deliveryFee}
                          onChange={(c) =>
                            set({
                              deliveryFee: c ?? 0,
                            })
                          }
                        />
                      </Field>
                    )}
                    {u === "dine_in" && (
                      <Field label={tx("عدد الطاولات", "Number of tables")}>
                        <NumberInput
                          value={value.tables}
                          onChange={(c) =>
                            set({
                              tables: Math.floor(c ?? 0),
                            })
                          }
                        />
                      </Field>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
        {value.orderTypes.delivery && <DistancePricing value={value} set={set} />}
        <FoldCard state={value.tax.enabled ? tx("شغّال", "On") : tx("مطفي", "Off")} title={tx("الضريبة", "Tax")}>
          <SwitchRow
            checked={value.tax.enabled}
            onChange={(u) =>
              set({
                tax: {
                  ...value.tax,
                  enabled: u,
                  // A rate of 0 can't be saved as "on": start with the country's own rate.
                  rate: u && !(value.tax.rate > 0) ? (homeCountry(db.restaurant).tax ?? 0) : value.tax.rate,
                },
              })
            }
            label={tx("احسب ضريبة على الطلبات", "Charge tax on orders")}
          />
          {value.tax.enabled && (
            <div className="mt-2 grid gap-4 sm:grid-cols-[8rem_1fr]">
              <Field label={tx("النسبة %", "Rate %")}>
                <NumberInput
                  value={value.tax.rate}
                  onChange={(u) =>
                    set({
                      tax: {
                        ...value.tax,
                        rate: u ?? 0,
                      },
                    })
                  }
                />
              </Field>
              <div>
                <p className="mb-1.5 text-sm font-medium">{tx("كيف بتنحسب؟", "How is it applied?")}</p>
                <Segments
                  label={tx("طريقة الضريبة", "Tax method")}
                  value={value.tax.inclusive ? "in" : "add"}
                  onChange={(u) =>
                    set({
                      tax: {
                        ...value.tax,
                        inclusive: u === "in",
                      },
                    })
                  }
                  options={[
                    {
                      id: "in",
                      label: tx("أسعاري شاملة الضريبة", "My prices include tax"),
                    },
                    {
                      id: "add",
                      label: tx("تنضاف على المجموع", "Added at checkout"),
                    },
                  ]}
                />
              </div>
            </div>
          )}
        </FoldCard>
        <FoldCard
          state={value.schedule.enabled ? tx("شغّال", "On") : tx("مطفي", "Off")}
          title={tx("الطلب لوقت لاحق", "Order for later")}
          text={tx(
            "للتوصيل والاستلام. المواعيد بتطلع من ساعات عملك.",
            "For delivery and pickup. Times come from your opening hours.",
          )}
        >
          <PlanGate feature="scheduledOrders">
            <SwitchRow
              checked={value.schedule.enabled}
              onChange={(u) =>
                set({
                  schedule: {
                    ...value.schedule,
                    enabled: u,
                  },
                })
              }
              label={tx("الزبون بيقدر يختار موعد", "Customers can pick a time")}
              hint={tx("إذا طفيته، المواعيد المحجوزة بتضل", "Turning it off keeps orders already booked")}
            />
            {value.schedule.enabled && (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                <Field
                  label={tx("أقل وقت تحضير (دقيقة)", "Minimum prep time (min)")}
                  hint={tx("أقرب موعد بيقدر يختاره", "The soonest time they can pick")}
                >
                  <NumberInput
                    value={value.schedule.minPrepMinutes}
                    onChange={(u) =>
                      set({
                        schedule: {
                          ...value.schedule,
                          minPrepMinutes: Math.floor(u ?? 0),
                        },
                      })
                    }
                  />
                </Field>
                <Field
                  label={tx("ذكّر الكاشير قبل الموعد بـ (دقيقة)", "Remind the cashier before (min)")}
                  hint={tx("بيرن وبينتقل لعمود جديد", "It rings and moves to New")}
                >
                  <NumberInput
                    value={value.schedule.leadMinutes}
                    onChange={(u) =>
                      set({
                        schedule: {
                          ...value.schedule,
                          leadMinutes: Math.floor(u ?? 0),
                        },
                      })
                    }
                  />
                </Field>
                <div>
                  <p className="mb-1.5 text-sm font-medium">{tx("لحد إيمتى؟", "How far ahead?")}</p>
                  <Segments
                    label={tx("كم يوم لقدّام", "Days ahead")}
                    value={String(value.schedule.daysAhead)}
                    onChange={(u) =>
                      set({
                        schedule: {
                          ...value.schedule,
                          daysAhead: Number(u),
                        },
                      })
                    }
                    options={[
                      {
                        id: "0",
                        label: tx("اليوم بس", "Today only"),
                      },
                      {
                        id: "1",
                        label: tx("لبكرا", "Tomorrow"),
                      },
                      {
                        id: "3",
                        label: tx("3 أيام", "3 days"),
                      },
                      {
                        id: "7",
                        label: tx("أسبوع", "A week"),
                      },
                    ]}
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-sm font-medium">{tx("موعد كل", "A slot every")}</p>
                  <Segments
                    label={tx("المدة بين المواعيد", "Slot length")}
                    value={String(value.schedule.slotMinutes)}
                    onChange={(u) =>
                      set({
                        schedule: {
                          ...value.schedule,
                          slotMinutes: Number(u),
                        },
                      })
                    }
                    options={[
                      {
                        id: "15",
                        label: tx("15 دقيقة", "15 min"),
                      },
                      {
                        id: "30",
                        label: tx("30 دقيقة", "30 min"),
                      },
                    ]}
                  />
                </div>
              </div>
            )}
          </PlanGate>
        </FoldCard>
        <FoldCard title={tx("الطلبات المعلّقة", "Unfinished orders")}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("سكّرها لحالها بعد", "Close automatically after")}</p>
              <Segments
                label={tx("مهلة الإغلاق", "Auto-close")}
                value={String(value.autoCloseHours)}
                onChange={(u) =>
                  set({
                    autoCloseHours: Number(u),
                  })
                }
                options={[
                  {
                    id: "6",
                    label: tx("6 ساعات", "6 hours"),
                  },
                  {
                    id: "12",
                    label: tx("12 ساعة", "12 hours"),
                  },
                ]}
              />
              <p className="mt-1.5 text-xs leading-5 text-muted">
                {tx('بتنحسب "مُسلَّم تقديري" بالتقارير', 'Reported as "estimated delivered"')}
              </p>
            </div>
            <Field
              label={tx("سماح بعد آخر شفت (دقيقة)", "Grace after the last shift (min)")}
              hint={tx("وقت للكاشير يكمّل الطلبات الجارية", "Time for cashiers to finish running orders")}
            >
              <NumberInput
                value={value.graceMinutes}
                onChange={(u) =>
                  set({
                    graceMinutes: u ?? 0,
                  })
                }
              />
            </Field>
          </div>
        </FoldCard>
      </div>
    </PlanGate>
  );
}

export function DistancePricing({ value, set }) {
  let { tx, lang } = useDash(),
    r = value.delivery,
    o = CURRENCIES[value.currency].symbol[lang],
    i = (c) =>
      set({
        delivery: {
          ...r,
          ...c,
        },
      }),
    l = Array.from(
      {
        length: 7,
      },
      (c, f) => r.baseKm + f,
    ).filter((c) => r.maxKm === null || c <= r.maxKm),
    u = hasRealLocation(r.location);
  return (
    <Card
      title={tx("حساب رسوم التوصيل", "Delivery pricing")}
      text={tx(
        "رسوم وحدة للكل، أو سعر أساسي وبعده زيادة لكل كيلو. وبالحالتين الزبون بيحدد مكانه على الخريطة.",
        "One fee for everyone, or a base price plus an amount per km. Either way customers set their place on the map.",
      )}
    >
      <PlanGate feature="distanceDelivery">
        <Segments
          label={tx("طريقة الحساب", "Pricing method")}
          value={r.mode}
          onChange={(c) =>
            i({
              mode: c,
            })
          }
          options={[
            {
              id: "fixed",
              label: tx("رسوم ثابتة", "Fixed fee"),
            },
            {
              id: "distance",
              label: tx("حسب المسافة", "By distance"),
            },
          ]}
        />
        {r.mode === "distance" && (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="min-w-0 space-y-3">
              <div className="rounded-xl bg-surface-2 p-4">
                <p className="mb-3 font-semibold">{tx("السعر الأساسي", "Base price")}</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label={tx("لحد كم كيلو؟", "Covers up to (km)")}>
                    <NumberInput
                      whole
                      value={r.baseKm || undefined}
                      onChange={(c) =>
                        i({
                          baseKm: c ?? 0,
                        })
                      }
                    />
                  </Field>
                  <Field label={`${tx("السعر", "Price")} (${o})`}>
                    <NumberInput
                      whole
                      value={r.baseFee}
                      onChange={(c) =>
                        i({
                          baseFee: c ?? 0,
                        })
                      }
                    />
                  </Field>
                </div>
                <p className="mb-3 mt-5 font-semibold">{tx("بعدها", "After that")}</p>
                <div className="grid grid-cols-2 gap-3">
                  <Field label={`${tx("زيادة كل كيلو", "Added per km")} (${o})`}>
                    <NumberInput
                      whole
                      value={r.perKm}
                      onChange={(c) =>
                        i({
                          perKm: c ?? 0,
                        })
                      }
                    />
                  </Field>
                  <Field label={tx("أبعد مسافة (كم)", "Furthest distance (km)")}>
                    <NumberInput
                      whole
                      value={r.maxKm ?? undefined}
                      onChange={(c) =>
                        i({
                          maxKm: c || null,
                        })
                      }
                      placeholder={tx("بلا حد", "No limit")}
                    />
                  </Field>
                </div>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                <p className="bg-surface-2 px-4 py-2 text-sm font-semibold">
                  {tx("هيك بيدفع الزبون", "What customers pay")}
                </p>
                <ul className="num divide-y divide-line text-sm">
                  {l.map((c, f) => (
                    <li key={c} className="flex justify-between px-4 py-2">
                      <span>{f ? tx(`لحد ${c} كم`, `Up to ${c} km`) : tx(`من 0 لـ ${c} كم`, `0 to ${c} km`)}</span>
                      <Money
                        v={toMinor(tieredFee(r, c), value.currency)}
                        c={value.currency}
                        lang={lang}
                        className="font-bold"
                      />
                    </li>
                  ))}
                  {(r.maxKm === null || r.maxKm > l.at(-1)) && (
                    <li className="px-4 py-2 text-muted">
                      {tx("وهيك لقدّام، نفس الزيادة لكل كيلو", "and so on, the same amount for every km")}
                    </li>
                  )}
                </ul>
              </div>
              <p className="num text-sm leading-6 text-muted">
                {tx(
                  `أي جزء من كيلو بينحسب كيلو كامل: ${r.baseKm}.1 كم بيدفع سعر ${r.baseKm + 1} كم. المسافة بخط مستقيم.`,
                  `Part of a km counts as a full km: ${r.baseKm}.1 km pays the ${r.baseKm + 1} km price. Distances are straight-line.`,
                )}
              </p>
            </div>
            <div className="space-y-3">
              <BranchMap
                tx={tx}
                name={value.name.ar || value.name.en}
                value={u ? r.location : null}
                start={countryOf(value)}
                onChange={(c) =>
                  i({
                    location: c,
                  })
                }
                circles={
                  u
                    ? [
                        {
                          center: r.location,
                          km: r.baseKm,
                          strong: true,
                        },
                        ...(r.maxKm
                          ? [
                              {
                                center: r.location,
                                km: r.maxKm,
                              },
                            ]
                          : []),
                      ]
                    : []
                }
              />
              <p className="text-sm leading-6 text-muted">
                {tx(
                  "الدائرة المعبّاة هي السعر الأساسي، والمنقّطة أبعد مسافة.",
                  "The filled circle is the base price, the dashed one the furthest distance.",
                )}
              </p>
            </div>
          </div>
        )}
      </PlanGate>
    </Card>
  );
}
