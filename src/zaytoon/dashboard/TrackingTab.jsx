"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { Card, FoldCard, PlanGate, useDash } from "./kit";
import { Button, Field, Money, cx, inputClass } from "../ui/basics";
import { CheckIcon, ClockIcon } from "../ui/icons";
import { planHas } from "../lib/plans";
import { PIXEL_EVENTS, activePixels, isPixelId, pixelIdFrom } from "../menu/pixels";
import { clockTime } from "../lib/orderTexts";

export const OnOffTag = ({ on }) => {
  let { tx } = useDash();
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold",
        on ? "bg-brand-soft text-brand-ink" : "bg-surface-2 text-muted",
      )}
    >
      {on ? <CheckIcon size={14} /> : <ClockIcon size={14} />}
      {on ? tx("شغّال", "Working") : tx("قريباً", "Soon")}
    </span>
  );
};

export const StepList = ({ steps }) => (
  <ol className="space-y-3">
    {steps.map((t, a) => (
      <li key={a} className="flex gap-3 text-sm leading-7">
        <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink">
          {a + 1}
        </span>
        <span className="min-w-0">{t}</span>
      </li>
    ))}
  </ol>
);

export const TRACK_NAMES = {
  view: ["فتح المنيو", "Opened the menu"],
  item: ["فتح صنف", "Opened an item"],
  cart: ["أضاف للسلة", "Added to cart"],
  checkout: ["بلّش يكمّل الطلب", "Started checkout"],
  order: ["أكّد الطلب", "Placed an order"],
};

export function TrackingTab({ value, set }) {
  let { db, tx, lang } = useDash(),
    o = value.tracking,
    [i, l] = useState(false),
    u = planHas(db.restaurant.plan, "pixels") && Object.keys(activePixels(db.restaurant.tracking)).length > 0,
    c = [
      ["meta", tx("بكسل ميتا (فيسبوك وانستغرام)", "Meta pixel"), "123456789012345"],
      ["tiktok", tx("بكسل تيك توك", "TikTok pixel"), "C4ABCDEF12345GHIJKLM"],
      ["snapchat", tx("بكسل سناب شات", "Snapchat pixel"), "a1b2c3d4-..."],
      ["google", "Google Analytics", "G-XXXXXXX"],
    ],
    f = db.orders.findLast((y) => !y.deleted),
    m = JSON.stringify(
      {
        event: "order.created",
        order: f
          ? {
              number: f.no,
              business_date: f.businessDate,
              type: f.type,
              status: f.status,
              currency: f.currency,
              total_minor: f.totals.total,
              items: f.lines.map((y) => ({
                name: y.name.ar,
                qty: y.qty,
                total_minor: y.total,
              })),
            }
          : {
              number: 24,
              type: "pickup",
              status: "new",
              items: [],
            },
      },
      null,
      2,
    ),
    p = [
      [
        tx("روابط الإعلانات والكوبونات", "Ad links and coupons"),
        tx("بتعرف من لوحتك كل إعلان كم طلب جاب", "See how many orders each ad brought"),
        true,
      ],
      [
        tx("بكسل الإعلانات", "Ad pixels"),
        tx("بيخبّر ميتا وتيك توك وسناب مين اشترى", "Tells Meta, TikTok and Snapchat who bought"),
        true,
      ],
      ["Webhook", tx("بيبعت كل طلب لنظام تاني لحاله", "Sends every order to another system"), false],
      ["API", tx("نظام تاني بيقرا طلباتك ويغيّر حالتها", "Another system reads and updates your orders"), false],
    ];
  return (
    <>
      <Card title={tx("شو شغّال هلق؟", "What works today?")}>
        <ul className="divide-y divide-line">
          {p.map(([y, S, v]) => (
            <li key={y} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{y}</p>
                <p className="text-sm leading-6 text-muted">{S}</p>
              </div>
              <OnOffTag on={v} />
            </li>
          ))}
        </ul>
        <Link
          href="/dashboard/offers?tab=ads"
          className="mt-3 inline-flex min-h-11 items-center rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
        >
          {tx("اعمل رابط لإعلانك", "Create a link for your ad")}
        </Link>
      </Card>
      <Card
        title={tx("بكسل الإعلانات", "Ad pixels")}
        text={tx(
          "الصق معرّف البكسل، أو الكود كله ومنطلّع المعرّف منه. بيبلّش يبعت أول ما تحفظ.",
          "Paste the pixel ID, or the whole code and we'll pick the ID out. It starts sending as soon as you save.",
        )}
        action={u ? <OnOffTag on /> : undefined}
      >
        <PlanGate feature="pixels">
          <div className="grid gap-4 sm:grid-cols-2">
            {c.map(([y, S, v]) => (
              <Field
                key={y}
                label={S}
                error={
                  o[y] && !isPixelId(y, o[y])
                    ? tx("هالمعرّف مش مظبوط، انسخه من جديد", "This ID doesn't look right, copy it again")
                    : undefined
                }
              >
                <input
                  dir="ltr"
                  value={o[y]}
                  placeholder={v}
                  onChange={(w) =>
                    set({
                      tracking: {
                        ...o,
                        [y]: pixelIdFrom(y, w.target.value),
                      },
                    })
                  }
                  className={inputClass}
                />
              </Field>
            ))}
          </div>
          <p className="mt-4 text-sm leading-7 text-muted">
            {tx(
              "بينبعت: شو فتح الزبون، شو أضاف، وقيمة الطلب. ما بينبعت اسمه ولا رقمه ولا عنوانه.",
              "Sent: what the customer opened and added, and the order value. Never their name, phone or address.",
            )}
          </p>
        </PlanGate>
      </Card>
      <FoldCard
        title={tx("شو هو البكسل، وكيف بيشتغل؟", "What is a pixel, and how does it work?")}
        text={tx("بالمختصر: بيعلّم إعلانك مين الزبون الصح", "In short: it teaches your ad who the right customer is")}
      >
        <StepList
          steps={[
            tx(
              "بتعمل بكسل من مدير الإعلانات بالمنصة، وبتلصق معرّفه هون.",
              "Create a pixel in the platform's ads manager and paste its ID here.",
            ),
            tx("زبون بيضغط على إعلانك وبيفتح منيو محلّك.", "A customer taps your ad and opens your menu."),
            tx(
              "المنيو بيخبّر المنصة بكل خطوة: فتح، أضاف للسلة، أكّد الطلب، وبكم.",
              "The menu tells the platform each step: opened, added to cart, ordered, and how much.",
            ),
            tx(
              "المنصة بتعرف إنه هالطلب إجا من إعلانك، وبتفرجيك كم كلّفك كل طلب.",
              "The platform links the order to your ad and shows what each order cost you.",
            ),
            tx(
              "وبتدوّر على ناس بيشبهوا اللي اشتروا، فإعلانك بيتحسن مع الوقت.",
              "It then looks for people like your buyers, so the ad improves over time.",
            ),
          ]}
        />
        <p className="mt-4 rounded-xl bg-surface-2 p-4 text-sm leading-7">
          {tx(
            "كيف بتتأكد؟ افتح «اختبار الأحداث» بمدير الأحداث عند المنصة، وافتح منيو محلّك من نفس الجهاز واعمل طلب تجربة. لازم تشوف الحركات خلال دقايق. مانع الإعلانات بيوقف البكسل، فجرّب بمتصفح بدونه.",
            `How do you check? Open "Test events" in the platform's events manager, then open your menu on the same device and place a test order. You should see the steps within minutes. Ad blockers stop pixels, so use a browser without one.`,
          )}
        </p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[30rem] text-sm">
            <thead>
              <tr className="text-muted">
                <th className="py-2 pe-3 text-start font-medium">{tx("شو عمل الزبون", "What they did")}</th>
                {["Meta", "TikTok", "Snapchat", "Google"].map((y) => (
                  <th key={y} dir="ltr" className="py-2 pe-3 text-start font-medium">
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.keys(TRACK_NAMES)
                .map((y) => [...TRACK_NAMES[y], ...Object.values(PIXEL_EVENTS[y])])
                .map(([y, S, ...v]) => (
                  <tr key={S} className="border-t border-line">
                    <td className="py-2 pe-3 font-medium">{lang === "ar" ? y : S}</td>
                    {v.map((w, b) => (
                      <td key={b} dir="ltr" className="py-2 pe-3 text-start text-muted">
                        {w}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </FoldCard>
      <FoldCard
        title={tx("آخر حركات الزباين بمحلّك", "Latest customer activity on your menu")}
        text={tx("السجل بلوحتك، مستقل عن البكسل", "Your own log, separate from the pixels")}
      >
        {db.events.length ? (
          <ul className="num divide-y divide-line text-sm">
            {db.events.slice(0, 8).map((y, S) => (
              <li key={S} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 py-2.5">
                <span className="font-bold">{TRACK_NAMES[y.type][lang === "ar" ? 0 : 1]}</span>
                <span className="min-w-0 truncate text-muted">{y.label}</span>
                <span className="ms-auto flex gap-3">
                  {y.value !== undefined && y.currency && <Money v={y.value} c={y.currency} lang={lang} />}
                  <span className="text-muted">{clockTime(y.at, db.restaurant.timezone, lang)}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{tx("ما في حركات بعد", "Nothing yet")}</p>
        )}
      </FoldCard>
      <FoldCard
        title={tx("Webhook: زيتون بيخبّر نظامك", "Webhook: Zaytoon tells your system")}
        text={tx("لربط نظام كاشير أو محاسبة خارجي", "To connect an external POS or accounting system")}
        state={tx("قريباً", "Soon")}
      >
        <p className="mb-4 leading-7 text-muted">
          {tx(
            "متل جرس الباب: أول ما يصير شي، زيتون بيدقّ على نظامك وبيعطيه التفاصيل. نظامك ما بيضل يسأل.",
            "Like a doorbell: as soon as something happens, Zaytoon rings your system with the details, so it never has to ask.",
          )}
        </p>
        <StepList
          steps={[
            tx(
              "الشركة صاحبة نظام الكاشير بتعطيك رابط بيبلّش بـ https.",
              "Your POS company gives you a link starting with https.",
            ),
            tx("بتلصقه هون مرة وحدة.", "You paste it here once."),
            tx(
              "مع كل طلب جديد أو تغيير حالة، زيتون بيبعت رسالة لهالرابط ومعها توقيع سري، حتى نظامك يتأكد إنها منا.",
              "For each new order or status change, Zaytoon sends that link a message with a secret signature, so your system knows it's from us.",
            ),
            tx(
              "الطلب بيدخل على نظام الكاشير لحاله، بدون ما حدا يكتبه.",
              "The order enters your POS by itself, with nobody typing it.",
            ),
          ]}
        />
        <Button variant="soft" className="mt-4" onClick={() => l(!i)}>
          {i ? tx("أخفي الرسالة", "Hide the message") : tx("شوف شكل الرسالة", "See what a message looks like")}
        </Button>
        {i && (
          <pre
            dir="ltr"
            className="mt-3 max-h-72 overflow-auto rounded-xl bg-surface-2 p-4 text-left text-xs leading-5"
          >
            {m}
          </pre>
        )}
      </FoldCard>
      <FoldCard
        title={tx("API: نظامك بيسأل زيتون", "API: your system asks Zaytoon")}
        text={tx("قراءة الطلبات وتغيير حالتها من نظام تاني", "Read orders and change their status from another system")}
        state={tx("قريباً", "Soon")}
      >
        <p className="mb-4 leading-7 text-muted">
          {tx(
            "متل موظف معه مفتاح: نظامك بيفوت على زيتون وقت ما بده، بيقرا الطلبات أو بيعلّم طلب إنه جاهز.",
            "Like staff with a key: your system comes in when it wants, reads orders or marks one as ready.",
          )}
        </p>
        <StepList
          steps={[
            tx("بتعمل مفتاح سري من هون، وبيظهر مرة وحدة.", "You create a secret key here, shown once."),
            tx(
              "بتعطيه لشركة نظام الكاشير، وهي بتحطه بنظامها.",
              "You give it to your POS company, and they add it to their system.",
            ),
            tx(
              "نظامهم بيقدر يجيب طلبات اليوم، ويغيّر حالة الطلب، ويوقّف صنف نفد.",
              "Their system can fetch today's orders, change an order's status, and mark items sold out.",
            ),
            tx(
              "إذا وقفت التعامل معهم، بتلغي المفتاح وبيوقف فوراً.",
              "If you stop working with them, you cancel the key and it stops at once.",
            ),
          ]}
        />
        <p className="mt-4 rounded-xl bg-surface-2 p-4 text-sm leading-7">
          {tx(
            "أغلب الربط بيحتاج التنين سوا: الـWebhook ليوصل الطلب، والـAPI ليرجع «صار جاهز». ولازم شركة الكاشير نفسها تدعم الربط.",
            `Most integrations need both: the webhook delivers the order, and the API reports back "it's ready". The POS company itself must support it.`,
          )}
        </p>
      </FoldCard>
    </>
  );
}
