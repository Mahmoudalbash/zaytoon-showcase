"use client";
import {
  STATUSES,
  cancelOwnOrder,
  markRefunded,
  pauseType,
  payOrder,
  placeOrder,
  sendOrder,
  setStatus,
  undoStatus,
} from "../lib/orders";
import { joinLoyalty, openCard, resetPin, setOffers } from "../lib/loyaltyActions";
import {
  bulkChangePrices,
  deleteCategory,
  deleteItem,
  reorder,
  restoreOrder,
  saveAdLink,
  saveCashier,
  saveCategory,
  saveCoupon,
  saveItem,
  setOrderDeleted,
  trackVisit,
  updateRestaurant,
} from "../lib/restaurantActions";
import { PLANS } from "../lib/plans";
import { setTextAt } from "../lib/languages";

export const allow = (e, t) => ({
  who: e,
  run: t,
});

export const ANYONE = ["customer", "cashier", "owner"];

export const STAFF = ["cashier", "owner"];

export const OWNER = ["owner"];

export const denied = (e) => ({
  ok: false,
  error: e,
});

export const LOCAL_ACTIONS = {
  placeOrder: allow(ANYONE, (e, t, a) =>
    placeOrder(
      e,
      {
        ...a,
        by: t.by,
      },
      t.now,
    ),
  ),
  payOrder: allow(["customer"], (e, t, a, n, r) => payOrder(e, a, n, r, t.now)),
  sendOrder: allow(["customer"], (e, t, a) => sendOrder(e, a, t.now)),
  cancelOwn: allow(["customer"], (e, t, a) => cancelOwnOrder(e, a, t.by, t.now)),
  joinLoyalty: allow(ANYONE, (e, t, a) => {
    let n = joinLoyalty(
      e,
      {
        ...a,
        via: t.by.kind === "customer" ? "self" : t.by.kind === "owner" ? "owner" : "cashier",
      },
      t.now,
    );
    return n.ok
      ? {
          ok: true,
          value: {
            id: n.value.id,
            name: n.value.name,
            phone: n.value.phone,
          },
        }
      : n;
  }),
  openCard: allow(["customer"], (e, t, a, n) => {
    let r = openCard(e, a, n, t.now);
    return r.ok
      ? {
          ok: true,
          value: {
            balance: r.value.balance,
            offers: !!r.value.member.offers,
          },
        }
      : r;
  }),
  setOffers: allow(["customer"], (e, t, a, n, r) => setOffers(e, a, n, r === true, t.now)),
  stopOffers: allow(OWNER, (e, t, a) => {
    let n = e.members.find((r) => r.id === a);
    n && (n.offers = undefined);
  }),
  track: allow(["customer"], (e, t, a) => trackVisit(e, a, t.now)),
  setStatus: allow(STAFF, (e, t, a, n) =>
    STATUSES.includes(n) ? setStatus(e, a, n, t.by, t.now) : denied("forbidden"),
  ),
  undoStatus: allow(STAFF, (e, t, a) => undoStatus(e, a, t.by, t.now)),
  pauseType: allow(STAFF, (e, t, a, n) => pauseType(e, a, n, t.by, t.now)),
  setItemAvailable: allow(STAFF, (e, t, a, n) => {
    let r = e.items.find((o) => o.id === a);
    r && (r.available = !!n);
  }),
  markRefunded: allow(OWNER, (e, t, a) => markRefunded(e, a, t.by)),
  resetPin: allow(OWNER, (e, t, a, n) => {
    let r = resetPin(e, a, n);
    return r.ok
      ? {
          ok: true,
          value: true,
        }
      : r;
  }),
  updateRestaurant: allow(OWNER, (e, t, a) => {
    let n = Object.fromEntries(
      Object.entries(a).filter(
        ([r]) =>
          (r in e.restaurant || r === "photoLook" || r === "social" || r === "app" || r === "setupHidden") &&
          r !== "plan" &&
          r !== "slug" &&
          r !== "brand",
      ),
    );
    return (
      n.payment &&
        (n.payment = {
          ...n.payment,
          provider: e.restaurant.payment.provider,
        }),
      updateRestaurant(e, n, t.now)
    );
  }),
  saveItem: allow(OWNER, (e, t, a) => saveItem(e, a)),
  bulkPrice: allow(OWNER, (e, t, a, n) => bulkChangePrices(e, a, n)),
  deleteItem: allow(OWNER, (e, t, a) => deleteItem(e, a)),
  saveCategory: allow(OWNER, (e, t, a) => saveCategory(e, a)),
  deleteCategory: allow(OWNER, (e, t, a, n) => deleteCategory(e, a, n ?? undefined)),
  reorder: allow(OWNER, (e, t, a, n) => reorder(e, a === "items" ? "items" : "categories", n)),
  restoreMenu: allow(OWNER, (e, t, a) => {
    let n = PLANS[e.restaurant.plan].maxItems;
    return !Array.isArray(a.items) || !Array.isArray(a.categories)
      ? denied("missing")
      : n !== null && a.items.length > n && a.items.length > e.items.length + 1
        ? denied("limit")
        : (Object.assign(
            e,
            structuredClone({
              items: a.items,
              categories: a.categories,
            }),
          ),
          {
            ok: true,
            value: true,
          });
  }),
  translate: allow(OWNER, (e, t, a, n, r) => setTextAt(e, a, n, r)),
  translateMany: allow(OWNER, (e, t, a, n) => a.forEach((r) => setTextAt(e, r.path, n, r.value))),
  saveCoupon: allow(OWNER, (e, t, a) => saveCoupon(e, a)),
  deleteCoupon: allow(OWNER, (e, t, a) => {
    e.coupons = e.coupons.filter((n) => n.id !== a);
  }),
  saveAdLink: allow(OWNER, (e, t, a) => saveAdLink(e, a)),
  deleteAdLink: allow(OWNER, (e, t, a) => {
    e.adLinks = e.adLinks.filter((n) => n.id !== a);
  }),
  saveCashier: allow(OWNER, (e, t, a) => saveCashier(e, a)),
  deleteCashier: allow(OWNER, (e, t, a) => {
    e.cashiers = e.cashiers.filter((n) => n.id !== a);
  }),
  deleteOrder: allow(OWNER, (e, t, a) => setOrderDeleted(e, a, t.by.name, t.now)),
  restoreOrder: allow(OWNER, (e, t, a) => restoreOrder(e, a, t.now)),
  dismissAlert: allow(OWNER, (e, t, a) => {
    e.dismissed[a] = t.now;
  }),
  markQrDownloaded: allow(OWNER, (e) => {
    e.qrDownloaded = true;
  }),
};
