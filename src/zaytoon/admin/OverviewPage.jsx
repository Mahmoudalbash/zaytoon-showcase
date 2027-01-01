"use client";
import { Fragment } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CircleCheckIcon,
  ClockIcon,
  CrownIcon,
  HandCoinsIcon,
  MoonStarIcon,
  SparklesIcon,
  StoreIcon,
  WalletIcon,
} from "../ui/icons";
import { formatMoney } from "../lib/money";
import { PLANS, renewalState } from "../lib/plans";
import { longDate } from "../lib/dates";
import { AdminCard, PlaceState, PlanBadge, TrendBars, dayMonth, daysAgo, isEnding, isQuiet } from "./kit";
import { DAY } from "../dashboard/advice";
import { Money, cx } from "../ui/basics";
import { OverviewPage } from "./HomePage";
import { PLAN_IDS } from "../ui/PlanCards";
import { PlaceLogo } from "../ui/Logo";
import { PlacesTable } from "./RestaurantTable";

export function AdminHome(e) {
  let { data, tx, lang, href } = e,
    { now } = data,
    s = data.restaurants.filter((g) => !g.sample && !g.parent),
    l = s.filter((g) => g.plan !== "free"),
    Icon = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon,
    c = data.ledger.filter((g) => g.type === "payment" && g.status === "ok"),
    f = Array.from(
      {
        length: 12,
      },
      (g, y) => {
        let S = new Date(now),
          w = new Date(S.getFullYear(), S.getMonth() - 11 + y, 1),
          N = new Date(S.getFullYear(), S.getMonth() - 10 + y, 1),
          P = c.reduce(($, A) => (A.at >= w.getTime() && A.at < N.getTime() ? $ + A.cents : $), 0),
          k = new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-GB", {
            month: "long",
            year: "numeric",
          }).format(w);
        return {
          key: k,
          short: `${w.getMonth() + 1}/${String(w.getFullYear()).slice(2)}`,
          value: P,
          text: formatMoney(P, "USD", lang),
          tip: (
            <>
              {k}
              <br />
              {formatMoney(P, "USD", lang)}
            </>
          ),
        };
      },
    ),
    m = f.reduce((g, y) => g + y.value, 0),
    p = s.reduce((g, y) => g + Math.max(0, y.due), 0),
    x = data.restaurants.reduce((g, y) => (y.sample ? g : g + y.orders30), 0),
    T = [
      ...data.restaurants
        .filter((g) => g.pending)
        .map((g) => ({
          r: g,
          key: "p",
          icon: HandCoinsIcon,
          part: "money",
          text: tx("بلّغ إنه دفع، أكّد الدفعة", "Reported a payment, confirm it"),
        })),
      ...data.ai.requests.flatMap((g) =>
        data.restaurants
          .filter((y) => y.slug === g.slug)
          .map((y) => ({
            r: y,
            key: `ai${g.id}`,
            icon: SparklesIcon,
            part: "ai",
            text: tx(`طلب ${g.qty} صورة ذكاء`, `Asked for ${g.qty} AI photos`),
          })),
      ),
      ...data.restaurants
        .filter((g) => g.request)
        .map((g) => ({
          r: g,
          key: "q",
          icon: CrownIcon,
          part: "money",
          text: tx(`طلب الباقة ${PLANS[g.request].name.ar}`, `Asked for ${PLANS[g.request].name.en}`),
        })),
      ...data.restaurants.flatMap((g) =>
        data.branchRequests
          .filter((y) => (y.renew ? y.branch : y.slug) === g.slug)
          .map((y) => ({
            r: g,
            key: `b${y.id}`,
            icon: StoreIcon,
            part: y.renew ? "money" : "branches",
            text: y.renew
              ? tx("طلب تجديد الفرع", "Asked to renew the branch")
              : tx(`طلب فرع: ${y.name}`, `Asked for a branch: ${y.name}`),
          })),
      ),
      ...data.restaurants
        .filter((g) => !g.suspended && renewalState(g.renews, now) !== "ok")
        .map((g) => {
          let y = renewalState(g.renews, now);
          return {
            r: g,
            key: "b",
            icon: StoreIcon,
            part: "money",
            bad: y !== "soon",
            text:
              y === "off"
                ? tx("فرع وقف لأنه ما تجدد", "Branch stopped, not renewed")
                : y === "grace"
                  ? tx("خلص اشتراك الفرع، بفترة السماح", "Branch subscription ended, in grace period")
                  : tx(
                      `اشتراك الفرع بيخلص ${longDate(g.renews, "ar")}`,
                      `Branch subscription ends ${longDate(g.renews, "en")}`,
                    ),
          };
        }),
      ...data.restaurants
        .filter((g) => isEnding(g, now) || g.lapsed)
        .sort((g, y) => (g.until ?? 0) - (y.until ?? 0))
        .map((g) => {
          let y = g.until === null ? -1 : Math.ceil((g.until - now) / DAY);
          return {
            r: g,
            key: "e",
            icon: ClockIcon,
            part: "money",
            bad: y < 0,
            text: g.lapsed
              ? tx("خلص اشتراكه ورجع مجاني", "Plan ended, moved to Free")
              : y < 0
                ? tx("خلص اشتراكه، بفترة السماح", "Plan ended, in grace period")
                : tx(`بينتهي اشتراكه بعد ${y} يوم`, `Plan ends in ${y} days`),
          };
        }),
      ...data.restaurants
        .filter((g) => g.due > 0)
        .map((g) => ({
          r: g,
          key: "d",
          icon: WalletIcon,
          part: "money",
          text: tx(`باقي عليه ${formatMoney(g.due, "USD", "ar")}`, `Owes ${formatMoney(g.due, "USD", "en")}`),
        })),
      ...s
        .filter((g) => isQuiet(g, now))
        .map((g) => ({
          r: g,
          key: "s",
          icon: MoonStarIcon,
          part: "",
          text: g.lastAny
            ? tx(
                `مشترك بلا طلبات، آخر طلب ${daysAgo(g.lastAny, now, tx)}`,
                `Paying with no orders, last one ${daysAgo(g.lastAny, now, tx)}`,
              )
            : tx("مشترك وما وصله ولا طلب", "Paying but never had an order"),
        })),
    ],
    E = [...new Set(T.map((g) => g.r.slug))].map((g) => {
      let y = T.filter((S) => S.r.slug === g);
      return {
        ...y[0],
        bad: y.some((S) => S.bad),
        text: y.map((S) => S.text).join(" · "),
      };
    }),
    v = (g, y, S) => (
      <div
        className={
          "border-white/15 p-5 max-lg:odd:border-e max-lg:[&:nth-child(-n+2)]:border-b lg:border-e lg:last:border-e-0"
        }
      >
        <p className="text-sm text-white/80">{g}</p>
        <p className="num mt-1 text-3xl font-bold">{y}</p>
        <p className="num mt-1 text-xs leading-5 text-white/75">{S}</p>
      </div>
    );
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">{tx(`أهلاً ${data.me.name}`, `Hi ${data.me.name}`)}</h1>
      <section className="grid grid-cols-2 overflow-hidden rounded-3xl bg-deep text-white lg:grid-cols-4">
        {v(
          tx("مطاعم مشتركة", "Paying restaurants"),
          l.length,
          tx(`من ${s.length} مطعم مسجّل`, `of ${s.length} signed up`),
        )}
        {v(
          tx("دخل المنيو هالشهر", "Menu income this month"),
          <Money v={f[11].value} c="USD" lang={lang} />,
          <>
            {tx("آخر 12 شهر", "Last 12 months")} <Money v={m} c="USD" lang={lang} />
          </>,
        )}
        {v(
          tx("باقي عند المطاعم", "Still owed"),
          <Money v={p} c="USD" lang={lang} />,
          tx(
            `${s.filter((g) => g.due > 0).length} مطعم عليه مبلغ`,
            `${s.filter((g) => g.due > 0).length} restaurants owe`,
          ),
        )}
        {v(tx("طلبات الزباين", "Customer orders"), x, tx("آخر 30 يوم، كل المطاعم", "Last 30 days, all restaurants"))}
      </section>
      <OverviewPage {...e} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <AdminCard
          title={tx("بدها تصرّف", "Needs action")}
          action={
            E.length > 0 && (
              <span className="num grid h-7 min-w-7 place-items-center rounded-full bg-alert-soft px-2 text-sm font-bold text-alert">
                {E.length}
              </span>
            )
          }
        >
          {E.length ? (
            <ul className="-mx-2">
              {E.slice(0, 12).map((g) => (
                <li key={g.r.slug}>
                  <Link
                    href={g.part === "ai" ? "/admin?tab=ai" : href(g.r.slug, g.part)}
                    className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-2 hover:bg-surface-2"
                  >
                    <g.icon size={20} className={cx("shrink-0", g.bad ? "text-danger" : "text-alert")} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{g.r.name}</span>
                      <span className="num block text-sm text-muted">{g.text}</span>
                    </span>
                    <Icon size={17} className="shrink-0 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2.5 py-5 font-semibold text-brand-ink">
              <CircleCheckIcon size={21} /> {tx("كل شي تمام، ما في شي ناطرك", "All clear, nothing is waiting")}
            </p>
          )}
        </AdminCard>
        <AdminCard title={tx("الباقات", "Plans")}>
          <div className="mb-4 flex h-3 gap-[2px] overflow-hidden rounded-full bg-surface-2" aria-hidden>
            {PLAN_IDS.map((g) => {
              let y = s.filter((S) => S.plan === g).length;
              return (
                y > 0 && (
                  <span
                    key={g}
                    style={{
                      flex: y,
                    }}
                    className={
                      {
                        free: "bg-[#b9c2ad]",
                        bronze: "bg-[#b8743a]",
                        silver: "bg-[#7d8fa5]",
                        gold: "bg-[#d9a90c]",
                      }[g]
                    }
                  />
                )
              );
            })}
          </div>
          <ul className="divide-y divide-line">
            {PLAN_IDS.toReversed().map((g) => (
              <li key={g} className="flex items-center gap-3 py-2.5">
                <PlanBadge plan={g} lang={lang} />
                <span className="flex-1 text-sm text-muted">
                  <Money v={Math.round(PLANS[g].yearlyUsd * 100)} c="USD" lang={lang} />
                  {" / "}
                  {tx("سنة", "year")}
                </span>
                <b className="num text-lg">{s.filter((y) => y.plan === g).length}</b>
              </li>
            ))}
          </ul>
        </AdminCard>
        <AdminCard
          title={tx("دخل المنيو بالشهر", "Monthly income")}
          text={tx("الدفعات المؤكدة، آخر 12 شهر", "Confirmed payments, last 12 months")}
        >
          <div className="pt-10">
            <TrendBars rows={f} label={tx("الدخل الشهري", "Monthly income")} />
          </div>
        </AdminCard>
        <AdminCard
          title={tx("طلبات الزباين باليوم", "Customer orders per day")}
          text={tx("كل المطاعم، آخر 30 يوم", "All restaurants, last 30 days")}
        >
          <div className="pt-10">
            <TrendBars
              rows={data.days.map((g) => ({
                key: g.date,
                short: dayMonth(g.date),
                value: g.count,
                text: String(g.count),
                tip: (
                  <>
                    {dayMonth(g.date)}
                    <br />
                    {g.count} {tx("طلب", "orders")}
                  </>
                ),
              }))}
              label={tx("طلبات الزباين باليوم", "Customer orders per day")}
            />
          </div>
        </AdminCard>
        <AdminCard
          title={tx("آخر المطاعم", "Newest restaurants")}
          action={
            <Link
              href="/admin?tab=restaurants"
              className="flex min-h-11 items-center text-sm font-semibold text-brand-ink"
            >
              {tx("شوف الكل", "See all")}
            </Link>
          }
        >
          {s.length ? (
            <ul className="-mx-2">
              {s.slice(0, 6).map((g) => (
                <li key={g.slug}>
                  <Link
                    href={href(g.slug)}
                    className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-surface-2"
                  >
                    <PlaceLogo photo={g.logo} name={g.name} className="size-10 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">{g.name}</span>
                      <span className="num block text-sm text-muted">{longDate(g.createdAt, lang)}</span>
                    </span>
                    <PlanBadge plan={g.plan} lang={lang} />
                    <span className="max-sm:hidden">
                      <PlaceState row={g} now={now} tx={tx} lang={lang} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-muted">
              {tx("لسا ما في مطاعم. أول واحد بيسجّل بيطلع هون", "No restaurants yet. The first sign-up shows here")}
            </p>
          )}
        </AdminCard>
        <AdminCard
          title={tx("آخر الحركات", "Recent activity")}
          action={
            <Link href="/admin?tab=team" className="flex min-h-11 items-center text-sm font-semibold text-brand-ink">
              {tx("السجل كامل", "Full log")}
            </Link>
          }
        >
          <PlacesTable rows={data.audit.slice(0, 7)} data={data} tx={tx} lang={lang} />
        </AdminCard>
      </div>
    </div>
  );
}
