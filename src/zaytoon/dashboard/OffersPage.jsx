"use client";
import { Fragment, useState } from "react";
import {
  ConfirmSheet,
  CopyRow,
  NumberInput,
  PageHead,
  Segments,
  SwitchRow,
  TabBar,
  UpgradeBox,
  saveErrors,
  useDash,
  useParamAction,
  useTab,
} from "./kit";
import { planHas } from "../lib/plans";
import { useBranchParam, useMenuUrl } from "./links";
import { newId } from "../lib/menuApp";
import { Button, DateInput, EmptyState, Field, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { CURRENCIES, toMinor } from "../lib/money";
import { zonedParts, zonedToMs } from "../lib/time";
import { PencilIcon, PlusIcon, QrCodeIcon, TrashIcon } from "../ui/icons";
import { FoodArt } from "../ui/foodArt";
import { salesTotals } from "../lib/reports";
import { drawQr } from "../ui/QrCode";
import { staffActions } from "../data/hooks";
import { FilterChip } from "../ui/orderStatus";
import { TYPE_NAMES } from "../lib/orderTexts";
import { SOURCES, sourceName } from "../lib/sources";

export const OFFER_TABS = ["coupons", "ads"];

export function OffersPage() {
  let { db, tx } = useDash(),
    a = useTab(OFFER_TABS);
  return planHas(db.restaurant.plan, "coupons") ? (
    <>
      <PageHead
        title={tx("العروض والكوبونات", "Offers & coupons")}
        text={tx("كل رابط بيخبرك كم زيارة وطلب جاب.", "Every link tells you how many visits and orders it brought.")}
        help="coupons"
      />
      <TabBar
        value={a}
        tabs={[
          {
            id: "coupons",
            label: tx("الكوبونات والمشاهير", "Coupons & influencers"),
          },
          {
            id: "ads",
            label: tx("روابط الإعلانات", "Ad links"),
          },
        ]}
      />
      {a === "coupons" ? <CouponsTab /> : <AdLinksTab />}
    </>
  ) : (
    <UpgradeBox
      feature="coupons"
      title={tx("كوبونات وروابط لكل إعلان", "Coupons and a link per ad")}
      text={tx(
        "اعمل كود لكل مشهور أو إعلان، واعرف كل واحد كم طلب ومبيعات جاب.",
        "Give each influencer or ad its own code, and see how many orders and sales each one brought.",
      )}
    />
  );
}

export function Fact({ label, children }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="num font-bold">{children}</dd>
    </div>
  );
}

export function CouponsTab() {
  let { db, lang, tx, now, toast } = useDash(),
    o = db.restaurant,
    i = o.currency,
    l = useMenuUrl(),
    u = useBranchParam(),
    [c, f] = useState(null),
    [m, p] = useState(null),
    [y, S] = useState(null),
    v = () => ({
      id: newId(),
      code: "",
      label: "",
      kind: "percent",
      value: 10,
      oncePerPhone: true,
      active: true,
    }),
    w = (C) => {
      (S(null), f(structuredClone(C)));
    };
  useParamAction("new", () => w(v()));
  let b = (C) => `${l}?${u}coupon=${C.code}`,
    x = (C) => <Money v={toMinor(C, i)} c={i} lang={lang} />,
    k = (C) => {
      (f(
        (O) =>
          O && {
            ...O,
            ...C,
          },
      ),
        S(null));
    },
    I = CURRENCIES[i].symbol[lang],
    E = (C) => (C ? zonedParts(C, o.timezone).date : ""),
    z = (C) =>
      C.active
        ? C.endsAt && now > C.endsAt
          ? tx("انتهى", "Ended")
          : C.startsAt && now < C.startsAt
            ? tx("ما بلّش بعد", "Not started")
            : tx("فعّال", "Active")
        : tx("موقوف", "Off");
  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => w(v())}>
          <PlusIcon size={18} /> {tx("كوبون جديد", "New coupon")}
        </Button>
      </div>
      {!db.coupons.length && (
        <EmptyState
          art={<FoodArt kind="cake" className="size-28 rounded-full" />}
          title={tx("اعمل أول كوبون", "Create your first coupon")}
          text={tx(
            "كود لمشهور أو لزباين جدد، والخصم بينطبق لحاله من الرابط",
            "A code for an influencer or new customers. The link applies it automatically",
          )}
        />
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {db.coupons.map((C) => {
          let O = db.orders.filter((M) => M.coupon?.code === C.code && !M.deleted),
            T = salesTotals(O, i),
            A = db.visits.filter((M) => M.source === C.code).reduce((M, R) => M + R.views, 0),
            B = z(C) === tx("فعّال", "Active");
          return (
            <li key={C.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{C.label}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                    <span
                      dir="ltr"
                      className="rounded-lg border border-dashed border-brand px-2 py-0.5 font-bold text-brand-ink"
                    >
                      {C.code}
                    </span>
                    <span className="num">
                      {C.kind === "percent" ? (
                        <>
                          {tx("خصم", "")} {C.value}
                          {"% "}
                          {tx("", "off")}
                        </>
                      ) : C.kind === "fixed" ? (
                        <>
                          {tx("خصم", "Off:")} {x(C.value)}
                        </>
                      ) : (
                        tx("تتبع بدون خصم", "Tracking, no discount")
                      )}
                    </span>
                    <span className={cx("font-semibold", B ? "text-brand-ink" : "text-muted")}>
                      {"· "}
                      {z(C)}
                    </span>
                  </p>
                </div>
                <IconButton label={`${tx("عدّل", "Edit")} ${C.label}`} onClick={() => w(C)}>
                  <PencilIcon size={18} />
                </IconButton>
                <IconButton
                  label={`${tx("احذف", "Delete")} ${C.label}`}
                  onClick={() => p(C)}
                  className="hover:text-danger"
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
              <dl className="my-4 grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2 rounded-xl bg-surface-2 p-3">
                <Fact label={tx("زيارات", "Visits")}>{A}</Fact>
                <Fact label={tx("طلبات", "Orders")}>
                  {T.count}
                  {C.maxUses ? ` / ${C.maxUses}` : ""}
                </Fact>
                <Fact label={tx("مبيعات", "Sales")}>
                  <Money v={T.total} c={i} lang={lang} />
                </Fact>
                <Fact label={tx("خصومات", "Discounts")}>
                  <Money v={T.discount} c={i} lang={lang} />
                </Fact>
              </dl>
              <div className="flex flex-wrap gap-2">
                <CopyRow text={b(C)} label={tx("انسخ الرابط", "Copy link")} />
                <Button
                  variant="outline"
                  onClick={() => {
                    drawQr(`qr-${C.code}`, b(C), o.name[lang] || o.name.ar, C.code);
                  }}
                >
                  <QrCodeIcon size={17} />
                  {" QR"}
                </Button>
                <a
                  href={b(C)}
                  target="_blank"
                  className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand-ink hover:bg-brand-soft"
                >
                  {tx("جرّبه", "Try it")}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
      <Sheet
        open={!!c}
        onClose={() => f(null)}
        title={
          c && db.coupons.some((C) => C.id === c.id)
            ? tx("تعديل الكوبون", "Edit coupon")
            : tx("كوبون جديد", "New coupon")
        }
        closeLabel={tx("إغلاق", "Close")}
        variant="side"
        footer={
          <>
            {y && (
              <p role="alert" className="mb-3 text-sm font-semibold text-danger">
                {y}
              </p>
            )}
            <Button
              className="w-full"
              onClick={() => {
                let C = staffActions.saveCoupon(c);
                if (!C.ok) return S(saveErrors(tx, C.error));
                (f(null), toast(tx("انحفظ الكوبون، ورابطه جاهز", "Coupon saved, its link is ready")));
              }}
            >
              {tx("حفظ", "Save")}
            </Button>
          </>
        }
      >
        {c && (
          <div className="space-y-5 p-5">
            <Field label={tx("اسم إلك (ما بيشوفه الزبون)", "Your own label (customers don't see it)")}>
              <input
                value={c.label}
                onChange={(C) =>
                  k({
                    label: C.target.value,
                  })
                }
                placeholder={tx("مثلاً: مشهور سالم", "e.g. Salem, influencer")}
                className={inputClass}
              />
            </Field>
            <Field label={tx("الكود", "Code")} hint={tx("أحرف إنجليزية وأرقام", "English letters and digits")}>
              <input
                dir="ltr"
                value={c.code}
                maxLength={20}
                onChange={(C) =>
                  k({
                    code: C.target.value.toUpperCase().replace(/\s/g, ""),
                  })
                }
                placeholder="SALEM10"
                className={cx(inputClass, "font-bold tracking-wide")}
              />
            </Field>
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("نوع الخصم", "Discount type")}</p>
              <Segments
                label={tx("نوع الخصم", "Discount type")}
                value={c.kind}
                onChange={(C) =>
                  k({
                    kind: C,
                    value: C === "tracking" ? 0 : c.value || 10,
                    oncePerPhone: C !== "tracking",
                  })
                }
                options={[
                  {
                    id: "percent",
                    label: tx("نسبة %", "Percent %"),
                  },
                  {
                    id: "fixed",
                    label: tx("مبلغ ثابت", "Fixed amount"),
                  },
                  {
                    id: "tracking",
                    label: tx("بدون خصم، تتبع بس", "No discount, tracking"),
                  },
                ]}
              />
            </div>
            {c.kind !== "tracking" && (
              <div className="grid grid-cols-2 gap-4">
                <Field label={c.kind === "percent" ? tx("النسبة %", "Percent %") : `${tx("المبلغ", "Amount")} (${I})`}>
                  <NumberInput
                    value={c.value || undefined}
                    onChange={(C) =>
                      k({
                        value: C ?? 0,
                      })
                    }
                  />
                </Field>
                {c.kind === "percent" && (
                  <Field label={`${tx("أقصى خصم", "Max discount")} (${I})`}>
                    <NumberInput
                      value={c.maxDiscount}
                      onChange={(C) =>
                        k({
                          maxDiscount: C || undefined,
                        })
                      }
                      placeholder={tx("بلا حد", "No limit")}
                    />
                  </Field>
                )}
                <Field label={`${tx("أقل طلب", "Minimum order")} (${I})`}>
                  <NumberInput
                    value={c.minOrder}
                    onChange={(C) =>
                      k({
                        minOrder: C || undefined,
                      })
                    }
                    placeholder={tx("بلا حد", "None")}
                  />
                </Field>
                <Field label={tx("أقصى عدد استخدامات", "Max uses")}>
                  <NumberInput
                    value={c.maxUses}
                    onChange={(C) =>
                      k({
                        maxUses: C ? Math.floor(C) : undefined,
                      })
                    }
                    placeholder={tx("بلا حد", "No limit")}
                  />
                </Field>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <Field label={tx("يبدأ", "Starts")}>
                <DateInput
                  value={E(c.startsAt)}
                  onChange={(C) =>
                    k({
                      startsAt: C ? zonedToMs(C, 0, o.timezone) : undefined,
                    })
                  }
                />
              </Field>
              <Field label={tx("ينتهي", "Ends")} hint={tx("آخر اليوم", "End of day")}>
                <DateInput
                  value={E(c.endsAt)}
                  onChange={(C) =>
                    k({
                      endsAt: C ? zonedToMs(C, 1440, o.timezone) - 1e3 : undefined,
                    })
                  }
                />
              </Field>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("بيشتغل على", "Works on")}</p>
              <div className="flex flex-wrap gap-2">
                {["dine_in", "delivery", "pickup"].map((C) => {
                  let O = c.types ?? ["dine_in", "delivery", "pickup"],
                    T = O.includes(C);
                  return (
                    <FilterChip
                      key={C}
                      on={T}
                      className="border border-line"
                      onClick={() => {
                        let A = T ? O.filter((B) => B !== C) : [...O, C];
                        k({
                          types: A.length === 3 ? undefined : A,
                        });
                      }}
                    >
                      {TYPE_NAMES[C][lang]}
                    </FilterChip>
                  );
                })}
              </div>
            </div>
            {c.kind !== "tracking" && (
              <SwitchRow
                checked={c.oncePerPhone}
                onChange={(C) =>
                  k({
                    oncePerPhone: C,
                  })
                }
                label={tx("مرة وحدة لكل رقم جوال", "Once per phone number")}
                hint={tx("الطلب الملغي ما بيحسب استخدام", "Cancelled orders don't count as a use")}
              />
            )}
            <SwitchRow
              checked={c.active}
              onChange={(C) =>
                k({
                  active: C,
                })
              }
              label={tx("الكوبون فعّال", "Coupon is active")}
            />
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={!!m}
        onClose={() => p(null)}
        title={`${tx("حذف كوبون", "Delete coupon")} ${m?.code ?? ""}`}
        action={tx("احذف", "Delete")}
        text={tx(
          "الرابط بيبطّل يعطي خصم، والطلبات السابقة وتقاريرها بتضل. إذا بدك توقفه مؤقتاً، عطّله بدل الحذف.",
          "The link stops giving a discount. Past orders and reports stay. To pause it, switch it off instead.",
        )}
        onConfirm={() => {
          let C = m;
          (staffActions.deleteCoupon(C.id),
            p(null),
            toast(tx("انحذف الكوبون", "Coupon deleted"), {
              undo: () => staffActions.saveCoupon(C),
            }));
        }}
      />
    </>
  );
}

export function AdLinksTab() {
  let { db, lang, tx, toast } = useDash(),
    r = db.restaurant,
    o = r.currency,
    i = useMenuUrl(),
    l = useBranchParam(),
    [u, c] = useState(""),
    [f, m] = useState(""),
    [p, y] = useState("tiktok"),
    [S, v] = useState(null),
    w = (b) => `${i}?${l}src=${b.source}&ad=${b.ad}`;
  return (
    <>
      <form
        className="mb-6 rounded-2xl border border-line bg-surface p-4 sm:p-5"
        onSubmit={(b) => {
          b.preventDefault();
          let x = staffActions.saveAdLink({
            id: newId(),
            label: u,
            source: p,
            ad: f,
          });
          if (!x.ok) return v(saveErrors(tx, x.error));
          (c(""), m(""), v(null), toast(tx("الرابط جاهز. انسخه وحطّه بالإعلان", "Link ready. Copy it into your ad")));
        }}
      >
        <h2 className="font-bold">{tx("رابط لإعلان جديد", "Link for a new ad")}</h2>
        <p className="mb-4 mt-0.5 text-sm leading-6 text-muted">
          {tx(
            "رابط مختلف لكل إعلان، حتى تعرف مين اللي عم يجيب طلبات فعلاً",
            "Use a different link per ad to see which one really brings orders",
          )}
        </p>
        <div className="grid items-start gap-4 sm:grid-cols-[1fr_1.4fr_1.2fr_auto]">
          <Field label={tx("المنصة", "Platform")}>
            <select value={p} onChange={(b) => y(b.target.value)} className={inputClass}>
              {SOURCES.map((b) => (
                <option key={b} value={b}>
                  {sourceName(db, b, tx)}
                </option>
              ))}
            </select>
          </Field>
          <Field label={tx("اسم الإعلان", "Ad name")}>
            <input
              value={u}
              onChange={(b) => {
                (c(b.target.value), v(null));
              }}
              placeholder={tx("مثلاً: فيديو البرغر", "e.g. Burger video")}
              className={inputClass}
            />
          </Field>
          <Field label={tx("رمزه بالرابط", "Code in the link")}>
            <input
              dir="ltr"
              value={f}
              onChange={(b) => {
                (m(b.target.value.toLowerCase().replace(/\s+/g, "-")), v(null));
              }}
              placeholder="burger-video"
              className={inputClass}
            />
          </Field>
          <Button type="submit" className="sm:mt-[1.65rem]">
            <PlusIcon size={18} /> {tx("اعمل الرابط", "Create link")}
          </Button>
        </div>
        {S && (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">
            {S}
          </p>
        )}
      </form>
      {!db.adLinks.length && (
        <EmptyState
          art={<FoodArt kind="juice" className="size-28 rounded-full" />}
          title={tx("ما في روابط بعد", "No links yet")}
          text={tx("اعمل أول رابط من فوق", "Create your first link above")}
        />
      )}
      <ul className="grid gap-4 lg:grid-cols-2">
        {db.adLinks.map((b) => {
          let x = salesTotals(
              db.orders.filter((I) => !I.deleted && I.source === b.source && I.ad === b.ad),
              o,
            ),
            k = db.visits.filter((I) => I.source === b.source && I.ad === b.ad).reduce((I, E) => I + E.views, 0);
          return (
            <li key={b.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{b.label}</p>
                  <p className="truncate text-sm text-muted">
                    {sourceName(db, b.source, tx)}
                    {" · "}
                    <bdi>{b.ad}</bdi>
                  </p>
                </div>
                <IconButton
                  label={`${tx("احذف", "Delete")} ${b.label}`}
                  className="hover:text-danger"
                  onClick={() => {
                    (staffActions.deleteAdLink(b.id),
                      toast(
                        tx(
                          "انحذف الرابط من القائمة. أرقامه بتضل بالإحصائيات",
                          "Link removed. Its numbers stay in statistics",
                        ),
                        {
                          undo: () => staffActions.saveAdLink(b),
                        },
                      ));
                  }}
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
              <dl className="my-4 grid grid-cols-4 gap-2 rounded-xl bg-surface-2 p-3">
                <Fact label={tx("زيارات", "Visits")}>{k}</Fact>
                <Fact label={tx("طلبات", "Orders")}>{x.count}</Fact>
                <Fact label={tx("التحويل", "Conversion")}>
                  <span dir="ltr">{k ? `${((x.count / k) * 100).toFixed(1)}%` : "–"}</span>
                </Fact>
                <Fact label={tx("مبيعات", "Sales")}>
                  <Money v={x.total} c={o} lang={lang} />
                </Fact>
              </dl>
              <div className="flex flex-wrap gap-2">
                <CopyRow text={w(b)} label={tx("انسخ الرابط", "Copy link")} />
                <Button
                  variant="outline"
                  onClick={() => {
                    drawQr(`qr-${b.ad}`, w(b), r.name[lang] || r.name.ar, b.label);
                  }}
                >
                  <QrCodeIcon size={17} />
                  {" QR"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
