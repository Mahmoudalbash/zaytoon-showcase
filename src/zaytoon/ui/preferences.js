"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { languageOf, menuLanguages } from "../lib/languages";
import { loadTexts } from "../texts/customer";

export function readPref(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return memoryPrefs.get(e) ?? null;
  }
}

export function writePref(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {
    t === null ? memoryPrefs.delete(e) : memoryPrefs.set(e, t);
  }
  window.dispatchEvent(new Event(PREF_EVENT));
}

export function watchPrefs(e) {
  return (
    window.addEventListener("storage", e),
    window.addEventListener(PREF_EVENT, e),
    () => {
      (window.removeEventListener("storage", e), window.removeEventListener(PREF_EVENT, e));
    }
  );
}

export function usePref(e, t) {
  let a = useSyncExternalStore(
      watchPrefs,
      () => readPref(e),
      () => null,
    ),
    n = useMemo(() => {
      if (a === null) return t;
      try {
        return JSON.parse(a);
      } catch {
        return t;
      }
    }, [a]),
    r = useCallback((o) => writePref(e, o === null ? null : JSON.stringify(o)), [e]);
  return [n, r];
}

export function usePageLanguage(e) {
  useEffect(() => {
    let t = languageOf(e);
    ((document.documentElement.lang = t.html ?? e), (document.documentElement.dir = t.rtl ? "rtl" : "ltr"));
  }, [e]);
}

export function useStaffLanguage(e) {
  let [t, a] = usePref(`zaytoon-lang-${e}`, "ar");
  return (usePageLanguage(t), [t, a]);
}

export function useMenuLanguage(e) {
  let [t, a] = usePref("zaytoon-lang-menu", null),
    n = e ? menuLanguages(e.restaurant) : ["ar"],
    r = t ?? e?.restaurant.languages.default,
    o = r && n.includes(r) ? r : "ar";
  usePageLanguage(o);
  let [, i] = useState(0);
  return (
    useEffect(() => {
      loadTexts(o).then((l) => l && i((u) => u + 1));
    }, [o]),
    {
      lang: o,
      setLang: a,
      langs: n,
    }
  );
}

export function useTheme() {
  let e = useSyncExternalStore(
    watchPrefs,
    () => readPref("zaytoon-theme") ?? document.documentElement.dataset.theme ?? "light",
    () => "light",
  );
  return (
    useEffect(() => {
      let t = readPref("zaytoon-theme");
      t && (document.documentElement.dataset.theme = t);
    }, [e]),
    [e, () => writePref("zaytoon-theme", e === "dark" ? "light" : "dark")]
  );
}

export const PREF_EVENT = "zaytoon-pref";

export const memoryPrefs = new Map();

export const setPref = (e, t) => {
  readPref(e) !== t && writePref(e, t);
};

export const useSession = () => usePref("zaytoon-session", null);
