"use client";
import { Fragment, useState } from "react";
import { shrinkPhoto, useDash } from "./kit";
import { PLANS, planHas } from "../lib/plans";
import { Button, Money, Sheet, cx, inputClass } from "../ui/basics";
import { CheckIcon, LockIcon, PaletteIcon, SparklesIcon, SunMediumIcon, WandSparklesIcon } from "../ui/icons";
import { ai } from "../data/ai";
import { parseLook, sharpness } from "../lib/describe";
import { staffActions } from "../data/hooks";
import { BACKDROPS, PHOTO_STYLES, PHOTO_WARNINGS } from "../lib/photoStyles";
import { fromHsl, isHex, toHsl } from "../lib/theme";
import { readable } from "../data/address";

export function aiError(e, t) {
  return (
    {
      off: e(
        "تعديل الصور لسا مش مفعّل. فريق زيتون بيفعّله قريباً، وما انحسب شي من رصيدك",
        "Photo editing isn't on yet. The Zaytoon team will switch it on soon. Nothing was counted",
      ),
      plan: e("أدوات الذكاء من الباقة البرونزية وفوق", "AI tools start with the Bronze plan"),
      credit: e("خلص رصيد الصور. اطلب صور زيادة", "You're out of photo edits. Request more"),
      texts: e("وصلت لحد الترجمة والكتابة هالشهر", "You reached this month's writing and translation limit"),
      photo: e("ما قدرنا نقرأ الصورة. جرّب صورة تانية", "We couldn't read that photo. Try another"),
      blocked: e(
        "الخدمة رفضت هالصورة. جرّب صورة واضحة للأكل بس. ما انحسبت من رصيدك",
        "The service refused this photo. Try a clear photo of the food only. It wasn't counted",
      ),
      busy: e(
        "خدمة الذكاء ضغطانة هلق. انطر دقيقة وجرّب كمان مرة، وما انحسب شي من رصيدك",
        "The AI service is busy right now. Wait a minute and try again, nothing was counted",
      ),
      limit: e("كتار طلبات بوقت قصير. انطر شوي وجرّب", "Too many requests in a short time. Wait a moment and try again"),
      empty: e(
        "ما طلعت نتيجة منيحة. جرّب من جديد، وما انحسبت من رصيدك",
        "That didn't produce a good result. Try again, it wasn't counted",
      ),
      service: e(
        "في مشكلة بخدمة الذكاء عنا، ووصل خبر لفريق زيتون. ما انحسبت من رصيدك",
        "Our AI service has a problem and the Zaytoon team was told. It wasn't counted",
      ),
      network: e("ما في اتصال، جرّب من جديد", "No connection, try again"),
      asked: e("عندك طلب صور ناطر الموافقة", "You already have a photo request waiting"),
      forbidden: e("هالشي لصاحب المطعم بس", "Only the restaurant's owner can do this"),
    }[t] ?? e("ما زبط، جرّب من جديد", "That didn't work, try again")
  );
}

export function AiButton({ children, onRun, disabled, className, icon, open }) {
  let { db, openPlans } = useDash(),
    [u, c] = useState(false),
    f = open || planHas(db.restaurant.plan, "aiTools");
  return (
    <Button
      variant="soft"
      busy={u}
      disabled={disabled}
      className={className}
      onClick={async () => {
        if (!f) return openPlans();
        (c(true), await onRun(), c(false));
      }}
    >
      {f ? (icon ?? <SparklesIcon size={17} />) : <LockIcon size={16} />} {children}
    </Button>
  );
}

export function DescribeButton({ item, onAccept }) {
  let { tx, toast } = useDash(),
    [r, o] = useState(null),
    i = async () => {
      let l = r ? r.n + 1 : 0,
        u = await ai.describe(item, l);
      // de dienst was even vol: kort wachten en nog twee keer proberen
      for (let d = 0; d < 2 && !u.ok && (u.error === "busy" || u.error === "limit"); d++) {
        await new Promise((w) => setTimeout(w, 4000 * (d + 1)));
        u = await ai.describe(item, l);
      }
      u.ok
        ? o({
            n: l,
            ...u.value,
          })
        : toast(aiError(tx, u.error), {
            bad: true,
          });
    };
  return r ? (
    <div className="space-y-3 rounded-2xl bg-brand-soft p-4">
      <p className="text-sm font-semibold text-brand-ink">
        {r.trial
          ? tx("اقتراح تجريبي، راجعه قبل ما تعتمده", "A trial suggestion. Check it before using it")
          : tx("اقتراح، راجعه قبل ما تعتمده", "A suggestion. Check it before using it")}
      </p>
      <p dir="rtl" className="leading-7">
        {r.text.ar}
      </p>
      <p dir="ltr" className="text-sm leading-6 text-muted">
        {r.text.en}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            (onAccept(r.text), o(null));
          }}
        >
          {tx("استعمله", "Use it")}
        </Button>
        <AiButton className="bg-surface" onRun={i}>
          {tx("صياغة تانية", "Another version")}
        </AiButton>
        <Button variant="ghost" onClick={() => o(null)}>
          {tx("لا، خلّيه", "No thanks")}
        </Button>
      </div>
    </div>
  ) : (
    <AiButton disabled={!item.name.ar.trim() && !item.name.en.trim()} onRun={i}>
      {tx("اكتبلي وصف", "Write a description")}
    </AiButton>
  );
}

export function usePhotoLook() {
  let { db } = useDash();
  return [
    parseLook(db.restaurant.photoLook).key,
    (t) => {
      staffActions.updateRestaurant({
        photoLook: t,
      });
    },
  ];
}

export function LookSwatch({ look }) {
  let { style, color } = parseLook(look),
    { bg } = PHOTO_STYLES[style];
  return (
    <span
      className="relative block aspect-[4/3] overflow-hidden bg-cover bg-center"
      style={
        color
          ? {
              background: `radial-gradient(circle at 42% 38%, #ffffff30, #0000 60%), ${color}`,
            }
          : {
              backgroundImage: `url(/zaytoon/photo-styles/${bg ?? "same"}.webp)`,
            }
      }
    >
      {style !== "same" && (
        <img src="/zaytoon/photo-styles/plate.webp" alt="" className="absolute inset-0 size-full object-cover" />
      )}
    </span>
  );
}

export function LookPicker({ value, onChange }) {
  let { db, tx, lang } = useDash(),
    o = parseLook(value),
    [i, l] = useState(o.color || BACKDROPS[1].hex),
    u = db.restaurant.theme?.primary?.toLowerCase(),
    f = [
      ...(u && isHex(u) && !BACKDROPS.some((v) => v.hex === u)
        ? [
            {
              hex: u,
              name: {
                ar: "لون محلّك",
                en: "Your brand",
              },
            },
          ]
        : []),
      ...BACKDROPS,
    ],
    m = !!o.color && !f.some((v) => v.hex === o.color),
    [p, y] = useState(false),
    S = (v) => {
      (l(v), onChange(`color:${v}`));
    };
  return (
    <div>
      <div
        role="radiogroup"
        aria-label={tx("شكل الصور", "Photo style")}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        {Object.keys(PHOTO_STYLES).map((v) => {
          let w = o.style === v;
          return (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={w}
              onClick={() => (v === "color" ? S(i) : onChange(v))}
              className={cx(
                "overflow-hidden rounded-2xl border-2 bg-surface text-center transition",
                w ? "border-brand shadow-card" : "border-line hover:border-muted",
              )}
            >
              <LookSwatch look={v === "color" ? `color:${o.color || i}` : v} />
              <span
                className={cx(
                  "flex min-h-11 items-center justify-center gap-1.5 px-2 text-sm font-semibold",
                  w && "bg-brand-soft text-brand-ink",
                )}
              >
                {w && <CheckIcon size={16} strokeWidth={3} />}
                {PHOTO_STYLES[v].name[lang]}
              </span>
            </button>
          );
        })}
      </div>
      {o.color && (
        <div className="mt-4 rounded-2xl bg-surface-2 p-3 sm:p-4">
          <p className="mb-3 font-semibold">{tx("اختر لون الخلفية", "Choose the background colour")}</p>
          <div
            role="radiogroup"
            aria-label={tx("لون الخلفية", "Background colour")}
            className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5"
          >
            {[
              ...f,
              ...(m
                ? [
                    {
                      hex: o.color,
                      name: {
                        ar: "لونك",
                        en: "Your colour",
                      },
                    },
                  ]
                : []),
            ].map((v) => {
              let w = o.color === v.hex;
              return (
                <button
                  key={v.hex}
                  type="button"
                  role="radio"
                  aria-checked={w}
                  onClick={() => S(v.hex)}
                  className={cx(
                    "relative overflow-hidden rounded-xl border-2 text-center transition active:scale-[.97]",
                    w ? "border-brand shadow-card" : "border-transparent hover:border-muted",
                  )}
                >
                  <LookSwatch look={`color:${v.hex}`} />
                  <span className="flex min-h-9 items-center justify-center bg-surface px-1 text-xs font-semibold leading-4">
                    {v.name[lang]}
                  </span>
                  {w && (
                    <span className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-brand text-on-brand shadow-card">
                      <CheckIcon size={14} strokeWidth={3.5} />
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              aria-expanded={p}
              onClick={() => y(!p)}
              className={cx(
                "flex flex-col overflow-hidden rounded-xl border-2 text-center transition active:scale-[.97]",
                p ? "border-brand" : "border-transparent hover:border-muted",
              )}
            >
              <span className="grid aspect-[4/3] w-full place-items-center bg-[conic-gradient(from_90deg,#e9726a,#e9b949,#8dbb3f,#4fb3bf,#5b7bd5,#b06ac4,#e9726a)]">
                <PaletteIcon size={26} className="text-white drop-shadow" />
              </span>
              <span className="flex min-h-9 w-full items-center justify-center bg-surface px-1 text-xs font-semibold leading-4">
                {tx("اعمل لونك", "Mix your own")}
              </span>
            </button>
          </div>
          {p && (
            <NewPhotoMaker
              start={o.color}
              onDone={(v) => {
                (S(v), y(false));
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export function NewPhotoMaker({ start, onDone }) {
  let { tx } = useDash(),
    [n, r] = useState(() => {
      let [l, u, c] = toHsl(start);
      return {
        h: Math.round(l),
        s: Math.round(u * 100),
        l: Math.round(c * 100),
      };
    }),
    o = (l = n.h, u = n.s, c = n.l) => fromHsl(l, u / 100, c / 100),
    i = (l, u, c, f, m, p = 0) => (
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{l}</span>
        <input
          type="range"
          min={p}
          max={c}
          value={u}
          onChange={(y) => m(Number(y.target.value))}
          dir="ltr"
          className="color-range"
          style={{
            background: f,
            "--at": o(),
          }}
        />
      </label>
    );
  return (
    <div className="mt-3 grid items-center gap-4 rounded-xl bg-surface p-3 sm:grid-cols-[13rem_1fr] sm:p-4">
      <span className="block overflow-hidden rounded-xl">
        <LookSwatch look={`color:${o()}`} />
      </span>
      <div className="space-y-3">
        {i(
          tx("اللون", "Colour"),
          n.h,
          359,
          `linear-gradient(to right,${[0, 60, 120, 180, 240, 300, 359].map((l) => fromHsl(l, 0.65, 0.6)).join()})`,
          (l) =>
            r({
              ...n,
              h: l,
              s: n.s < 8 ? 40 : n.s,
            }),
        )}
        {i(
          tx("قوته", "Strength"),
          n.s,
          100,
          `linear-gradient(to right,${o(n.h, 0)},${o(n.h, 50)},${o(n.h, 100)})`,
          (l) =>
            r({
              ...n,
              s: l,
            }),
        )}
        {i(
          tx("غامق أو فاتح", "Dark or light"),
          n.l,
          95,
          `linear-gradient(to right,${o(n.h, n.s, 10)},${o(n.h, n.s, 50)},${o(n.h, n.s, 95)})`,
          (l) =>
            r({
              ...n,
              l,
            }),
          10,
        )}
        <Button className="w-full" onClick={() => onDone(o())}>
          <CheckIcon size={18} /> {tx("اعتمد هاللون", "Use this colour")}
        </Button>
      </div>
    </div>
  );
}

export function ResultButtons({ onRedo, onDrop, onCancel }) {
  let { tx, lang } = useDash(),
    [o, i] = useState([]),
    [l, u] = useState(false);
  return (
    <div className="rounded-xl bg-surface-2 p-3">
      <p className="mb-2 text-sm font-semibold">{tx("شو اللي ما عجبك؟", "What's wrong with it?")}</p>
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(PHOTO_WARNINGS).map((c) => {
          let f = o.includes(c);
          return (
            <button
              key={c}
              type="button"
              aria-pressed={f}
              onClick={() => i(f ? o.filter((m) => m !== c) : [...o, c])}
              className={cx(
                "min-h-11 rounded-full border px-3.5 text-sm font-semibold",
                f ? "border-brand bg-brand text-on-brand" : "border-line bg-surface",
              )}
            >
              {PHOTO_WARNINGS[c].name[lang]}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          busy={l}
          disabled={!o.length}
          onClick={async () => {
            (u(true), await onRedo(o), u(false));
          }}
        >
          <WandSparklesIcon size={17} /> {tx("عدّلها من جديد", "Edit again")}
        </Button>
        {onDrop && (
          <Button variant="ghost" className="text-danger" disabled={l} onClick={onDrop}>
            {tx("شيلها", "Discard")}
          </Button>
        )}
        <Button variant="ghost" disabled={l} onClick={onCancel}>
          {tx("رجوع", "Back")}
        </Button>
      </div>
      <p className="mt-1.5 text-xs text-muted">{tx("بتنحسب صورة من رصيدك", "Uses one photo from your credit")}</p>
    </div>
  );
}

export function WorkingNote() {
  let { tx } = useDash();
  return (
    <p role="status" className="mt-2 rounded-xl bg-alert-soft px-3 py-2 text-sm font-semibold leading-6 text-alert">
      {tx("دقّق بالأكل: ممكن يكون تغيّر فيه شي.", "Check the food: something may have changed.")}
    </p>
  );
}

export function BeforeAfter({ before, after, className }) {
  let { tx } = useDash(),
    [r, o] = useState(50),
    i = "absolute inset-0 size-full object-cover",
    l = "absolute top-2 rounded-lg bg-black/65 px-2 py-0.5 text-xs font-semibold text-white";
  return (
    <div
      dir="ltr"
      className={cx("relative aspect-[4/3] w-full select-none overflow-hidden rounded-xl bg-surface-2", className)}
    >
      <img src={after} alt={tx("بعد", "After")} className={i} />
      <img
        src={before}
        alt={tx("قبل", "Before")}
        className={i}
        style={{
          clipPath: `inset(0 ${100 - r}% 0 0)`,
        }}
      />
      <span
        className="absolute inset-y-0 w-0.5 bg-white shadow"
        style={{
          left: `${r}%`,
        }}
      />
      <span
        className="absolute top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-sm font-bold text-black shadow-card"
        style={{
          left: `${r}%`,
        }}
        aria-hidden
      >
        ↔
      </span>
      <span className={cx(l, "left-2")}>{tx("قبل", "Before")}</span>
      <span className={cx(l, "right-2")}>{tx("بعد", "After")}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={r}
        onChange={(u) => o(Number(u.target.value))}
        aria-label={tx("قارن قبل وبعد", "Compare before and after")}
        className="absolute inset-0 size-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}

export const photoData = async (e) => shrinkPhoto(await (await fetch(readable(e))).blob(), 1e3);

export function WaitingPhotos() {
  let { db, tx, lang, toast, openPlans } = useDash(),
    [o, i] = useState(false),
    [l, u] = useState(30),
    [c, f] = useState(false),
    m = db.billing?.ai;
  if (!m) return null;
  let p = Math.max(0, m.total - m.used),
    y = m.packs.find((k) => k.qty === l) ?? m.packs[0],
    S = (k) => Math.max(0, Math.round((m.packs[0].cents / m.packs[0].qty) * k.qty) - k.cents),
    v = (k) => Math.round((S(k) / (S(k) + k.cents)) * 100),
    w = PLANS[db.restaurant.plan],
    b = Object.keys(PLANS)
      .map((k) => PLANS[k])
      .find((k) => k.rank > w.rank && k.photos > w.photos),
    x = (k) => <Money v={k} c="USD" lang={lang} />;
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="min-w-0 flex-1 basis-52">
          <p className="num text-lg font-bold">
            {tx(`باقي ${p} من ${m.total} صورة`, `${p} of ${m.total} photo edits left`)}
          </p>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div
              className={cx("h-full rounded-full", p > 5 ? "bg-brand" : "bg-alert-solid")}
              style={{
                width: `${m.total ? (p / m.total) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
        {!m.request && !db.billing?.locked && (
          <Button variant={p ? "soft" : "primary"} onClick={() => i(true)}>
            {tx("اطلب صور زيادة", "Request more photos")}
          </Button>
        )}
      </div>
      {b && !db.billing?.locked && (
        <p className="num mt-2 text-sm text-muted">
          {tx(`الباقة ${b.name.ar} فيها ${b.photos} صورة.`, `${b.name.en} includes ${b.photos} photos.`)}{" "}
          <button
            type="button"
            onClick={openPlans}
            className="min-h-11 px-1 font-semibold text-brand-ink underline underline-offset-4"
          >
            {tx("شوف الباقات", "See plans")}
          </button>
        </p>
      )}
      {m.request && (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-alert-soft p-3.5 text-sm font-semibold leading-6 text-alert"
        >
          <p className="num min-w-0 flex-1 basis-52">
            {tx(`طلبت ${m.request.qty} صورة بـ`, `You requested ${m.request.qty} photos for`)} {x(m.request.cents)}
            {". "}
            {tx("ناطر الموافقة، ومنتواصل معك للدفع.", "Waiting for approval. We'll contact you about payment.")}
          </p>
          {!db.billing?.locked && (
            <Button
              variant="ghost"
              onClick={async () => {
                (await ai.cancel(m.request.id), toast(tx("انلغى الطلب", "Request cancelled")));
              }}
            >
              {tx("ألغي الطلب", "Cancel request")}
            </Button>
          )}
        </div>
      )}
      <Sheet
        open={o}
        onClose={() => i(false)}
        title={tx("صور زيادة", "More photos")}
        closeLabel={tx("إغلاق", "Close")}
        footer={
          <Button
            className="min-h-13 w-full text-base"
            busy={c}
            onClick={async () => {
              f(true);
              let k = await ai.ask(y.qty);
              if ((f(false), !k.ok))
                return toast(aiError(tx, k.error), {
                  bad: true,
                });
              (i(false),
                toast(tx("وصلنا طلبك، ومنتواصل معك لنفعّله", "Request received. We'll contact you to activate it")));
            }}
          >
            {tx("ابعت الطلب", "Send request")}
            {" · "}
            {x(y.cents)}
          </Button>
        }
      >
        <div className="space-y-4 p-5">
          <p className="leading-7">
            {tx(
              "كل ما كبرت الباقة، وفّرت أكتر. الصور ما إلها مدة، وبتشتغل على كل فروعك.",
              "The bigger the pack, the more you save. Photos never expire and work across your branches.",
            )}
          </p>
          <div role="radiogroup" aria-label={tx("باقة الصور", "Photo pack")} className="grid gap-3 sm:grid-cols-2">
            {m.packs.map((k, I) => {
              let E = k === y,
                z = I === m.packs.length - 1 && S(k) > 0;
              return (
                <button
                  key={k.qty}
                  type="button"
                  role="radio"
                  aria-checked={E}
                  onClick={() => u(k.qty)}
                  className={cx(
                    "relative flex items-center gap-3 rounded-2xl border-2 p-4 text-start transition sm:flex-col sm:items-stretch sm:gap-2",
                    E ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-muted",
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <b className="num text-lg">
                        {k.qty} {tx(k.qty > 2 && k.qty < 11 ? "صور" : "صورة", "photos")}
                      </b>
                      {z && (
                        <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-bold text-on-brand">
                          {tx("الأوفر", "Best value")}
                        </span>
                      )}
                    </span>
                    <span
                      className={cx("num mt-1 block text-sm font-semibold", S(k) ? "text-brand-ink" : "text-muted")}
                    >
                      {S(k) ? (
                        <>
                          {tx("بتوفّر", "You save")} {x(S(k))} <span className="opacity-80">({v(k)}%)</span>
                        </>
                      ) : (
                        tx("للتجربة", "To try it out")
                      )}
                    </span>
                  </span>
                  <span className="text-end sm:text-start">
                    {S(k) > 0 && <s className="block text-sm text-muted">{x(k.cents + S(k))}</s>}
                    <span className="text-2xl font-bold">{x(k.cents)}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </Sheet>
    </section>
  );
}

export async function sampleColors(e) {
  let t = new Image();
  ((t.crossOrigin = "anonymous"), (t.src = readable(e)), await t.decode());
  let a = document.createElement("canvas");
  ((a.width = t.naturalWidth), (a.height = t.naturalHeight));
  let n = a.getContext("2d");
  n.drawImage(t, 0, 0);
  let r = n.getImageData(0, 0, a.width, a.height);
  return (sharpness(r.data), n.putImageData(r, 0, 0), a.toDataURL("image/webp", 0.82));
}

export function EditPhotoSheet({ item, photo, original, onChange }) {
  let { db, tx, toast } = useDash(),
    [l, u] = useState(false),
    [c] = usePhotoLook(),
    [f, m] = useState(c),
    [p, y] = useState(""),
    [S, v] = useState(null),
    w = db.billing?.ai,
    b = w ? Math.max(0, w.total - w.used) : 0,
    x = original ?? photo,
    [k, I] = useState(false),
    E = async (C = []) => {
      let O = await ai.photo({
        item: item.id,
        name: item.name.en || item.name.ar,
        image: x,
        style: f,
        note: p,
        kind: item.art,
        fix: C,
      });
      if (!O.ok)
        return toast(aiError(tx, O.error), {
          bad: true,
        });
      (S && ai.settle(S.id, false), v(O.value), I(false));
    },
    z = async () => {
      try {
        (onChange(await photoData(S.photo), x, S.style), ai.settle(S.id, true), v(null), u(false));
      } catch {
        toast(aiError(tx, "network"), {
          bad: true,
        });
      }
    };
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <AiButton open icon={<WandSparklesIcon size={17} />} onRun={() => u(true)}>
        {tx("عدّلها بالذكاء", "Edit with AI")}
      </AiButton>
      <Button
        variant="ghost"
        onClick={async () => {
          try {
            (onChange(await sampleColors(photo), x),
              toast(tx("انضبطت الإضاءة", "Light adjusted"), {
                undo: () => onChange(photo, original),
              }));
          } catch {
            toast(aiError(tx, "photo"), {
              bad: true,
            });
          }
        }}
      >
        <SunMediumIcon size={17} /> {tx("ظبط الإضاءة بس (مجاني)", "Fix light only (free)")}
      </Button>
      {original && (
        <Button variant="ghost" onClick={() => onChange(original)}>
          {tx("رجّع الأصلية", "Restore original")}
        </Button>
      )}
      <Sheet
        open={l}
        onClose={() => u(false)}
        title={tx("تعديل الصورة بالذكاء", "Edit photo with AI")}
        closeLabel={tx("إغلاق", "Close")}
        footer={
          S ? (
            <div className="flex gap-2">
              <Button className="min-h-13 flex-1 text-base" onClick={z}>
                {tx("استعملها", "Use it")}
              </Button>
              <Button variant="outline" className="min-h-13" disabled={!b} onClick={() => I(!k)}>
                {tx("ما عجبتني", "Not happy")}
              </Button>
            </div>
          ) : (
            <AiButton
              open
              className="min-h-13 w-full bg-brand! text-base text-on-brand!"
              disabled={!b || !w?.photos}
              onRun={() => E()}
            >
              {tx("عدّل الصورة", "Edit photo")}
            </AiButton>
          )
        }
      >
        <div className="space-y-5 p-5">
          {S ? (
            <BeforeAfter before={x} after={S.photo} />
          ) : (
            <img src={x} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
          )}
          {S?.warn && <WorkingNote />}
          {S && k && <ResultButtons onRedo={E} onCancel={() => I(false)} />}
          {w && !w.photos && (
            <p role="status" className="rounded-xl bg-alert-soft p-3.5 text-sm font-semibold leading-6 text-alert">
              {aiError(tx, "off")}
            </p>
          )}
          <div>
            <p className="mb-2 font-semibold">{tx("شكل الصورة", "Photo style")}</p>
            <LookPicker value={f} onChange={m} />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              {tx("بدك شي معيّن؟ (اختياري)", "Anything specific? (optional)")}
            </span>
            <input
              value={p}
              maxLength={300}
              onChange={(C) => y(C.target.value)}
              placeholder={tx("مثلاً: شيل الملعقة، قرّب الصورة شوي", "e.g. Remove the spoon, zoom in a little")}
              className={inputClass}
            />
          </label>
          <p className="num text-sm leading-6 text-muted">
            {b
              ? tx(
                  `باقي ${b} صورة. كل نتيجة بتطلع بتنحسب صورة، والفاشلة ما بتنحسب.`,
                  `${b} edits left. Each result counts as one, failures don't.`,
                )
              : tx(
                  "خلص رصيد الصور. اطلب زيادة من «استوديو الصور».",
                  "You're out of edits. Request more in Photo studio.",
                )}
          </p>
          <PhotoTips />
        </div>
      </Sheet>
    </div>
  );
}

export function PhotoTips() {
  let { tx } = useDash();
  return (
    <p className="text-xs leading-5 text-muted">
      {tx(
        "بيغيّر الإضاءة والخلفية، والأكل بيضل نفسه حتى يستلم الزبون اللي شافه. قارن قبل ما تعتمد. التعديل عن طريق خدمة Google.",
        "It changes the light and background, while the food stays the same so customers get what they saw. Compare before using. Edited through Google's service.",
      )}
    </p>
  );
}
