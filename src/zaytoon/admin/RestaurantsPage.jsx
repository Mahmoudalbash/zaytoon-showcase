"use client";
import { Fragment, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { COUNTRIES } from "../lib/countries";
import {
  AdminHead,
  Balance,
  CopyText,
  Nothing,
  PlaceState,
  PlanBadge,
  Tag,
  adminMenuUrl,
  exportCsv,
  isEnding,
  isQuiet,
} from "./kit";
import { latinDigits } from "../lib/phone";
import { PLANS, renewalState } from "../lib/plans";
import { bareDomain, localDay } from "../lib/dates";
import { Button, cx, inputClass } from "../ui/basics";
import {
  ChevronDownIcon,
  CirclePauseIcon,
  CornerDownLeftIcon,
  DownloadIcon,
  GlobeIcon,
  PlusIcon,
  SearchIcon,
  StoreIcon,
} from "../ui/icons";
import { PlaceLogo } from "../ui/Logo";
import { branchCount, branchName } from "../lib/branches";
import { AddRestaurant } from "./AddRestaurant";
import { DeletedRestaurants } from "./DeleteRestaurant";

export const PLACE_FILTERS = ["all", "paid", "free", "ending", "due", "quiet", "stopped"];

export function RestaurantsPage(e) {
  let { data, tx, lang, say, href } = e,
    { now } = data,
    l = useRouter(),
    [i, c] = useState(""),
    [f, m] = useState("all"),
    [p, x] = useState("new"),
    [T, E] = useState(""),
    v = COUNTRIES.filter((B) => data.restaurants.some((X) => X.country === B.id)),
    [g, y] = useState(false),
    [S, w] = useState([]),
    N = {
      all: tx("الكل", "All"),
      paid: tx("مشتركين", "Paying"),
      free: tx("مجانيين", "Free"),
      ending: tx("بدها تجديد", "Renewal due"),
      due: tx("عليهم مبلغ", "Owe money"),
      quiet: tx("بلا طلبات", "No orders"),
      stopped: tx("موقوفين", "Paused"),
    },
    P = {
      all: () => true,
      paid: (B) => B.plan !== "free",
      free: (B) => B.plan === "free",
      ending: (B) => isEnding(B, now) || !!B.lapsed,
      due: (B) => B.due > 0,
      quiet: (B) => isQuiet(B, now),
      stopped: (B) => B.suspended,
    },
    k = {
      new: (B, X) => X.createdAt - B.createdAt,
      end: (B, X) => (B.until ?? 1 / 0) - (X.until ?? 1 / 0),
      orders: (B, X) => X.orders30 - B.orders30,
      due: (B, X) => X.due - B.due,
      name: (B, X) => B.name.localeCompare(X.name, "ar"),
    },
    $ = latinDigits(i.trim().toLowerCase()),
    A = (B) => data.restaurants.filter((X) => X.parent === B.slug).toReversed(),
    R = data.restaurants
      .filter((B) => !B.parent && (!T || B.country === T))
      .map((B) => ({
        ...B,
        orders30: B.orders30 + A(B).reduce((X, q) => X + q.orders30, 0),
        orders: B.orders + A(B).reduce((X, q) => X + q.orders, 0),
      })),
    M = (B) => (X) =>
      P[B](X) ||
      ((B === "ending" || B === "stopped") && A(X).some((q) => P[B](q) || renewalState(q.renews, now) === "off")),
    _ = R.filter(M(f))
      .filter(
        (B) =>
          !$ ||
          [B, ...A(B)]
            .flatMap((X) => [X.name, X.slug, X.email, X.owner, X.phone, X.whatsapp, X.domain, X.city, X.contact])
            .some((X) => X?.toLowerCase().includes($)),
      )
      .sort(k[p]),
    G = () =>
      exportCsv(`restaurants-${localDay(now)}.csv`, [
        [
          "الاسم",
          "الرابط",
          "صاحب المطعم",
          "الإيميل",
          "الجوال",
          "الدولة",
          "المدينة",
          "الفروع",
          "الباقة",
          "ينتهي",
          "الباقي عليه $",
          "أصناف",
          "طلبات 30 يوم",
          "كل الطلبات",
          "تاريخ التسجيل",
        ],
        ..._.flatMap((B) => [B, ...A(B)]).map((B) => [
          B.name,
          adminMenuUrl(B),
          B.owner ?? "",
          B.email ?? "",
          B.contact || B.phone,
          COUNTRIES.find((X) => X.id === B.country)?.name.ar ?? "",
          B.city,
          B.branches,
          PLANS[B.plan].name.ar,
          B.until ? localDay(B.until) : "",
          B.due / 100,
          B.items,
          B.orders30,
          B.orders,
          localDay(B.createdAt),
        ]),
      ]),
    V = "lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.9fr)_8.5rem_8rem_6rem]";
  return (
    <>
      <AdminHead title={tx("المطاعم", "Restaurants")}>
        <Button variant="outline" onClick={G}>
          <DownloadIcon size={18} /> {tx("نزّل إكسل", "Export")}
        </Button>
        <Button onClick={() => y(true)}>
          <PlusIcon size={18} /> {tx("أضف مطعم", "Add restaurant")}
        </Button>
      </AdminHead>
      <div className="mb-3 flex flex-wrap gap-2">
        <label className="relative min-w-60 flex-1">
          <SearchIcon size={18} className="pointer-events-none absolute start-3.5 top-3 text-muted" />
          <input
            type="search"
            value={i}
            onChange={(B) => c(B.target.value)}
            placeholder={tx("اسم، رابط، دومين، إيميل، جوال أو مدينة", "Name, link, domain, email, phone or city")}
            aria-label={tx("دوّر على مطعم", "Find a restaurant")}
            className={cx(inputClass, "ps-10")}
          />
        </label>
        <div className="w-52 max-sm:w-full">
          <select
            value={p}
            onChange={(B) => x(B.target.value)}
            aria-label={tx("الترتيب", "Sort")}
            className={cx(inputClass, "font-semibold")}
          >
            <option value="new">{tx("الأحدث أول", "Newest first")}</option>
            <option value="end">{tx("اللي بينتهي أول", "Ending first")}</option>
            <option value="orders">{tx("الأكثر طلبات", "Most orders")}</option>
            <option value="due">{tx("الأكثر دين", "Owes the most")}</option>
            <option value="name">{tx("حسب الاسم", "By name")}</option>
          </select>
        </div>
        {v.length > 1 && (
          <div className="w-40 max-sm:w-full">
            <select
              value={T}
              onChange={(B) => E(B.target.value)}
              aria-label={tx("الدولة", "Country")}
              className={cx(inputClass, "font-semibold")}
            >
              <option value="">{tx("كل الدول", "All countries")}</option>
              {v.map((B) => (
                <option key={B.id} value={B.id}>
                  {B.name[lang]}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      <div className="no-scrollbar -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {PLACE_FILTERS.map((B) => {
          let X = R.filter(M(B)).length;
          return (
            <button
              key={B}
              type="button"
              aria-pressed={f === B}
              onClick={() => m(B)}
              className={cx(
                "min-h-11 shrink-0 rounded-xl border px-4 text-sm font-semibold",
                f === B ? "border-brand bg-brand text-on-brand" : "border-line bg-surface",
                !X && f !== B && "text-muted",
              )}
            >
              {N[B]} <span className="num opacity-70">{X}</span>
            </button>
          );
        })}
      </div>
      {_.length ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <div
            className={cx(
              "hidden gap-4 border-b border-line bg-surface-2 px-4 py-2.5 text-xs font-semibold text-muted lg:grid",
              V,
            )}
          >
            <span>{tx("المطعم", "Restaurant")}</span>
            <span>{tx("رابط المنيو", "Menu link")}</span>
            <span>{tx("الاشتراك", "Subscription")}</span>
            <span>{tx("الحساب", "Balance")}</span>
            <span>{tx("طلبات/شهر", "Orders/mo")}</span>
          </div>
          <ul className="divide-y divide-line">
            {_.map((B) => {
              let X = A(B);
              return (
                <li key={B.slug}>
                  <div
                    className={cx(
                      "relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-surface-2/60 lg:gap-y-0",
                      V,
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <PlaceLogo photo={B.logo} name={B.name} className="size-12 shrink-0 rounded-xl" />
                      <div className="min-w-0">
                        <Link
                          href={href(B.slug)}
                          className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold after:absolute after:inset-0"
                        >
                          <span className="max-w-full truncate">{B.brand}</span>
                          {B.sample && <Tag>{tx("مثال", "Sample")}</Tag>}
                          {B.suspended && (
                            <Tag tone="bad">
                              <CirclePauseIcon size={13} /> {tx("موقوف", "Paused")}
                            </Tag>
                          )}
                          {B.pending > 0 && <Tag tone="warn">{tx("دفعة ناطرة", "Payment to confirm")}</Tag>}
                          {B.request && <Tag tone="warn">{tx("طلب ترقية", "Plan request")}</Tag>}
                          {data.branchRequests.some((q) => q.slug === B.slug && !q.renew) && (
                            <Tag tone="warn">{tx("طلب فرع", "Branch request")}</Tag>
                          )}
                        </Link>
                        <p className="truncate text-sm text-muted">
                          {[B.owner, B.city].filter(Boolean).join(" · ") || "–"}
                        </p>
                      </div>
                    </div>
                    <div className="flex min-w-0 items-center gap-1 max-lg:order-last max-lg:col-span-2">
                      <a
                        href={adminMenuUrl(B)}
                        target="_blank"
                        dir="ltr"
                        className="relative z-[1] flex min-h-11 min-w-0 items-center gap-1.5 text-sm hover:text-brand-ink hover:underline"
                      >
                        {B.domainState === "live" && <GlobeIcon size={15} className="shrink-0 text-brand-ink" />}
                        <span className="truncate">{bareDomain(adminMenuUrl(B))}</span>
                      </a>
                      <CopyText text={adminMenuUrl(B)} tx={tx} className="relative z-[1] text-muted" />
                    </div>
                    <div className="flex flex-col items-start gap-1 max-lg:items-end">
                      <PlanBadge plan={B.plan} lang={lang} />
                      <PlaceState row={B} now={now} tx={tx} lang={lang} />
                    </div>
                    <div className="max-lg:hidden">
                      <Balance cents={B.due} tx={tx} lang={lang} />
                    </div>
                    <p className="num font-semibold max-lg:hidden">{B.orders30}</p>
                  </div>
                  {X.length > 0 && (
                    <button
                      type="button"
                      aria-expanded={S.includes(B.slug) || !!$}
                      onClick={() => w((q) => (q.includes(B.slug) ? q.filter((de) => de !== B.slug) : [...q, B.slug]))}
                      className="mx-4 mb-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface-2 px-4 text-sm font-semibold hover:bg-brand-soft lg:ms-[4.75rem]"
                    >
                      <StoreIcon size={17} className="text-brand-ink" />{" "}
                      <span className="num">{branchCount(X.length + 1)[lang]}</span>
                      {[B, ...X].some((q) => !q.part) && <Tag tone="warn">{tx("بدها أسماء", "Need names")}</Tag>}
                      {X.some(
                        (q) =>
                          renewalState(q.renews, now) === "off" ||
                          data.branchRequests.some((de) => de.branch === q.slug),
                      ) && <Tag tone="warn">{tx("بدها تجديد", "Renewal due")}</Tag>}
                      <ChevronDownIcon
                        size={16}
                        className={cx("text-muted transition", (S.includes(B.slug) || $) && "rotate-180")}
                      />
                    </button>
                  )}
                  {X.length > 0 && (S.includes(B.slug) || $) && (
                    <ul
                      aria-label={tx(`فروع ${B.brand}`, `Branches of ${B.brand}`)}
                      className="mx-4 mb-3 divide-y divide-line rounded-xl bg-surface-2/70 px-3 lg:ms-[4.75rem]"
                    >
                      {[data.restaurants.find((q) => q.slug === B.slug), ...X].map((q) => (
                        <li key={q.slug} className="flex min-h-12 items-center gap-2.5 py-1">
                          <CornerDownLeftIcon size={15} className="shrink-0 text-muted rtl:-scale-x-100" />
                          <Link
                            href={href(q.slug, q.parent ? "" : "branches")}
                            className="flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-2 text-sm font-semibold hover:underline"
                          >
                            <span className="truncate">{branchName(q, lang)}</span>
                            {!q.part && <Tag tone="warn">{tx("بدها اسم", "Needs a name")}</Tag>}
                            {data.branchRequests.some((de) => de.branch === q.slug) && (
                              <Tag tone="warn">{tx("طلب تجديد", "Renewal request")}</Tag>
                            )}
                            {renewalState(q.renews, now) === "off" && (
                              <Tag tone="bad">
                                <CirclePauseIcon size={13} /> {tx("ما تجدد", "Not renewed")}
                              </Tag>
                            )}
                          </Link>
                          <span className="num shrink-0 text-xs text-muted">
                            {q.orders30} {tx("طلب/شهر", "orders/mo")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <Nothing>
          {i
            ? tx("ما في مطعم بهالبحث", "No restaurant matches")
            : tx("ما في مطاعم بهالقائمة", "No restaurants in this list")}
        </Nothing>
      )}
      <DeletedRestaurants {...e} />
      {g && (
        <AddRestaurant
          {...e}
          onClose={() => y(false)}
          onDone={(B) => {
            (y(false),
              say(
                tx(
                  "انضاف المطعم. ابعتله بيانات الدخول من صفحته",
                  "Restaurant added. Send the sign-in details from its page",
                ),
              ),
              l.push(href(B)));
          }}
        />
      )}
    </>
  );
}
