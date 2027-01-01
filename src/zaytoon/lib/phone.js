import { EXAMPLES, getCallingCode, getCountries, getExample, isValidPhone, parsePhone } from "../vendor/libphonenumber";

export function latinDigits(e) {
  return e
    .replace(/[٠-٩]/g, (t) => String(t.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (t) => String(t.charCodeAt(0) - 1776));
}

export function splitDialCode(e) {
  let t = KNOWN_DIALS.find((n) => e.startsWith(n));
  if (t) {
    let n = e.slice(t.length).replace(/^0/, "");
    return MOBILE_RULES[t].test(n) ? `+${t}${n}` : null;
  }
  let a = parsePhone(`+${e}`);
  return a?.isValid() ? a.number : null;
}

export function normalizePhone(e, t = "966") {
  let a = latinDigits(e).trim();
  if (/[^\d\s()+.-]/.test(a)) return null;
  let n = a.replace(/\D/g, "");
  if (a.startsWith("+")) return splitDialCode(n);
  if (n.startsWith("00")) return splitDialCode(n.slice(2));
  let r = ["966", "963", "971"].some((o) => n.startsWith(o)) && n.length > 10 && splitDialCode(n);
  return r || (checkMobile(t, n) ?? checkMobile("963", n) ?? checkMobile("966", n));
}

export function guessPhone(e, t = "966") {
  let a = normalizePhone(e, t);
  if (a || !latinDigits(e).trim().startsWith("+")) return a;
  let n = parsePhone(latinDigits(e));
  return n?.isPossible() ? n.number : null;
}

export function toE164(e, t) {
  let a = latinDigits(t).replace(/\D/g, "");
  return a
    ? MOBILE_RULES[dialOf(e)]
      ? `+${dialOf(e)}${a.replace(/^0/, "")}`
      : (parsePhone(a, e)?.number ?? `+${dialOf(e)}${a}`)
    : "";
}

export function parseForeign(e) {
  let t = latinDigits(e).trim().replace(/^00/, "+");
  if (!t.startsWith("+")) return null;
  let a = parsePhone(t);
  if (a?.country)
    return {
      country: a.country,
      text: a.nationalNumber,
    };
  let n = t.replace(/\D/g, ""),
    r = FALLBACK_COUNTRIES.find((o) => n.startsWith(dialOf(o))) ?? ALL_COUNTRIES.find((o) => n.startsWith(dialOf(o)));
  return r
    ? {
        country: r,
        text: n.slice(dialOf(r).length),
      }
    : null;
}

/** A number as it was saved. Older ones have the country code but no "+" (963940829908). */
export function parseStored(e) {
  let t = parseForeign(e ?? "");
  if (t) return t;
  let n = latinDigits(e ?? "").replace(/\D/g, ""),
    r = n.length > 10 && !n.startsWith("0") ? splitDialCode(n) : null;
  return r ? parseForeign(r) : null;
}

export function nationalDigits(e, t) {
  let a = latinDigits(t).replace(/\D/g, ""),
    n = mobileLength(e);
  return n ? a.replace(/^0/, "").length > n : isValidPhone(a, e) === "TOO_LONG";
}

export function exampleNumber(e) {
  let t = getExample(e, EXAMPLES)?.formatNational() ?? "";
  return {
    text: t,
    digits: mobileLength(e) && t.replace(/\D/g, "").length,
  };
}

export function guessCountry(e = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  let t = (a) => {
    let n = new Intl.Locale("und", {
      region: a,
    });
    return (n.getTimeZones?.() ?? n.timeZones ?? []).includes(e);
  };
  try {
    return ALL_COUNTRIES.find(t) ?? null;
  } catch {
    return null;
  }
}

export const MOBILE_RULES = {
  966: /^5\d{8}$/,
  963: /^9\d{8}$/,
  971: /^5\d{8}$/,
  965: /^[4-9]\d{7}$/,
  974: /^[3-7]\d{7}$/,
  973: /^[36]\d{7}$/,
  968: /^[79]\d{7}$/,
  962: /^7\d{8}$/,
  90: /^5\d{9}$/,
  20: /^1\d{9}$/,
};

export const KNOWN_DIALS = Object.keys(MOBILE_RULES);

export const checkMobile = (e, t) => {
  let a = t.replace(/^0/, "");
  if (MOBILE_RULES[e]) return MOBILE_RULES[e].test(a) ? `+${e}${a}` : null;
  let n = parsePhone(t, {
    defaultCallingCode: e,
  });
  return n?.isValid() ? n.number : null;
};

export const ALL_COUNTRIES = getCountries();

export const dialOf = (e) => getCallingCode(e);

export const asCountry = (e) => ALL_COUNTRIES.find((t) => t === e?.toUpperCase()) ?? null;

export const FALLBACK_COUNTRIES = ["US", "GB", "RU", "IT", "NO", "FI", "MA", "AU", "FR"];

export const mobileLength = (e) => (MOBILE_RULES[dialOf(e)] ? getExample(e, EXAMPLES).nationalNumber.length : null);
