import { balanceOf, hashPin, isPin, loyaltyOn, memberByPhone, pointsFor } from "./loyalty";
import { normalizePhone } from "./phone";
import { countryOf } from "./countries";

export function joinLoyalty(e, t, a) {
  if (!loyaltyOn(e.restaurant)) return no("plan");
  let n = normalizePhone(t.phone, countryOf(e.restaurant).dial);
  if (!n) return no("phone");
  if (!isPin(t.pin)) return no("pin");
  if (!t.consent) return no("consent");
  if (memberByPhone(e, n)) return no("exists");
  let r = {
    id: randomToken(),
    phone: n,
    name: t.name.trim(),
    pin: hashPin(n, t.pin),
    consentAt: a,
    ...(t.offers === true && {
      offers: a,
    }),
    via: t.via,
    tries: 0,
  };
  e.members.push(r);
  for (let o of e.orders) o.customer.phone === n && o.status !== "completed" && settleLoyalty(e, o, a);
  return yes(r);
}

export function openCard(e, t, a, n) {
  if (!loyaltyOn(e.restaurant)) return no("plan");
  let r = normalizePhone(t, countryOf(e.restaurant).dial);
  if (!r) return no("phone");
  let o = memberByPhone(e, r);
  return o
    ? o.lockedUntil && o.lockedUntil > n
      ? no("locked")
      : hashPin(r, a) !== o.pin
        ? (o.tries++,
          o.tries < PIN_TRIES ? no("wrongpin") : ((o.tries = 0), (o.lockedUntil = n + PIN_LOCK), no("locked")))
        : ((o.tries = 0),
          (o.lockedUntil = undefined),
          yes({
            member: o,
            balance: balanceOf(e, o.id, e.restaurant.loyalty.mode),
          }))
    : no("member");
}

export function setOffers(e, t, a, n, r) {
  let o = openCard(e, t, a, r);
  return o.ok ? ((o.value.member.offers = n ? (o.value.member.offers ?? r) : undefined), yes(true)) : o;
}

export function resetPin(e, t, a) {
  let n = e.members.find((r) => r.id === t);
  return n
    ? isPin(a)
      ? (Object.assign(n, {
          pin: hashPin(n.phone, a),
          tries: 0,
          lockedUntil: undefined,
        }),
        yes(n))
      : no("pin")
    : no("member");
}

export function settleLoyalty(e, t, a) {
  let n = e.restaurant,
    r = t.status !== "cancelled" && !t.deleted,
    o = (f, m, p, y) => {
      let S = e.ledger.reduce(
        (v, w) => (w.orderId === t.id && w.memberId === f && w.reason === p && w.unit === m ? v + w.delta : v),
        0,
      );
      y !== S &&
        e.ledger.push({
          id: randomToken(),
          memberId: f,
          orderId: t.id,
          unit: m,
          reason: p,
          delta: y - S,
          at: a,
        });
    };
  t.loyalty && o(t.loyalty.memberId, t.loyalty.unit, "redeem", r ? -t.loyalty.cost : 0);
  let i = t.customer.phone ? memberByPhone(e, t.customer.phone) : undefined;
  if (!i) return;
  let l = e.ledger.filter((f) => f.orderId === t.id && f.memberId === i.id && f.reason === "order"),
    u = t.status === "completed",
    c = u ? (t.log.findLast((f) => f.to === "completed")?.at ?? 0) : 1 / 0;
  if (r && c >= i.consentAt && (u || t.payment?.status === "paid")) {
    if (l.reduce((f, m) => f + m.delta, 0) > 0 || !loyaltyOn(n)) return;
    o(i.id, n.loyalty.mode, "order", pointsFor(n, t));
  } else for (let f of new Set(l.map((m) => m.unit))) o(i.id, f, "order", 0);
}

export const no = (e) => ({
  ok: false,
  error: e,
});

export const yes = (e) => ({
  ok: true,
  value: e,
});

export const randomToken = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(9)), (e) => e.toString(36).padStart(2, "0")).join("");

export const PIN_TRIES = 5;

export const PIN_LOCK = 15 * 6e4;
