import { PLANS } from "./plans";

export function menuLanguages(e) {
  return ["ar", ...e.languages.enabled.filter((t) => t !== "ar")].slice(0, PLANS[e.plan].maxLanguages);
}

export const LANGUAGES = [
  {
    code: "ar",
    native: "العربية",
    ar: "العربية",
    en: "Arabic",
    rtl: true,
  },
  {
    code: "en",
    native: "English",
    ar: "الإنجليزية",
    en: "English",
  },
  {
    code: "ur",
    native: "Roman Urdu",
    ar: "الأوردو (بأحرف إنجليزية)",
    en: "Urdu (Roman)",
    html: "ur-Latn",
  },
  {
    code: "hi",
    native: "हिन्दी",
    ar: "الهندية",
    en: "Hindi",
  },
  {
    code: "bn",
    native: "বাংলা",
    ar: "البنغالية",
    en: "Bengali",
  },
  {
    code: "fil",
    native: "Filipino",
    ar: "الفلبينية",
    en: "Filipino",
  },
  {
    code: "id",
    native: "Bahasa Indonesia",
    ar: "الإندونيسية",
    en: "Indonesian",
  },
  {
    code: "tr",
    native: "Türkçe",
    ar: "التركية",
    en: "Turkish",
  },
  {
    code: "fa",
    native: "فارسی",
    ar: "الفارسية",
    en: "Persian",
    rtl: true,
  },
  {
    code: "ku",
    native: "Kurdî",
    ar: "الكردية (كرمانجي)",
    en: "Kurdish (Kurmanji)",
  },
  {
    code: "fr",
    native: "Français",
    ar: "الفرنسية",
    en: "French",
  },
  {
    code: "de",
    native: "Deutsch",
    ar: "الألمانية",
    en: "German",
  },
  {
    code: "es",
    native: "Español",
    ar: "الإسبانية",
    en: "Spanish",
  },
  {
    code: "ru",
    native: "Русский",
    ar: "الروسية",
    en: "Russian",
  },
  {
    code: "zh",
    native: "中文",
    ar: "الصينية",
    en: "Chinese",
    html: "zh-Hans",
  },
];

export const languageOf = (e) => LANGUAGES.find((t) => t.code === e) ?? LANGUAGES[0];

export const isRtl = (e) => !!languageOf(e).rtl;

export const pickText = (e, t) => e[t]?.trim() || (t === "ar" ? "" : e.en.trim()) || e.ar || e.en;

export const keepLanguage = (e, t) => ({
  ar: e.ar,
  en: e.en,
  ...(t !== "ar" &&
    t !== "en" &&
    e[t] && {
      [t]: e[t],
    }),
});

export function trimTexts(e) {
  return Array.isArray(e)
    ? e.map(trimTexts)
    : !e || typeof e != "object"
      ? e
      : isTextPair(e)
        ? Object.fromEntries(LANGUAGES.map((t) => [t.code, pickText(e, t.code)]))
        : Object.fromEntries(Object.entries(e).map(([t, a]) => [t, trimTexts(a)]));
}

export function publicTexts(e) {
  let t = trimTexts(e.restaurant),
    a = menuLanguages(t).slice(1),
    { hideIncomplete } = t.languages;
  return (
    (t.languages = {
      ...t.languages,
      enabled: hideIncomplete ? a.filter((r) => translationProgress(e, r).missing === 0) : a,
    }),
    {
      ...e,
      restaurant: t,
      categories: trimTexts(e.categories),
      items: trimTexts(e.items),
    }
  );
}

export function allTexts(e) {
  let t = e.restaurant,
    a = [],
    n = (r, o, i, l) => {
      (l.ar.trim() || l.en.trim()) &&
        a.push({
          group: r,
          path: o,
          where: i,
          text: l,
        });
    };
  return (
    n("restaurant", ["restaurant", "name"], "", t.name),
    n("restaurant", ["restaurant", "welcome"], "", t.welcome),
    n("restaurant", ["restaurant", "address"], "", t.address),
    t.badges.forEach((r, o) => n("badges", ["restaurant", "badges", o, "text"], "", r.text)),
    e.categories.forEach((r, o) => n("categories", ["categories", o, "name"], "", r.name)),
    e.items.forEach((r, o) => {
      let i = ["items", o];
      (n("items", [...i, "name"], "", r.name),
        n("desc", [...i, "desc"], r.name.ar, r.desc),
        r.options?.forEach((l, u) => {
          (n("options", [...i, "options", u, "name"], r.name.ar, l.name),
            l.choices.forEach((c, f) => {
              (n("options", [...i, "options", u, "choices", f, "name"], r.name.ar, c.name),
                c.desc && n("options", [...i, "options", u, "choices", f, "desc"], c.name.ar, c.desc));
            }));
        }));
      for (let l of ["extras", "without", "combo"])
        r[l]?.forEach((u, c) => n("options", [...i, l, c, "name"], r.name.ar, u.name));
      r.extras?.forEach((l, u) => l.desc && n("options", [...i, "extras", u, "desc"], l.name.ar, l.desc));
    }),
    a
  );
}

export function translationProgress(e, t) {
  let a = allTexts(e),
    n = a.filter((r) => !r.text[t]?.trim()).length;
  return {
    total: a.length,
    missing: n,
    percent: a.length ? Math.floor(((a.length - n) / a.length) * 100) : 100,
  };
}

export function setTextAt(e, t, a, n) {
  let r = e;
  for (let o of t) r = r && typeof r == "object" ? r[o] : undefined;
  return !r || typeof r != "object" || !isTextPair(r) ? false : ((r[a] = n.trim()), true);
}

export const isTextPair = (e) => "ar" in e && "en" in e && typeof e.ar == "string";

export const missingTexts = (e, t) => allTexts(e).filter((a) => !a.text[t]?.trim());
