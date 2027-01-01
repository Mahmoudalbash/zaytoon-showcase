"use client";
import { Fragment, useState } from "react";
import { SwitchRow, useDash } from "./kit";
import { isRtl, languageOf, menuLanguages, missingTexts } from "../lib/languages";
import { ai } from "../data/ai";
import { AiButton, aiError } from "./PhotoTools";
import { LanguagesIcon } from "../ui/icons";
import { planHas } from "../lib/plans";
import { staffActions } from "../data/hooks";
import { Button, Sheet, cx, inputClass } from "../ui/basics";

export function TranslationTab() {
  let { db, tx, toast, lang } = useDash(),
    r = db.restaurant,
    [o, i] = useState(null),
    [l, u] = useState(null),
    [c, f] = useState(null),
    [m, p] = useState(0),
    [y, S] = useState(false),
    v = menuLanguages(r)
      .map((C) => ({
        l: C,
        n: missingTexts(db, C).length,
      }))
      .filter((C) => C.n),
    w = v.reduce((C, O) => C + O.n, 0),
    b = !!db.billing?.ai?.on,
    x = async () => {
      let C = {},
        O = [...v],
        T = {},
        A = 0,
        B = false,
        M = 0,
        R = null;
      (f({
        done: 0,
        all: v.length,
      }),
        await Promise.all(
          // Eén taal tegelijk: drie tegelijk liep tegen de limiet van de AI-dienst aan ("busy").
          [0].map(async () => {
            for (let Q = O.shift(); Q && !R; Q = O.shift()) {
              let K = await ai.translate(Q.l);
              // de dienst was even bezig: kort wachten en nog twee keer proberen
              for (let W = 0; W < 2 && !K.ok && (K.error === "busy" || K.error === "limit"); W++) {
                await new Promise((Z) => setTimeout(Z, 4000 * (W + 1)));
                K = await ai.translate(Q.l);
              }
              if (!K.ok) {
                R = K.error;
                return;
              }
              ((A += K.value.unknown),
                (B ||= K.value.trial),
                K.value.rows.length &&
                  (T[Q.l] = K.value.rows.map((q) => ({
                    ...q,
                    on: true,
                  }))),
                f({
                  done: ++M,
                  all: v.length,
                }));
            }
          }),
        ),
        R &&
          toast(aiError(tx, R), {
            bad: true,
          }));
      for (let Q of v) T[Q.l] && (C[Q.l] = T[Q.l]);
      f(null);
      let V = Object.keys(C)[0];
      if (!V)
        return A
          ? toast(
              tx(
                "القاموس التجريبي ما بيعرف هالكلمات. بتشتغل كاملة لما تتفعّل خدمة الذكاء",
                "The trial dictionary doesn't know these words. It works fully once the AI service is on",
              ),
              {
                bad: true,
              },
            )
          : undefined;
      (p(A), S(B), u(V), i(C));
    },
    k = (C, O, T) =>
      i(
        (A) =>
          A && {
            ...A,
            [C]: A[C].map((B, M) =>
              M === O
                ? {
                    ...B,
                    ...T,
                  }
                : B,
            ),
          },
      ),
    I = Object.entries(o ?? {})
      .map(([C, O]) => ({
        l: C,
        list: O.filter((T) => T.on && T.value.trim()),
      }))
      .filter((C) => C.list.length),
    E = I.reduce((C, O) => C + O.list.length, 0),
    z = l && languageOf(l);
  return (
    <div className="space-y-4">
      {w ? (
        <>
          <p className="num leading-7">
            {tx(
              `ناقص ${w} نص بـ${v.length === 1 ? "لغة وحدة" : v.length === 2 ? "لغتين" : `${v.length} ${v.length > 10 ? "لغة" : "لغات"}`}. بنترجمهم كلهم، وإنت بتراجعهم قبل ما ينحفظوا.`,
              `${w} texts are missing in ${v.length === 1 ? "one language" : `${v.length} languages`}. We translate them all and you review before saving.`,
            )}
          </p>
          <AiButton icon={<LanguagesIcon size={18} />} onRun={x} className="min-h-12 bg-brand! px-5 text-on-brand!">
            {tx("ترجم كل المنيو", "Translate the whole menu")}
          </AiButton>
          {c && (
            <div role="status">
              <p className="num mb-1.5 text-sm font-semibold">
                {tx(`عم نترجم، خلص ${c.done} من ${c.all}`, `Translating, ${c.done} of ${c.all} done`)}
              </p>
              <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{
                    width: `${((c.done + 0.3) / c.all) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="font-semibold text-brand-ink">
          {menuLanguages(r).length > 1
            ? tx("كل المنيو مترجم بكل لغاتك", "Your whole menu is translated in every language")
            : tx("ضيف لغة للمنيو أول، وبعدها بنترجمها", "Add a menu language first, then we can translate it")}
        </p>
      )}
      <div className="border-t border-line pt-2">
        <SwitchRow
          checked={!!r.languages.auto}
          disabled={!planHas(r.plan, "aiTools")}
          onChange={(C) => {
            (staffActions.updateRestaurant({
              languages: {
                ...r.languages,
                auto: C,
              },
            }),
              toast(
                C
                  ? tx("أي صنف جديد رح ينترجم لحاله", "New items will be translated automatically")
                  : tx("وقفت الترجمة التلقائية", "Automatic translation is off"),
              ));
          }}
          label={tx("ترجم أي صنف جديد لحاله", "Translate new items automatically")}
          hint={
            b
              ? tx(
                  "بعد ما تحفظ الصنف بثواني، بكل لغاتك، بدون مراجعة. وفيك تعدّلها بعدين",
                  "Seconds after you save an item, in all your languages, without review. You can edit later",
                )
              : tx("بيشتغل أول ما تتفعّل خدمة الذكاء", "Starts once the AI service is on")
          }
        />
      </div>
      <Sheet
        open={!!o}
        onClose={() => i(null)}
        title={tx("راجع الترجمة قبل النشر", "Review before publishing")}
        closeLabel={tx("إغلاق", "Close")}
        variant="wide"
        footer={
          <Button
            className="min-h-13 w-full text-base"
            disabled={!E}
            onClick={() => {
              for (let C of I)
                staffActions.translateMany(
                  C.list.map((O) => ({
                    path: O.path,
                    value: O.value,
                  })),
                  C.l,
                );
              (i(null), toast(tx(`انحفظت ${E} ترجمة`, `${E} translations saved`)));
            }}
          >
            {tx(`احفظ وانشر (${E})`, `Save & publish (${E})`)}
          </Button>
        }
      >
        {o && z && (
          <div className="p-4 sm:p-5">
            {y && (
              <p className="mb-4 rounded-xl bg-alert-soft p-3.5 text-sm leading-6 text-alert">
                {tx("هاي ترجمة تجريبية من قاموس صغير.", "This is a trial translation from a small dictionary.")}
                {m > 0 && tx(` ${m} نصوص ما بيعرفها، فما خمّناها.`, ` It didn't know ${m} texts, so we didn't guess.`)}
              </p>
            )}
            <div role="tablist" aria-label={tx("اللغات", "Languages")} className="mb-4 flex flex-wrap gap-2">
              {Object.keys(o).map((C) => (
                <button
                  key={C}
                  type="button"
                  role="tab"
                  aria-selected={C === l}
                  onClick={() => u(C)}
                  className={cx(
                    "min-h-11 rounded-xl border px-3.5 text-sm font-semibold",
                    C === l ? "border-brand bg-brand-soft text-brand-ink" : "border-line",
                  )}
                >
                  {lang === "ar" ? languageOf(C).ar : languageOf(C).en}{" "}
                  <span className="num opacity-70">{o[C].length}</span>
                </button>
              ))}
            </div>
            <ul className="space-y-3">
              {o[l].map((C, O) => (
                <li key={C.path.join()} className="grid items-center gap-2 sm:grid-cols-[1fr_1.2fr]">
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={C.on}
                      onChange={(T) =>
                        k(l, O, {
                          on: T.target.checked,
                        })
                      }
                      className="size-5 shrink-0 accent-[var(--brand)]"
                    />
                    <span className="text-sm font-semibold leading-6">{C.text.ar || C.text.en}</span>
                  </label>
                  <input
                    lang={z.html ?? l}
                    dir={isRtl(l) ? "rtl" : "ltr"}
                    aria-label={`${z.native}: ${C.text.ar || C.text.en}`}
                    value={C.value}
                    onChange={(T) =>
                      k(l, O, {
                        value: T.target.value,
                      })
                    }
                    className={cx(inputClass, !C.on && "opacity-50")}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}
