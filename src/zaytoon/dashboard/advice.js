"use client";
import { languageOf, menuLanguages, translationProgress } from "../lib/languages";
import { hasRealLocation } from "../lib/countries";
import { planHas } from "../lib/plans";
import { pricedByDistance } from "../lib/distance";
import { startsAt } from "../lib/schedule";
import { isAvailable } from "../lib/cart";
import { formatMoney, toMinor } from "../lib/money";

export const line = (e, t) => ({
  ar: e,
  en: t,
});

export const DAY = 864e5;

export const translationGaps = (e) =>
  menuLanguages(e.restaurant)
    .slice(1)
    .map((t) => ({
      lang: t,
      missing: translationProgress(e, t).missing,
    }))
    .filter((t) => t.missing)
    .sort((t, a) => a.missing - t.missing);

export const FEW = 5;

export function setupSteps(e) {
  let t = e.restaurant,
    a = e.items.length;
  return [
    {
      id: "items",
      must: true,
      article: "items",
      title: line(`أضف ${FEW} أصناف على الأقل`, `Add at least ${FEW} items`),
      note: line(`ضفت ${a} من ${FEW}`, `${a} of ${FEW} added`),
      why: line(
        "القسم متل «مشاوي»، والصنف متل «شيش طاووق» جواته. في قسم جاهز، فابدأ بالأصناف فوراً.",
        'A category is like "Grills" and an item is like "Shish tawook" inside it. One category is ready, so start with items.',
      ),
      done: e.categories.length > 0 && a >= FEW,
      href: "/dashboard/items?new=1",
    },
    {
      id: "place",
      must: true,
      article: "place",
      title: line("حدّد موقع محلّك على الخريطة", "Set your place on the map"),
      why: line(
        "منه بتنحسب مسافة التوصيل، ومنه الزبون بيعرف أقرب فرع.",
        "Delivery distance is measured from it, and customers find their nearest branch with it.",
      ),
      done: hasRealLocation(t.delivery.location),
      href: "/dashboard/settings?tab=general",
    },
    {
      id: "hours",
      must: true,
      article: "hours",
      title: line("راجع ساعات عملك", "Review your opening hours"),
      why: line("الزبون بيقدر يطلب بهالساعات بس.", "Customers can only order during these hours."),
      done: t.hoursReviewedAt !== null,
      href: "/dashboard/settings?tab=hours",
    },
    {
      id: "whatsapp",
      must: true,
      title: line("أضف رقم الواتساب", "Add your WhatsApp number"),
      why: line("عليه بيتواصل معك الزبون، وبيبعتلك طلبه.", "Customers contact you on it and send their orders."),
      done: !!t.whatsapp,
      href: "/dashboard/settings?tab=general",
    },
    {
      id: "types",
      must: true,
      article: "types",
      title: line("حدّد كيف بتستقبل الطلب", "Choose how you take orders"),
      why: line("محلي، توصيل، أو استلام. اختر وحدة على الأقل.", "Dine-in, delivery or pickup. Choose at least one."),
      done: Object.values(t.orderTypes).some(Boolean),
      href: "/dashboard/settings?tab=orders",
      feature: "orders",
    },
    {
      id: "brand",
      article: "design",
      title: line("ارفع شعارك وغلافك", "Add your logo and cover"),
      why: line(
        "أول شي بيشوفه الزبون. بيعرف فوراً إنه بمحلّك.",
        "The first thing customers see. They know at once it's your place.",
      ),
      done: !!t.logo && !!t.cover,
      href: "/dashboard/menu?tab=brand",
    },
    {
      id: "photos",
      article: "ai",
      title: line("حط صورة لكل صنف", "Add a photo to every item"),
      note: line(
        `${e.items.filter((r) => r.photo).length} من ${a} إلهم صورة`,
        `${e.items.filter((r) => r.photo).length} of ${a} have one`,
      ),
      why: line(
        "الصنف اللي إله صورة بينطلب أكتر. صوّر بجوالك والذكاء بيظبطها.",
        "Items with photos get ordered more. Shoot on your phone and AI tidies it up.",
      ),
      done: a > 0 && e.items.every((r) => r.photo),
      href: "/dashboard/photos",
    },
    {
      id: "qr",
      article: "qr",
      title: line("نزّل رمز QR وحطّه بالمحل", "Download your QR code"),
      why: line("الزبون بيمسحه وبيفتحله المنيو، بلا تطبيق.", "Customers scan it and the menu opens, no app needed."),
      done: e.qrDownloaded,
      href: "/dashboard/qr",
    },
    {
      id: "reviews",
      article: "reviews",
      title: line("اربط تقييمات جوجل", "Connect Google reviews"),
      why: line(
        "بعد كل طلب مكتمل بيطلع للزبون زر يقيّمك. التقييمات بترفعك بخرائط جوجل وبتجيب زباين جدد.",
        "After each completed order customers get a review button. Reviews lift you on Google Maps and bring new customers.",
      ),
      done: !!t.googleReview,
      href: "/dashboard/settings?tab=general&open=reviews",
      feature: "googleReview",
    },
    {
      id: "translation",
      article: "translate",
      title: line("كمّل ترجمة لغاتك", "Finish your translations"),
      why: line(
        "الزبون اللي ما بيقرا عربي بيشوف المنيو بلغته.",
        "Customers who don't read Arabic see the menu in their language.",
      ),
      done: translationGaps(e).length === 0,
      href: "/dashboard/menu?tab=translation",
      skip: menuLanguages(t).length < 2,
    },
    {
      id: "coupon",
      article: "coupons",
      title: line("اعمل أول كوبون", "Create your first coupon"),
      why: line("خصم صغير لأول طلب بيشجّع الزبون يجرّبك.", "A small first-order discount encourages people to try you."),
      done: e.coupons.some((r) => r.active),
      href: "/dashboard/offers",
      feature: "coupons",
    },
    {
      id: "domain",
      article: "domain",
      title: line("اربط دومين باسم محلّك", "Connect your own domain"),
      why: line(
        "المنيو بيفتح من اسمك، متل menu.sham.com، بدل رابط زيتون.",
        "The menu opens on your own name, like menu.example.com, instead of a Zaytoon link.",
      ),
      done: e.billing?.ownDomain?.state === "live",
      href: "/dashboard/qr#domain",
      feature: "customDomain",
      skip: !e.billing || e.billing.locked,
    },
  ]
    .filter((r) => !r.skip && (!r.feature || planHas(t.plan, r.feature)))
    .map(({ feature, skip, must = false, ...l }) => ({
      ...l,
      must: must,
    }));
}

export function adviceList(e, t) {
  let a = e.restaurant,
    n = [],
    r = (m, p, y, S, v) =>
      n.push({
        id: m,
        level: p,
        text: y,
        action: S,
        href: v,
      }),
    o = line("عالجها الآن", "Fix it");
  if (
    (a.orderTypes.delivery &&
      pricedByDistance(a) &&
      !hasRealLocation(a.delivery.location) &&
      r(
        "place",
        "critical",
        line(
          "سعر التوصيل حسب المسافة، وموقع محلّك مش محدد. الزباين ممكن يطلعوا برا منطقة التوصيل.",
          "Delivery is priced by distance but your place isn't set. Customers may appear outside your area.",
        ),
        o,
        "/dashboard/settings?tab=general",
      ),
    planHas(a.plan, "ordersPage"))
  ) {
    let m = e.orders.filter(
      (p) => p.status === "new" && !p.deleted && t - startsAt(p, a) > a.alerts.lateMinutes * 6e4,
    ).length;
    m &&
      r(
        "late",
        "critical",
        line(
          `${m === 1 ? "طلب جديد ناطر" : m === 2 ? "طلبين جداد ناطرين" : `${m} طلبات جديدة ناطرة`} أكثر من ${a.alerts.lateMinutes} دقايق`,
          `${m} new ${m === 1 ? "order" : "orders"} waiting over ${a.alerts.lateMinutes} minutes`,
        ),
        line("افتح الطلبات", "Open orders"),
        "/dashboard/orders",
      );
  }
  (a.paused &&
    r(
      "paused",
      "critical",
      line("استلام الطلبات متوقف مؤقتاً", "Ordering is paused"),
      line("رجّع الاستلام", "Resume"),
      "/dashboard/settings?tab=hours",
    ),
    Object.values(a.hours).some((m) => m.length) ||
      r(
        "nohours",
        "critical",
        line("ما حددت ساعات العمل", "Opening hours are not set"),
        o,
        "/dashboard/settings?tab=hours",
      ),
    a.whatsapp ||
      r(
        "whatsapp",
        "critical",
        line("ما أضفت رقم واتساب للمطعم", "No WhatsApp number yet"),
        o,
        "/dashboard/settings?tab=general",
      ));
  let i = translationGaps(e);
  if (i.length) {
    let [m] = i;
    r(
      "translation",
      "warning",
      i.length === 1
        ? line(
            `${m.missing} نصوص بلا ترجمة ${languageOf(m.lang).ar}`,
            `${m.missing} texts have no ${languageOf(m.lang).en} translation`,
          )
        : line(
            `${i.length} لغات ترجمتها ناقصة. أكترها ${languageOf(m.lang).ar}`,
            `${i.length} languages are incomplete, ${languageOf(m.lang).en} the most`,
          ),
      o,
      "/dashboard/menu?tab=translation",
    );
  }
  let l = e.items.filter((m) => !m.available).length;
  l &&
    r(
      "soldout",
      "warning",
      line(
        l === 1 ? 'صنف واحد موقوف كـ"نفد"' : `${l} أصناف موقوفة كـ"نفد"`,
        l === 1 ? "1 item is marked sold out" : `${l} items are marked sold out`,
      ),
      line("راجعها", "Review"),
      "/dashboard/items?filter=soldout",
    );
  let u = e.items.filter((m) => m.combo && m.available && !isAvailable(m, e.items)).length;
  u &&
    r(
      "combo",
      "warning",
      line(
        `${u === 1 ? "كومبو واحد" : `${u} كومبو`} ما بينطلب لأن مكوناته نفدت`,
        `${u} combos can't be ordered, parts are sold out`,
      ),
      line("راجعه", "Review"),
      "/dashboard/items",
    );
  let c = e.items.filter((m) => !m.photo).length;
  (c &&
    r(
      "photos",
      "warning",
      line(
        `${c === 1 ? "صنف واحد" : `${c} صنف`} برسمة بديلة بدل صورته الحقيقية`,
        `${c} items use a drawing instead of a photo`,
      ),
      line("ارفع صور", "Add photos"),
      "/dashboard/items",
    ),
    a.hoursReviewedAt !== null &&
      t - a.hoursReviewedAt > 60 * DAY &&
      r(
        "hours",
        "warning",
        line(
          "ساعات عملك ما زالت صحيحة؟ آخر مراجعة قبل شهرين",
          "Are your hours still right? Last checked two months ago",
        ),
        line("راجعها", "Review"),
        "/dashboard/settings?tab=hours",
      ));
  let f = e.orders.reduce((m, p) => Math.max(m, p.createdAt), 0);
  return (
    planHas(a.plan, "orders") &&
      f &&
      t - f > 3 * DAY &&
      r(
        "quiet",
        "warning",
        line("ما وصلك طلبات من 3 أيام", "No orders in 3 days"),
        line("شارك المنيو", "Share your menu"),
        "/dashboard/qr",
      ),
    n.filter((m) => m.level === "critical" || t - (e.dismissed[m.id] ?? 0) > 7 * DAY)
  );
}

export function menuIssues(e) {
  let t = e.restaurant,
    a = [],
    n = new Set(e.categories.filter((c) => c.role === "drink").map((c) => c.id)),
    r = e.items.filter((c) => !c.combo && !n.has(c.categoryId)).sort((c, f) => f.sold30 - c.sold30),
    o = r.slice(0, 6).filter((c) => !c.suggested?.length);
  o.length &&
    a.push({
      id: "upsell",
      feature: "upsell",
      href: `/dashboard/items?edit=${o[0].id}`,
      title: line("اقترح صنف مع الأكثر مبيعاً", "Suggest an add-on for best sellers"),
      text: line(
        `«${o[0].name.ar}» من أكثر أصنافك مبيعاً، وما إله أصناف مقترحة بالسلة`,
        `"${o[0].name.en || o[0].name.ar}" sells well but has no suggested items`,
      ),
    });
  let i = new Set(e.items.flatMap((c) => c.combo?.flatMap((f) => f.items.map((m) => m.itemId)) ?? [])),
    l = r.slice(0, 8).find((c) => !i.has(c.id));
  (l &&
    a.push({
      id: "combo",
      feature: "combos",
      href: "/dashboard/items?new=combo",
      title: line("اعمل كومبو جديد", "Create a new combo"),
      text: line(
        `«${l.name.ar}» مش موجود بأي كومبو. جرّبه مع جانبي ومشروب`,
        `"${l.name.en || l.name.ar}" isn't in any combo. Try it with a side and a drink`,
      ),
    }),
    e.coupons.filter((c) => c.active && c.kind !== "tracking").length < 3 &&
      a.push({
        id: "coupon",
        feature: "coupons",
        href: "/dashboard/offers?new=1",
        title: line("كوبون لمشهور", "A coupon for an influencer"),
        text: line(
          "رابط خاص بيطبّق الخصم لحاله، وبتعرف كم طلب جاب",
          "A private link applies the discount and shows how many orders it brought",
        ),
      }),
    t.googleReview ||
      a.push({
        id: "review",
        feature: "googleReview",
        href: "/dashboard/settings?tab=general",
        title: line("خلّي زباينك يقيّموك على جوجل", "Get Google reviews"),
        text: line(
          "حط رابط التقييم، وبيطلع زر للزبون بعد ما يستلم طلبه",
          "Add your review link and customers see a button after their order",
        ),
      }));
  let u = e.orders.filter(
    (c) => !c.deleted && c.status !== "cancelled" && c.currency === t.currency && c.type === "delivery",
  );
  if (t.orderTypes.delivery && u.length > 20) {
    let c = u.reduce((y, S) => y + S.totals.subtotal, 0) / u.length,
      f = Math.ceil(c / toMinor(1, t.currency) / 5 + 1) * 5,
      [m, p] = ["ar", "en"].map((y) => formatMoney(toMinor(f, t.currency), t.currency, y));
    f > 0 &&
      a.push({
        id: "min",
        feature: "orders",
        href: "/dashboard/offers?new=1",
        title: line("ارفع متوسط طلب التوصيل", "Raise your delivery average"),
        text: line(
          `جرّب كوبون بحد أدنى ${m}، أعلى بشوي من متوسطك الحالي`,
          `Try a coupon with a ${p} minimum, just above your current average`,
        ),
      });
  }
  return (
    !t.app?.on &&
      (!e.billing || e.billing.main === t.slug) &&
      a.push({
        id: "app",
        feature: "menuApp",
        href: "/dashboard/app",
        title: line("خلّي منيو محلّك على جوال زبونك", "Put your menu on their phone"),
        text: line(
          "بيحمّله كأيقونة بصورتك واسمك، وبيرجع يفتحه بضغطة",
          "They keep it as an icon with your picture and name, and open it in one tap",
        ),
      }),
    a.push({
      id: "loyalty",
      feature: "loyalty",
      href: "/dashboard",
      title: line("برنامج ولاء لزباينك", "A loyalty program"),
      text: line("كل كم طلب بيصير إله مكافأة، فبيرجع لعندك", "Reward every few orders so customers come back"),
    }),
    a
  );
}
