import { languageOf, pickText } from "./languages";
import { addDays, zonedParts } from "./time";
import { customerText } from "../texts/customer";
import { formatMoney, toMinor } from "./money";
import { googleMapsLink } from "./mapLinks";
import { planHas } from "./plans";

export function dayName(e, t) {
  let a = new Date(`${e}T00:00:00Z`),
    n = WEEKDAYS[a.getUTCDay()];
  if (t === "ar" || t === "en") return n[t];
  let r = languageOf(t).html ?? t;
  return t === "ur" || !Intl.DateTimeFormat.supportedLocalesOf(r).length
    ? n.en
    : new Intl.DateTimeFormat(r, {
        weekday: "long",
        timeZone: "UTC",
      }).format(a);
}

export function clockTime(e, t, a) {
  let [n, r] = zonedParts(e, t).time.split(":").map(Number);
  if (a !== "ar" && a !== "en") return `${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  let o = n >= 12;
  return `${n % 12 || 12}:${String(r).padStart(2, "0")} ${a === "ar" ? (o ? "م" : "ص") : o ? "PM" : "AM"}`;
}

export function shortDate(e, t) {
  let [, a, n] = e.split("-").map(Number);
  return `${dayName(e, t)} ${n}/${a}`;
}

export function timeWithDay(e, t, a, n) {
  let r = zonedParts(e, a).date,
    o = clockTime(e, a, n);
  return r === zonedParts(t, a).date ? o : `${dayName(r, n)} ${o}`;
}

export function readyText(e, t, a, n) {
  let r = zonedParts(e, a).date,
    o = zonedParts(t, a).date;
  return `${r === o ? customerText(n)("today") : r === addDays(o, 1) ? customerText(n)("tomorrow") : shortDate(r, n)} ${clockTime(e, a, n)}`;
}

export function loyaltyMessage(e, t) {
  let {
      currency,
      loyalty: { reward },
    } = e.restaurant,
    r = customerText(t),
    o = e.items.find((i) => i.id === reward.itemId);
  return reward.kind === "item"
    ? fill(r("loy_free"), {
        v: o ? pickText(o.name, t) : "",
      })
    : fill(r("loy_off"), {
        v: formatMoney(toMinor(reward.value, currency), currency, t),
      });
}

export function orderMessage(e, t, a) {
  let n = a === "ar",
    r = n ? "ar" : "en",
    o = (l) => formatMoney(l, e.currency, r),
    i = [
      n
        ? `مرحباً ${t.name.ar || t.name.en}، هاد طلبي${e.no ? ` ${orderNo(e.no)}` : ""}`
        : `Hello ${t.name.en || t.name.ar}, this is my order${e.no ? ` ${orderNo(e.no)}` : ""}`,
    ];
  (i.push(`${TYPE_NAMES[e.type][r]}${e.table ? (n ? `، طاولة ${e.table}` : `, table ${e.table}`) : ""}`),
    e.scheduledFor &&
      i.push(
        `${n ? "الموعد" : "For"}: ${shortDate(zonedParts(e.scheduledFor, t.timezone).date, r)} ${clockTime(e.scheduledFor, t.timezone, r)}`,
      ),
    i.push(""));
  for (let l of e.lines)
    (i.push(`${l.qty} × ${l.name[r]}${!n && l.name.ar !== l.name.en ? ` (⁧${l.name.ar}⁩)` : ""}: ${o(l.total)}`),
      l.details.length && i.push(`   ${l.details.map((u) => u[r]).join(n ? "، " : ", ")}`),
      l.without.length && i.push(`   ${n ? "بدون" : "No"}: ${l.without.map((u) => u[r]).join(n ? "، " : ", ")}`),
      l.note && i.push(`   ${l.note}`));
  return (
    i.push(""),
    e.totals.discount && i.push(`${n ? "خصم" : "Discount"} ${e.coupon?.code ?? ""}: ${o(e.totals.discount)}`),
    e.totals.deliveryFee && i.push(`${n ? "توصيل" : "Delivery"}: ${o(e.totals.deliveryFee)}`),
    e.totals.reward && i.push(`${n ? "مكافأة الولاء" : "Loyalty reward"}: ${o(e.totals.reward)}`),
    i.push(`${n ? "الإجمالي" : "Total"}: ${o(e.totals.total)}`),
    e.payment &&
      i.push(
        e.payment.status === "paid"
          ? n
            ? "مدفوع إلكترونياً"
            : "Paid online"
          : n
            ? "الدفع عند الاستلام"
            : "Pay on receipt",
      ),
    e.customer.name && i.push("", e.customer.name),
    e.customer.phone && i.push(`⁦${e.customer.phone}⁩`),
    e.customer.location && i.push(`${n ? "موقعي" : "My location"}: ${googleMapsLink(e.customer.location)}`),
    e.customer.address && i.push(e.customer.address),
    e.customer.km !== undefined && i.push(`${n ? "المسافة" : "Distance"}: ${e.customer.km} ${n ? "كم" : "km"}`),
    e.note && i.push(`${n ? "ملاحظة" : "Note"}: ${e.note}`),
    i.join(`
`)
  );
}

export function statusMessage(e, t) {
  let a = orderNo(e.no);
  if (e.lang !== "ar" && e.lang !== "en") {
    let u = customerText(e.lang),
      c = e.status === "ready" ? u(`sub_ready_${e.type}`) : u(`sub_${e.status}`),
      f =
        e.status === "completed" && t.googleReview && planHas(t.plan, "googleReview")
          ? `
${u("reviewButton")}: ${t.googleReview}`
          : "";
    return `${pickText(t.name, e.lang)} ${a}
${u(`st_${e.status}`)}. ${c}${e.status === "preparing" ? ` ${t.eta[e.type]} ${u("minutes")}` : ""}${f}`;
  }
  let n = e.lang,
    r = t.eta[e.type],
    o = {
      new: `وصلنا طلبك ${a}، ومنأكّده معك خلال دقايق.`,
      preparing: `تم استلام طلبك ${a} وعم نجهّزه. الوقت المتوقع: ${r} دقيقة.`,
      ready: e.type === "delivery" ? `طلبك ${a} جاهز وطالع لعندك.` : `طلبك ${a} جاهز، بانتظارك.`,
      completed: `شكراً لطلبك ${a}. صحتين وهنا!`,
      cancelled: `نعتذر، ما قدرنا نجهّز طلبك ${a} حالياً.`,
    },
    i = {
      new: `We received your order ${a} and will confirm it shortly.`,
      preparing: `Your order ${a} is confirmed and being prepared. Estimated time: ${r} minutes.`,
      ready: e.type === "delivery" ? `Your order ${a} is ready and on its way.` : `Your order ${a} is ready for you.`,
      completed: `Thank you for your order ${a}. Enjoy!`,
      cancelled: `Sorry, we can't prepare your order ${a} right now.`,
    },
    l =
      e.status === "completed" && t.googleReview && planHas(t.plan, "googleReview")
        ? `
${n === "ar" ? "قيّم تجربتك على جوجل" : "Rate your experience on Google"}: ${t.googleReview}`
        : "";
  return `${t.name[n]}
${(n === "ar" ? o : i)[e.status]}${l}`;
}

export const WEEKDAYS = [
  {
    ar: "الأحد",
    en: "Sunday",
  },
  {
    ar: "الاثنين",
    en: "Monday",
  },
  {
    ar: "الثلاثاء",
    en: "Tuesday",
  },
  {
    ar: "الأربعاء",
    en: "Wednesday",
  },
  {
    ar: "الخميس",
    en: "Thursday",
  },
  {
    ar: "الجمعة",
    en: "Friday",
  },
  {
    ar: "السبت",
    en: "Saturday",
  },
];

export const orderNo = (e) => `#${String(e).padStart(3, "0")}`;

export const TYPE_NAMES = {
  dine_in: {
    ar: "محلي",
    en: "Dine-in",
  },
  delivery: {
    ar: "توصيل",
    en: "Delivery",
  },
  pickup: {
    ar: "استلام",
    en: "Pickup",
  },
};

export const fill = (e, t) => e.replace(/\{(\w)\}/g, (a, n) => String(t[n] ?? ""));

export const typeName = (e, t) => customerText(t)(`type_${e}`);
