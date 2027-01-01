"use client";
import { teamAction, teamData } from "../data/team";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { applyPlanPrices } from "../lib/plans";
import { useStaffLanguage, useTheme } from "../ui/preferences";
import { staffText } from "../ui/orderStatus";
import { account } from "../data/account";
import { siteState } from "../data/setup";
import {
  CheckIcon,
  CircleExclamationPointIcon,
  CoinsIcon,
  CrownIcon,
  GlobeIcon,
  HandCoinsIcon,
  HouseIcon,
  ImagePlusIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  ReceiptTextIcon,
  SettingsIcon,
  SparklesIcon,
  StoreIcon,
  SunIcon,
  UsersRoundIcon,
  WalletIcon,
} from "../ui/icons";
import { IconButton, Sheet, cx } from "../ui/basics";
import { LeafGhost, Wordmark } from "../ui/Logo";
import { RestaurantDetail } from "./RestaurantDetail";
import { Nothing } from "./kit";
import { RestaurantsPage } from "./RestaurantsPage";
import { FinancePage } from "./FinancePage";
import { AiPage } from "./AiPage";
import { PlansPage } from "./PlansPage";
import { TeamPage } from "./TeamPage";
import { RequestsPage } from "./RequestsPage";
import { MovesPage } from "./MovesPage";
import { PaymentsPage } from "./PaymentsPage";
import { OwnersPage } from "./OwnersMoney";
import { WorkPage } from "./WorkPage";
import { AdminHome } from "./OverviewPage";

export function useAdmin() {
  let [e, t] = useState(null),
    [a, n] = useState("loading"),
    r = useCallback((s) => {
      (applyPlanPrices(s.plans), t(s), n("ok"));
    }, []);
  useEffect(() => {
    let s = true,
      l = true,
      i = async () => {
        if (!(document.hidden && !l)) {
          l = false;
          try {
            let f = await teamData();
            if (!s) return;
            if (f.error) return n("auth");
            r(f);
          } catch {
            s && n("offline");
          }
        }
      };
    i();
    let c = setInterval(i, 2e4);
    return (
      document.addEventListener("visibilitychange", i),
      () => {
        ((s = false), clearInterval(c), document.removeEventListener("visibilitychange", i));
      }
    );
  }, [r]);
  let o = useCallback(
    async (s, l = {}) => {
      try {
        let i = await teamAction(s, l);
        if (i.error === "auth") n("auth");
        else if (i.data) r(i.data);
        return i;
      } catch {
        return {
          ok: false,
          error: "network",
        };
      }
    },
    [r],
  );
  return {
    data: e,
    status: a,
    act: o,
  };
}

export function AdminPage() {
  let { data, status, act } = useAdmin(),
    [n, r] = useStaffLanguage("staff"),
    o = useMemo(() => staffText(n), [n]),
    [s, l] = useTheme(),
    i = useRouter(),
    c = useSearchParams(),
    f = c.get("tab") ?? "home",
    m = c.get("r"),
    [p, x] = useState(false),
    [T, E] = useState(null);
  if (
    (useEffect(() => {
      status === "auth" && account.sync().then(() => i.replace("/login"));
    }, [status, i]),
    useEffect(() => {
      if (!T) return;
      let N = setTimeout(() => E(null), 4e3);
      return () => clearTimeout(N);
    }, [T]),
    useEffect(() => {
      (scrollTo(0, 0), x(false));
    }, [f, m]),
    !data || status === "auth")
  )
    return status === "offline" ? (
      <p role="alert" className="p-10 text-center font-semibold">
        {o("ما في اتصال بالسيرفر، منحاول من جديد...", "No connection to the server, retrying...")}
      </p>
    ) : (
      <div className="flex h-dvh gap-4 p-4" aria-busy="true">
        <div className="skeleton hidden w-60 rounded-2xl lg:block" />
        <div className="flex-1 space-y-4">
          <div className="skeleton h-32 rounded-2xl" />
          <div className="skeleton h-96 rounded-2xl" />
        </div>
      </div>
    );
  siteState.url = data.site;
  let v = {
      data: data,
      act: act,
      tx: o,
      lang: n,
      say: (N, P) =>
        E({
          text: N,
          bad: P,
          key: Date.now(),
        }),
      href: (N, P) => `/admin?tab=restaurants&r=${N}${P ? `&part=${P}` : ""}`,
    },
    g = m ? data.restaurants.find((N) => N.slug === m) : undefined,
    y = data.restaurants.reduce((N, P) => N + P.pending, 0),
    S = [
      {
        id: "home",
        icon: HouseIcon,
        label: o("نظرة عامة", "Overview"),
        short: o("الرئيسية", "Home"),
      },
      {
        id: "restaurants",
        icon: StoreIcon,
        label: o("المطاعم", "Restaurants"),
        count: data.restaurants.filter((N) => N.request).length + data.branchRequests.length,
      },
      {
        id: "money",
        icon: WalletIcon,
        label: o("المالية", "Finance"),
      },
      {
        id: "moves",
        sub: true,
        icon: ReceiptTextIcon,
        label: o("المعاملات", "Transactions"),
      },
      {
        id: "payments",
        sub: true,
        icon: HandCoinsIcon,
        label: o("مدفوعات المطاعم", "Restaurant payments"),
        count: y,
      },
      {
        id: "owners",
        sub: true,
        icon: CoinsIcon,
        label: o("مصاريف الملاك", "Owners' expenses"),
      },
      {
        id: "ai",
        icon: SparklesIcon,
        label: o("الذكاء الاصطناعي", "AI"),
        short: o("الذكاء", "AI"),
        count: data.ai.requests.length,
      },
      {
        id: "plans",
        icon: CrownIcon,
        label: o("الباقات", "Plans"),
      },
      {
        id: "work",
        icon: ImagePlusIcon,
        label: o("أعمالنا", "Our work"),
      },
      {
        id: "team",
        icon: UsersRoundIcon,
        label: o("الفريق والسجل", "Team & log"),
        short: o("الفريق", "Team"),
      },
      {
        id: "site",
        icon: SettingsIcon,
        label: o("إعدادات الموقع", "Site settings"),
        short: o("الإعدادات", "Settings"),
      },
    ],
    bar = ["home", "restaurants", "money", "ai"].map((id) => S.find((N) => N.id === id)),
    more = !bar.some((N) => N.id === f),
    w = (
      <>
        <IconButton label={n === "ar" ? "English" : "عربي"} onClick={() => r(n === "ar" ? "en" : "ar")}>
          <GlobeIcon size={20} />
        </IconButton>
        <IconButton label={s === "dark" ? o("الوضع الفاتح", "Light mode") : o("الوضع الداكن", "Dark mode")} onClick={l}>
          {s === "dark" ? <SunIcon size={20} /> : <MoonIcon size={20} />}
        </IconButton>
        <IconButton
          label={o("خروج", "Sign out")}
          onClick={async () => {
            (await account.signOut(), i.replace("/login"));
          }}
        >
          <LogOutIcon size={20} />
        </IconButton>
      </>
    );
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[17rem] shrink-0 flex-col overflow-hidden bg-deep text-white lg:flex">
        <LeafGhost className="-bottom-24 -start-16 h-[30rem] w-auto text-white/[.045]" />
        <div className="relative px-6 pb-7 pt-7">
          <Link href="/admin">
            <Wordmark lang={n} onDark />
          </Link>
          <p className="mt-2 text-sm text-white/70">{o("لوحة فريق زيتون", "Zaytoon team panel")}</p>
        </div>
        <nav className="relative min-h-0 flex-1 space-y-1 overflow-y-auto px-3">
          {S.map((N) => (
            <Link
              key={N.id}
              href={`/admin?tab=${N.id}`}
              aria-current={f === N.id ? "page" : undefined}
              className={cx(
                "flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-[.95rem] font-medium transition",
                N.sub && "ms-6",
                f === N.id ? "bg-white font-semibold text-[#1f3513]" : "text-white/90 hover:bg-white/10",
              )}
            >
              <N.icon size={20} className={cx("shrink-0", f === N.id && "text-[#3b6b1f]")} />
              <span className="flex-1">{N.label}</span>
              {!!N.count && (
                <span className="num grid h-6 min-w-6 place-items-center rounded-full bg-alert-solid px-1.5 text-xs font-bold text-on-alert">
                  {N.count}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="relative border-t border-white/15 p-4">
          <p className="truncate px-2 font-semibold">{data.me.name}</p>
          <p dir="ltr" className="truncate px-2 text-sm text-white/70 rtl:text-right">
            {data.me.email}
          </p>
          <div className={"mt-2 flex [&_button:hover]:bg-white/10"}>{w}</div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between bg-deep px-4 py-3 text-white lg:hidden">
          <Link href="/admin">
            <Wordmark lang={n} onDark />
          </Link>
          <div className={"flex [&_button:hover]:bg-white/10"}>{w}</div>
        </header>
        {status === "offline" && (
          <p role="alert" className="bg-danger px-4 py-2 text-center text-sm font-bold text-surface">
            {o("ما في اتصال. الأرقام من آخر تحديث", "Offline. Showing the last update")}
          </p>
        )}
        <main className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 lg:pb-16 lg:pt-8">
          {f === "restaurants" ? (
            m ? (
              g ? (
                <RestaurantDetail key={g.slug} row={g} part={c.get("part") ?? ""} {...v} />
              ) : (
                <Nothing>{o("ما في مطعم بهالاسم", "No such restaurant")}</Nothing>
              )
            ) : (
              <RestaurantsPage {...v} />
            )
          ) : f === "money" ? (
            <FinancePage {...v} />
          ) : f === "moves" ? (
            <MovesPage {...v} />
          ) : f === "payments" ? (
            <PaymentsPage {...v} />
          ) : f === "owners" ? (
            <OwnersPage {...v} />
          ) : f === "work" ? (
            <WorkPage {...v} />
          ) : f === "ai" ? (
            <AiPage key={JSON.stringify(data.ai.packs)} {...v} />
          ) : f === "plans" ? (
            <PlansPage key={JSON.stringify(data.plans)} {...v} />
          ) : f === "team" ? (
            <TeamPage {...v} />
          ) : f === "site" ? (
            <RequestsPage {...v} />
          ) : (
            <AdminHome {...v} />
          )}
        </main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {bar.map((N) => (
          <Link
            key={N.id}
            href={`/admin?tab=${N.id}`}
            aria-current={f === N.id ? "page" : undefined}
            className={cx(
              "relative flex min-h-16 flex-col items-center justify-center gap-1 text-center text-xs font-semibold",
              f === N.id ? "text-brand-ink" : "text-muted",
            )}
          >
            <span className={cx("grid h-7 w-12 place-items-center rounded-full", f === N.id && "bg-brand-soft")}>
              <N.icon size={21} />
            </span>
            {N.short ?? N.label}
            {!!N.count && (
              <span className="num absolute start-1/2 top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-alert-solid px-1 text-[.7rem] font-bold text-on-alert">
                {N.count}
              </span>
            )}
          </Link>
        ))}
        <button
          type="button"
          onClick={() => x(true)}
          className={cx(
            "flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold",
            more ? "text-brand-ink" : "text-muted",
          )}
        >
          <span
            className={cx(
              "grid h-7 w-12 place-items-center rounded-full",
              more && "bg-brand-soft",
            )}
          >
            <MenuIcon size={21} />
          </span>
          {o("الكل", "All")}
        </button>
      </nav>
      <Sheet
        open={p}
        onClose={() => x(false)}
        title={o("لوحة فريق زيتون", "Zaytoon team panel")}
        closeLabel={o("إغلاق", "Close")}
      >
        <div className="grid grid-cols-3 gap-2 p-4">
          {S.map((N) => (
            <Link
              key={N.id}
              href={`/admin?tab=${N.id}`}
              onClick={() => x(false)}
              className={cx(
                "relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-xs font-semibold leading-5",
                f === N.id ? "border-brand bg-brand-soft text-brand-ink" : "border-line",
              )}
            >
              <N.icon size={23} className="text-brand-ink" />
              {N.label}
              {!!N.count && (
                <span className="num absolute end-2 top-2 grid h-5 min-w-5 place-items-center rounded-full bg-alert-solid px-1 text-[.7rem] font-bold text-on-alert">
                  {N.count}
                </span>
              )}
            </Link>
          ))}
        </div>
      </Sheet>
      {T && (
        <p
          key={T.key}
          role={T.bad ? "alert" : "status"}
          className="fixed inset-x-4 bottom-24 z-50 mx-auto flex w-fit max-w-md animate-[rise_.2s_ease-out] items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-sm font-semibold leading-6 text-bg shadow-float lg:bottom-8"
        >
          {T.bad ? (
            <CircleExclamationPointIcon size={19} className="shrink-0" />
          ) : (
            <CheckIcon size={19} className="shrink-0" />
          )}
          {T.text}
        </p>
      )}
    </div>
  );
}
