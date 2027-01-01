"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { AdminCard, AdminHead, Tag, adminErrors, placeName } from "./kit";
import { latinDigits } from "../lib/phone";
import { CircleExclamationPointIcon, ExternalLinkIcon, GiftIcon, KeyRoundIcon, PlusIcon, TrashIcon } from "../ui/icons";
import { Button, Field, Money, cx, inputClass } from "../ui/basics";
import { longDate } from "../lib/dates";
import { PasswordField } from "../account/AuthLayout";
import { PLANS } from "../lib/plans";

export function AiPage(e) {
  let { data, act, tx, lang, say, href } = e,
    l = data.ai,
    [i, c] = useState(""),
    [f, m] = useState(null),
    [p, x] = useState(() =>
      l.packs.map((A) => ({
        qty: String(A.qty),
        price: String(A.cents / 100),
      })),
    ),
    T = p.map((A) => ({
      qty: Number(A.qty),
      cents: Math.round(Number(A.price) * 100),
    })),
    E = (A, R) =>
      x(
        p.map((M, _) =>
          _ === A
            ? {
                ...M,
                ...R,
              }
            : M,
        ),
      ),
    [v, g] = useState({
      slug: "",
      qty: "10",
    }),
    [y, S] = useState(null),
    w = async (A, R, M) => {
      S(A);
      let _ = await act(A, R);
      return (S(null), say(_.ok ? M : adminErrors(tx, _.error), !_.ok), _.ok);
    },
    N = (A) => placeName(data, A),
    P = data.restaurants.filter((A) => l.credit[A.slug]).sort((A, R) => l.credit[R.slug].used - l.credit[A.slug].used),
    k = (A) => latinDigits(A).replace(/[^\d.]/g, ""),
    $ = (A) => (
      <bdi dir="ltr" className="num font-bold">
        ${(A / 1e6).toFixed(A < 1e6 ? 3 : 2)}
      </bdi>
    );
  return (
    <>
      <AdminHead title={tx("الذكاء الاصطناعي", "AI")} />
      {l.google && !l.photos && (
        <div role="alert" className="mb-5 flex gap-3 rounded-2xl bg-alert-soft p-4 leading-7 text-alert">
          <CircleExclamationPointIcon size={20} className="mt-1 shrink-0" />
          <div className="min-w-0">
            <p className="font-bold">{tx("الترجمة شغّالة، والصور لأ", "Translation works, photos don't")}</p>
            <p>
              {tx(
                "مفتاح جوجل بالخطة المجانية، وحصة الصور فيها صفر. اشحن حساب جوجل، أو اربط OpenRouter لنفس الموديل بمبلغ أقل.",
                "The Google key is on the free plan, where the photo allowance is zero. Top up Google, or connect OpenRouter for the same model with a smaller top-up.",
              )}
            </p>
            <Button
              variant="ghost"
              className="mt-1"
              onClick={() => w("aiRetry", {}, tx("تمام، جرّب صورة هلق", "Done, try a photo now"))}
            >
              {tx("شحنت جوجل، جرّب من جديد", "I topped up Google, try again")}
            </Button>
          </div>
        </div>
      )}
      {l.lastError && !(l.google && !l.photos) && (
        <p role="alert" className="mb-5 flex gap-3 rounded-2xl bg-danger-soft p-4 leading-7 text-danger">
          <CircleExclamationPointIcon size={20} className="mt-1 shrink-0" />
          <span className="min-w-0">
            <b>{tx("آخر مشكلة:", "Last problem:")}</b>{" "}
            <bdi dir="ltr" className="break-words">
              {l.lastError.text}
            </bdi>{" "}
            <span className="num text-sm">{longDate(l.lastError.at, lang, true)}</span>
            <span className="block text-sm">
              {tx(
                "الأغلب خلص الرصيد أو المفتاح انلغى. اشحن أو احفظ المفتاح من جديد.",
                "Usually the balance ran out or the key was revoked. Top up or save the key again.",
              )}
            </span>
          </span>
        </p>
      )}
      {l.requests.length > 0 && (
        <div className="mb-5">
          <AdminCard title={tx("طلبات صور زيادة", "Photo requests")}>
            <ul className="divide-y divide-line">
              {l.requests.map((A) => (
                <li key={A.id} className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                  <div className="min-w-0 flex-1 basis-52">
                    <Link href={href(A.slug, "money")} className="font-bold hover:underline">
                      {N(A.slug)}
                    </Link>
                    <p className="num text-sm text-muted">
                      {A.qty} {tx("صورة", "photos")}
                      {" · "}
                      <Money v={A.cents} c="USD" lang={lang} />
                      {" · "}
                      {A.by}
                      {" · "}
                      {longDate(A.at, lang)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      busy={y === "aiApprove"}
                      onClick={() =>
                        w(
                          "aiApprove",
                          {
                            id: A.id,
                            paid: true,
                            method: "transfer",
                          },
                          tx("انضافت الصور", "Photos added"),
                        )
                      }
                    >
                      {tx("وافق، ودفع", "Approve, paid")}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={y === "aiApprove"}
                      onClick={() =>
                        w(
                          "aiApprove",
                          {
                            id: A.id,
                            paid: false,
                          },
                          tx("انضافت الصور", "Photos added"),
                        )
                      }
                    >
                      {tx("وافق وبيدفع بعدين", "Approve, pay later")}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        w(
                          "aiReject",
                          {
                            id: A.id,
                          },
                          tx("انشال الطلب", "Request dismissed"),
                        )
                      }
                    >
                      {tx("شيل الطلب", "Dismiss")}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </AdminCard>
        </div>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <AdminCard
          title={tx("المفاتيح", "Keys")}
          text={tx(
            "لكل المطاعم سوا، وكل واحد لشغلة: الصور على OpenRouter، والترجمة والوصف على جوجل. منفصلين، فما بياكل واحد حد التاني.",
            "Shared by every restaurant, each with its own job: photos on OpenRouter, translation and descriptions on Google. Separate, so one never eats the other's limit.",
          )}
        >
          <dl className="mb-4 grid grid-cols-2 gap-2">
            {[
              [tx("الصور (OpenRouter)", "Photos (OpenRouter)"), !!l.photos],
              [tx("الترجمة والوصف (جوجل)", "Translation (Google)"), l.on],
            ].map(([A, R]) => (
              <div key={A} className="rounded-xl bg-surface-2 p-3">
                <dt className="text-sm text-muted">{A}</dt>
                <dd className="mt-1">
                  <Tag tone={R ? "good" : "warn"}>{R ? tx("شغّال", "Working") : tx("مش شغّال", "Not working")}</Tag>
                </dd>
              </div>
            ))}
          </dl>
          <ul className="divide-y divide-line">
            {[
              l.google && {
                id: "google",
                name: "Google AI Studio",
                hint: l.hint,
                at: l.at,
              },
              l.router && {
                id: "router",
                name: "OpenRouter",
                ...l.router,
              },
            ]
              .filter(Boolean)
              .map((A) => (
                <li key={A.id} className="flex flex-wrap items-center gap-2 py-2">
                  <p className="num min-w-0 flex-1 basis-40">
                    <b>{A.name}</b>{" "}
                    <span className="text-sm text-muted">
                      {"· "}
                      {tx("بينتهي بـ", "ends in")} <bdi dir="ltr">{A.hint}</bdi>
                      {" · "}
                      {longDate(A.at, lang)}
                    </span>
                  </p>
                  {f === A.id ? (
                    <>
                      <Button
                        variant="danger"
                        busy={y === "aiOff"}
                        onClick={async () => {
                          (await w(
                            "aiOff",
                            {
                              which: A.id,
                            },
                            tx("انفصل المفتاح", "Key removed"),
                          ),
                            m(null));
                        }}
                      >
                        {tx("أكيد، افصله", "Yes, disconnect")}
                      </Button>
                      <Button variant="ghost" onClick={() => m(null)}>
                        {tx("تراجع", "Cancel")}
                      </Button>
                    </>
                  ) : (
                    <Button variant="ghost" className="text-danger" onClick={() => m(A.id)}>
                      {tx("افصله", "Disconnect")}
                    </Button>
                  )}
                </li>
              ))}
          </ul>
          <form
            className="mt-3 space-y-3 border-t border-line pt-4"
            onSubmit={async (A) => {
              (A.preventDefault(),
                (await w(
                  "aiKey",
                  {
                    key: i,
                  },
                  tx("انربط المفتاح", "Key connected"),
                )) && c(""));
            }}
          >
            <p className="font-semibold">
              {l.on ? tx("اربط مفتاح تاني أو بدّله", "Add or replace a key") : tx("اربط مفتاح", "Connect a key")}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                [
                  "https://openrouter.ai/settings/keys",
                  "OpenRouter",
                  tx(
                    "نفس الموديل وبنفس سعر الصورة. الشحن بيبلّش من حوالي 5$، وفوقه عمولة صغيرة.",
                    "Same model and same price per photo. Top-ups start around $5, plus a small fee.",
                  ),
                ],
                [
                  "https://aistudio.google.com/apikey",
                  "Google AI Studio",
                  tx(
                    "الترجمة والوصف ببلاش. الصور بدها شحن، وجوجل بتحدد أقل مبلغ لكل حساب.",
                    "Translation is free. Photos need a top-up, and Google sets the minimum per account.",
                  ),
                ],
              ].map(([A, R, M]) => (
                <a
                  key={A}
                  href={A}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-line p-3 hover:border-brand"
                >
                  <span className="flex items-center gap-2 font-bold text-brand-ink">
                    <ExternalLinkIcon size={16} /> {R}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{M}</span>
                </a>
              ))}
            </div>
            <PasswordField tx={tx} autoComplete="new-password" value={i} onChange={c} />
            <Button type="submit" busy={y === "aiKey"} disabled={i.trim().length < 20}>
              <KeyRoundIcon size={17} /> {tx("اربط المفتاح", "Connect key")}
            </Button>
            <p className="text-sm leading-6 text-muted">
              {tx(
                "حط حد صرف عندهم على المفتاح، حتى ما تنصدم بمبلغ.",
                "Set a spending limit on the key with them, so there are no surprises.",
              )}
            </p>
          </form>
        </AdminCard>
        <AdminCard
          title={tx("باقات الصور الزيادة", "Extra photo packs")}
          text={tx(
            "المطعم بيشوف سعر الباقة وقديش بيوفّر مقارنة بأول باقة. السعر الجديد للطلبات الجاية بس.",
            "Restaurants see the pack price and what they save against the smallest pack. New prices apply to future requests only.",
          )}
        >
          <form
            className="space-y-3"
            onSubmit={(A) => {
              (A.preventDefault(),
                w(
                  "aiSettings",
                  {
                    packs: T,
                  },
                  tx("انحفظت الباقات", "Packs saved"),
                ));
            }}
          >
            <div className="grid grid-cols-[1fr_1fr_4.5rem_2.75rem] gap-2 text-xs font-semibold text-muted">
              <span>{tx("كم صورة", "Photos")}</span>
              <span>{tx("السعر $", "Price $")}</span>
              <span>{tx("ربحك", "Profit")}</span>
              <span />
            </div>
            {p.map((A, R) => {
              let M = Number(A.price) - Number(A.qty) * 0.036;
              return (
                <div key={R} className="grid grid-cols-[1fr_1fr_4.5rem_2.75rem] items-center gap-2">
                  <input
                    inputMode="numeric"
                    dir="ltr"
                    aria-label={tx("كم صورة", "Photos")}
                    value={A.qty}
                    onChange={(_) =>
                      E(R, {
                        qty: k(_.target.value),
                      })
                    }
                    className={cx(inputClass, "num")}
                  />
                  <input
                    inputMode="decimal"
                    dir="ltr"
                    aria-label={tx("السعر", "Price")}
                    value={A.price}
                    onChange={(_) =>
                      E(R, {
                        price: k(_.target.value),
                      })
                    }
                    className={cx(inputClass, "num")}
                  />
                  <bdi dir="ltr" className={cx("num text-sm font-semibold", M < 0 ? "text-danger" : "text-brand-ink")}>
                    {Number.isFinite(M) ? `${M < 0 ? "-" : ""}$${Math.abs(M).toFixed(2)}` : "–"}
                  </bdi>
                  <button
                    type="button"
                    disabled={p.length < 2}
                    aria-label={tx("شيل الباقة", "Remove pack")}
                    onClick={() => x(p.filter((_, G) => G !== R))}
                    className="grid size-11 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-danger disabled:opacity-30"
                  >
                    <TrashIcon size={17} />
                  </button>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" busy={y === "aiSettings"} disabled={JSON.stringify(T) === JSON.stringify(l.packs)}>
                {tx("احفظ الباقات", "Save packs")}
              </Button>
              {p.length < 6 && (
                <Button
                  variant="ghost"
                  onClick={() =>
                    x([
                      ...p,
                      {
                        qty: "",
                        price: "",
                      },
                    ])
                  }
                >
                  <PlusIcon size={17} /> {tx("باقة تانية", "Another pack")}
                </Button>
              )}
            </div>
          </form>
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-1 font-semibold">
              {tx("صور كل باقة، وكلفتها عليك لو خلصت", "Photos per plan, and your cost if all are used")}
            </p>
            <dl className="divide-y divide-line text-sm">
              {Object.keys(PLANS).map((A) => (
                <div key={A} className="flex items-center justify-between py-2">
                  <dt>{PLANS[A].name[lang]}</dt>
                  <dd className="num">
                    <b>{PLANS[A].photos}</b>{" "}
                    <span className="text-muted">
                      {"· "}
                      <bdi dir="ltr">${(PLANS[A].photos * 0.034).toFixed(2)}</bdi>
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <Link
              href="/admin?tab=plans"
              className="mt-2 inline-flex min-h-11 items-center font-semibold text-brand-ink underline underline-offset-4"
            >
              {tx("غيّر العدد من الباقات", "Change these in Plans")}
            </Link>
          </div>
        </AdminCard>
        <AdminCard title={tx("آخر 30 يوم", "Last 30 days")}>
          <dl className="divide-y divide-line">
            {[
              [
                tx("صور تعدّلت", "Photos edited"),
                <b key="p" className="num">
                  {l.month.photos}
                </b>,
              ],
              [
                tx("ترجمة وكتابة", "Translations & descriptions"),
                <b key="t" className="num">
                  {l.month.texts}
                </b>,
              ],
              [tx("كلفتها عليك تقريباً", "Approximate cost to you"), <span key="c">{$(l.month.micro)}</span>],
            ].map(([A, R]) => (
              <div key={A} className="flex items-center justify-between py-2.5">
                <dt className="text-muted">{A}</dt>
                <dd>{R}</dd>
              </div>
            ))}
          </dl>
        </AdminCard>
        <AdminCard
          title={tx("هدية صور", "Gift photos")}
          text={tx("بتنضاف فوراً وبلا مبلغ.", "Added at once, free of charge.")}
        >
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={async (A) => {
              (A.preventDefault(),
                await w(
                  "aiGift",
                  {
                    slug: v.slug,
                    qty: Number(v.qty),
                  },
                  tx("انضافت الهدية", "Gift added"),
                ));
            }}
          >
            <div className="min-w-0 flex-1 basis-44">
              <Field label={tx("المطعم", "Restaurant")}>
                <select
                  value={v.slug}
                  onChange={(A) =>
                    g({
                      ...v,
                      slug: A.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="">{tx("اختر", "Choose")}</option>
                  {data.restaurants
                    .filter((A) => !A.parent)
                    .map((A) => (
                      <option key={A.slug} value={A.slug}>
                        {A.name}
                      </option>
                    ))}
                </select>
              </Field>
            </div>
            <div className="w-24">
              <Field label={tx("العدد", "Photos")}>
                <input
                  inputMode="numeric"
                  dir="ltr"
                  value={v.qty}
                  onChange={(A) =>
                    g({
                      ...v,
                      qty: k(A.target.value),
                    })
                  }
                  className={cx(inputClass, "num")}
                />
              </Field>
            </div>
            <Button type="submit" variant="soft" busy={y === "aiGift"} disabled={!v.slug || !Number(v.qty)}>
              <GiftIcon size={17} /> {tx("أضف", "Add")}
            </Button>
          </form>
        </AdminCard>
        <AdminCard title={tx("رصيد المطاعم", "Restaurant credit")}>
          {P.length ? (
            <ul className="divide-y divide-line">
              {P.map((A) => {
                let { used, total } = l.credit[A.slug];
                return (
                  <li key={A.slug} className="flex items-center gap-3 py-2.5">
                    <Link href={href(A.slug)} className="min-w-0 flex-1 truncate font-semibold hover:underline">
                      {A.name}
                    </Link>
                    <span className="num text-sm text-muted">
                      {tx("استعمل", "used")} <b className="text-ink">{used}</b> {tx("من", "of")} {total}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted">{tx("ما حدا عدّل صور بعد", "Nobody has edited photos yet")}</p>
          )}
        </AdminCard>
      </div>
      <p className="mt-5 text-sm leading-6 text-muted">
        {tx(
          "الصور: Gemini Nano Banana 3. الترجمة والوصف: Gemini 3.5 Flash-Lite. منطلب ما تنحفظ الصور ولا النصوص. بالخطة المجانية جوجل ممكن تستعمل النصوص لتحسين خدماتها.",
          "Photos: Gemini Nano Banana 3. Translation and descriptions: Gemini 3.5 Flash-Lite. We ask for photos and texts not to be stored. On the free plan Google may use texts to improve its services.",
        )}
      </p>
    </>
  );
}
