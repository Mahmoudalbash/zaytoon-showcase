"use client";
import { Fragment } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, FoldCard, PlanGate, TextPair, useDash } from "./kit";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { countryOf, hasRealLocation } from "../lib/countries";
import { Field, cx, inputClass } from "../ui/basics";
import { BranchMap } from "../ui/BranchMap";
import { SOCIALS, socialUrl } from "../lib/social";
import { SocialIcon } from "../ui/social";
import { HELP_TOPICS } from "./helpTopics";
import { isReviewLink } from "../lib/schedule";
import { ExternalLinkIcon } from "../ui/icons";

export function GeneralTab({ value, set }) {
  let { db, tx, lang } = useDash(),
    o = useSearchParams().get("open");
  return (
    <>
      <Card title={tx("بيانات المطعم", "Restaurant details")}>
        <div className="space-y-5">
          {db.billing?.shared || db.billing?.locked ? (
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("الاسم", "Name")}</p>
              <p className="font-semibold">{value.name.ar || value.name.en}</p>
              {!db.billing.locked && (
                <Link
                  href="/dashboard/branches"
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink underline underline-offset-4"
                >
                  {tx("غيّر اسم المطعم أو الفرع", "Change the restaurant or branch name")}
                </Link>
              )}
            </div>
          ) : (
            <TextPair
              label={tx("الاسم", "Name")}
              value={value.name}
              onChange={(i) =>
                set({
                  name: i,
                })
              }
            />
          )}
          <TextPair
            label={tx("العنوان", "Address")}
            value={value.address}
            onChange={(i) =>
              set({
                address: i,
              })
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 phones">
            <PhoneField
              landline
              label={tx("رقم الاتصال", "Phone")}
              value={value.phone}
              onChange={(i) =>
                set({
                  phone: i,
                })
              }
              home={countryOf(value).id}
              lang={lang}
              wrong={lengthText(tx)}
              search={tx("دوّر على دولة", "Find a country")}
            />
            <PhoneField
              landline
              label={tx("رقم الواتساب", "WhatsApp number")}
              hint={tx(
                "عليه بتوصل رسائل الطلبات من جوال الزبون نفسه",
                "Customers send their order here from their own phone",
              )}
              value={value.whatsapp}
              onChange={(i) =>
                set({
                  whatsapp: i,
                })
              }
              home={countryOf(value).id}
              lang={lang}
              wrong={lengthText(tx)}
              search={tx("دوّر على دولة", "Find a country")}
              optional
            />
          </div>
          <Field
            label={tx("رابط المنيو", "Menu link")}
            hint={
              db.billing?.shared
                ? tx(
                    "واحد لكل الفروع، وثابت حتى ما تتعطل الرموز المطبوعة",
                    "Shared by all branches, and fixed so printed codes keep working",
                  )
                : tx("ثابت حتى ما تتعطل الرموز المطبوعة", "Fixed so printed codes keep working")
            }
          >
            <input
              readOnly
              dir="ltr"
              value={`/menu/${db.billing?.main ?? db.restaurant.slug}`}
              className={cx(inputClass, "bg-surface-2 text-muted")}
            />
          </Field>
        </div>
      </Card>
      <Card
        title={tx("الموقع على الخريطة", "Place on the map")}
        text={tx(
          "بيستعمله الزبون ليعرف أقرب فرع، ومنه بتنحسب مسافة التوصيل.",
          "Customers use it to find the nearest branch, and delivery distance is measured from it.",
        )}
      >
        <BranchMap
          tx={tx}
          name={value.name.ar || value.name.en}
          value={hasRealLocation(value.delivery.location) ? value.delivery.location : null}
          start={countryOf(value)}
          onChange={(i) =>
            set({
              delivery: {
                ...value.delivery,
                location: i,
              },
            })
          }
        />
      </Card>
      <FoldCard
        open={o === "social"}
        state={
          value.social && Object.values(value.social).some((i) => i?.trim()) ? tx("شغّال", "On") : tx("فاضي", "Empty")
        }
        title={tx("حساباتك على السوشيال", "Your social accounts")}
        text={tx(
          "بتبيّن أيقوناتها على المنيو. اكتب اسم الحساب بس، أو الصق رابطه. الفاضي ما بيبيّن.",
          "Their icons show on your menu. Type just the account name or paste its link. Empty ones stay hidden.",
        )}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIALS.map((i) => {
            let l = value.social?.[i.id] ?? "",
              u = !!l.trim() && !socialUrl(i.id, l);
            return (
              <Field
                key={i.id}
                label={
                  <span className="inline-flex items-center gap-2">
                    <SocialIcon id={i.id} className="size-4" />
                    {i.name}
                  </span>
                }
                error={u ? tx(`هاد مش حساب ${i.name}`, `That isn't a ${i.name} account`) : null}
              >
                <input
                  dir="ltr"
                  autoCapitalize="none"
                  autoComplete="off"
                  spellCheck={false}
                  value={l}
                  placeholder={i.id === "linkedin" ? "company-name" : "@yourplace"}
                  onChange={(c) =>
                    set({
                      social: {
                        ...value.social,
                        [i.id]: c.target.value,
                      },
                    })
                  }
                  className={cx(inputClass, "rtl:text-right")}
                />
              </Field>
            );
          })}
        </div>
      </FoldCard>
      <FoldCard
        open={o === "reviews"}
        state={value.googleReview ? tx("شغّال", "On") : tx("مطفي", "Off")}
        title={tx("تقييم جوجل", "Google reviews")}
        text={tx(
          "بعد ما يكتمل الطلب، بيطلع للزبون زر يقيّمك، وبيوصله الرابط برسالة الشكر.",
          "Once an order is completed, customers see a review button and get the link in the thank-you message.",
        )}
      >
        <PlanGate feature="googleReview">
          <ol className="mb-4 space-y-2">
            {HELP_TOPICS.find((i) => i.id === "reviews")
              .steps.slice(0, 3)
              .map((i, l) => (
                <li key={i.en} className="flex gap-3 text-sm leading-6">
                  <span
                    aria-hidden
                    className="num grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-bold text-brand-ink"
                  >
                    {l + 1}
                  </span>
                  <span>{i[lang]}</span>
                </li>
              ))}
          </ol>
          <Field label={tx("رابط التقييم", "Review link")}>
            <input
              type="url"
              dir="ltr"
              value={value.googleReview}
              placeholder="https://g.page/r/..."
              onChange={(i) =>
                set({
                  googleReview: i.target.value,
                })
              }
              className={inputClass}
            />
          </Field>
          {isReviewLink(value.googleReview.trim()) && (
            <a
              href={value.googleReview.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
            >
              <ExternalLinkIcon size={17} /> {tx("جرّب الرابط", "Test the link")}
            </a>
          )}
        </PlanGate>
      </FoldCard>
    </>
  );
}
