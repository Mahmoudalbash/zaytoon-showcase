"use client";
import { EXTRA_BRANCH, PLANS, planHas, planSoon } from "../lib/plans";
import { Button, Money, cx } from "./basics";
import { toMinor } from "../lib/money";
import { CheckIcon, MinusIcon } from "./icons";

export const COMING_SOON = ["posApi"];

export const PLAN_IDS = Object.keys(PLANS);

export const both = (e, t) => ({
  ar: e,
  en: t,
});

export const PLAN_TABLE = [
  {
    title: both("الطلب والتوصيل", "Ordering"),
    rows: [
      {
        feature: "orders",
        label: both("السلة واستلام الطلبات", "Cart and online orders"),
      },
      {
        feature: "fixedDelivery",
        label: both("رسوم توصيل ثابتة", "Fixed delivery fee"),
      },
      {
        feature: "tax",
        label: both("حساب الضريبة", "Tax"),
      },
      {
        feature: "distanceDelivery",
        label: both("توصيل حسب المسافة", "Delivery by distance"),
      },
      {
        feature: "tableQr",
        label: both("رمز QR لكل طاولة", "A QR code per table"),
      },
      {
        feature: "scheduledOrders",
        label: both("طلبات مجدولة", "Scheduled orders"),
      },
      {
        feature: "onlinePayment",
        label: both("دفع إلكتروني", "Online payment"),
      },
    ],
  },
  {
    title: both("الكاشير", "Cashier"),
    rows: [
      {
        feature: "cashiers",
        label: both("شاشة كاشير وحسابات للموظفين", "Cashier screen and staff accounts"),
      },
      {
        feature: "orderAlerts",
        label: both("تنبيه صوتي للطلب الجديد", "Sound alert for new orders"),
      },
      {
        feature: "orderDashboard",
        label: both("إدارة الطلبات من لوحة المطعم", "Manage orders from the dashboard"),
      },
      {
        feature: "ordersPage",
        label: both("صفحة طلبات موحّدة لشهرين", "One orders page, two months back"),
      },
      {
        feature: "replyButton",
        label: both("زر الرد على الزبون", "Reply-to-customer button"),
      },
      {
        feature: "posApi",
        label: both("ربط نظام كاشير خارجي", "External POS integration"),
      },
    ],
  },
  {
    title: both("شكل المنيو", "Look"),
    rows: [
      {
        feature: "themePresets",
        label: both("ألوان جاهزة", "Ready colour themes"),
      },
      {
        feature: "themeCustom",
        label: both("ألوانك الخاصة", "Your own colours"),
      },
      {
        feature: "menuLayouts",
        label: both("الزبون بيبدّل شكل العرض", "Customers switch the layout"),
      },
      {
        feature: "hideBranding",
        label: both("بدون اسم زيتون بأسفل المنيو", "No Zaytoon name on your menu"),
      },
    ],
  },
  {
    title: both("زيادة المبيعات", "Selling more"),
    rows: [
      {
        feature: "upsell",
        label: both("اقتراحات «أضف معها؟»", '"Add with it?" suggestions'),
      },
      {
        feature: "combos",
        label: both("كومبو", "Combos"),
      },
      {
        feature: "coupons",
        label: both("كوبونات وروابط المشاهير", "Coupons and influencer links"),
      },
      {
        feature: "bestSellers",
        label: both("شارة الأكثر طلباً", "Most-ordered badge"),
      },
      {
        feature: "pixels",
        label: both("بكسل ميتا وتيك توك وسناب", "Meta, TikTok and Snapchat pixels"),
      },
      {
        feature: "googleReview",
        label: both("طلب تقييم جوجل", "Google review request"),
      },
      {
        feature: "loyalty",
        label: both("برنامج ولاء، وعروض على الواتساب", "Loyalty program and WhatsApp offers"),
      },
      {
        feature: "menuApp",
        label: both("المنيو كأيقونة على جوال الزبون", "Your menu as an icon on their phone"),
      },
      {
        feature: "customDomain",
        label: both("دومين خاص بمحلّك", "Your own domain"),
      },
      {
        feature: "aiTools",
        label: both("ترجمة المنيو وكتابة الوصف بالذكاء", "AI menu translation and descriptions"),
      },
    ],
  },
  {
    title: both("الأرقام", "Numbers"),
    rows: [
      {
        feature: "visitStats",
        label: both("زيارات المنيو ومسح QR", "Menu visits and QR scans"),
      },
      {
        feature: "reports",
        label: both("تقارير المبيعات والأصناف", "Sales and item reports"),
      },
      {
        feature: "sourceStats",
        label: both("كل إعلان كم طلب جاب", "Orders per ad and source"),
      },
      {
        feature: "cashierStats",
        label: both("أداء كل كاشير", "Performance per cashier"),
      },
    ],
  },
];

export const itemsText = (e) => {
  let t = PLANS[e].maxItems;
  return t === null ? both("أصناف بلا حد", "unlimited items") : both(`حتى ${t} صنف`, `up to ${t} items`);
};

export const languagesText = (e) => {
  let t = PLANS[e].maxLanguages;
  return t === 1
    ? both("لغة واحدة", "one language")
    : both(`حتى ${t} ${t > 10 ? "لغة" : "لغات"}`, `up to ${t} languages`);
};

export const photosText = (e) => {
  let t = PLANS[e].photos,
    a = PLAN_BELOW[e] && PLANS[PLAN_BELOW[e]].photos;
  return both(
    `${t} ${t > 2 && t < 11 ? "صور" : "صورة"} بيعدّلها الذكاء${a ? ` بدل ${a}` : ""}`,
    `${t} photos edited by AI${a ? ` instead of ${a}` : ""}`,
  );
};

export const planPoints = () => ({
  free: [
    both(`منيو للتصفح، ${itemsText("free").ar}`, `Browse-only menu, ${itemsText("free").en}`),
    both(`${languagesText("free").ar} ورمز QR`, `A QR code and ${languagesText("free").en}`),
    photosText("free"),
  ],
  bronze: [
    PLANS.free.maxItems === null
      ? both("سلة واستلام طلبات من المنيو", "Cart and online orders")
      : both(`استلام الطلبات، و${itemsText("bronze").ar}`, `Online orders, ${itemsText("bronze").en}`),
    both(`ألوان جاهزة و${languagesText("bronze").ar}`, `Ready colour themes, ${languagesText("bronze").en}`),
    both("ترجمة المنيو بالذكاء", "AI menu translation"),
    photosText("bronze"),
  ],
  silver: [
    both("شاشة كاشير مع تنبيه صوتي", "Cashier screen with sound alerts"),
    both("كوبونات وكومبو واقتراحات بالسلة", "Coupons, combos and cart suggestions"),
    both(`توصيل حسب المسافة، و${languagesText("silver").ar}`, `Delivery by distance, ${languagesText("silver").en}`),
    both("رمز لكل طاولة، وتقرير لكل إعلان", "A code per table, a report per ad"),
    photosText("silver"),
  ],
  gold: [
    both("دفع إلكتروني وبرنامج ولاء", "Online payment and loyalty"),
    both("دومين خاص بمحلّك", "Your own domain"),
    photosText("gold"),
    both("ربط كاشير خارجي (قريباً)", "POS integration (soon)"),
  ],
});

export const PLAN_BELOW = {
  bronze: "free",
  silver: "bronze",
  gold: "silver",
};

export function PlanCards({ lang, tx, current, request, onPick, wide, country }) {
  return (
    <div className={cx("grid gap-3 sm:grid-cols-2", wide && "lg:grid-cols-4")}>
      {PLAN_IDS.map((i) => {
        let l = current === i,
          u = wide && !current && i === "silver",
          soon = !l && planSoon(i, country);
        return (
          <div
            key={i}
            className={cx(
              "flex flex-col rounded-2xl bg-surface p-5",
              l || u ? "border-2 border-brand" : "border border-line",
            )}
          >
            <h3 className="flex min-h-8 items-center justify-between gap-2 text-lg font-bold">
              {PLANS[i].name[lang]}
              {u && (
                <span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-on-lime">
                  {tx("اقتراحنا", "Our pick")}
                </span>
              )}
              {soon && (
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs font-bold text-muted">
                  {tx("قريباً", "Soon")}
                </span>
              )}
            </h3>
            <p className="mt-1 text-sm text-muted">
              <Money
                v={toMinor(PLANS[i].yearlyUsd, "USD")}
                c="USD"
                lang={lang}
                className="text-2xl font-bold text-ink"
              />
              {" / "}
              {tx("سنة", "year")}
            </p>
            <ul className="my-4 flex-1 space-y-2 text-sm leading-6">
              {PLAN_BELOW[i] && (
                <li className="font-semibold">
                  {tx(
                    `كل اللي بـ${PLANS[PLAN_BELOW[i]].name.ar}، وفوقه:`,
                    `Everything in ${PLANS[PLAN_BELOW[i]].name.en}, plus:`,
                  )}
                </li>
              )}
              {planPoints()[i].map((c) => (
                <li key={c.en} className="flex gap-2">
                  <CheckIcon size={17} className="mt-1 shrink-0 text-brand-ink" />
                  {c[lang]}
                </li>
              ))}
            </ul>
            <Button
              className="min-h-12"
              variant={l ? "outline" : wide && !u ? "soft" : "primary"}
              disabled={l || soon || request === i}
              onClick={() => onPick(i)}
            >
              {l
                ? tx("باقتك الحالية", "Current plan")
                : soon
                  ? tx("قريباً ببلدك", "Coming soon to your country")
                : request === i
                  ? tx("ناطر التفعيل", "Awaiting activation")
                  : i === "free"
                    ? current
                      ? tx("انزل للمجانية", "Move to Free")
                      : tx("ابدأ مجاناً", "Start free")
                    : tx(`اختر ${PLANS[i].name.ar}`, `Choose ${PLANS[i].name.en}`)}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

export function PlanNote({ lang, tx }) {
  return (
    <p className="text-sm text-muted">
      {tx("عندك أكتر من فرع؟ كل فرع إضافي", "More than one branch? Each extra branch is")}{" "}
      <Money v={toMinor(EXTRA_BRANCH.extraBranch, "USD")} c="USD" lang={lang} className="font-bold text-ink" />{" "}
      {tx("كل سنة، فوق سعر باقتك.", "every year, on top of your plan.")}
    </p>
  );
}

export function PlanTable({ lang, tx }) {
  let a = (o, i) => PLANS[o][i] ?? tx("بلا حد", "Unlimited"),
    n = "px-1 py-3 text-center max-sm:text-xs sm:px-2",
    r =
      "sticky start-0 z-[1] bg-surface py-3 pe-2 ps-3 text-start font-medium max-sm:w-32 max-sm:text-xs max-sm:leading-5 sm:pe-3 sm:ps-4";
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="num w-full min-w-[24rem] text-sm max-sm:table-fixed sm:min-w-[38rem]">
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className={r}>
              <span className="sr-only">{tx("الميزة", "Feature")}</span>
            </th>
            {PLAN_IDS.map((o) => (
              <th key={o} scope="col" className={cx(n, "w-[15%] font-bold")}>
                {PLANS[o].name[lang]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-line">
            <th scope="row" className={r}>
              {tx("عدد الأصناف", "Number of items")}
            </th>
            {PLAN_IDS.map((o) => (
              <td key={o} className={n}>
                {a(o, "maxItems")}
              </td>
            ))}
          </tr>
          <tr className="border-b border-line">
            <th scope="row" className={r}>
              {tx("لغات المنيو", "Menu languages")}
            </th>
            {PLAN_IDS.map((o) => (
              <td key={o} className={n}>
                {a(o, "maxLanguages")}
              </td>
            ))}
          </tr>
          <tr className="border-b border-line">
            <th scope="row" className={r}>
              {tx("صور بيعدّلها الذكاء", "Photos edited by AI")}
            </th>
            {PLAN_IDS.map((o) => (
              <td key={o} className={n}>
                {a(o, "photos")}
              </td>
            ))}
          </tr>
        </tbody>
        {PLAN_TABLE.map((o) => (
          <tbody key={o.title.en}>
            <tr className="bg-surface-2">
              <th scope="colgroup" colSpan={5} className="px-4 py-2.5 text-start font-bold">
                {o.title[lang]}
              </th>
            </tr>
            {o.rows.map((i) => (
              <tr key={i.feature} className="border-b border-line last:border-0">
                <th scope="row" className={r}>
                  {i.label[lang]}
                  {COMING_SOON.includes(i.feature) && (
                    <span className="ms-1.5 inline-block rounded-md bg-surface-2 px-1.5 text-[.7rem] font-semibold text-muted">
                      {tx("قريباً", "Soon")}
                    </span>
                  )}
                </th>
                {PLAN_IDS.map((l) => (
                  <td key={l} className={n}>
                    {planHas(l, i.feature) ? (
                      <CheckIcon size={18} className="mx-auto text-brand-ink" aria-label={tx("متوفرة", "Included")} />
                    ) : (
                      <MinusIcon
                        size={16}
                        className="mx-auto text-muted/60"
                        aria-label={tx("غير متوفرة", "Not included")}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
