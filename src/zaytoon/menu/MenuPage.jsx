"use client";
import dynamic from "next/dynamic";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { isRtl, languageOf, pickText, publicTexts } from "../lib/languages";
import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  GlobeIcon,
  LayoutGridIcon,
  MapPinIcon,
  PhoneIcon,
  ReceiptTextIcon,
  Rows3Icon,
  SearchIcon,
  ShoppingBagIcon,
  SquareIcon,
  XIcon,
} from "../ui/icons";
import { menuActions, useMenu, useNow } from "../data/hooks";
import { SocialLinks, Themed, themeOf } from "../ui/social";
import { useMenuLanguage, usePref } from "../ui/preferences";
import { customerText } from "../texts/customer";
import { Button, EmptyState, IconButton, Money, Sheet, ThemeToggle, cx } from "../ui/basics";
import { FoodArt } from "../ui/foodArt";
import { SAMPLE_SLUG } from "../data/store";
import { PLANS, planHas } from "../lib/plans";
import { useSource } from "./useSource";
import { useCart } from "./useCart";
import { toMinor } from "../lib/money";
import { sendPixel } from "./pixels";
import { APP_SOURCE } from "../lib/menuApp";
import { AppButton, AppInvite, isInstalled, useAppSource } from "./AppInvite";
import { openState } from "../lib/time";
import { defaultLine, sellRanks } from "../lib/cart";
import { byId, isShown, itemCategories } from "../lib/orders";
import { ItemCard } from "./ItemCard";
import { Avatar, LeafMark, PlaceLogo } from "../ui/Logo";
import { clockTime, orderNo, readyText, timeWithDay } from "../lib/orderTexts";
import { textOn } from "../lib/theme";
import { isWaiting } from "../lib/schedule";

export const loadCartSheet = () => import("./CartSheet");

export const loadItemSheet = () => import("./ItemSheet");

export const LazyCartSheet = dynamic(() => loadCartSheet().then((e) => e.CartSheet), {
  ssr: false,
});

export const LazyItemSheet = dynamic(() => loadItemSheet().then((e) => e.ItemSheet), {
  ssr: false,
});

export const PREVIEW_MESSAGE = "zaytoon-preview";

export const PREVIEW_READY = "zaytoon-preview-ready";

export function usePreview(e, t) {
  let [a, n] = useState(null);
  return (
    useEffect(() => {
      if (!t) return;
      let r = (o) => {
        o.data?.type === PREVIEW_MESSAGE && n(o.data.restaurant);
      };
      return (
        addEventListener("message", r),
        parent.postMessage(
          {
            type: PREVIEW_READY,
          },
          "*",
        ),
        () => removeEventListener("message", r)
      );
    }, [t]),
    useMemo(
      () =>
        e && a
          ? publicTexts({
              ...e,
              restaurant: {
                ...e.restaurant,
                ...a,
              },
            })
          : e,
      [e, a],
    )
  );
}

export const LAYOUT_CHOICES = [
  {
    id: "cards",
    icon: SquareIcon,
  },
  {
    id: "grid",
    icon: LayoutGridIcon,
  },
  {
    id: "list",
    icon: Rows3Icon,
  },
];

export const LAYOUT_GRIDS = {
  cards: "gap-4 sm:grid-cols-2 lg:grid-cols-3",
  grid: "grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  list: "gap-3 md:grid-cols-2 xl:grid-cols-3",
};

export const searchable = (e) =>
  e
    .toLowerCase()
    .replace(/[\u064b-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

export function MenuPage({ slug, params, onChangeBranch }) {
  let { db, status } = useMenu(slug),
    o = usePreview(db, !!params.preview);
  return status === "missing" || status === "suspended" ? (
    <MenuClosed stopped={status === "suspended"} />
  ) : o ? (
    <Themed r={o.restaurant}>
      <MenuView db={o} params={params} onChangeBranch={onChangeBranch} />
    </Themed>
  ) : (
    <MenuSkeleton />
  );
}

export function MenuClosed({ stopped }) {
  let { lang } = useMenuLanguage(null),
    a = customerText(lang);
  return (
    <EmptyState
      art={<FoodArt kind="sauce" className="size-28 rounded-full" />}
      title={a(stopped ? "menuSuspended" : "restaurantMissing")}
      text=""
    >
      {!stopped && (
        <Link
          href={`/menu/${SAMPLE_SLUG}`}
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 font-semibold text-on-brand"
        >
          {a("tryDemo")}
        </Link>
      )}
    </EmptyState>
  );
}

export function MenuView({ db, params, onChangeBranch }) {
  let n = db.restaurant,
    r = n.plan,
    { lang, setLang, langs } = useMenuLanguage(db),
    u = customerText(lang),
    c = !!params.preview,
    Icon = isRtl(lang) ? ChevronLeftIcon : ChevronRightIcon,
    m = useNow(),
    p = Number(params.table),
    y = n.orderTypes.dine_in && planHas(r, "tableQr") && Number.isInteger(p) && p >= 1 && p <= n.tables ? p : null,
    S = useSource(n.slug, params),
    v = useCart(db, m, y, c),
    w = v.couponCode ?? (S.source === "direct" && y ? "qr" : S.source),
    b = useRef({
      source: w,
      ad: S.ad,
    });
  b.current = {
    source: w,
    ad: v.couponCode ? undefined : S.ad,
  };
  let x = (
    ue,
    Nt,
    io = Nt && toMinor(Nt.price, n.currency),
    Js = Nt && [
      {
        id: Nt.id,
        qty: 1,
      },
    ],
  ) => {
    c ||
      (menuActions(n.slug).track({
        type: ue,
        ...b.current,
        label: Nt?.name.ar,
        value: io,
      }),
      ue !== "order" &&
        sendPixel(n, ue, {
          value: io,
          items: Js,
        }));
  };
  useEffect(() => {
    if (c) return;
    let ue = setTimeout(() => {
      let Nt = `zaytoon-visitor-${n.slug}`,
        io = new Date().toDateString(),
        Js = true,
        he = false;
      try {
        ((Js = localStorage.getItem(Nt) !== io), localStorage.setItem(Nt, io));
        let ha = `zaytoon-app-open-${n.app?.main ?? n.slug}`;
        b.current.source === APP_SOURCE &&
          isInstalled() &&
          !localStorage.getItem(ha) &&
          ((he = true), localStorage.setItem(ha, "1"));
      } catch {}
      (menuActions(n.slug).track({
        type: "view",
        ...b.current,
        newVisitor: Js,
        first: he,
      }),
        sendPixel(n, "view"));
    }, 400);
    return () => clearTimeout(ue);
  }, [c, n.slug]);
  let k = c ? undefined : n.app;
  useAppSource(!!k);
  let [I, E] = useState(0),
    [z, C] = usePref(`zaytoon-layout-${n.slug}`, null),
    O = n.allowLayoutSwitch && planHas(r, "menuLayouts"),
    T = (O && !c && z) || n.layout,
    A = openState(n, m, db.demo.open),
    B = Object.values(n.hours)
      .flat()
      .some((ue) => ue.from === ue.to),
    M = A.open && planHas(r, "orders"),
    [R, V] = useState(""),
    [Q, K] = useState(null),
    [q, P] = useState(null),
    [se, de] = useState(false),
    Le = useRef({
      cart: false,
      item: false,
    });
  ((Le.current.cart ||= se),
    (Le.current.item ||= !!Q || !!q),
    useEffect(() => {
      let ue = setTimeout(() => {
        (loadItemSheet().catch(() => {}), loadCartSheet().catch(() => {}));
      }, 1500);
      return () => clearTimeout(ue);
    }, []));
  let [Ge, st] = useState(0),
    Ae = useRef(undefined),
    [lt] = usePref(`zaytoon-last-order-${n.slug}`, null),
    ne = db.orders.find(
      (ue) => ue.id === lt && (ue.status === "new" || ue.status === "preparing" || ue.status === "ready"),
    ),
    Y = db.pending.find((ue) => ue.id === lt && ue.whatsapp === "waiting"),
    Me = (ue) => {
      (x("cart", ue), st((Nt) => Nt + 1), clearTimeout(Ae.current), (Ae.current = setTimeout(() => st(0), 1800)));
    },
    Z = (ue) => {
      (v.put(defaultLine(ue, db.items)), Me(ue));
    },
    ye = (ue) => {
      (x("item", ue), K(ue));
    },
    fe = useMemo(
      () =>
        db.items
          .filter((Nt) => isShown(Nt, db.categories) && (planHas(r, "combos") || !Nt.combo))
          .slice(0, PLANS[r].maxItems ?? undefined),
      [db.items, db.categories, r],
    ),
    nt = useMemo(() => (planHas(r, "bestSellers") ? sellRanks(db) : []), [db, r]),
    vt = searchable(R.trim()),
    _e = vt
      ? fe.filter((ue) =>
          searchable(
            `${ue.name.ar} ${ue.name.en} ${pickText(ue.name, lang)} ${ue.desc.ar} ${ue.desc.en} ${pickText(ue.desc, lang)}`,
          ).includes(vt),
        )
      : null,
    J = [
      ...(nt.length
        ? [
            {
              id: "best",
              name: {
                ar: u("bestSellers"),
                en: u("bestSellers"),
              },
              items: nt.map((ue) => byId(fe, ue)).filter(Boolean),
            },
          ]
        : []),
      ...db.categories
        .filter((ue) => !ue.hidden)
        .map((ue) => ({
          id: ue.id,
          name: ue.name,
          items: fe.filter((Nt) => itemCategories(Nt).includes(ue.id)),
        }))
        .filter((ue) => ue.items.length),
    ],
    Ze = new Map();
  for (let { sel } of v.priced) Ze.set(sel.itemId, (Ze.get(sel.itemId) ?? 0) + sel.qty);
  let $r = (ue, Nt = T) => (
    <ItemCard
      key={ue.id}
      item={ue}
      db={db}
      lang={lang}
      t={u}
      layout={Nt}
      inCart={Ze.get(ue.id)}
      best={nt.includes(ue.id)}
      canOrder={M}
      onOpen={() => ye(ue)}
      onQuickAdd={() => Z(ue)}
    />
  );
  // The restaurant's own name first; a branch name is only the second line.
  const title = pickText(n.brand ?? n.name, lang) || pickText(n.name, lang);
  const branchTitle = n.brand && pickText(n.name, lang) !== title ? pickText(n.name, lang) : null;
  return (
    <div className="pb-28">
      <header className="relative">
        <Avatar photo={n.cover} color={themeOf(n)?.primary} className="h-40 w-full sm:h-60" />
        <div
          className={
            "absolute end-3 top-3 flex gap-2 [&_button]:bg-surface/90 [&_button]:text-ink [&_button]:backdrop-blur"
          }
        >
          <LanguagePicker lang={lang} langs={langs} onPick={setLang} />
          <ThemeToggle lang={lang} />
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="-mt-11 flex items-end gap-3">
            <PlaceLogo
              photo={n.logo}
              name={title}
              color={themeOf(n)?.primary}
              className="relative size-22 shrink-0 rounded-full shadow-card ring-4 ring-bg"
            />
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pt-13">
                <div className="min-w-0">
                  <h1 className="text-[1.35rem] font-bold leading-snug sm:text-3xl">{title}</h1>
                  {branchTitle && <p className="text-sm font-semibold text-muted">{branchTitle}</p>}
                </div>
                <span
                  className={cx(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                    A.open ? "bg-brand-soft text-brand-ink" : "bg-danger-soft text-danger",
                  )}
                >
                  <span className="size-2 rounded-full bg-current" />
                  {u(A.open ? "open" : "closedNow")}
                  {A.closesAt && !B && (
                    <span className="num">
                      {u("until")} {clockTime(A.closesAt, n.timezone, lang)}
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>
          {onChangeBranch && !y && (
            <button
              type="button"
              onClick={onChangeBranch}
              className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-3.5 text-sm font-semibold text-brand-ink"
            >
              <MapPinIcon size={17} /> {u("br_change")}
            </button>
          )}
          <p className="mt-2.5 leading-7 text-muted">{pickText(n.welcome, lang)}</p>
          <SocialLinks social={n.social} name={title} className="mt-2" />
          <ul className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
            {y && (
              <li className="flex shrink-0 items-center rounded-full bg-brand px-3 py-1.5 text-xs font-bold text-on-brand">
                {u("table")}
                {"\xA0"}
                <span className="num">{y}</span>
              </li>
            )}
            {n.badges.map((ue) => (
              <li
                key={ue.id}
                className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold"
                style={{
                  background: ue.color,
                  color: textOn(ue.color),
                }}
              >
                {pickText(ue.text, lang)}
              </li>
            ))}
          </ul>
        </div>
      </header>
      {ne && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <Link
            href={`/menu/${n.slug}/order/${ne.id}${y ? `?table=${y}` : ""}`}
            className="flex min-h-12 items-center gap-3 rounded-xl bg-brand-soft px-4 py-2 text-sm font-semibold text-brand-ink"
          >
            <ReceiptTextIcon size={19} />{" "}
            <span className="flex-1">
              {u("yourOrder")} <bdi className="num">{orderNo(ne.no)}</bdi>
              {" · "}
              {isWaiting(ne, n, m)
                ? `${u("st_scheduled")} ${readyText(ne.scheduledFor, m, n.timezone, lang)}`
                : u(`st_${ne.status}`)}
            </span>{" "}
            <Icon size={18} />
          </Link>
        </div>
      )}
      {Y && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <Link
            href={`/menu/${n.slug}/order/${Y.id}`}
            className="flex min-h-12 items-center gap-3 rounded-xl bg-alert-soft px-4 py-2 text-sm font-semibold text-alert"
          >
            <ReceiptTextIcon size={19} /> <span className="flex-1">{u("wa_banner")}</span> <Icon size={18} />
          </Link>
        </div>
      )}
      {!A.open && (
        <div role="status" className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <p className="rounded-xl bg-alert-soft px-4 py-3 text-sm font-semibold leading-6 text-alert">
            {A.opensAt ? (
              <>
                {u("closedBanner")} <span className="num">{timeWithDay(A.opensAt, m, n.timezone, lang)}</span>
              </>
            ) : (
              u("closedNoTime")
            )}
          </p>
        </div>
      )}
      <div className="sticky top-0 z-20 mt-4 border-b border-line bg-bg/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
          <div className="flex gap-2">
            <label className="relative flex-1">
              <SearchIcon size={18} className="pointer-events-none absolute start-3.5 top-3 text-muted" />
              <input
                type="search"
                value={R}
                onChange={(ue) => V(ue.target.value)}
                placeholder={u("search")}
                aria-label={u("search")}
                className={
                  "h-11 w-full rounded-xl border border-line bg-surface pe-11 ps-10 text-base focus:border-brand focus:outline-none [&::-webkit-search-cancel-button]:hidden"
                }
              />
              {R && (
                <IconButton label={u("clearSearch")} onClick={() => V("")} className="absolute end-0 top-0">
                  <XIcon size={18} />
                </IconButton>
              )}
            </label>
            {O && (
              <div
                role="radiogroup"
                aria-label={u("layout")}
                className="flex rounded-xl bg-surface ring-1 ring-inset ring-line"
              >
                {LAYOUT_CHOICES.map(({ id, icon: Icon2 }) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={T === id}
                    aria-label={u(id)}
                    title={u(id)}
                    onClick={() => C(id)}
                    className={cx(
                      "grid h-11 w-11 place-items-center rounded-[10px] transition",
                      T === id ? "bg-brand text-on-brand" : "text-muted hover:text-ink",
                    )}
                  >
                    <Icon2 size={18} />
                  </button>
                ))}
              </div>
            )}
          </div>
          {_e ? (
            <div className="h-3" />
          ) : (
            <CategoryBar
              sections={J.map((ue) => ({
                id: ue.id,
                label: pickText(ue.name, lang),
              }))}
            />
          )}
        </div>
      </div>
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        {_e ? (
          _e.length ? (
            <div className={cx("mt-5 grid", LAYOUT_GRIDS[T])}>{_e.map((ue) => $r(ue))}</div>
          ) : (
            <EmptyState
              art={<FoodArt kind="salad" className="size-28 rounded-full" />}
              title={u("noResults")}
              text={u("noResultsText")}
            >
              <Button variant="soft" onClick={() => V("")}>
                {u("clearSearch")}
              </Button>
            </EmptyState>
          )
        ) : (
          J.map((ue) => (
            <section key={ue.id} id={`sec-${ue.id}`} aria-labelledby={`h-${ue.id}`} className="scroll-mt-32 pt-7">
              <h2 id={`h-${ue.id}`} className="mb-3 flex items-baseline gap-2 text-xl font-bold sm:text-2xl">
                {pickText(ue.name, lang)}
                {ue.id !== "best" && <span className="num text-sm font-medium text-muted">{ue.items.length}</span>}
              </h2>
              {ue.id === "best" ? (
                <div className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
                  {ue.items.map((Nt) => (
                    <div key={Nt.id} className="grid w-44 shrink-0 snap-start sm:w-52 lg:w-auto">
                      {$r(Nt, "grid")}
                    </div>
                  ))}
                </div>
              ) : (
                <div className={cx("grid", LAYOUT_GRIDS[T])}>{ue.items.map((Nt) => $r(Nt))}</div>
              )}
            </section>
          ))
        )}
      </main>
      <footer className="mx-auto mt-12 max-w-6xl border-t border-line px-4 pt-6 text-sm text-muted sm:px-6">
        <SocialLinks social={n.social} name={title} className="mb-4" />
        <AppButton app={k} lang={lang} onOpen={() => E((ue) => ue + 1)} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          {pickText(n.address, lang) && (
            <p className="flex items-center gap-2">
              <MapPinIcon size={16} /> {pickText(n.address, lang)}
            </p>
          )}
          <a href={`tel:${n.phone}`} className="flex min-h-11 items-center gap-2">
            <PhoneIcon size={16} /> <bdi className="num">{n.phone}</bdi>
          </a>
          {!planHas(r, "hideBranding") && (
            <a href="/menu" className="flex min-h-11 items-center gap-2 font-semibold text-brand-ink">
              <LeafMark className="h-6 w-auto" /> {u("poweredBy")}
            </a>
          )}
        </div>
      </footer>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div role="status" aria-live="polite">
          {Ge > 0 && (
            <span
              key={Ge}
              className="flex animate-[rise_.2s_ease-out] items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-bg shadow-float"
            >
              <CheckIcon size={16} /> {u("added")}
            </span>
          )}
        </div>
        <AppInvite app={k} lang={lang} at="menu" asked={I} busy={se || !!Q || !!q} />
        {planHas(r, "orders") && v.count > 0 && (
          <button
            type="button"
            onClick={() => de(true)}
            className="pointer-events-auto flex h-15 w-full max-w-md animate-[rise_.25s_ease-out] items-center gap-3 rounded-2xl bg-brand px-4 font-semibold text-on-brand shadow-float transition active:scale-[.98]"
          >
            <span className="relative">
              <ShoppingBagIcon size={23} />
              <span
                key={v.count}
                className="num absolute -end-2.5 -top-2 grid h-5 min-w-5 animate-[bump_.3s] place-items-center rounded-full bg-alert-solid px-1 text-xs font-bold text-on-alert"
              >
                {v.count}
              </span>
            </span>
            <span className="ms-2 flex-1 text-start">{u("viewCart")}</span>
            <Money v={v.totals.subtotal} c={n.currency} lang={lang} className="text-lg font-bold" />
          </button>
        )}
      </div>
      {Le.current.cart && (
        <LazyCartSheet
          now={m}
          open={se}
          onClose={() => de(false)}
          db={db}
          cart={v}
          lang={lang}
          table={y}
          isOpen={A.open && !c}
          attribution={S}
          onTrack={(ue, Nt) =>
            x(
              ue,
              undefined,
              Nt,
              v.priced.map((io) => ({
                id: io.sel.itemId,
                qty: io.sel.qty,
              })),
            )
          }
          onEdit={P}
          onPick={(ue) => (ue.options?.length || ue.combo?.length ? ye(ue) : Z(ue))}
        />
      )}
      {Le.current.item && (
        <LazyItemSheet
          item={q ? (byId(db.items, q.itemId) ?? null) : Q}
          initial={q ?? undefined}
          db={db}
          lang={lang}
          canOrder={M}
          inCart={Ze}
          onAddOther={(ue, Nt) => {
            (v.put(Nt ?? defaultLine(ue, db.items)), Me(ue));
          }}
          onClose={() => {
            (K(null), P(null));
          }}
          onSubmit={(ue) => {
            (v.put(ue, q?.key), !q && Q && Me(Q), K(null), P(null));
          }}
        />
      )}
    </div>
  );
}

export function LanguagePicker({ lang, langs, onPick }) {
  let n = customerText(lang),
    [r, o] = useState(false);
  if (langs.length < 2) return null;
  let i = langs.length === 2 ? langs.find((l) => l !== lang) : null;
  return (
    <>
      <button
        type="button"
        onClick={() => (i ? onPick(i) : o(true))}
        aria-label={i ? undefined : `${n("language")}: ${languageOf(lang).native}`}
        className="flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold"
        lang={languageOf(i ?? lang).html ?? i ?? lang}
      >
        <GlobeIcon size={17} /> {languageOf(i ?? lang).native}
      </button>
      <Sheet open={r} onClose={() => o(false)} title={n("language")} closeLabel={n("close")}>
        <ul className="grid grid-cols-2 gap-2 p-4">
          {langs.map((l) => (
            <li key={l}>
              <button
                type="button"
                lang={languageOf(l).html ?? l}
                dir={isRtl(l) ? "rtl" : "ltr"}
                aria-pressed={l === lang}
                onClick={() => {
                  (onPick(l), o(false));
                }}
                className={cx(
                  "flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border px-4 text-start font-semibold transition",
                  l === lang ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                )}
              >
                {languageOf(l).native}
                {l === lang && <CheckIcon size={18} className="shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </>
  );
}

export function CategoryBar({ sections }) {
  let [t, a] = useState(sections[0]?.id),
    n = useRef(null),
    r = sections.map((o) => o.id).join();
  return (
    useEffect(() => {
      let o = 0,
        i = () => {
          (cancelAnimationFrame(o),
            (o = requestAnimationFrame(() => {
              let l = r.split(","),
                c =
                  innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && scrollY > 0
                    ? l.at(-1)
                    : l.findLast(
                        (f) => (document.getElementById(`sec-${f}`)?.getBoundingClientRect().top ?? 1e9) < 170,
                      );
              a(c ?? l[0]);
            })));
        };
      return (
        i(),
        addEventListener("scroll", i, {
          passive: true,
        }),
        () => {
          (cancelAnimationFrame(o), removeEventListener("scroll", i));
        }
      );
    }, [r]),
    useEffect(() => {
      let o = n.current?.querySelector("[aria-current]");
      if (!o || !n.current) return;
      let i = n.current.getBoundingClientRect(),
        l = o.getBoundingClientRect();
      n.current.scrollBy({
        left: l.left + l.width / 2 - (i.left + i.width / 2),
        behavior: "smooth",
      });
    }, [t]),
    (
      <nav ref={n} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-2.5 sm:mx-0 sm:px-0">
        {sections.map((o) => (
          <a
            key={o.id}
            href={`#sec-${o.id}`}
            aria-current={t === o.id ? "true" : undefined}
            className={cx(
              "flex h-11 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition-colors",
              t === o.id
                ? "bg-brand text-on-brand"
                : "bg-surface text-muted ring-1 ring-inset ring-line hover:text-ink",
            )}
          >
            {o.label}
          </a>
        ))}
      </nav>
    )
  );
}

export function MenuSkeleton() {
  return (
    <div aria-busy="true">
      <div className="skeleton h-36 sm:h-52" />
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-6 sm:px-6">
        <div className="skeleton h-7 w-48 rounded-lg" />
        <div className="skeleton h-11 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from(
            {
              length: 6,
            },
            (e, t) => (
              <div key={t} className="skeleton h-72 rounded-2xl" />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
