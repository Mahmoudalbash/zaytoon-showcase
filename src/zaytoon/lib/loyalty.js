import { toMinor } from "./money";
import { planHas } from "./plans";

export function pointsFor(e, t) {
  return e.loyalty.mode === "stamps"
    ? 1
    : t.currency !== e.currency
      ? 0
      : Math.floor(t.totals.total / toMinor(e.loyalty.spendPerPoint, e.currency));
}

export function rewardValue(e, t) {
  let { reward } = e.loyalty;
  return reward.kind === "item"
    ? Math.max(0, ...t.filter((n) => n.itemId === reward.itemId).map((n) => n.unit))
    : Math.min(
        toMinor(reward.value, e.currency),
        t.reduce((n, r) => n + r.total, 0),
      );
}

export function hashPin(e, t) {
  let a = 2166136261;
  for (let n of `${e}:${t}`) a = Math.imul(a ^ n.charCodeAt(0), 16777619) >>> 0;
  return a.toString(36);
}

export const loyaltyOn = (e) => planHas(e.plan, "loyalty") && e.loyalty.enabled;

export const rewardCost = (e) => (e.mode === "stamps" ? e.stamps : e.points);

export const isPin = (e) => /^\d{4}$/.test(e);

export const balanceOf = (e, t, a) =>
  e.ledger.reduce((n, r) => (r.memberId === t && r.unit === a ? n + r.delta : n), 0);

export const memberByPhone = (e, t) => e.members.find((a) => a.phone === t);
