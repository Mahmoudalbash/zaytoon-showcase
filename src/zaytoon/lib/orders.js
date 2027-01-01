import { planHas } from "./plans";
import { businessDate, openReason, openState } from "./time";
import { MIN_ONLINE, PAY_WINDOW, canPayLater, canPayOnline, typePausedUntil } from "./payment";
import { keepLanguage, publicTexts } from "./languages";
import { couponProblem, orderTotals, priceLine } from "./cart";
import { normalizePhone } from "./phone";
import { countryOf } from "./countries";
import { deliveryQuote, isPoint } from "./distance";
import { schedulingOn, slotAvailable } from "./schedule";
import { openCard, settleLoyalty } from "./loyaltyActions";
import { balanceOf, loyaltyOn, rewardCost, rewardValue } from "./loyalty";
import { newId } from "./menuApp";

export const byId = (e, t) => e.find((a) => a.id === t);

export const itemCategories = (e) => [e.categoryId, ...(e.alsoIn ?? [])];

export const isShown = (e, t) => itemCategories(e).some((a) => t.some((n) => n.id === a && !n.hidden));

export function placeOrder(e, t, a) {
  let n = e.restaurant,
    r = t.by.kind !== "customer";
  if (!planHas(n.plan, "orders")) return orderError("plan");
  if (!openState(n, a, e.demo.open).open) return orderError("closed");
  if (!n.orderTypes[t.type]) return orderError("type");
  if (!r && typePausedUntil(n, t.type, a)) return orderError("paused");
  if (!t.lines.length) return orderError("empty");
  let o = publicTexts(e),
    i = t.lines.map((v) => priceLine(v, o, n.currency));
  if (i.some((v) => !v)) return orderError("unavailable");
  let l = i
      .filter((v) => v !== null)
      .map((v) => ({
        ...v,
        name: keepLanguage(v.name, t.lang),
        details: v.details.map((w) => keepLanguage(w, t.lang)),
        without: v.without.map((w) => keepLanguage(w, t.lang)),
      })),
    u = t.phone?.trim() ? normalizePhone(t.phone, countryOf(n).dial) : null;
  if (t.phone?.trim() && !u) return orderError("phone");
  if (t.type === "dine_in") {
    if (!t.table || !Number.isInteger(t.table) || t.table < 1 || t.table > n.tables) return orderError("table");
  } else if (!r || t.type === "delivery") {
    if (!t.name?.trim()) return orderError("name");
    if (!u) return orderError("phone");
    if (t.type === "delivery" && !isPoint(t.location) && !(r && t.address?.trim()))
      return orderError(r ? "address" : "location");
  }
  if (!r) {
    let v = (w) =>
      w.status === "new" &&
      !w.deleted &&
      !w.scheduledFor &&
      w.log[0]?.by.kind === "customer" &&
      w.payment?.status !== "paid" &&
      (t.type === "dine_in" ? w.type === "dine_in" && w.table === t.table : w.customer.phone === u);
    if (e.orders.filter(v).length >= MAX_OPEN) return orderError("waiting");
  }
  let c =
    t.type === "delivery"
      ? deliveryQuote(n, {
          location: t.location,
          km: r ? t.km : undefined,
        })
      : null;
  if (c && !c.ok) return orderError(c.error);
  let f = l.reduce((v, w) => v + w.total, 0),
    m = t.couponCode && planHas(n.plan, "coupons") ? e.coupons.find((v) => v.code === t.couponCode) : undefined;
  if (t.couponCode && planHas(n.plan, "coupons")) {
    if (m && m.kind !== "tracking" && !u) return orderError("phone");
    let v = couponProblem(m, {
      subtotal: f,
      type: t.type,
      phone: u,
      now: a,
      currency: n.currency,
      orders: e.orders,
    });
    if (v) return orderError(`coupon_${v}`);
  }
  if (
    t.scheduledFor !== undefined &&
    (t.type === "dine_in" || !schedulingOn(n) || !slotAvailable(n, t.scheduledFor, a, e.demo.open))
  )
    return orderError("schedule");
  let p = t.pay === "online" && !r;
  if (p ? !canPayOnline(n) : !r && !canPayLater(n)) return orderError("payment");
  let y;
  if (t.rewardPin !== undefined) {
    let v = openCard(e, u ?? "", t.rewardPin, a);
    if (!v.ok) return v;
    let w = rewardCost(n.loyalty);
    if (v.value.balance < w || rewardValue(n, l) <= 0) return orderError("reward");
    y = {
      memberId: v.value.member.id,
      unit: n.loyalty.mode,
      cost: w,
    };
  }
  let S = {
    id: newId(),
    no: 0,
    businessDate: "",
    createdAt: a,
    scheduledFor: t.scheduledFor,
    type: t.type,
    status: "new",
    table: t.type === "dine_in" ? t.table : undefined,
    customer: {
      name: t.name?.trim() ?? "",
      phone: u ?? "",
      address: t.type === "delivery" ? (t.address?.trim() ?? "") : "",
      ...(c?.km !== undefined && {
        km: c.km,
      }),
      ...(t.type === "delivery" &&
        isPoint(t.location) && {
          location: {
            lat: t.location.lat,
            lng: t.location.lng,
          },
        }),
    },
    note: t.note?.trim() ?? "",
    lines: l,
    currency: n.currency,
    totals: orderTotals(l, n, t.type, m, c?.fee, y ? rewardValue(n, l) : 0),
    ...(p
      ? {
          payment: {
            status: "awaiting",
          },
        }
      : canPayOnline(n) && {
          payment: {
            status: "unpaid",
          },
        }),
    loyalty: y,
    coupon: m && {
      code: m.code,
      label: m.label,
    },
    source: m ? m.code : (t.source ?? "direct"),
    ad: t.ad,
    lang: t.lang,
    log: [
      {
        at: a,
        from: null,
        to: "new",
        by: t.by,
      },
    ],
  };
  return !r && t.expected !== undefined && t.expected !== S.totals.total
    ? {
        ok: false,
        error: "price",
        total: S.totals.total,
      }
    : p && n.payment.provider && S.totals.total < MIN_ONLINE
      ? orderError("payment")
      : (!p && !r && !planHas(n.plan, "ordersPage")
          ? ((S.whatsapp = "waiting"), e.pending.push(S))
          : p
            ? e.pending.push(S)
            : numberOrder(e, S, a),
        {
          ok: true,
          value: S,
        });
}

export function numberOrder(e, t, a) {
  ((t.businessDate = businessDate(e.restaurant, t.scheduledFor ?? a)),
    (t.no = e.orders.reduce((n, r) => (r.businessDate === t.businessDate ? Math.max(n, r.no) : n), 0) + 1),
    e.orders.push(t),
    moveStock(e, t, 1),
    settleLoyalty(e, t, a));
}

export function sendOrder(e, t, a) {
  let n = e.orders.find((o) => o.id === t);
  if (n)
    return {
      ok: true,
      value: n,
    };
  let r = e.pending.find((o) => o.id === t && o.whatsapp === "waiting");
  return r
    ? ((e.pending = e.pending.filter((o) => o.id !== t)),
      (r.whatsapp = "sent"),
      numberOrder(e, r, a),
      {
        ok: true,
        value: r,
      })
    : orderError("missing");
}

export function cancelOwnOrder(e, t, a, n) {
  let r = e.orders.find((o) => o.id === t);
  return !r || r.deleted
    ? orderError("missing")
    : canCancel(r)
      ? (applyStatus(e, r, "cancelled", a, n),
        {
          ok: true,
          value: r,
        })
      : orderError("forbidden");
}

export function startPayment(e, t, a) {
  if (tooLate(t, a)) return "expired";
  if (!canPayOnline(e.restaurant)) return "payment";
  let n = t.coupon && e.coupons.find((r) => r.code === t.coupon.code);
  return (t.coupon &&
    couponProblem(n, {
      subtotal: t.totals.subtotal,
      type: t.type,
      phone: t.customer.phone || null,
      now: a,
      currency: t.currency,
      orders: e.orders,
    })) ||
    (t.loyalty && (!loyaltyOn(e.restaurant) || balanceOf(e, t.loyalty.memberId, t.loyalty.unit) < t.loyalty.cost))
    ? "changed"
    : null;
}

export function payOrder(e, t, a, n, r) {
  let o = e.orders.find((u) => u.id === t);
  if (o)
    return {
      ok: true,
      value: o,
    };
  let i = e.pending.find((u) => u.id === t);
  if (!i) return orderError("missing");
  let l = startPayment(e, i, r);
  return l
    ? orderError(l)
    : e.restaurant.payment.methods[a]
      ? n
        ? ((i.payment = {
            status: "paid",
            method: a,
            ref: `demo_${i.id.slice(0, 8)}`,
            at: r,
          }),
          (e.pending = e.pending.filter((u) => u.id !== t)),
          numberOrder(e, i, r),
          (i.createdAt = r),
          (i.log[0].at = r),
          {
            ok: true,
            value: i,
          })
        : ((i.payment = {
            status: "failed",
            method: a,
          }),
          orderError("declined"))
      : orderError("payment");
}

export function markRefunded(e, t, a) {
  let n = e.orders.find((r) => r.id === t);
  return n
    ? a.kind !== "owner" || n.status !== "cancelled" || n.payment?.status !== "paid"
      ? orderError("forbidden")
      : ((n.payment.status = "refunded"),
        {
          ok: true,
          value: n,
        })
    : orderError("missing");
}

export function pauseType(e, t, a, n, r) {
  let o = e.restaurant;
  if (n.kind === "customer" || !o.orderTypes[t] || (a !== null && a <= r)) return orderError("forbidden");
  let i = {
    ...o.typePause,
  };
  return (
    a === null
      ? delete i[t]
      : (i[t] = {
          until: a,
          by: n.name,
        }),
    (o.typePause = i),
    {
      ok: true,
      value: true,
    }
  );
}

export function moveStock(e, t, a) {
  for (let n of t.lines) {
    let r = e.items.find((o) => o.id === n.itemId);
    r && (r.sold30 = Math.max(0, r.sold30 + a * n.qty));
  }
}

export function applyStatus(e, t, a, n, r, o) {
  ((t.status === "cancelled") != (a === "cancelled") && moveStock(e, t, a === "cancelled" ? -1 : 1),
    t.log.push({
      at: r,
      from: t.status,
      to: a,
      by: n,
      note: o,
    }),
    (t.status = a),
    settleLoyalty(e, t, r));
}

export function findEditable(e, t, a, n) {
  let r = e.orders.find((i) => i.id === t);
  return !r || r.deleted
    ? orderError("missing")
    : a.kind === "owner"
      ? {
          ok: true,
          value: r,
        }
      : a.kind === "cashier" && orderAlerts(e, n).includes(r)
        ? {
            ok: true,
            value: r,
          }
        : orderError("forbidden");
}

export function orderAlerts(e, t) {
  if (!planHas(e.restaurant.plan, "cashiers")) return [];
  let a = openReason(e.restaurant, t, e.demo.open) === "closed",
    n = businessDate(e.restaurant, t);
  return e.orders.filter((r) => !r.deleted && ((!a && r.businessDate === n) || canUndo(r, n, t)));
}

export function setStatus(e, t, a, n, r) {
  let o = findEditable(e, t, n, r);
  if (!o.ok) return o;
  let i = o.value;
  return (i.status === a || (applyStatus(e, i, a, n, r), (i.estimated = undefined)), o);
}

export function undoStatus(e, t, a, n) {
  let r = findEditable(e, t, a, n);
  if (!r.ok) return r;
  let o = r.value,
    i = o.log[o.log.length - 1];
  return !i.from || i.by.name !== a.name || n - i.at > UNDO_WINDOW + 1e3
    ? orderError("expired")
    : (applyStatus(e, o, i.from, a, n, "undo"), r);
}

export const orderError = (e) => ({
  ok: false,
  error: e,
});

export const MAX_OPEN = 3;

export const canCancel = (e) => e.status === "new" && !e.deleted && e.payment?.status !== "paid" && !e.whatsapp;

export const tooLate = (e, t) => t - e.createdAt > PAY_WINDOW;

export const isActive = (e) => e.status === "new" || e.status === "preparing" || e.status === "ready";

export const canUndo = (e, t, a) => {
  let n = e.log[e.log.length - 1];
  return !e.deleted && e.businessDate <= t && (isActive(e) || (n.by.kind !== "auto" && a - n.at < 12e4));
};

export const STATUSES = ["new", "preparing", "ready", "completed", "cancelled"];

export const UNDO_WINDOW = 1e4;
