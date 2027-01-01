"use client";
import { Fragment, useEffect, useState } from "react";
import { customerText } from "../texts/customer";
import { isShown } from "../lib/orders";
import { Button, Money, cx } from "../ui/basics";
import { CheckIcon, ChevronLeftIcon, EllipsisIcon, RotateCcwIcon, ShareIcon, SquarePlusIcon } from "../ui/icons";
import { Avatar, PlaceLogo } from "../ui/Logo";
import { sizedPhoto } from "../lib/photoUrl";
import { FoodArt } from "../ui/foodArt";
import { toMinor } from "../lib/money";
import { fill } from "../lib/orderTexts";

export function AppDesigner({ app, icon, db, lang, tx }) {
  let o = customerText(lang),
    i = db.restaurant,
    [l, u] = useState("ios"),
    [c, f] = useState("menu"),
    [m, p] = useState(0),
    y = l === "ios";
  useEffect(() => {
    let q =
      c === "menu" && app.on ? ["ask", app.when === "browse" ? 3e3 : 1300] : c === "splash" ? ["app", 1300] : null;
    if (!q) return;
    let P = setTimeout(() => f(q[0]), q[1]);
    return () => clearTimeout(P);
  }, [c, l, m, app.on, app.when]);
  let S = () => {
      (f("menu"), p((q) => q + 1));
    },
    v = app.name.trim() || tx("اسم التطبيق", "App name"),
    w = db.items.filter((q) => isShown(q, db.categories) && q.photo).slice(0, 6),
    b = `zaytoon.site/menu/${i.slug}`,
    x = (q) => (icon ? <img src={icon} alt="" className={q} /> : <span className={cx("bg-line", q)} />),
    k = y ? "rounded-[22%]" : "rounded-full",
    I = "animate-pulse ring-4 ring-lime motion-reduce:animate-none",
    E = (
      <div className={cx("absolute inset-0 overflow-hidden bg-bg", !y && c !== "app" && "pt-19")}>
        {app.when === "order" && c !== "app" ? (
          <div className="px-6 pt-24 text-center">
            <span className="mx-auto mb-3 grid size-16 place-items-center rounded-full bg-brand-soft text-brand-ink">
              <CheckIcon size={28} />
            </span>
            <b className="block text-lg">{o("st_new")}</b>
            <bdi dir="ltr" className="num">
              #027
            </bdi>
          </div>
        ) : (
          <>
            <Avatar photo={i.cover} color={i.theme?.primary} className="h-30 w-full" />
            <div className="flex items-start gap-2.5 px-3.5">
              <PlaceLogo
                photo={i.logo}
                name={i.name[lang] || i.name.ar}
                color={i.theme?.primary}
                className="relative -mt-7 size-16 shrink-0 rounded-full ring-3 ring-bg"
              />
              <div className="min-w-0 pt-1">
                <b className="block truncate text-base">{i.name[lang] || i.name.ar}</b>
                <span className="block truncate text-xs text-muted">{i.welcome[lang] || i.welcome.ar}</span>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-2.5 p-3.5">
              {(w.length ? w : db.items.slice(0, 6)).map((q) => (
                <li key={q.id} className="overflow-hidden rounded-xl border border-line bg-surface">
                  {q.photo ? (
                    <img src={sizedPhoto(q.photo, 200)} alt="" className="h-20 w-full object-cover" />
                  ) : (
                    <FoodArt kind={q.art} className="h-20 w-full" />
                  )}
                  <p className="truncate px-2 pt-1 text-xs font-semibold">{q.name[lang] || q.name.ar}</p>
                  <p className="px-2 pb-1.5 text-xs font-bold text-brand-ink">
                    <Money v={toMinor(q.price, i.currency)} c={i.currency} lang={lang} />
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    ),
    z = y ? (
      <div
        dir="ltr"
        className="absolute inset-x-0 bottom-0 z-10 flex h-19 items-center gap-2 border-t border-line bg-surface-2 px-3"
      >
        <span className="grid size-11 place-items-center rounded-full bg-surface">
          <ChevronLeftIcon size={18} />
        </span>
        <span className="flex-1 rounded-full bg-surface py-2.5 text-center text-xs">zaytoon.site</span>
        <button
          type="button"
          aria-label={tx("النقط الثلاث", "The three dots")}
          disabled={c !== "steps"}
          onClick={() => f("dots")}
          className={cx("grid size-11 place-items-center rounded-full bg-surface", c === "steps" && I)}
        >
          <EllipsisIcon size={18} />
        </button>
      </div>
    ) : (
      <div className="absolute inset-x-0 top-0 z-10 h-19 bg-surface-2 px-3 pt-9">
        <p dir="ltr" className="truncate rounded-full bg-surface px-3 py-1.5 text-center text-xs">
          {b}
        </p>
      </div>
    ),
    C = (q) => (
      <div
        className={cx(
          "absolute inset-x-2.5 z-20 animate-[rise_.3s_ease-out] rounded-3xl bg-surface p-3.5 shadow-float",
          y ? "bottom-22" : "bottom-3.5",
        )}
      >
        {q}
      </div>
    ),
    O = <div className="absolute inset-0 z-20 bg-black/45" />,
    T = (
      <div className="mb-2 flex items-center gap-3 border-b border-line pb-3">
        {x(cx("size-12", k))}
        <div className="min-w-0">
          <b className="block truncate">{v}</b>
          <span dir="ltr" className="block truncate text-xs text-muted">
            {b}
          </span>
        </div>
      </div>
    ),
    A = "flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 text-start text-sm",
    B = (q) => <p className={cx(A, "text-muted")}>{q}</p>,
    M = (q, P, Se) => (
      <button type="button" onClick={() => f(q)} className={cx(A, "bg-brand-soft font-bold", I)}>
        {P}
        <Se size={18} />
      </button>
    ),
    R = {
      ask: C(
        <>
          <div className="flex items-center gap-3">
            {x("size-14 shrink-0 rounded-[22%]")}
            <div>
              <b className="block text-sm leading-6">
                {fill(o("app_title"), {
                  n: v,
                })}
              </b>
              <p className="text-xs leading-5 text-muted">{o("app_text")}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => f(y ? "steps" : "dialog")}
              className="min-h-11 flex-[1.4] rounded-xl bg-brand text-sm font-bold text-on-brand"
            >
              {o("app_get")}
            </button>
            <button
              type="button"
              onClick={() => f("later")}
              className="min-h-11 flex-1 rounded-xl bg-surface-2 text-sm font-semibold"
            >
              {o("app_no")}
            </button>
          </div>
        </>,
      ),
      steps: C(
        <>
          <b className="text-sm">{o("app_steps")}</b>
          <ol className="mt-1.5 space-y-2 text-xs font-medium leading-5">
            {[o("app_dots"), o("app_add"), o("app_done")].map((q, P) => (
              <li key={q} className="flex items-center gap-2">
                <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink">
                  {P + 1}
                </span>
                {q}
              </li>
            ))}
          </ol>
        </>,
      ),
      dots: (
        <>
          {O}
          <div className="absolute bottom-21 right-3 z-30 w-52 rounded-2xl bg-surface p-1.5 shadow-float">
            {M("share", tx("مشاركة", "Share"), ShareIcon)}
            {B(tx("إضافة إشارة مرجعية", "Add Bookmark"))}
            {B(tx("علامة تبويب جديدة", "New Tab"))}
          </div>
        </>
      ),
      share: (
        <>
          {O}
          <div className="absolute inset-x-0 bottom-0 top-48 z-30 rounded-t-3xl bg-surface p-4">
            {T}
            {B(tx("نسخ", "Copy"))}
            {B(tx("إضافة إلى قائمة القراءة", "Add to Reading List"))}
            {M("add", tx("إضافة إلى الشاشة الرئيسية", "Add to Home Screen"), SquarePlusIcon)}
            {B(tx("بحث في الصفحة", "Find on Page"))}
          </div>
        </>
      ),
      add: (
        <>
          {O}
          <div className="absolute inset-x-0 bottom-0 top-32 z-30 rounded-t-3xl bg-surface p-4">
            <div className="mb-3 flex items-center justify-between text-sm font-bold">
              <button type="button" onClick={() => f("later")} className="min-h-11 px-3">
                {tx("إلغاء", "Cancel")}
              </button>
              <button
                type="button"
                onClick={() => f("home")}
                className={cx("min-h-11 rounded-full bg-brand px-5 text-on-brand", I)}
              >
                {tx("إضافة", "Add")}
              </button>
            </div>
            {T}
          </div>
        </>
      ),
      dialog: (
        <>
          {O}
          <div className="absolute inset-x-5 top-52 z-30 rounded-3xl bg-surface p-5">
            <b className="mb-3 block text-lg">{tx("تثبيت التطبيق", "Install app")}</b>
            {T}
            <div className="mt-3 flex justify-end gap-1 text-sm font-bold">
              <button type="button" onClick={() => f("later")} className="min-h-11 px-4">
                {tx("إلغاء", "Cancel")}
              </button>
              <button
                type="button"
                onClick={() => f("home")}
                className="min-h-11 rounded-full bg-brand px-5 text-on-brand"
              >
                {tx("تثبيت", "Install")}
              </button>
            </div>
          </div>
        </>
      ),
    },
    V = (q) =>
      Array.from(
        {
          length: q,
        },
        (P, se) => <span key={se} className={cx("mx-auto block size-13 bg-white/18", k)} />,
      ),
    Q =
      c === "home" ? (
        <div className="absolute inset-0 bg-linear-160 from-[#48692f] to-[#1f3513] px-4 pt-16 text-white">
          <div className="grid grid-cols-4 gap-x-2 gap-y-8">
            {V(6)}
            <button
              type="button"
              onClick={() => f("splash")}
              className="-mb-6 min-w-0 text-center text-xs font-semibold"
            >
              {x(cx("mx-auto mb-1 block size-13 animate-[bump_.5s]", k))}
              <span className="block truncate">{v}</span>
            </button>
            {V(5)}
          </div>
          <p className="absolute inset-x-4 bottom-9 rounded-2xl bg-white p-3 text-center text-sm font-semibold text-[#161d0f]">
            {tx("صار على الجوال. اضغط الأيقونة", "It's on the phone. Tap the icon")}
          </p>
        </div>
      ) : c === "splash" ? (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-bg text-lg font-bold">
          {x(cx("size-26", k))}
          {v}
        </div>
      ) : (
        <>
          {E}
          {c !== "app" && c !== "add" && z}
          {R[c]}
        </>
      ),
    K = {
      menu: app.on
        ? app.when === "browse"
          ? tx("بالحقيقة بعد 30 ثانية. هون سرّعناها", "Really after 30 seconds. We sped it up here")
          : tx("الرسالة جاية هلق", "The message is on its way")
        : tx("الميزة مطفية، فالرسالة ما بتطلع", "It's off, so the message won't show"),
      later: tx("الزبون كمّل تصفّح. الرسالة بترجع بعد 14 يوم", "They keep browsing. The message returns after 14 days"),
      ask: tx("هي الرسالة اللي بيشوفها الزبون", "This is what the customer sees"),
      steps: tx(
        "الآيفون ما بيسمح بزر تحميل مباشر، فمنفرجيه الخطوات. جرّبها",
        "iPhone doesn't allow a direct button, so we show the steps. Try them",
      ),
      dialog: tx("هي نافذة الجوال نفسه", "This window comes from the phone itself"),
      dots: tx("اضغط «مشاركة»", "Tap Share"),
      share: tx("اضغط «إضافة إلى الشاشة الرئيسية»", "Tap Add to Home Screen"),
      add: tx("اضغط «إضافة»", "Tap Add"),
      home: tx("الأيقونة نزلت بين تطبيقاته", "The icon sits with their apps"),
      splash: tx("عم يفتح", "Opening"),
      app: tx("المنيو فتح لحاله، بلا شريط المتصفح", "The menu opens on its own, without the browser bar"),
    };
  return (
    <div className="mx-auto w-full max-w-82">
      <div
        role="radiogroup"
        aria-label={tx("نوع الجوال", "Phone type")}
        className="mb-3 grid grid-cols-2 rounded-2xl bg-surface-2 p-1"
      >
        {[
          ["ios", tx("آيفون", "iPhone")],
          ["android", tx("أندرويد", "Android")],
        ].map(([q, P]) => (
          <button
            key={q}
            type="button"
            role="radio"
            aria-checked={l === q}
            onClick={() => {
              (u(q), S());
            }}
            className={cx(
              "min-h-11 rounded-xl text-sm font-semibold",
              l === q ? "bg-surface shadow-card" : "text-muted",
            )}
          >
            {P}
          </button>
        ))}
      </div>
      <div
        className="relative h-[41rem] overflow-hidden rounded-[2.75rem] border-[10px] border-[#10180a] bg-bg shadow-float dark:border-line"
        data-app-step={c}
      >
        {Q}
        <div
          dir="ltr"
          aria-hidden
          className={cx(
            "pointer-events-none absolute inset-x-0 top-0 z-40 flex justify-between px-6 pt-2 text-xs font-bold",
            c === "home" && "text-white",
          )}
        >
          <span>9:41</span>
          <span>5G</span>
        </div>
      </div>
      <p aria-live="polite" className="mt-3 min-h-12 text-center text-sm leading-6 text-muted">
        {K[c]}
      </p>
      <div className="text-center">
        <Button variant="outline" onClick={S}>
          <RotateCcwIcon size={17} /> {tx("عيد من الأول", "Start over")}
        </Button>
      </div>
    </div>
  );
}
