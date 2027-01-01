"use client";
import { askAccount, whoAmI } from "./api";
import { useCallback, useEffect, useState } from "react";
import { setPref } from "../ui/preferences";
import { staffStore } from "./store";

export const askAuth = (e, t = {}) => askAccount(e, t);

export const fetchSession = async () => {
  try {
    return await whoAmI();
  } catch {
    return null;
  }
};

export const keepSession = (e) => setPref("zaytoon-session", e && JSON.stringify(e));

export async function signedIn(e) {
  return (e.ok && (staffStore.reset(), keepSession(e.value)), e);
}

export const homeOf = (e) =>
  e.role === "admin" ? "/admin" : e.role === "owner" ? (e.pick ? "/choose" : "/dashboard") : "/cashier";

export const account = {
  signIn: async (e, t) =>
    signedIn(
      await askAuth("signin", {
        email: e,
        password: t,
      }),
    ),
  signUp: async (e) => signedIn(await askAuth("signup", e)),
  async signOut() {
    (await askAuth("signout"), keepSession(null), staffStore.reset());
  },
  async sync() {
    let e = await fetchSession();
    return (e && keepSession(e.session), e?.session ?? null);
  },
  saveOwn: (e) => askAuth("own", e),
  saveCashier: (e) => askAuth("cashier", e),
  removeCashier: (e) =>
    askAuth("removeCashier", {
      cashierId: e,
    }),
  reportPayment: (e) => askAuth("payment", e),
  requestPlan: (e) =>
    askAuth("plan", {
      plan: e,
    }),
  async branches() {
    let e = await askAuth("branches");
    return e.ok ? e.value : null;
  },
  setDomain: (e) =>
    askAuth("domain", {
      value: e,
    }),
  checkDomain: () => askAuth("checkDomain"),
  setNames: (e) => askAuth("names", e),
  addBranch: (e) => askAuth("addBranch", e),
  launchBranch: (e) =>
    askAuth("launchBranch", {
      slug: e,
    }),
  branchKey: (e, t) =>
    askAuth("branchKey", {
      slug: e,
      password: t,
    }),
  renewBranch: (e) =>
    askAuth("renewBranch", {
      slug: e,
    }),
  cancelBranch: (e) =>
    askAuth("cancelBranch", {
      id: e,
    }),
  copyMenu: (e) =>
    askAuth("copyMenu", {
      to: e,
    }),
  switchBranch: async (e) =>
    (
      await signedIn(
        await askAuth("openBranch", {
          slug: e,
        }),
      )
    ).ok,
  async leave() {
    (await askAuth("leave"), staffStore.reset(), await account.sync());
  },
};

export function useMe() {
  let [e, t] = useState(null),
    a = useCallback(async () => {
      let n = await fetchSession();
      n?.session &&
        t({
          email: n.email ?? "",
          emails: n.emails ?? {},
        });
    }, []);
  return (
    useEffect(() => {
      a();
    }, [a]),
    {
      email: e?.email ?? "",
      emails: e?.emails ?? {},
      loaded: !!e,
      reload: a,
    }
  );
}

export const accountErrors = (e, t) =>
  ({
    email: e("اكتب إيميل صحيح", "Enter a valid email"),
    password: e(`كلمة السر ${8} أحرف على الأقل`, `Use at least ${8} characters`),
    wrong: e("الإيميل أو كلمة السر غلط", "Wrong email or password"),
    taken: e("هالإيميل عنده حساب من قبل", "That email already has an account"),
    name: e("اكتب اسمك واسم المطعم", "Enter your name and the restaurant's name"),
    phone: e("اكتب رقم جوال صحيح", "Enter a valid phone number"),
    slug: e("الرابط أحرف إنجليزية صغيرة وأرقام و(-)، من 3 لـ30 حرف", "Use 3 to 30 lowercase letters, digits or dashes"),
    slugtaken: e("هالرابط محجوز، جرّب غيره", "That link is taken, try another"),
    domain: e("الدومين مش مكتوب صح", "Check the domain"),
    domaintaken: e("هالدومين مربوط بمطعم تاني", "Another restaurant uses this domain"),
    samename: e(
      "في فرع بنفس الاسم. اختر اسم تاني، متل اسم الشارع أو الحي",
      "Another branch has this name. Use a different one, such as the street or area",
    ),
    samepass: e(
      "كلمة السر هاي مستعملة للحساب أو لفرع تاني. اختر غيرها",
      "That password is already used for the account or another branch. Choose a different one",
    ),
    number: e("في رقم غير صحيح", "One of the numbers is invalid"),
    limit: e("محاولات كتير. انطر ربع ساعة وجرّب من جديد", "Too many attempts. Wait 15 minutes and try again"),
    closed: e("هالمطعم انحذف. تواصل مع زيتون إذا بدك ترجّعه", "This restaurant was deleted. Contact Zaytoon to bring it back"),
    inactive: e("حسابك موقوف. احكي مع صاحب المطعم", "Your account is off. Ask your restaurant owner"),
    forbidden: e("ما عندك صلاحية لهالشي", "You can't do that"),
    network: e("ما في اتصال بالسيرفر. جرّب من جديد", "We couldn't reach the server. Try again"),
  })[t];
