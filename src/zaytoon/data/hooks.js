"use client";
import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { staffStore, storeOf } from "./store";
import { usePref } from "../ui/preferences";
import { publicTexts } from "../lib/languages";

export function useMenu(e, t) {
  let a = storeOf(e),
    n = useContext(FirstState),
    r = n?.slug === e ? n.state : null;
  r && a.adopt(r);
  let o = useMemo(
      () =>
        r
          ? {
              ...r.parts,
              orders: r.orders,
            }
          : null,
      [r],
    ),
    i = useSyncExternalStore(
      a.subscribe,
      () => a.view,
      () => o,
    ),
    l = useSyncExternalStore(a.subscribe, () => a.status, o ? () => "ok" : loadingStatus),
    [u] = usePref(`zaytoon-last-order-${e}`, null),
    [c] = usePref(`zaytoon-coupon-${e}`, null),
    f = c?.code ?? "";
  return (
    useEffect(() => a.want([t ?? "", u ?? ""], f), [a, t, u, f]),
    {
      db: useMemo(() => withPublicTexts(i), [i]),
      status: l,
    }
  );
}

export function useNow(e = 15e3) {
  let [t, a] = useState(() => Date.now());
  return (
    useEffect(() => {
      let n = () => a(Date.now());
      n();
      let r = setInterval(n, e);
      return () => clearInterval(r);
    }, [e]),
    t
  );
}

export const menuActions = (e) => ({
  placeOrder: (t, a) => storeOf(e).ask("placeOrder", [t], a),
  sendOrder: (t) => storeOf(e).ask("sendOrder", [t]),
  cancelOwn: (t) => storeOf(e).ask("cancelOwn", [t]),
  payOrder: (t, a, n) => storeOf(e).ask("payOrder", [t, a, n]),
  joinLoyalty: (t) => storeOf(e).ask("joinLoyalty", [t]),
  openCard: (t, a) => storeOf(e).ask("openCard", [t, a]),
  setOffers: (t, a, n) => storeOf(e).ask("setOffers", [t, a, n]),
  track: (t) => {
    storeOf(e).ask("track", [t]);
  },
});

export const refreshMenu = (e) => storeOf(e).refresh();

export const staffActions = {
  placeOrder: (e) => staffStore.ask("placeOrder", [e]),
  joinLoyalty: (e) => staffStore.ask("joinLoyalty", [e]),
  markRefunded: (e) => staffStore.act("markRefunded", [e]),
  pauseType: (e, t) => staffStore.act("pauseType", [e, t]),
  stopOffers: (e) => staffStore.act("stopOffers", [e]),
  resetPin: (e, t) => staffStore.act("resetPin", [e, t]),
  setStatus: (e, t) => staffStore.act("setStatus", [e, t]),
  undoStatus: (e) => staffStore.act("undoStatus", [e]),
  setItemAvailable: (e, t) => staffStore.act("setItemAvailable", [e, t]),
  updateRestaurant: (e) => staffStore.act("updateRestaurant", [e]),
  saveItem: (e) => staffStore.act("saveItem", [e]),
  bulkPrice: (e, t) => staffStore.act("bulkPrice", [e, t]),
  deleteItem: (e) => staffStore.act("deleteItem", [e]),
  saveCategory: (e) => staffStore.act("saveCategory", [e]),
  deleteCategory: (e, t) => staffStore.act("deleteCategory", [e, t ?? null]),
  reorder: (e, t) => staffStore.act("reorder", [e, t]),
  restoreMenu: (e) => staffStore.act("restoreMenu", [e]),
  translate: (e, t, a) => staffStore.act("translate", [e, t, a]),
  translateMany: (e, t) => staffStore.act("translateMany", [e, t]),
  saveCoupon: (e) => staffStore.act("saveCoupon", [e]),
  deleteCoupon: (e) => staffStore.act("deleteCoupon", [e]),
  saveAdLink: (e) => staffStore.act("saveAdLink", [e]),
  deleteAdLink: (e) => staffStore.act("deleteAdLink", [e]),
  saveCashier: (e) => staffStore.act("saveCashier", [e]),
  deleteCashier: (e) => staffStore.act("deleteCashier", [e]),
  deleteOrder: (e) => staffStore.act("deleteOrder", [e]),
  restoreOrder: (e) => staffStore.act("restoreOrder", [e]),
  dismissAlert: (e) => staffStore.act("dismissAlert", [e]),
  markQrDownloaded: () => staffStore.act("markQrDownloaded", []),
};

export const useStaffDb = () =>
  useSyncExternalStore(
    staffStore.subscribe,
    () => staffStore.view,
    () => null,
  );

export const loadingStatus = () => "loading";

export const useStaffStatus = () => useSyncExternalStore(staffStore.subscribe, () => staffStore.status, loadingStatus);

export const useStaffOnline = () =>
  useSyncExternalStore(
    staffStore.subscribe,
    () => staffStore.online,
    () => true,
  );

export const withPublicTexts = (e) => e && publicTexts(e);

export const FirstState = createContext(null);

export function useStaffTexts() {
  let e = useStaffDb();
  return useMemo(() => withPublicTexts(e), [e]);
}
