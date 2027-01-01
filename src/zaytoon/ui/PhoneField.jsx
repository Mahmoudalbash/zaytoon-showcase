"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ALL_COUNTRIES,
  asCountry,
  dialOf,
  exampleNumber,
  guessCountry,
  guessPhone,
  latinDigits,
  nationalDigits,
  normalizePhone,
  parseForeign,
  parseStored,
  toE164,
} from "../lib/phone";
import { cx } from "./basics";
import { CheckIcon, ChevronDownIcon, SearchIcon } from "./icons";

export function PhoneField({
  label,
  value,
  onChange,
  home,
  lang,
  wrong,
  search,
  bad,
  error,
  hint,
  optional,
  landline,
  local,
}) {
  let y = useId(),
    S = useRef(null),
    v = useRef(null),
    [w, b] = useState(() => parseStored(value)?.country ?? asCountry(home) ?? "SA"),
    [x, k] = useState(() => parseStored(value)?.text ?? value),
    [I, E] = useState(false),
    [z, C] = useState(""),
    [O, T] = useState(false),
    A = useRef(value),
    B = useRef(!!parseStored(value));
  (useEffect(() => {
    if (value === A.current) return;
    A.current = value;
    let de = parseStored(value);
    (de && (b(de.country), (B.current = true)), k(de?.text ?? value));
  }, [value]),
    useEffect(() => {
      // A saved number belongs to the restaurant's country, not to the visitor's.
      if (B.current || local || value) return;
      let de = guessCountry();
      de && b(de);
    }, []),
    useEffect(() => {
      if (!I) return;
      let de = (Le) => {
        v.current?.contains(Le.target) || E(false);
      };
      return (document.addEventListener("pointerdown", de), () => document.removeEventListener("pointerdown", de));
    }, [I]));
  let M = (de, Le) => {
      ((A.current = toE164(de, Le)), onChange(A.current));
    },
    R = (de) => {
      let Le = latinDigits(de).replace(/[^\d\s+()-]/g, "");
      B.current = true;
      let Ge = /^\s*(\+|00)/.test(Le) ? parseForeign(Le.replace(/\s/g, "")) : null;
      if (Ge && Ge.text.length > 2) return (b(Ge.country), k(Ge.text), M(Ge.country, Ge.text));
      if (/^\s*(\+|00)/.test(Le)) return k(Le);
      (Le.length > x.length && nationalDigits(w, Le)) || (k(Le), M(w, Le));
    },
    V = useMemo(() => {
      let de = (ne) => {
          try {
            return new Intl.DisplayNames([ne, "en"], {
              type: "region",
            });
          } catch {
            return new Intl.DisplayNames(["en"], {
              type: "region",
            });
          }
        },
        Le = de(lang),
        Ge = de("ar"),
        st = de("en"),
        Ae = ALL_COUNTRIES.map((ne) => ({
          c: ne,
          name: Le.of(ne) ?? ne,
          dial: dialOf(ne),
          find: `${Le.of(ne)} ${Ge.of(ne)} ${st.of(ne)} ${ne} +${dialOf(ne)} 00${dialOf(ne)}`
            .toLowerCase()
            .replace(/[أإآ]/g, "ا"),
        })),
        lt = (ne) => {
          let Y = FIRST_COUNTRIES.indexOf(ne);
          return Y < 0 ? 99 : Y;
        };
      return Ae.sort((ne, Y) => lt(ne.c) - lt(Y.c) || ne.name.localeCompare(Y.name, lang));
    }, [lang]),
    Q = I ? V.filter((de) => de.find.includes(latinDigits(z).trim().toLowerCase().replace(/[أإآ]/g, "ا"))) : [],
    K = (de) => {
      ((B.current = true),
        b(de),
        E(false),
        C(""),
        k((Le) => Le.replace(/^\s*(\+|00)\d*/, "")),
        M(de, x),
        S.current?.focus());
    },
    q = useMemo(() => exampleNumber(w), [w]),
    P = !!x && !!(landline ? guessPhone : normalizePhone)(value, dialOf(w)),
    se = !P && (bad || (O && x)) && !(optional && !x) ? wrong(q.text, q.digits) : error;
  return (
    <div ref={v}>
      <label htmlFor={y} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <div
        dir="ltr"
        className={cx(
          "flex min-h-11 items-stretch rounded-xl border bg-surface focus-within:ring-2",
          se
            ? "border-danger focus-within:ring-danger/25"
            : "border-line focus-within:border-brand focus-within:ring-brand/25",
        )}
      >
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={I}
          aria-label={`${V.find((de) => de.c === w)?.name} +${dialOf(w)}`}
          onClick={() => E(!I)}
          className="flex shrink-0 items-center gap-1.5 rounded-s-xl border-e border-line bg-surface-2 px-2.5 font-semibold"
        >
          <img
            src={flagUrl(w)}
            alt=""
            width={24}
            height={16}
            className="h-4 w-6 rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/.12)]"
          />
          <span className="num">+{dialOf(w)}</span>
          <ChevronDownIcon size={15} className="text-muted" />
        </button>
        <input
          ref={S}
          id={y}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder={q.text}
          value={x}
          aria-invalid={!!se || undefined}
          aria-describedby={`${y}-m`}
          onChange={(de) => R(de.target.value)}
          onBlur={() => T(true)}
          className="num min-w-0 flex-1 rounded-e-xl bg-transparent px-3 py-2.5 text-base text-ink placeholder:text-muted/70 focus:outline-none"
        />
        {P && (
          <CheckIcon size={19} strokeWidth={2.6} aria-hidden className="me-3 shrink-0 self-center text-brand-ink" />
        )}
      </div>
      {I && (
        <div
          className="mt-2 overflow-hidden rounded-xl border border-line bg-surface shadow-card"
          onKeyDown={(de) => {
            de.key === "Escape" && (de.stopPropagation(), E(false));
          }}
        >
          <label className="relative block border-b border-line">
            <SearchIcon size={17} className="pointer-events-none absolute start-3 top-3.5 text-muted" />
            <input
              autoFocus
              value={z}
              aria-label={search}
              placeholder={search}
              onChange={(de) => C(de.target.value)}
              onKeyDown={(de) => {
                de.key === "Enter" && (de.preventDefault(), Q[0] && K(Q[0].c));
              }}
              className="min-h-11 w-full bg-transparent pe-3 ps-10 text-base focus:outline-none"
            />
          </label>
          <ul role="listbox" aria-label={search} className="max-h-60 overflow-y-auto overscroll-contain p-1">
            {Q.map((de) => (
              <li key={de.c} role="option" aria-selected={de.c === w}>
                <button
                  type="button"
                  onClick={() => K(de.c)}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-start text-sm font-semibold hover:bg-surface-2",
                    de.c === w && "bg-brand-soft text-brand-ink",
                  )}
                >
                  <img
                    src={flagUrl(de.c)}
                    alt=""
                    loading="lazy"
                    width={24}
                    height={16}
                    className="h-4 w-6 shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgb(0_0_0/.12)]"
                  />
                  <span className="min-w-0 flex-1 truncate">{de.name}</span>
                  <bdi dir="ltr" className="num text-muted">
                    +{de.dial}
                  </bdi>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <span id={`${y}-m`}>
        {se ? (
          <span role="alert" className="mt-1 block text-sm text-danger">
            {se}
          </span>
        ) : (
          hint && <span className="mt-1 block text-xs text-muted">{hint}</span>
        )}
      </span>
    </div>
  );
}

export const FIRST_COUNTRIES = [
  "SA",
  "SY",
  "AE",
  "KW",
  "QA",
  "BH",
  "OM",
  "JO",
  "LB",
  "IQ",
  "PS",
  "YE",
  "EG",
  "TR",
  "DE",
  "NL",
  "SE",
];

export const flagUrl = (e) => `/zaytoon/flags/${e}.svg`;

export const lengthText = (e) => (t, a) =>
  a
    ? e(
        `الرقم لازم يكون ${a} ${a > 10 ? "رقم" : "أرقام"}${t.startsWith("0") ? " مع الصفر" : ""}، مثل ⁦${t}⁩`,
        `The number must have ${a} digits${t.startsWith("0") ? " including the 0" : ""}, like ${t}`,
      )
    : e(`الرقم مش كامل. مثال: ⁦${t}⁩`, `Incomplete number. Example: ${t}`);
