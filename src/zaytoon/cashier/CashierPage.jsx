"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession, useStaffLanguage } from "../ui/preferences";
import { staffActions, useNow, useStaffOnline, useStaffStatus, useStaffTexts } from "../data/hooks";
import {
  FilterChip,
  NEXT_STATUS,
  STATUS_LOOKS,
  StatusBadge,
  TypeBadge,
  WhenText,
  staffText,
  statusNames,
} from "../ui/orderStatus";
import { account } from "../data/account";
import { NoRestaurant } from "../dashboard/SearchSheet";
import { planHas } from "../lib/plans";
import { Button, EmptyState, IconButton, Money, Sheet, ThemeToggle, cx } from "../ui/basics";
import {
  BellIcon,
  BellOffIcon,
  CalendarClockIcon,
  ChartNoAxesColumnIcon,
  ChevronDownIcon,
  CircleOffIcon,
  CirclePauseIcon,
  GlobeIcon,
  LockIcon,
  LogOutIcon,
  MaximizeIcon,
  MenuIcon,
  PlusIcon,
  SearchIcon,
  Undo2Icon,
  WifiOffIcon,
} from "../ui/icons";
import { useOrderSound, useUnseenOrders } from "../staff/sounds";
import { businessDate, dayWindow, openReason } from "../lib/time";
import { UNDO_WINDOW, orderAlerts } from "../lib/orders";
import { isWaiting, schedulingOn } from "../lib/schedule";
import { latinDigits } from "../lib/phone";
import { DaySummary, dayTotals } from "./DaySummary";
import { OrderCard } from "./OrderCard";
import { TYPE_NAMES, clockTime, orderNo, shortDate } from "../lib/orderTexts";
import { activeTypes, typePausedUntil } from "../lib/payment";
import { LeafMark, PlaceLogo } from "../ui/Logo";
import { TYPE_ICONS } from "../ui/orderParts";
import { OrderSheet } from "../staff/OrderSheet";
import { NewOrderSheet } from "./NewOrder";
import { PauseSheet } from "./PauseSheet";
import { ItemsSheet } from "./ItemsSheet";

export function useWakeLock(e) {
  let [a, t] = useState(true);
  return (
    useEffect(() => {
      let r = () => t(navigator.onLine);
      return (
        r(),
        addEventListener("online", r),
        addEventListener("offline", r),
        () => {
          (removeEventListener("online", r), removeEventListener("offline", r));
        }
      );
    }, []),
    a && !e
  );
}

export const BOARD_COLUMNS = ["new", "preparing", "ready"];

export function CashierPage() {
  return (
    <Suspense fallback={<BoardSkeleton />}>
      <CashierEntry />
    </Suspense>
  );
}

export function CashierEntry() {
  let [e] = useSession(),
    a = useStaffTexts(),
    t = useStaffStatus(),
    [r] = useStaffLanguage("staff"),
    n = staffText(r),
    o = useRouter();
  useEffect(() => {
    t === "auth" && o.replace("/login");
  }, [t, o]);
  let l = async () => {
    (await account.signOut(), o.replace("/login"));
  };
  return t === "suspended" ? (
    <NoRestaurant tx={n} onLogout={l} />
  ) : !a || !e || e.role === "admin" ? (
    <BoardSkeleton />
  ) : planHas(a.restaurant.plan, "cashiers") ? (
    <CashierBoard db={a} session={e} onLogout={l} />
  ) : (
    <EmptyState
      art={
        <span className="grid size-28 place-items-center rounded-full bg-brand-soft text-brand-ink">
          <LockIcon size={40} />
        </span>
      }
      title={n("شاشة الكاشير ضمن الباقة الفضية", "The cashier screen is on the Silver plan")}
      text={
        planHas(a.restaurant.plan, "orders")
          ? n(
              "بباقتك الحالية الطلبات بتوصل على واتساب المطعم. مع الفضية بتوصل هون مباشرة مع تنبيه صوتي.",
              "On your plan orders arrive on WhatsApp. With Silver they land here, with a sound alert.",
            )
          : n(
              "بباقتك الحالية المنيو للتصفح بس. مع الفضية زباينك بيطلبوا، والطلب بيوصل هون مباشرة مع تنبيه صوتي.",
              "On your plan the menu is browse-only. With Silver customers order and it lands here, with a sound alert.",
            )
      }
    >
      {e.role === "owner" && (
        <Link
          href="/dashboard?plans=1"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 font-semibold text-on-brand"
        >
          {n("شوف الباقات", "See plans")}
        </Link>
      )}
    </EmptyState>
  );
}

export function CashierBoard({ db, session, onLogout }) {
  let r = useWakeLock(!useStaffOnline()),
    n = useRef(db);
  r && (n.current = db);
  let o = r ? db : n.current,
    [l, i] = useStaffLanguage("staff"),
    s = staffText(l),
    f = useNow(1e4),
    m = o.restaurant,
    h = useOrderSound(m.alerts),
    b = openReason(m, f, o.demo.open),
    x = businessDate(m, f),
    C = dayWindow(m, x),
    I = orderAlerts(o, f),
    E = I.filter((R) => isWaiting(R, m, f)).sort((R, pa) => R.scheduledFor - pa.scheduledFor),
    S = I.filter((R) => !E.includes(R)),
    { unseen, markSeen } = useUnseenOrders(
      S.filter((R) => R.status === "new").map((R) => R.id),
      h.play,
      m.alerts.repeatSound,
    ),
    v = useUnseenOrders(
      E.map((R) => R.id),
      h.play,
      false,
      "zaytoon-cashier-seen-scheduled",
    ),
    N = S.filter((R) => R.status === "new").length;
  useEffect(() => {
    document.title = N ? `(${N}) الكاشير · زيتون` : "الكاشير · زيتون";
  }, [N]);
  let [U, B] = useState("new"),
    [z, te] = useState(null),
    [Q, de] = useState(""),
    [xe, ya] = useState(null),
    [Xe, ce] = useState(null),
    [Pe, ge] = useState(false),
    [Ee, Me] = useState(null),
    X = {
      kind: session.role === "owner" ? "owner" : "cashier",
      name: session.name,
      id: session.id,
    },
    P = statusNames(s),
    oe = useRef(true);
  (useEffect(() => {
    (oe.current && !r && h.play("offline"), (oe.current = r));
  }, [r, h]),
    useEffect(() => {
      if (!Ee) return;
      let R = setTimeout(() => Me(null), UNDO_WINDOW);
      return () => clearTimeout(R);
    }, [Ee]));
  let Qe = useCallback(
      (R, pa) => {
        let Js = staffActions.setStatus(R.id, pa);
        (markSeen(R.id),
          ya(null),
          Js.ok &&
            Me({
              id: R.id,
              no: R.no,
              to: pa,
              key: Date.now(),
            }));
      },
      [markSeen],
    ),
    Z = latinDigits(Q.trim().toLowerCase()).replace(/^#?0*(?=\d)/, ""),
    ve = (R) =>
      (!z || R.type === z) &&
      (!Z ||
        String(R.no) === Z ||
        R.customer.name.toLowerCase().includes(Z) ||
        (Z.length > 2 && R.customer.phone.includes(Z))),
    ie = S.filter(ve),
    M = (R) => ie.filter((pa) => pa.status === R).sort((pa, Js) => pa.createdAt - Js.createdAt),
    Br = ie.filter((R) => R.status === "completed" || R.status === "cancelled").sort((R, pa) => pa.no - R.no),
    mn = (R) => S.filter((pa) => pa.status === R).length,
    br = dayTotals(
      I.filter((R) => R.businessDate === x),
      m.currency,
    ),
    tr = I.find((R) => R.id === xe) ?? null,
    Ys = (R) => (
      <OrderCard
        key={R.id}
        order={R}
        r={m}
        now={f}
        late={m.alerts.lateMinutes}
        lang={l}
        tx={s}
        unseen={unseen.has(R.id)}
        disabled={!r}
        onOpen={() => {
          (markSeen(R.id), ya(R.id));
        }}
        onNext={() => Qe(R, NEXT_STATUS[R.status])}
      />
    ),
    Zs = (R) => (
      <button
        key={R.id}
        type="button"
        onClick={() => ya(R.id)}
        className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2 text-start hover:bg-surface-2"
      >
        <span dir="ltr" className="num font-bold">
          {orderNo(R.no)}
        </span>
        <TypeBadge order={R} lang={l} />
        <StatusBadge order={R} r={m} now={f} tx={s} className="ms-auto" />
        <Money
          v={R.totals.total}
          c={R.currency}
          lang={l}
          className={cx("font-bold", R.status === "cancelled" && "line-through opacity-60")}
        />
      </button>
    ),
    le = (R) => (
      <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm leading-6 text-muted">
        {Z || z
          ? s("ما في طلبات بهالفلتر", "Nothing matches this filter")
          : R === "new"
            ? s("ما في طلبات جديدة. أول ما يوصل طلب بيطلع هون لحاله", "No new orders. They appear here on their own")
            : R === "preparing"
              ? s("المطبخ فاضي هلق", "Nothing in the kitchen")
              : s("ما في طلبات جاهزة", "Nothing waiting to go out")}
      </p>
    ),
    ni = activeTypes(m).filter((R) => typePausedUntil(m, R, f)),
    Qo = [
      {
        id: "types",
        icon: CirclePauseIcon,
        label: s("إيقاف مؤقت", "Pause"),
      },
      {
        id: "stock",
        icon: CircleOffIcon,
        label: s("نفد صنف", "Sold out"),
      },
      {
        id: "summary",
        icon: ChartNoAxesColumnIcon,
        label: s("ملخص اليوم", "Day summary"),
      },
    ];
  return b === "closed" && !I.length ? (
    <div className="mx-auto max-w-lg p-5">
      <header className="mb-6 flex items-center justify-between">
        <LeafMark className="h-10 w-auto text-brand" />
        <span className="flex items-center gap-1">
          <ThemeToggle lang={l} />
          <Button variant="ghost" className="text-danger" onClick={onLogout}>
            <LogOutIcon size={18} /> {s("خروج", "Sign out")}
          </Button>
        </span>
      </header>
      <h1 className="text-2xl font-bold">{s("انتهى يوم العمل", "The business day is over")}</h1>
      <p className="mb-6 mt-2 leading-7 text-muted">
        {s(
          `يعطيك العافية ${session.name}. هاد ملخص ${shortDate(x, l)}، والشاشة بتفتح لحالها مع أول شفت.`,
          `Thanks ${session.name}. Here is ${shortDate(x, l)}. This screen reopens with the next shift.`,
        )}
      </p>
      <DaySummary orders={o.orders.filter((R) => R.businessDate === x)} currency={m.currency} lang={l} tx={s} />
    </div>
  ) : (
    <div className="flex h-dvh flex-col">
      {!r && (
        <p
          role="alert"
          className="flex items-center justify-center gap-2 bg-danger px-4 py-2.5 text-center text-sm font-bold text-surface"
        >
          <WifiOffIcon size={18} className="shrink-0" />{" "}
          {s(
            "ما في اتصال. الطلبات الجديدة رح تظهر أول ما يرجع النت",
            "Offline. New orders will appear once you reconnect",
          )}
        </p>
      )}
      {b !== "open" && (
        <p role="status" className="bg-alert-soft px-4 py-2 text-center text-sm font-semibold text-alert">
          {b === "closed"
            ? s(
                "انتهى يوم العمل. خلّص الطلبات الباقية، وبعدها الشاشة بتسكّر لحالها",
                "The day is over. Finish the remaining orders and this screen will close",
              )
            : b === "grace"
              ? s(
                  "خلص آخر شفت. كمّل الطلبات الجارية قبل ما يتسكّر اليوم",
                  "Last shift ended. Finish open orders before the day closes",
                )
              : s("المطعم مغلق هلق، والمنيو للتصفح بس", "Closed right now, the menu is browse-only")}
        </p>
      )}
      {ni.length > 0 && (
        <button
          type="button"
          onClick={() => ce("types")}
          className="flex min-h-11 items-center justify-center gap-2 bg-alert-soft px-4 text-sm font-semibold text-alert"
        >
          <CirclePauseIcon size={18} className="shrink-0" />{" "}
          {ni
            .map(
              (R) =>
                `${TYPE_NAMES[R][l]} ${s("موقوف لحد", "paused until")} ${clockTime(typePausedUntil(m, R, f), m.timezone, l)}`,
            )
            .join(" · ")}
        </button>
      )}
      <header className="flex items-center gap-2 border-b border-line bg-surface px-3 py-2 sm:px-4">
        <PlaceLogo photo={m.logo} name={m.name[l] || m.name.ar || m.name.en} className="size-10 shrink-0 rounded-xl" />
        <div className="min-w-0 leading-tight">
          <h1 className="truncate font-bold">{m.name[l] || m.name.ar || m.name.en}</h1>
          <p className="num truncate text-xs text-muted">
            <span className="max-sm:hidden">{shortDate(x, l)}</span>
            {C && (
              <span className="hidden lg:inline">
                {" · "}
                {clockTime(C.start, m.timezone, l)}
                {" – "}
                {clockTime(C.end, m.timezone, l)}
              </span>
            )}
            <span className="max-sm:hidden">{" · "}</span>
            {session.name}
          </p>
        </div>
        <div className="ms-auto flex items-center gap-1.5">
          <Button
            variant="ghost"
            onClick={h.toggle}
            aria-pressed={h.on}
            className={cx("px-3", !h.on && "bg-alert-soft text-alert")}
          >
            {h.on ? <BellIcon size={19} /> : <BellOffIcon size={19} />}
            <span className={cx(h.on ? "sr-only" : "max-sm:sr-only", "whitespace-nowrap")}>
              {h.on
                ? s("الصوت شغّال", "Sound on")
                : h.waiting
                  ? s("اضغط لتشغيل الصوت", "Tap to start sound")
                  : s("تفعيل الصوت", "Enable sound")}
            </span>
          </Button>
          {Qo.map((R) => (
            <Button key={R.id} variant="ghost" className="px-3 max-xl:hidden" onClick={() => ce(R.id)}>
              <R.icon size={18} /> {R.label}
            </Button>
          ))}
          <Button onClick={() => ce("manual")} disabled={!r || b !== "open"} className="px-3">
            <PlusIcon size={19} />
            <span className="hidden whitespace-nowrap sm:inline">{s("طلب جديد", "New order")}</span>
            <span className="sr-only sm:hidden">{s("طلب جديد", "New order")}</span>
          </Button>
          <IconButton label={s("المزيد", "More")} onClick={() => ce("menu")}>
            <MenuIcon size={21} />
          </IconButton>
        </div>
      </header>
      {!h.on && (
        <button
          type="button"
          onClick={h.toggle}
          className="flex min-h-12 items-center justify-center gap-2 bg-alert-soft px-4 text-sm font-bold text-alert sm:hidden"
        >
          <BellOffIcon size={18} /> {s("الصوت مطفي. اضغط لتسمع الطلبات", "Sound is off. Tap to hear orders")}
        </button>
      )}
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2 sm:gap-2 sm:px-4">
        <label className="relative min-w-0 flex-1 md:max-w-64">
          <SearchIcon size={17} className="absolute start-3 top-3.5 text-muted" />
          <input
            type="search"
            value={Q}
            onChange={(R) => de(R.target.value)}
            placeholder={s("رقم، اسم أو جوال", "Number, name or phone")}
            aria-label={s("بحث بالطلبات", "Search orders")}
            className="h-11 w-full rounded-xl border border-line bg-surface pe-3 ps-9 text-sm focus:border-brand focus:outline-none"
          />
        </label>
        <div className="flex gap-1.5">
          {["dine_in", "delivery", "pickup"]
            .filter((R) => m.orderTypes[R] || S.some((pa) => pa.type === R))
            .map((R) => {
              let Pa = TYPE_ICONS[R];
              return (
                <FilterChip
                  key={R}
                  on={z === R}
                  onClick={() => te(z === R ? null : R)}
                  aria-label={TYPE_NAMES[R][l]}
                  className="border border-line px-2.5 max-sm:min-w-11 max-sm:justify-center sm:px-3"
                >
                  <Pa size={17} />
                  <span className="hidden lg:inline">{TYPE_NAMES[R][l]}</span>
                </FilterChip>
              );
            })}
        </div>
        {(schedulingOn(m) || E.length > 0) && (
          <Button
            variant="outline"
            onClick={() => {
              (v.markSeen(...E.map((R) => R.id)), ce("scheduled"));
            }}
            className={cx("px-2.5 sm:px-3", v.unseen.size > 0 && "border-alert-solid bg-alert-soft text-alert")}
          >
            <CalendarClockIcon size={18} /> <span className="max-sm:sr-only">{s("مجدولة", "Scheduled")}</span>{" "}
            <span className="num">{E.length}</span>
          </Button>
        )}
        <p className="ms-auto hidden items-baseline gap-2 text-sm text-muted sm:flex">
          {s("مبيعات اليوم", "Today's sales")}{" "}
          <Money v={br.sales} c={m.currency} lang={l} className="text-lg font-bold text-ink" />
        </p>
      </div>
      <div role="tablist" className="grid grid-cols-4 border-b border-line bg-surface px-1.5 md:hidden">
        {[...BOARD_COLUMNS, "completed"].map((R) => (
          <button
            key={R}
            type="button"
            role="tab"
            aria-selected={U === R}
            onClick={() => B(R)}
            className={cx(
              "flex min-h-15 flex-col items-center justify-center gap-1 border-b-[3px] text-xs font-semibold",
              U === R ? "border-brand text-ink" : "border-transparent text-muted",
            )}
          >
            <span
              className={cx(
                "num grid h-6 min-w-8 place-items-center rounded-full px-2 text-sm font-bold",
                mn(R) ? STATUS_LOOKS[R].solid : "bg-surface-2 text-muted",
              )}
            >
              {mn(R)}
            </span>
            {P[R]}
          </button>
        ))}
      </div>
      <main className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3 pb-24 md:hidden">
        {U === "completed" ? (
          Br.length ? (
            Br.map(Zs)
          ) : (
            <p className="py-10 text-center text-sm text-muted">
              {s("ما في طلبات مكتملة بعد", "Nothing completed yet")}
            </p>
          )
        ) : M(U).length ? (
          M(U).map(Ys)
        ) : (
          le(U)
        )}
      </main>
      <main className="hidden min-h-0 flex-1 grid-cols-3 gap-3 p-3 md:grid lg:gap-4 lg:p-4">
        {BOARD_COLUMNS.map((R) => (
          <section key={R} aria-label={P[R]} className="flex min-h-0 flex-col rounded-2xl bg-surface-2">
            <h2 className="flex items-center gap-2.5 px-4 py-3 font-bold">
              <span
                className={cx(
                  "num grid h-7 min-w-7 place-items-center rounded-full px-2 text-sm",
                  mn(R) ? STATUS_LOOKS[R].solid : "bg-surface text-muted",
                )}
              >
                {mn(R)}
              </span>
              {P[R]}
            </h2>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-3">
              {M(R).length ? M(R).map(Ys) : le(R)}
            </div>
          </section>
        ))}
      </main>
      <section className="hidden shrink-0 border-t border-line bg-surface md:block">
        <button
          type="button"
          aria-expanded={Pe}
          onClick={() => ge(!Pe)}
          className="flex min-h-12 w-full items-center gap-2 px-5 font-semibold"
        >
          {P.completed} <span className="num text-muted">{mn("completed")}</span>
          {mn("cancelled") > 0 && (
            <span className="text-sm text-danger">
              {"· "}
              {P.cancelled} <span className="num">{mn("cancelled")}</span>
            </span>
          )}
          <ChevronDownIcon size={19} className={cx("ms-auto transition", !Pe && "rotate-180")} />
        </button>
        {Pe && <div className="grid max-h-64 gap-2 overflow-y-auto p-4 pt-0 lg:grid-cols-2">{Br.map(Zs)}</div>}
      </section>
      {Ee && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md animate-[rise_.2s_ease-out] overflow-hidden rounded-2xl bg-ink text-bg shadow-float md:bottom-16"
        >
          <div className="flex items-center gap-3 py-2 pe-2 ps-5">
            <p className="flex-1 text-sm font-semibold">
              <bdi className="num">{orderNo(Ee.no)}</bdi> {s("صار", "is now")} {P[Ee.to]}
            </p>
            <button
              type="button"
              disabled={!r}
              onClick={() => {
                (staffActions.undoStatus(Ee.id), Me(null));
              }}
              className="flex min-h-12 items-center gap-2 rounded-xl bg-bg/15 px-5 font-bold"
            >
              <Undo2Icon size={18} className="ltr:-scale-x-100" /> {s("تراجع", "Undo")}
            </button>
          </div>
          <div
            key={Ee.key}
            className="h-1 origin-[right] bg-alert-solid ltr:origin-[left]"
            style={{
              animation: `drain ${UNDO_WINDOW}ms linear forwards`,
            }}
          />
        </div>
      )}
      <OrderSheet order={tr} r={m} lang={l} tx={s} disabled={!r} onClose={() => ya(null)} onStatus={Qe} />
      {Xe === "manual" && (
        <NewOrderSheet
          db={o}
          now={f}
          lang={l}
          tx={s}
          by={X}
          onClose={() => ce(null)}
          onCreated={(R) => {
            isWaiting(R, m, Date.now()) ? (v.markSeen(R.id), ce("scheduled")) : (markSeen(R.id), ce(null), B("new"));
          }}
        />
      )}
      {Xe === "types" && <PauseSheet db={o} now={f} lang={l} tx={s} by={X} disabled={!r} onClose={() => ce(null)} />}
      {Xe === "stock" && <ItemsSheet db={o} lang={l} tx={s} disabled={!r} onClose={() => ce(null)} />}
      <Sheet
        open={Xe === "scheduled"}
        onClose={() => ce(null)}
        title={s("طلبات مجدولة", "Scheduled orders")}
        closeLabel={s("إغلاق", "Close")}
        variant="side"
      >
        <div className="space-y-3 p-5">
          <p className="text-sm leading-6 text-muted">
            {s(
              `كل طلب بينتقل لعمود «جديد» وبيرن قبل موعده بـ${m.schedule.leadMinutes} دقيقة.`,
              `Each one moves to New and rings ${m.schedule.leadMinutes} minutes before its time.`,
            )}
          </p>
          {!E.length && (
            <p className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
              {s("ما في طلبات مجدولة لليوم", "Nothing scheduled for today")}
            </p>
          )}
          {E.map((R) => (
            <button
              key={R.id}
              type="button"
              onClick={() => {
                (ce(null), ya(R.id));
              }}
              className="block w-full rounded-2xl border border-line p-4 text-start transition hover:bg-surface-2"
            >
              <span className="flex items-center justify-between gap-2">
                <WhenText order={R} r={m} now={f} lang={l} />
                <span dir="ltr" className="num text-lg font-bold">
                  {orderNo(R.no)}
                </span>
              </span>
              <span className="mt-2 flex flex-wrap items-center gap-2">
                <TypeBadge order={R} lang={l} />
                <span className="text-sm text-muted">{R.customer.name}</span>
              </span>
              <span className="mt-2 block text-sm leading-6">
                {R.lines.map((pa) => `${pa.qty}× ${pa.name[l]}`).join(l === "ar" ? "، " : ", ")}
              </span>
            </button>
          ))}
        </div>
      </Sheet>
      <Sheet
        open={Xe === "summary"}
        onClose={() => ce(null)}
        title={s("ملخص اليوم", "Day summary")}
        closeLabel={s("إغلاق", "Close")}
        variant="side"
      >
        <div className="p-5">
          <DaySummary orders={I.filter((R) => R.businessDate === x)} currency={m.currency} lang={l} tx={s} />
        </div>
      </Sheet>
      <Sheet open={Xe === "menu"} onClose={() => ce(null)} title={session.name} closeLabel={s("إغلاق", "Close")}>
        <div className="grid gap-1 p-3">
          {Qo.map((R) => (
            <Button key={R.id} variant="ghost" className="min-h-14 justify-start text-base" onClick={() => ce(R.id)}>
              <R.icon size={20} /> {R.label}
            </Button>
          ))}
          <Button
            variant="ghost"
            className="min-h-14 justify-start text-base"
            onClick={() => {
              (i(l === "ar" ? "en" : "ar"), ce(null));
            }}
          >
            <GlobeIcon size={20} /> {l === "ar" ? "English" : "عربي"}
          </Button>
          <Button
            variant="ghost"
            className="min-h-14 justify-start text-base"
            onClick={() => {
              (ce(null),
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen?.().catch(() => {}));
            }}
          >
            <MaximizeIcon size={20} /> {s("ملء الشاشة", "Full screen")}
          </Button>
          <div className="flex min-h-14 items-center justify-between px-4">
            <span className="font-semibold">{s("الوضع الداكن / الفاتح", "Dark / light mode")}</span>
            <ThemeToggle lang={l} />
          </div>
          <Button variant="ghost" className="min-h-14 justify-start text-base text-danger" onClick={onLogout}>
            <LogOutIcon size={20} /> {s("خروج", "Sign out")}
          </Button>
          <a href="/menu" className="flex min-h-11 items-center justify-center text-sm text-muted">
            {s("الصفحة الرئيسية", "Home")}
          </a>
        </div>
      </Sheet>
    </div>
  );
}

export function BoardSkeleton() {
  return (
    <div className="flex h-dvh flex-col gap-3 p-3" aria-busy="true">
      <div className="skeleton h-14 rounded-2xl" />
      <div className="grid flex-1 gap-3 md:grid-cols-3">
        {[0, 1, 2].map((e) => (
          <div key={e} className={cx("skeleton rounded-2xl", e > 0 && "hidden md:block")} />
        ))}
      </div>
    </div>
  );
}
