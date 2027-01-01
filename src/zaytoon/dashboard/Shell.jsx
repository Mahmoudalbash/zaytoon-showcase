"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useNow, useStaffDb, useStaffOnline, useStaffStatus } from "../data/hooks";
import { useSession, useStaffLanguage, useTheme } from "../ui/preferences";
import { TypeBadge, staffText } from "../ui/orderStatus";
import { account, homeOf } from "../data/account";
import { SAVE_FAILED } from "../data/store";
import { ConfirmSheet, DashContext, unsaved, useDash, useEnterBranch } from "./kit";
import { pathOf, pathWithQuery } from "../lib/nav";
import { PLANS, planHas, renewalState } from "../lib/plans";
import { businessDate, openState } from "../lib/time";
import { isWaiting } from "../lib/schedule";
import { useOrderSound, useUnseenOrders } from "../staff/sounds";
import { NoRestaurant, SearchSheet } from "./SearchSheet";
import {
  BadgePercentIcon,
  BellIcon,
  BellOffIcon,
  BellRingIcon,
  CameraIcon,
  ChartNoAxesColumnIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleExclamationPointIcon,
  CircleQuestionMarkIcon,
  CrownIcon,
  ExternalLinkIcon,
  GiftIcon,
  GlobeIcon,
  HouseIcon,
  LinkHorizontalIcon,
  LockIcon,
  LogOutIcon,
  MenuIcon,
  MonitorSmartphoneIcon,
  MoonIcon,
  PaletteIcon,
  ReceiptTextIcon,
  SearchIcon,
  SettingsIcon,
  SmartphoneIcon,
  StoreIcon,
  SunIcon,
  Undo2Icon,
  UserRoundIcon,
  UsersRoundIcon,
  UtensilsCrossedIcon,
} from "../ui/icons";
import { Button, IconButton, Money, Sheet, cx } from "../ui/basics";
import { LeafGhost, LeafMark, PlaceLogo } from "../ui/Logo";
import { orderNo } from "../lib/orderTexts";
import { branchCount, branchName } from "../lib/branches";
import { ZAYTOON, whatsappLink } from "../ui/WhatsApp";
import { PlanCards, PlanNote, PlanTable } from "../ui/PlanCards";
import { homeCountry } from "../lib/countries";

export const DEFAULT_ALERTS = {
  repeatSound: true,
  lateMinutes: 10,
  whatsapp: false,
  telegram: false,
  dailyReport: false,
  tone: "bells",
  volume: 80,
};

export function DashboardShell({ children }) {
  let t = useNow(2e4),
    [a, n] = useStaffLanguage("staff"),
    r = useMemo(() => staffText(a), [a]),
    [o] = useSession(),
    i = useStaffDb(),
    l = useStaffStatus(),
    u = useStaffOnline(),
    [c, f] = useTheme(),
    [m, p] = useState(null),
    [y, S] = useState(false),
    [v, w] = useState(false),
    [b, x] = useState(false),
    [k, I] = useState(null),
    E = useRouter(),
    z = usePathname(),
    C = !!i && o?.role === "owner";
  (useEffect(() => {
    l === "auth" ? E.replace(o ? homeOf(o) : "/login") : i && o?.role === "cashier" && E.replace("/cashier");
  }, [l, i, o, E]),
    useEffect(() => {
      if (!m) return;
      let ne = setTimeout(() => p(null), m.undo ? 8e3 : 3500);
      return () => clearTimeout(ne);
    }, [m]));
  let O = useRef(r);
  ((O.current = r),
    useEffect(() => {
      let ne = (Me) => {
          let Z = Me.detail,
            ye = O.current;
          p({
            key: Date.now(),
            bad: true,
            text:
              Z === "network"
                ? ye(
                    "آخر تعديل ما انحفظ، ما في اتصال. تأكد من النت وعيده",
                    "Your last change wasn't saved. Check your connection and try again",
                  )
                : Z === "storage"
                  ? ye("مساحة الصور امتلت. احذف صورة وجرّب من جديد", "Photo storage is full. Remove one and try again")
                  : Z === "photo"
                    ? ye("ما قدرنا نحفظ الصورة. جرّب صورة تانية", "We couldn't save that photo. Try another")
                    : ye(
                        "آخر تعديل ما انحفظ. حدّث الصفحة وعيده",
                        "Your last change wasn't saved. Refresh and try again",
                      ),
          });
        },
        Y = (Me) => {
          (Me.ctrlKey || Me.metaKey) && Me.key.toLowerCase() === "k" && (Me.preventDefault(), x(true));
        };
      return (
        addEventListener(SAVE_FAILED, ne),
        addEventListener("keydown", Y),
        () => {
          (removeEventListener(SAVE_FAILED, ne), removeEventListener("keydown", Y));
        }
      );
    }, []),
    useEffect(() => {
      let ne = (Y) => {
        let Me = Y.target.closest?.("a");
        !unsaved.current ||
          !Me ||
          Me.target === "_blank" ||
          Y.ctrlKey ||
          Y.metaKey ||
          pathOf(Me) === window.location.pathname ||
          (Y.preventDefault(), Y.stopPropagation(), I(pathWithQuery(Me)));
      };
      return (document.addEventListener("click", ne, true), () => document.removeEventListener("click", ne, true));
    }, []),
    useEffect(() => {
      (w(false),
        x(false),
        document.querySelector("aside nav [aria-current=page]")?.scrollIntoView({
          block: "nearest",
        }));
    }, [z]));
  let T = useMemo(() => {
      if (!i || !C) return null;
      let ne = i.restaurant;
      if (!planHas(ne.plan, "ordersPage")) return [];
      let Y = businessDate(ne, t);
      return i.orders.filter(
        (Me) => Me.status === "new" && !Me.deleted && Me.businessDate === Y && !isWaiting(Me, ne, t),
      );
    }, [i, C, t]),
    A = useOrderSound(i?.restaurant.alerts ?? DEFAULT_ALERTS, "zaytoon-sound-dashboard"),
    { unseen, markSeen } = useUnseenOrders(
      T && T.filter((ne) => ne.source !== "manual").map((ne) => ne.id),
      A.play,
      i?.restaurant.alerts.repeatSound ?? true,
      "zaytoon-dashboard-seen",
    ),
    R = useMemo(
      () =>
        i && {
          db: i,
          lang: a,
          tx: r,
          now: t,
          markSeen: markSeen,
          openPlans: () =>
            i.billing?.locked
              ? p({
                  text: r("الباقة بيغيّرها صاحب المطعم من حسابه", "Only the restaurant's owner can change the plan"),
                  bad: true,
                  key: Date.now(),
                })
              : S(true),
          toast: (ne, Y) =>
            p({
              text: ne,
              ...Y,
              key: Date.now(),
            }),
        },
      [i, a, r, t, markSeen],
    ),
    V = async () => {
      (await account.signOut(), E.replace("/login"));
    };
  if (l === "suspended") return <NoRestaurant tx={r} onLogout={V} />;
  if (!R || !i || !C)
    return (
      <div className="flex h-dvh gap-4 p-4" aria-busy="true">
        <div className="skeleton hidden w-60 rounded-2xl lg:block" />
        <div className="flex-1 space-y-4">
          <div className="skeleton h-14 rounded-2xl" />
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-72 rounded-2xl" />
        </div>
      </div>
    );
  let Q = i.restaurant,
    K = Q.name[a] || Q.name.ar || Q.name.en,
    q = openState(Q, t, i.demo.open),
    P = T?.length ?? 0,
    se = !!i.billing?.locked,
    de = (T ?? []).filter((ne) => unseen.has(ne.id)).sort((ne, Y) => Y.createdAt - ne.createdAt),
    Le = [
      {
        title: null,
        links: [
          {
            href: "/dashboard",
            icon: HouseIcon,
            label: r("الرئيسية", "Home"),
          },
          {
            href: "/dashboard/orders",
            icon: ReceiptTextIcon,
            label: r("الطلبات", "Orders"),
            count: P,
            feature: "ordersPage",
          },
          {
            href: "/dashboard/stats",
            icon: ChartNoAxesColumnIcon,
            label: r("الإحصائيات", "Statistics"),
          },
        ],
      },
      {
        title: r("المنيو", "Menu"),
        links: [
          {
            href: "/dashboard/items",
            also: "/dashboard/categories",
            icon: UtensilsCrossedIcon,
            label: r("الأصناف والأقسام", "Items & categories"),
          },
          {
            href: "/dashboard/photos",
            icon: CameraIcon,
            label: r("استوديو الصور", "Photo studio"),
          },
          {
            href: "/dashboard/menu",
            icon: PaletteIcon,
            label: r("شكل المنيو", "Menu look"),
          },
          {
            href: "/dashboard/qr",
            icon: LinkHorizontalIcon,
            label: r("الرابط ورمز QR", "Link & QR code"),
          },
          {
            href: "/dashboard/app",
            icon: SmartphoneIcon,
            label: r("تطبيق المنيو", "Menu app"),
            feature: "menuApp",
          },
        ],
      },
      {
        title: r("زيادة المبيعات", "Sell more"),
        links: [
          {
            href: "/dashboard/offers",
            icon: BadgePercentIcon,
            label: r("العروض والكوبونات", "Offers & coupons"),
            feature: "coupons",
          },
          {
            href: "/dashboard/loyalty",
            icon: GiftIcon,
            label: r("برنامج الولاء", "Loyalty"),
            feature: "loyalty",
          },
        ],
      },
      {
        title: r("الإدارة", "Manage"),
        links: [
          ...(se
            ? []
            : [
                {
                  href: "/dashboard/branches",
                  icon: StoreIcon,
                  label: r("الفروع", "Branches"),
                  count: i.billing?.branches.filter((ne) => renewalState(ne.renews, t) !== "ok").length,
                },
              ]),
          {
            href: "/dashboard/cashiers",
            icon: UsersRoundIcon,
            label: r("حسابات الكاشير", "Cashiers"),
            feature: "cashiers",
          },
          {
            href: "/dashboard/settings",
            icon: SettingsIcon,
            label: r("الإعدادات", "Settings"),
          },
          {
            href: "/dashboard/help",
            icon: CircleQuestionMarkIcon,
            label: r("المساعدة", "Help"),
          },
        ],
      },
    ],
    Ge = (ne) =>
      ne.href === "/dashboard" ? z === ne.href : z.startsWith(ne.href) || (!!ne.also && z.startsWith(ne.also)),
    st = (
      <button
        type="button"
        onClick={() => S(true)}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-white/10 px-3.5 py-2.5 text-start text-sm transition hover:bg-white/15"
      >
        <CrownIcon size={20} className="shrink-0 text-lime-soft" />
        <span className="flex-1">
          <span className="block font-semibold">
            {r("باقة", "Plan:")} {PLANS[Q.plan].name[a]}
          </span>
          <span className="text-xs text-white/75">{r("شوف كل الباقات", "See all plans")}</span>
        </span>
      </button>
    ),
    Ae = Le.map((ne, Y) => (
      <div key={Y} className="mb-4 [@media(max-height:860px)]:mb-2.5">
        {ne.title && <p className="mb-1 px-3.5 text-xs font-semibold text-white/65">{ne.title}</p>}
        {ne.links.map((Me) => {
          let Z = Ge(Me);
          return (
            <Link
              key={Me.href}
              href={Me.href}
              aria-current={Z ? "page" : undefined}
              className={cx(
                "relative mb-0.5 flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-[.95rem] font-medium transition",
                Z ? "bg-white font-semibold text-[#1f3513]" : "text-white/90 hover:bg-white/10",
              )}
            >
              <Me.icon size={20} className={cx("shrink-0", Z && "text-[#3b6b1f]")} />
              <span className="flex-1">{Me.label}</span>
              {!!Me.count && (
                <span className="num grid h-6 min-w-6 place-items-center rounded-full bg-alert-solid px-1.5 text-xs font-bold text-on-alert">
                  {Me.count}
                </span>
              )}
              {Me.feature && !planHas(Q.plan, Me.feature) && (
                <LockIcon size={14} className="opacity-60" aria-label={r("بباقة أعلى", "On a higher plan")} />
              )}
            </Link>
          );
        })}
      </div>
    )),
    lt = q.open
      ? r("مفتوح، بيستقبل طلبات", "Open, taking orders")
      : Q.paused
        ? r("متوقف مؤقتاً", "Paused")
        : r("مغلق هلق", "Closed now");
  return (
    <DashContext value={R}>
      <Suspense>
        <PlansOpener onOpen={() => S(true)} />
      </Suspense>
      {o.acting && (
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-center gap-x-4 bg-lime px-4 py-1 text-sm font-bold text-on-lime print:hidden">
          {r(`إنت داخل على لوحة ${K} كفريق زيتون`, `You're in ${K}'s dashboard as the Zaytoon team`)}
          <button
            type="button"
            onClick={async () => {
              (await account.leave(), E.replace("/admin"));
            }}
            className="min-h-10 rounded-lg px-3 underline"
          >
            {r("ارجع للأدمن", "Back to admin")}
          </button>
        </div>
      )}
      {!u && (
        <p
          role="alert"
          className="flex items-center justify-center gap-2 bg-danger px-4 py-2 text-center text-sm font-bold text-surface print:hidden"
        >
          {r("ما في اتصال بالسيرفر. منحاول من جديد لحالنا", "No connection to the server. We'll keep trying")}
        </p>
      )}
      <div className="min-h-dvh lg:flex print:block">
        <aside className="sticky top-0 hidden h-dvh w-[17rem] shrink-0 flex-col overflow-hidden bg-deep text-white lg:flex print:hidden">
          <LeafGhost className="-bottom-24 -start-16 h-[30rem] w-auto text-white/[.045]" />
          <div className="relative flex items-center gap-3 px-5 pb-5 pt-6 [@media(max-height:900px)]:pb-3 [@media(max-height:900px)]:pt-4">
            <PlaceLogo photo={Q.logo} name={K} className="size-12 shrink-0 rounded-2xl ring-1 ring-white/20" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-bold">{K}</p>
              <Link
                href="/dashboard/settings?tab=hours"
                className="-my-2.5 flex min-h-11 items-center gap-1.5 text-xs text-white/80 hover:text-white"
              >
                <span className={cx("size-2 rounded-full", q.open ? "bg-lime" : "bg-[#f59a91]")} />
                {lt}
              </Link>
            </div>
          </div>
          <nav className="relative min-h-0 flex-1 overflow-y-auto px-3 [scrollbar-color:rgb(255_255_255/.2)_transparent]">
            {Ae}
          </nav>
          <div className="relative p-3">
            {!se && st}
            <p className="mt-3 flex items-center justify-center gap-2 text-xs text-white/65 [@media(max-height:900px)]:hidden">
              <LeafMark className="h-5 w-auto" /> {r("زيتون للمنيو الإلكتروني", "Zaytoon digital menu")}
            </p>
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur sm:px-6 print:hidden">
            <Link href="/dashboard" className="lg:hidden" aria-label={K}>
              <PlaceLogo photo={Q.logo} name={K} className="size-11 rounded-xl" />
            </Link>
            <button
              type="button"
              onClick={() => x(true)}
              className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-xl border border-line bg-bg px-3.5 text-start text-muted transition hover:border-muted lg:max-w-md"
            >
              <SearchIcon size={18} className="shrink-0" />
              <span className="flex-1 truncate text-sm">
                {r("دوّر على أي شي: صنف، ضريبة، طاولات...", "Find anything: an item, tax, tables...")}
              </span>
              <kbd
                dir="ltr"
                className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[.7rem] max-md:hidden"
              >
                Ctrl K
              </kbd>
            </button>
            <div className="ms-auto flex items-center gap-1.5">
              {planHas(Q.plan, "ordersPage") && (
                <IconButton
                  label={
                    A.on
                      ? r("صوت الطلبات شغّال", "Order sound is on")
                      : A.waiting
                        ? r("اضغط لتشغيل الصوت", "Tap to start sound")
                        : r("شغّل صوت الطلبات", "Turn on order sound")
                  }
                  aria-pressed={A.on}
                  onClick={A.toggle}
                  className={cx(!A.on && "text-alert")}
                >
                  {A.on ? <BellIcon size={20} /> : <BellOffIcon size={20} />}
                </IconButton>
              )}
              {planHas(Q.plan, "cashiers") && (
                <a
                  href="/cashier"
                  target="_blank"
                  className="hidden min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold hover:bg-surface-2 xl:inline-flex"
                >
                  <MonitorSmartphoneIcon size={18} /> {r("شاشة الكاشير", "Cashier screen")}
                </a>
              )}
              <a
                href={`/menu/${Q.slug}`}
                target="_blank"
                className="hidden min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink sm:inline-flex"
              >
                <ExternalLinkIcon size={17} /> {r("شوف المنيو", "View menu")}
              </a>
              <NavGroup
                name={o.name}
                tx={r}
                items={[
                  ...(se
                    ? []
                    : [
                        {
                          icon: UserRoundIcon,
                          label: r("حسابي وكلمة السر", "My account & password"),
                          href: "/dashboard/settings?tab=account",
                        },
                      ]),
                  {
                    icon: GlobeIcon,
                    label: a === "ar" ? "English" : "عربي",
                    onClick: () => n(a === "ar" ? "en" : "ar"),
                  },
                  {
                    icon: c === "dark" ? SunIcon : MoonIcon,
                    label: c === "dark" ? r("الوضع الفاتح", "Light mode") : r("الوضع الداكن", "Dark mode"),
                    onClick: f,
                  },
                  {
                    icon: LogOutIcon,
                    label: r("خروج", "Sign out"),
                    onClick: V,
                    danger: true,
                  },
                ]}
              />
            </div>
          </header>
          <PlanBanner />
          <main className="mx-auto max-w-6xl px-4 pb-40 pt-6 sm:px-6 lg:pb-28 lg:pt-8 print:max-w-none print:p-0">
            <Suspense key={Q.slug}>
              {i.billing?.fresh && z === "/dashboard" && <AlertsBanner />}
              {children}
            </Suspense>
          </main>
        </div>
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
          {[
            Le[0].links[0],
            Le[0].links[1],
            Le[1].links[0],
            {
              ...Le[1].links.find((ne) => ne.href === "/dashboard/qr"),
              label: r("الرابط", "Link"),
            },
          ].map((ne) => (
            <Link
              key={ne.href}
              href={ne.href}
              aria-current={Ge(ne) ? "page" : undefined}
              className={cx(
                "relative flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-xs font-semibold",
                Ge(ne) ? "text-brand-ink" : "text-muted",
              )}
            >
              <span className={cx("grid h-7 w-12 place-items-center rounded-full", Ge(ne) && "bg-brand-soft")}>
                <ne.icon size={21} />
              </span>
              {ne.href.endsWith("items") ? r("الأصناف", "Items") : ne.label}
              {!!ne.count && (
                <span className="num absolute start-1/2 top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-alert-solid px-1 text-[.7rem] font-bold text-on-alert">
                  {ne.count}
                </span>
              )}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => w(true)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold text-muted"
          >
            <span className="grid h-7 place-items-center">
              <MenuIcon size={21} />
            </span>
            {r("الكل", "All")}
          </button>
        </nav>
        <Sheet open={v} onClose={() => w(false)} title={K} closeLabel={r("إغلاق", "Close")}>
          <div className="space-y-5 p-4">
            {Le.map((ne, Y) => (
              <section key={Y}>
                {ne.title && <h3 className="mb-2 text-sm font-semibold text-muted">{ne.title}</h3>}
                <div className="grid grid-cols-3 gap-2">
                  {ne.links.map((Me) => (
                    <Link
                      key={Me.href}
                      href={Me.href}
                      className={cx(
                        "relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-xs font-semibold leading-5",
                        Ge(Me) ? "border-brand bg-brand-soft text-brand-ink" : "border-line",
                      )}
                    >
                      <Me.icon size={23} className="text-brand-ink" />
                      {Me.label}
                      {Me.feature && !planHas(Q.plan, Me.feature) && (
                        <LockIcon size={13} className="absolute end-2 top-2 text-muted" />
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            ))}
            <div className="grid grid-cols-2 gap-2 border-t border-line pt-4">
              <a
                href={`/menu/${Q.slug}`}
                target="_blank"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-on-brand"
              >
                <ExternalLinkIcon size={17} /> {r("شوف المنيو", "View menu")}
              </a>
              <Button
                variant="outline"
                className={cx(se && "hidden")}
                onClick={() => {
                  (w(false), S(true));
                }}
              >
                <CrownIcon size={18} /> {r("الباقات", "Plans")}
              </Button>
            </div>
          </div>
        </Sheet>
        <SearchSheet open={b} onClose={() => x(false)} />
        {de.length > 0 && (
          <section
            role="alert"
            aria-label={r("طلبات جديدة", "New orders")}
            className="fixed inset-x-4 top-[4.5rem] z-40 animate-[rise_.3s_ease-out] overflow-hidden rounded-2xl border-2 border-alert-solid bg-surface shadow-float sm:start-auto sm:end-6 sm:w-96 print:hidden"
          >
            <div className="flex items-center gap-2 bg-alert-soft py-1 pe-1 ps-4 text-alert">
              <BellRingIcon size={19} className="shrink-0" />
              <p className="flex-1 font-bold">
                {de.length === 1
                  ? r("وصل طلب جديد", "New order")
                  : r(`وصل ${de.length} طلبات جديدة`, `${de.length} new orders`)}
              </p>
              <Button variant="ghost" className="px-3 text-alert" onClick={() => markSeen(...de.map((ne) => ne.id))}>
                {r("وقّف الرنّة", "Stop ringing")}
              </Button>
            </div>
            <ul className="max-h-[45dvh] divide-y divide-line overflow-y-auto">
              {de.slice(0, 5).map((ne) => (
                <li key={ne.id}>
                  <Link
                    href={`/dashboard/orders?open=${ne.id}`}
                    onClick={() => markSeen(ne.id)}
                    className="block px-4 py-3 hover:bg-surface-2"
                  >
                    <span className="flex items-center gap-2.5">
                      <span dir="ltr" className="num text-lg font-bold">
                        {orderNo(ne.no)}
                      </span>
                      <TypeBadge order={ne} lang={a} />
                      <Money v={ne.totals.total} c={ne.currency} lang={a} className="ms-auto font-bold" />
                    </span>
                    <span className="mt-1 block truncate text-sm text-muted">
                      {[ne.customer.name, ...ne.lines.map((Y) => `${Y.qty}× ${Y.name[a]}`)].filter(Boolean).join(" · ")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <PlansSheet open={y} onClose={() => S(false)} />
        <ConfirmSheet
          open={k !== null}
          title={r("في تغييرات غير محفوظة", "Unsaved changes")}
          text={r("لو طلعت من الصفحة هلق، بتروح تعديلاتك.", "If you leave now, your changes will be lost.")}
          action={r("اطلع بدون حفظ", "Leave without saving")}
          onClose={() => I(null)}
          onConfirm={() => {
            unsaved.current = false;
            let ne = k;
            (I(null), E.push(ne));
          }}
        />
        {m && (
          <div
            key={m.key}
            role={m.bad ? "alert" : "status"}
            className={
              "fixed inset-x-4 bottom-24 z-50 mx-auto flex w-fit max-w-md animate-[rise_.2s_ease-out] items-center gap-3 rounded-2xl bg-ink py-2 pe-3 ps-4 text-sm font-semibold leading-6 text-bg shadow-float lg:bottom-8 [body:has([data-savebar])_&]:bottom-44 lg:[body:has([data-savebar])_&]:bottom-28"
            }
          >
            {m.bad ? (
              <CircleExclamationPointIcon size={19} className="shrink-0" />
            ) : (
              <CheckIcon size={19} className="shrink-0" />
            )}
            <span className="py-1.5">{m.text}</span>
            {m.undo && (
              <button
                type="button"
                onClick={() => {
                  (m.undo(), p(null));
                }}
                className="flex min-h-11 items-center gap-1.5 rounded-xl bg-bg/15 px-4 font-bold"
              >
                <Undo2Icon size={16} className="ltr:-scale-x-100" /> {r("تراجع", "Undo")}
              </button>
            )}
          </div>
        )}
      </div>
    </DashContext>
  );
}

export function PlanBanner() {
  let { db, tx } = useDash(),
    [a, n] = useState(false),
    r = db.billing?.branches ?? [];
  if (r.length < 2) return null;
  let o = r.find((i) => i.slug === db.restaurant.slug);
  return (
    <div className="border-b border-line bg-surface print:hidden">
      <div className="mx-auto flex max-w-6xl px-4 py-2 sm:px-6">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => n(true)}
          className="flex min-h-12 min-w-0 max-w-full items-center gap-3 rounded-xl border border-line px-3.5 text-start hover:border-brand hover:bg-brand-soft max-sm:w-full"
        >
          <StoreIcon size={20} className="shrink-0 text-brand-ink" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-muted">{tx("إنت بفرع", "You're in")}</span>
            <span className="block truncate font-bold leading-5">{(o && branchLabel(o, tx)) ?? ""}</span>
          </span>
          <span className="num shrink-0 rounded-lg bg-surface-2 px-2 py-1 text-xs font-semibold text-muted">
            {tx(branchCount(r.length).ar, branchCount(r.length).en)}
          </span>
          <ChevronDownIcon size={18} className="shrink-0 text-muted" />
        </button>
      </div>
      {a && <BranchSwitcher onClose={() => n(false)} />}
    </div>
  );
}

export const branchLabel = (e, t) => t(branchName(e, "ar"), branchName(e, "en"));

export function BranchSwitcher({ onClose }) {
  let { db, tx, now } = useDash(),
    r = useEnterBranch(),
    [o, i] = useState(""),
    [l, u] = useState(null),
    c = db.billing.branches,
    f = c.filter((m) => m.name.toLowerCase().includes(o.trim().toLowerCase()));
  return (
    <Sheet
      open
      onClose={onClose}
      title={c[0].brand}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <Link
          href="/dashboard/branches"
          onClick={onClose}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-soft font-semibold text-brand-ink"
        >
          <SettingsIcon size={18} /> {tx("إدارة الفروع والأسماء", "Manage branches and names")}
        </Link>
      }
    >
      <div className="p-4">
        {c.length > 6 && (
          <input
            type="search"
            value={o}
            onChange={(m) => i(m.target.value)}
            placeholder={tx("دوّر على فرع", "Find a branch")}
            aria-label={tx("دوّر على فرع", "Find a branch")}
            className="mb-3 min-h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-base focus:border-brand focus:outline-none"
          />
        )}
        <ul className="space-y-1.5">
          {f.map((m) => {
            let p = m.slug === db.restaurant.slug,
              y = renewalState(m.renews, now) === "off";
            return (
              <li key={m.slug}>
                <button
                  type="button"
                  aria-current={p || undefined}
                  disabled={y || l !== null}
                  onClick={async () => {
                    if (p) return onClose();
                    (u(m.slug), await r(m.slug), u(null), onClose());
                  }}
                  className={cx(
                    "flex min-h-14 w-full items-center gap-3 rounded-xl border px-3.5 text-start",
                    p ? "border-brand bg-brand-soft" : "border-line enabled:hover:bg-surface-2 disabled:opacity-60",
                  )}
                >
                  <StoreIcon size={19} className={p ? "text-brand-ink" : "text-muted"} />
                  <span className="min-w-0 flex-1 truncate font-semibold">{branchLabel(m, tx)}</span>
                  {y ? (
                    <span className="text-xs font-semibold text-danger">{tx("موقوف", "Stopped")}</span>
                  ) : p ? (
                    <CheckIcon size={19} strokeWidth={3} className="text-brand-ink" />
                  ) : (
                    l === m.slug && (
                      <span className="size-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                    )
                  )}
                </button>
              </li>
            );
          })}
        </ul>
        {!f.length && (
          <p className="py-6 text-center text-sm text-muted">{tx("ما في فرع بهالاسم", "No branch with that name")}</p>
        )}
      </div>
    </Sheet>
  );
}

export function AlertsBanner() {
  let { db, tx, toast } = useDash(),
    [n, r] = useState(false),
    o = "inline-flex min-h-11 items-center rounded-xl bg-surface px-4 text-sm font-semibold text-brand-ink";
  return (
    <section role="status" className="mb-5 rounded-2xl bg-brand-soft p-4 sm:p-5">
      <h2 className="text-lg font-bold text-brand-ink">{tx("هالفرع جاهز تقريباً", "This branch is almost ready")}</h2>
      <p className="mt-1 leading-7">
        {tx(
          "كل شي منسوخ وجاهز، ولسا الزباين ما بيشوفوه. راجع هدول وبعدها افتحه:",
          "Everything is copied and ready, and customers can't see it yet. Check these, then open it:",
        )}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/dashboard/settings?tab=general" className={o}>
          {tx("العنوان والموقع", "Address & location")}
        </Link>
        <Link href="/dashboard/settings?tab=hours" className={o}>
          {tx("ساعات العمل", "Opening hours")}
        </Link>
        <Link href="/dashboard/settings?tab=orders" className={o}>
          {tx("التوصيل والطاولات", "Delivery & tables")}
        </Link>
        <Link href="/dashboard/cashiers" className={o}>
          {tx("الكاشير", "Cashiers")}
        </Link>
        <Button
          busy={n}
          onClick={async () => {
            r(true);
            let i = await account.launchBranch(db.restaurant.slug);
            (r(false),
              toast(
                i.ok
                  ? tx("الفرع صار ظاهر للزباين", "The branch is now visible to customers")
                  : tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
                {
                  bad: !i.ok,
                },
              ));
          }}
        >
          {tx("افتحه للزباين", "Open it to customers")}
        </Button>
      </div>
    </section>
  );
}

export function NavGroup({ name, items, tx }) {
  let [n, r] = useState(false),
    o = useRef(null);
  useEffect(() => {
    if (!n) return;
    let l = (u) => (u instanceof KeyboardEvent ? u.key === "Escape" : !o.current?.contains(u.target)) && r(false);
    return (
      document.addEventListener("pointerdown", l),
      document.addEventListener("keydown", l),
      () => {
        (document.removeEventListener("pointerdown", l), document.removeEventListener("keydown", l));
      }
    );
  }, [n]);
  let i = (l) =>
    cx(
      "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start text-sm font-semibold hover:bg-surface-2",
      l && "text-danger",
    );
  return (
    <div ref={o} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={n}
        aria-label={tx("حسابي", "My account")}
        onClick={() => r(!n)}
        className="flex h-11 items-center gap-1.5 rounded-xl ps-1 pe-1.5 hover:bg-surface-2"
      >
        <span className="grid size-9 place-items-center rounded-full bg-brand font-bold text-on-brand">
          {[...name.trim()][0]}
        </span>
        <ChevronDownIcon size={16} className="text-muted max-sm:hidden" />
      </button>
      {n && (
        <div
          role="menu"
          className="absolute end-0 top-12 z-40 w-60 animate-[rise_.15s_ease-out] rounded-2xl border border-line bg-surface p-2 shadow-float"
        >
          <p className="truncate px-3 py-2 text-sm text-muted">{name}</p>
          {items.map((l) =>
            l.href ? (
              <Link key={l.label} role="menuitem" href={l.href} onClick={() => r(false)} className={i()}>
                <l.icon size={18} /> {l.label}
              </Link>
            ) : (
              <button
                key={l.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  (r(false), l.onClick());
                }}
                className={i(l.danger)}
              >
                <l.icon size={18} /> {l.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}

export function PlansOpener({ onOpen }) {
  let t = useSearchParams().has("plans");
  return (
    useEffect(() => {
      t && onOpen();
    }, [t]),
    null
  );
}

export function PlansSheet({ open, onClose }) {
  let { db, toast } = useDash(),
    [r] = useStaffLanguage("staff"),
    o = staffText(r),
    i = db.restaurant,
    l = db.billing?.request ?? undefined,
    u = async (c) => {
      let f = await account.requestPlan(c);
      toast(
        f.ok
          ? o("وصلنا طلبك، ومنتواصل معك لنفعّلها", "Request received. We'll contact you to activate it")
          : o("ما قدرنا نبعت الطلب، جرّب من جديد", "We couldn't send the request, try again"),
        {
          bad: !f.ok,
        },
      );
    };
  return (
    <Sheet open={open} onClose={onClose} title={o("الباقات", "Plans")} closeLabel={o("إغلاق", "Close")} variant="wide">
      <div className="space-y-4 p-5">
        {l ? (
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
            <p className="min-w-0 flex-1 leading-7">
              <b>{o(`طلبت الباقة ${PLANS[l].name.ar}.`, `You asked for ${PLANS[l].name.en}.`)}</b>{" "}
              {o("بتتفعّل أول ما نأكد الدفع معك.", "It switches on once we confirm payment with you.")}
            </p>
            <a
              href={whatsappLink(
                ZAYTOON.phone,
                o(
                  `مرحباً، طلبت الباقة ${PLANS[l].name.ar} لمطعم ${i.name.ar || i.name.en} (${i.slug})`,
                  `Hi, I asked for the ${PLANS[l].name.en} plan for ${i.name.en || i.name.ar} (${i.slug})`,
                ),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-on-brand"
            >
              {o("كمّل معنا واتساب", "Continue on WhatsApp")}
            </a>
            <Button variant="ghost" onClick={() => u(i.plan)}>
              {o("ألغي الطلب", "Cancel request")}
            </Button>
          </div>
        ) : (
          <p className="leading-7 text-muted">
            {o(
              "اختر الباقة، ومنتواصل معك للدفع والتفعيل. بياناتك بتضل محفوظة حتى لو نزّلتها.",
              "Choose a plan and we'll contact you to pay and activate it. Your data is kept even if you move down.",
            )}
          </p>
        )}
        <PlanCards lang={r} tx={o} current={i.plan} request={l} onPick={u} country={homeCountry(i).id} />
        <PlanNote lang={r} tx={o} />
        <PlanTable lang={r} tx={o} />
      </div>
    </Sheet>
  );
}
