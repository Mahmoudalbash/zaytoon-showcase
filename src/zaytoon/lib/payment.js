import { planHas } from "./plans";
import { MAIN_CURRENCIES } from "./money";
import { homeCountry } from "./countries";

export function typePausedUntil(e, t, a) {
  let n = e.typePause[t];
  return n && n.until > a ? n.until : null;
}

export const ORDER_TYPES = ["dine_in", "delivery", "pickup"];

export const activeTypes = (e) => ORDER_TYPES.filter((t) => e.orderTypes[t]);

export const PAY_METHODS = [
  {
    id: "mada",
    ar: "مدى",
    en: "mada",
  },
  {
    id: "card",
    ar: "فيزا وماستركارد",
    en: "Visa & Mastercard",
  },
  {
    id: "apple",
    ar: "Apple Pay",
    en: "Apple Pay",
  },
];

/** Online payment is for restaurants in Saudi Arabia. Who already connected an account keeps it. */
export const paymentOpen = (db) => homeCountry(db.restaurant).id === "sa" || !!db.billing?.gateway;

export const gatewayState = {
  on: true,
};

export const activePayMethods = (e) => PAY_METHODS.filter((t) => e.payment.methods[t.id]);

export const canPayOnline = (e) =>
  (e.payment.provider === "live" || gatewayState.on) &&
  planHas(e.plan, "onlinePayment") &&
  e.payment.enabled &&
  (!!e.payment.provider || activePayMethods(e).length > 0) &&
  MAIN_CURRENCIES.includes(e.currency);

export const canPayLater = (e) => e.payment.later || !canPayOnline(e);

export const MIN_ONLINE = 100;

export const PAY_WINDOW = 30 * 6e4;
