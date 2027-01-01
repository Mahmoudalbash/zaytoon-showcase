"use client";
import { teamRestaurant } from "../data/team";
import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { bareDomain, localDay, longDate, payMethodNames } from "../lib/dates";
import { formatMoney } from "../lib/money";
import { Button, DateInput, Field, Money, cx, inputClass } from "../ui/basics";
import {
  AdminCard,
  Balance,
  CopyText,
  PlaceState,
  PlanBadge,
  PlanPicker,
  Tag,
  TrendBars,
  adminErrors,
  adminMenuUrl,
  dayMonth,
  daysAgo,
  endOfDay,
  isQuiet,
  yearLater,
} from "./kit";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CirclePauseIcon,
  CirclePlayIcon,
  DownloadIcon,
  ExternalLinkIcon,
  GlobeIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  PlusIcon,
  RefreshCwIcon,
} from "../ui/icons";
import { BranchKeyField, BranchNameField, BranchNamesSheet } from "../dashboard/BranchPlaceForm";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { PasswordField } from "../account/AuthLayout";
import { BranchMap } from "../ui/BranchMap";
import { COUNTRIES } from "../lib/countries";
import { GRACE_DAYS, PLANS, renewalState } from "../lib/plans";
import { PlaceLogo } from "../ui/Logo";
import { branchName } from "../lib/branches";
import { DAY } from "../dashboard/advice";
import { staffStore } from "../data/store";
import { account } from "../data/account";
import { whatsappLink } from "../ui/WhatsApp";
import { TYPE_NAMES } from "../lib/orderTexts";
import { PlacesTable } from "./RestaurantTable";
import { latinDigits } from "../lib/phone";
import { ClientMoneySheet, MoveList } from "./financeForms";
import { QrCode, drawQr } from "../ui/QrCode";
import { menuUrl, siteUrl } from "../data/setup";
import { DeleteRestaurant } from "./DeleteRestaurant";

export const DETAIL_TABS = ["", "money", "branches", "links", "account"];

export const SOURCE_NAMES = {
  direct: ["رابط مباشر", "Direct"],
  qr: ["رمز QR", "QR code"],
  manual: ["الكاشير", "Cashier"],
  instagram: ["انستغرام", "Instagram"],
  tiktok: ["تيك توك", "TikTok"],
  snapchat: ["سناب شات", "Snapchat"],
  facebook: ["فيسبوك", "Facebook"],
  whatsapp: ["واتساب", "WhatsApp"],
  google: ["خرائط جوجل", "Google Maps"],
};

export function BranchRequests({ row, data, tx, lang, run, busy }) {
  return data.branchRequests
    .filter((l) => l.slug === row.slug && !l.renew)
    .map((l) => (
      <div key={l.id} role="status" className="rounded-2xl bg-alert-soft p-4 text-alert">
        <p className="font-semibold leading-7">
          {tx("طلب فرع جديد:", "Asked for a branch:")} {l.name}
        </p>
        <p className="num text-sm leading-6">
          {l.address && (
            <>
              {l.address}
              {" · "}
            </>
          )}
          <bdi dir="ltr">{l.phone}</bdi>
          {" · "}
          {longDate(l.at, lang)}
        </p>
        <p className="mt-1 text-sm leading-6">
          {tx(
            "اتفق معه على الدفع وبعدها فعّله. بينضاف على حسابه",
            "Agree on payment, then activate it. This adds to the balance:",
          )}{" "}
          {formatMoney(Math.round(data.plans.extraBranch * 100), "USD", lang)}
          {tx(" عن أول سنة", " for the first year")}
          {tx("، والفرع بيبلّش بنسخة كاملة من المنيو.", ". The branch starts as a full copy of the menu.")}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            busy={busy === "branch"}
            onClick={() =>
              run(
                "branch",
                {
                  id: l.id,
                  paid: true,
                  method: "transfer",
                },
                tx("تفعّل الفرع", "Branch activated"),
              )
            }
          >
            {tx("فعّله، ودفع", "Activate, paid")}
          </Button>
          <Button
            variant="outline"
            disabled={busy === "branch"}
            onClick={() =>
              run(
                "branch",
                {
                  id: l.id,
                  paid: false,
                },
                tx("تفعّل الفرع", "Branch activated"),
              )
            }
          >
            {tx("فعّله وبيدفع بعدين", "Activate, pay later")}
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              run(
                "rejectBranch",
                {
                  id: l.id,
                },
                tx("انشال الطلب", "Request dismissed"),
              )
            }
          >
            {tx("شيل الطلب", "Dismiss")}
          </Button>
        </div>
      </div>
    ));
}

export function PlanCard(e) {
  let { row, data, tx, lang, act, say, busy, href } = e,
    c = [row, ...data.restaurants.filter((S) => S.parent === row.slug).toReversed()],
    [f, m] = useState(false),
    p = {
      name: "",
      address: "",
      phone: row.phone,
      password: "",
      location: undefined,
    },
    [x, T] = useState(p),
    E = formatMoney(Math.round(data.plans.extraBranch * 100), "USD", lang),
    v = async (S) => {
      (await e.run(
        "addBranch",
        {
          ...x,
          paid: S,
          method: "transfer",
        },
        tx("انضاف الفرع ونسخنا عليه كل شي", "Branch added with a full copy"),
      )) && (m(false), T(p));
    },
    [g, y] = useState(false);
  return (
    <div className="space-y-5">
      <BranchRequests {...e} />
      <AdminCard
        title={tx("الفروع", "Branches")}
        text={tx(
          "كلهم على رابط ورمز واحد، والزبون بيختار. كلمة سر الفرع بتفتح هالفرع بس، ومع نفس إيميل المطعم.",
          "All on one link and code; customers choose. A branch password opens only that branch, with the restaurant's email.",
        )}
        action={
          !f && (
            <Button onClick={() => m(true)}>
              <PlusIcon size={17} /> {tx("أضف فرع", "Add branch")}
            </Button>
          )
        }
      >
        {f && (
          <form
            noValidate
            className="mb-5 space-y-4 rounded-2xl border border-line p-4"
            onSubmit={(S) => {
              (S.preventDefault(), v(true));
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-sm font-medium">{tx("اسم الفرع", "Branch name")}</p>
                <BranchNameField
                  tx={tx}
                  brand={row.brand}
                  value={x.name}
                  onChange={(S) =>
                    T({
                      ...x,
                      name: S,
                    })
                  }
                />
              </div>
              <PhoneField
                label={tx("واتساب الفرع", "Branch WhatsApp")}
                value={x.phone}
                onChange={(S) =>
                  T((w) => ({
                    ...w,
                    phone: S,
                  }))
                }
                lang={lang}
                wrong={lengthText(tx)}
                search={tx("دوّر على دولة", "Find a country")}
              />
              <Field label={tx("العنوان", "Address")}>
                <input
                  value={x.address}
                  onChange={(S) =>
                    T({
                      ...x,
                      address: S.target.value,
                    })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label={tx("كلمة سر الفرع (اختياري)", "Branch password (optional)")}>
                <PasswordField
                  tx={tx}
                  autoComplete="new-password"
                  value={x.password}
                  onChange={(S) =>
                    T({
                      ...x,
                      password: S,
                    })
                  }
                />
              </Field>
            </div>
            <BranchMap
              tx={tx}
              name={`${row.brand} ${x.name}`}
              value={x.location ?? null}
              start={COUNTRIES[0]}
              onChange={(S) =>
                T({
                  ...x,
                  location: S,
                })
              }
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" busy={busy === "addBranch"}>
                {tx("أضفه، ودفع", "Add, paid")} {E}
              </Button>
              <Button variant="outline" disabled={busy === "addBranch"} onClick={() => v(false)}>
                {tx("أضفه وبيدفع بعدين", "Add, pay later")}
              </Button>
              <Button variant="ghost" onClick={() => m(false)}>
                {tx("إلغاء", "Cancel")}
              </Button>
            </div>
          </form>
        )}
        {c.length > 1 && (
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <p className="font-semibold">{row.brand}</p>
            <Button variant="soft" onClick={() => y(true)}>
              {tx("غيّر الأسماء", "Edit names")}
            </Button>
          </div>
        )}
        {g && (
          <BranchNamesSheet
            list={c}
            tx={tx}
            onClose={() => y(false)}
            onSave={async (S) => {
              let w = await act("names", {
                slug: row.slug,
                ...S,
              });
              return w.ok ? (say(tx("انحفظت الأسماء", "Names saved")), null) : (w.error ?? "network");
            }}
          />
        )}
        <ul className="divide-y divide-line">
          {c.map((S) => {
            let w = renewalState(S.renews, data.now);
            return (
              <li key={S.slug} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <PlaceLogo photo={S.logo} name={S.name} className="size-11 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1 basis-44">
                    <p className="flex flex-wrap items-center gap-2 font-bold">
                      {c.length > 1 ? branchName(S, lang) : S.name}
                      {w === "off" && <Tag tone="bad">{tx("وقف، ما تجدد", "Stopped, not renewed")}</Tag>}
                      {S.off && <Tag tone="bad">{tx("موقوف، مخفي عن الزباين", "Off, hidden from customers")}</Tag>}
                      {S.hasKey && <Tag tone="good">{tx("إله كلمة سر", "Has a password")}</Tag>}
                    </p>
                    <p className="num text-sm text-muted">
                      {S.renews ? `${tx("مدفوع لحد", "Paid until")} ${longDate(S.renews, lang)} · ` : ""}
                      {S.orders30} {tx("طلب بآخر 30 يوم", "orders in 30 days")}
                    </p>
                  </div>
                  {S.parent && (
                    <Link
                      href={href(S.slug, "money")}
                      className="inline-flex min-h-11 items-center rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
                    >
                      {tx("الاشتراك والتجديد", "Subscription")}
                    </Link>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(S.off || (S.parent && !S.fresh && !S.stopped)) && (
                    <Button
                      variant={S.off ? undefined : "ghost"}
                      busy={busy === "branchTurn"}
                      onClick={() =>
                        e.run(
                          "branchTurn",
                          { slug: S.slug, on: S.off },
                          S.off
                            ? tx("رجع الفرع، وصار ظاهر للزباين", "The branch is back and visible to customers")
                            : tx("انوقف الفرع، وما عاد يبيّن للزباين", "Branch turned off and hidden from customers"),
                        )
                      }
                    >
                      {S.off ? <CirclePlayIcon size={17} /> : <CirclePauseIcon size={17} />}{" "}
                      {S.off ? tx("شغّل الفرع", "Turn it on") : tx("وقّف الفرع", "Turn it off")}
                    </Button>
                  )}
                  <BranchKeyField
                    has={S.hasKey}
                    tx={tx}
                    onSave={async (N) => {
                      let P = await act("branchKey", {
                        slug: S.slug,
                        password: N,
                      });
                      return P.ok
                        ? (say(
                            N
                              ? tx("انحفظت كلمة سر الفرع", "Branch password saved")
                              : tx("انشالت كلمة السر", "Password removed"),
                          ),
                          null)
                        : (P.error ?? "network");
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </AdminCard>
    </div>
  );
}

export function AccountCard({ row, data, tx, lang, run, busy, href }) {
  let l = renewalState(row.renews, data.now),
    i = formatMoney(Math.round(data.plans.extraBranch * 100), "USD", lang),
    c = data.branchRequests.find((p) => p.branch === row.slug),
    f = {
      ok: tx("شغّال", "Active"),
      soon: tx("قرّب يخلص", "Ending soon"),
      grace: tx("بالمهلة", "In grace period"),
      off: tx("وقف لحاله", "Stopped"),
    }[l],
    m = tx("تجدّد الفرع سنة", "Branch renewed for a year");
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
      <AdminCard
        title={tx("اشتراك الفرع السنوي", "Yearly branch subscription")}
        action={<Tag tone={l === "ok" ? "good" : l === "off" ? "bad" : "warn"}>{f}</Tag>}
      >
        {c && (
          <p
            role="status"
            className="mb-4 flex flex-wrap items-center gap-x-3 rounded-xl bg-alert-soft p-3.5 font-semibold text-alert"
          >
            <span className="flex-1">{tx("المالك طلب تجديد هالفرع", "The owner asked to renew this branch")}</span>
            <button
              type="button"
              onClick={() =>
                run(
                  "rejectBranch",
                  {
                    id: c.id,
                  },
                  tx("انشال الطلب", "Request dismissed"),
                )
              }
              className="min-h-9 px-2 underline"
            >
              {tx("شيل الطلب", "Dismiss")}
            </button>
          </p>
        )}
        {row.renews && (
          <p className="num leading-7">
            {l === "off" || l === "grace" ? tx("خلص بتاريخ", "Ended on") : tx("مدفوع لحد", "Paid until")}{" "}
            <b>{longDate(row.renews, lang)}</b>
            {l !== "off" && (
              <span className="block text-sm text-muted">
                {tx("إذا ما تجدد، بيوقف لحاله بتاريخ", "Without renewal it stops by itself on")}{" "}
                {longDate(row.renews + GRACE_DAYS * DAY, lang)}
              </span>
            )}
            {l === "off" && (
              <span className="block text-sm text-muted">
                {tx(
                  "المنيو ولوحته واقفين، والبيانات محفوظة. بيرجعوا أول ما تجدده.",
                  "Its menu and dashboard are off and its data is kept. Both return as soon as you renew.",
                )}
              </span>
            )}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            busy={busy === "renewBranch"}
            onClick={() =>
              run(
                "renewBranch",
                {
                  paid: true,
                  method: "transfer",
                },
                m,
              )
            }
          >
            <RefreshCwIcon size={17} /> {tx("جدّد سنة، ودفع", "Renew, paid")} {i}
          </Button>
          <Button
            variant="outline"
            disabled={busy === "renewBranch"}
            onClick={() =>
              run(
                "renewBranch",
                {
                  paid: false,
                },
                m,
              )
            }
          >
            {tx("جدّد وبيدفع بعدين", "Renew, pay later")}
          </Button>
        </div>
      </AdminCard>
      <AdminCard title={tx("الباقة والدفعات", "Plan & payments")}>
        <p className="mb-3 leading-7">
          {tx(
            "باقة الفرع وكشف حسابه مع المطعم الرئيسي.",
            "The branch's plan and balance are with the main restaurant.",
          )}
        </p>
        <Link
          href={href(row.parent, "money")}
          className="inline-flex min-h-11 items-center rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
        >
          {data.restaurants.find((p) => p.slug === row.parent)?.name ?? row.parent}
        </Link>
      </AdminCard>
    </div>
  );
}

export function RestaurantDetail({ part, ...t }) {
  let { row, act, data, tx, lang, say, href } = t,
    { now } = data,
    f = useRouter(),
    [m, p] = useState(null),
    [x, T] = useState(null),
    [E, v] = useState(0);
  useEffect(() => {
    let A = true;
    return (
      teamRestaurant(row.slug)
        .then((R) => {
          A && R && p(R);
        })
        .catch(() => {}),
      () => {
        A = false;
      }
    );
  }, [row.slug, E, row.orders, row.plan]);
  let g = async (A, R, M) => {
      T(A);
      let _ = await act(A, {
        slug: row.slug,
        ...R,
      });
      return (T(null), v((G) => G + 1), say(_.ok ? M : adminErrors(tx, _.error), !_.ok), _.ok);
    },
    y = async () => {
      if (
        (T("enter"),
        !(
          await act("enter", {
            slug: row.slug,
          })
        ).ok)
      )
        return T(null);
      (staffStore.reset(), await account.sync(), f.push("/dashboard"));
    },
    S = lang === "ar" ? ArrowRightIcon : ArrowLeftIcon,
    w = {
      "": tx("ملخص", "Summary"),
      money: tx("الاشتراك والدفعات", "Plan & payments"),
      branches: tx("الفروع", "Branches"),
      links: tx("الرابط والدومين", "Link & domain"),
      account: tx("الحساب والبيانات", "Account & info"),
    },
    N = DETAIL_TABS.includes(part) ? part : "",
    P = row.contact || row.whatsapp,
    k = "inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold",
    $ = {
      ...t,
      run: g,
      busy: x,
      detail: m,
    };
  return (
    <>
      <Link
        href="/admin?tab=restaurants"
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <S size={17} /> {tx("كل المطاعم", "All restaurants")}
      </Link>
      <section className="overflow-hidden rounded-3xl bg-deep text-white">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5 sm:p-6">
          <PlaceLogo photo={row.logo} name={row.name} className="size-20 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1 basis-60">
            <h1 className="flex flex-wrap items-center gap-2.5 text-2xl font-bold">
              {row.name} <PlanBadge plan={row.plan} lang={lang} />
              {row.sample && <Tag>{tx("مثال", "Sample")}</Tag>}
              {row.suspended && <Tag tone="bad">{tx("موقوف", "Paused")}</Tag>}
              {renewalState(row.renews, now) === "off" && (
                <Tag tone="bad">{tx("وقف، ما تجدد", "Stopped, not renewed")}</Tag>
              )}
            </h1>
            <p className="mt-1.5 leading-7 text-white/80">
              {[
                row.parent ? tx("فرع", "Branch") : (row.owner ?? tx("بلا حساب مالك", "No owner account")),
                row.city,
                row.branches > 1 && tx(`${row.branches} فروع`, `${row.branches} branches`),
                tx(`مسجّل من ${longDate(row.createdAt, lang)}`, `Since ${longDate(row.createdAt, lang)}`),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <div className="-ms-1 mt-1 flex min-w-0 items-center gap-1">
              <a
                href={adminMenuUrl(row)}
                target="_blank"
                dir="ltr"
                className="min-w-0 truncate px-1 py-2.5 font-semibold text-lime-soft hover:underline"
              >
                {bareDomain(adminMenuUrl(row))}
              </a>
              <CopyText
                text={adminMenuUrl(row)}
                label={tx("انسخ", "Copy")}
                tx={tx}
                className={"hover:bg-white/10 [&_svg]:text-current"}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={x === "enter"}
              onClick={y}
              className={cx(k, "bg-lime font-bold text-on-lime hover:bg-lime-hover disabled:opacity-60")}
            >
              <LayoutDashboardIcon size={18} /> {tx("ادخل على لوحته", "Open dashboard")}
            </button>
            <a href={`/menu/${row.slug}`} target="_blank" className={cx(k, "bg-white/12 hover:bg-white/20")}>
              <ExternalLinkIcon size={17} /> {tx("المنيو", "Menu")}
            </a>
            {P && (
              <a
                href={whatsappLink(P, "")}
                target="_blank"
                rel="noopener noreferrer"
                className={cx(k, "bg-white/12 hover:bg-white/20")}
              >
                <MessageCircleIcon size={17} /> {tx("واتساب", "WhatsApp")}
              </a>
            )}
          </div>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto border-t border-white/15 px-3">
          {DETAIL_TABS.filter((A) => !row.parent || (A !== "branches" && A !== "links")).map((A) => (
            <Link
              key={A}
              href={href(row.slug, A)}
              scroll={false}
              aria-current={N === A ? "page" : undefined}
              className={cx(
                "flex min-h-13 shrink-0 items-center gap-2 border-b-[3px] px-4 text-sm font-semibold",
                N === A ? "border-lime" : "border-transparent text-white/75 hover:text-white",
              )}
            >
              {w[A]}
              {A === "money" &&
                (row.pending > 0 || row.request || row.due > 0 || renewalState(row.renews, now) !== "ok") && (
                  <span className="size-2 rounded-full bg-alert-solid" />
                )}
              {A === "branches" && data.branchRequests.some((R) => R.slug === row.slug) && (
                <span className="size-2 rounded-full bg-alert-solid" />
              )}
            </Link>
          ))}
        </nav>
      </section>
      {row.suspended && (
        <div
          role="status"
          className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-danger-soft p-4 text-danger"
        >
          <p className="flex-1 font-semibold">
            {tx("المطعم موقوف: المنيو واللوحة ما بيفتحوا", "Paused: the menu and dashboard are off")}
          </p>
          <Button
            busy={x === "suspend"}
            onClick={() =>
              g(
                "suspend",
                {
                  on: false,
                },
                tx("رجع المطعم", "Restaurant is back"),
              )
            }
          >
            <CirclePlayIcon size={18} /> {tx("رجّعه", "Resume")}
          </Button>
        </div>
      )}
      <div className="mt-5">
        {N === "money" && row.parent ? (
          <AccountCard {...$} />
        ) : N === "money" ? (
          <MoneyTab key={`${row.plan}${row.until}${row.request}`} {...$} />
        ) : N === "branches" && !row.parent ? (
          <PlanCard {...$} />
        ) : N === "links" && !row.parent ? (
          <BranchesTab key={row.domain} {...$} />
        ) : N === "account" ? (
          <LinksTab {...$} />
        ) : (
          <DetailSummary {...$} now={now} />
        )}
      </div>
    </>
  );
}

export function DetailSummary({ row, detail, data, tx, lang, href, now }) {
  if (!detail)
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="skeleton h-72 rounded-2xl" />
        <div className="skeleton h-72 rounded-2xl" />
      </div>
    );
  let l = detail.steps.filter((p) => p.done).length,
    i = detail.days.reduce((p, x) => p + x.visits, 0),
    c = [
      [
        tx("طلبات", "Orders"),
        detail.sales30.count,
        detail.sales30.cancelled
          ? tx(`${detail.sales30.cancelled} ملغي`, `${detail.sales30.cancelled} cancelled`)
          : undefined,
      ],
      [tx("مبيعات", "Sales"), <Money key="s" v={detail.sales30.total} c={detail.currency} lang={lang} />],
      [
        tx("متوسط الطلب", "Average order"),
        <Money key="a" v={detail.sales30.average} c={detail.currency} lang={lang} />,
      ],
      [tx("زيارات المنيو", "Menu visits"), i],
    ],
    f = (p) => {
      let x = Math.max(1, ...p.map((T) => T.n));
      return (
        <ul className="space-y-3">
          {p.map((T) => (
            <li key={T.name}>
              <p className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate font-medium">{T.name}</span>
                <b className="num">{T.n}</b>
              </p>
              <div className="mt-1 h-2 rounded-full bg-surface-2">
                <div
                  className="h-full rounded-full bg-brand"
                  style={{
                    width: `${(T.n / x) * 100}%`,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      );
    },
    m = [
      [
        tx("هلق", "Right now"),
        detail.open ? (
          <Tag key="o" tone="good">
            {tx("مفتوح", "Open")}
          </Tag>
        ) : (
          <Tag key="o">{tx("مغلق", "Closed")}</Tag>
        ),
      ],
      [tx("آخر طلب", "Last order"), row.lastOrder ? daysAgo(row.lastOrder, now, tx) : tx("ولا طلب بعد", "None yet")],
      [
        tx("آخر دخول للمالك", "Owner last signed in"),
        row.lastLogin ? daysAgo(row.lastLogin, now, tx) : tx("ما دخل بعد", "Never"),
      ],
      [tx("أصناف", "Items"), row.items],
      [tx("لغات المنيو", "Menu languages"), detail.languages],
      [tx("طاولات", "Tables"), detail.tables],
      [tx("كل الطلبات من أول يوم", "All-time orders"), row.orders],
      [tx("مساحة الصور", "Photo storage"), `${(detail.photoBytes / 1048576).toFixed(1)} MB`],
    ];
  return (
    <div className="space-y-5">
      {isQuiet(row, now) && (
        <p role="status" className="rounded-2xl bg-alert-soft p-4 font-semibold leading-7 text-alert">
          {tx(
            "مشترك بس ما عم يوصله طلبات. تواصل معه وساعده يحط الرمز على الطاولات قبل ما يجي وقت التجديد.",
            "Paying but getting no orders. Reach out and help them put codes on tables before renewal.",
          )}
        </p>
      )}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
        {c.map(([p, x, T]) => (
          <div key={p} className="bg-surface p-4 sm:p-5">
            <p className="text-sm text-muted">{p}</p>
            <p className="num mt-1 text-lg font-bold min-[420px]:text-2xl">{x}</p>
            <p className="num mt-0.5 text-xs text-muted">{T ?? tx("آخر 30 يوم", "Last 30 days")}</p>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <AdminCard title={tx("الطلبات باليوم", "Orders per day")} text={tx("آخر 30 يوم", "Last 30 days")}>
          <div className="pt-12">
            <TrendBars
              label={tx("الطلبات باليوم", "Orders per day")}
              rows={detail.days.map((p) => ({
                key: p.date,
                short: dayMonth(p.date),
                value: p.count,
                text: String(p.count),
                tip: (
                  <>
                    {dayMonth(p.date)}
                    {" · "}
                    {p.count} {tx("طلب", "orders")}
                    <br />
                    {formatMoney(p.total, detail.currency, lang)}
                    {" · "}
                    {p.visits} {tx("زيارة", "visits")}
                  </>
                ),
              }))}
            />
          </div>
        </AdminCard>
        <AdminCard
          title={tx("تجهيز المنيو", "Setup")}
          action={
            <bdi dir="ltr" className="num text-sm font-bold text-brand-ink">
              {l}
              {" / "}
              {detail.steps.length}
            </bdi>
          }
        >
          <ul className="space-y-2.5">
            {detail.steps.map((p) => (
              <li key={p.id} className={cx("flex items-center gap-3 text-sm font-medium", p.done && "text-muted")}>
                <span
                  className={cx(
                    "grid size-6 shrink-0 place-items-center rounded-full",
                    p.done ? "bg-brand-soft text-brand-ink" : "border-2 border-line",
                  )}
                >
                  {p.done && <CheckIcon size={14} strokeWidth={3} />}
                </span>
                {p.title[lang]}
              </li>
            ))}
          </ul>
        </AdminCard>
        <AdminCard title={tx("الأصناف الأكثر طلباً", "Top items")}>
          {detail.items.length ? (
            f(
              detail.items.map((p) => ({
                name: p.name[lang] || p.name.ar || p.name.en,
                n: p.qty,
              })),
            )
          ) : (
            <p className="text-sm text-muted">{tx("بتبيّن مع أول طلبات", "Shows with the first orders")}</p>
          )}
        </AdminCard>
        <AdminCard title={tx("من وين بتجي الطلبات", "Where orders come from")}>
          {detail.sources.length ? (
            f(
              detail.sources.map((p) => ({
                name: SOURCE_NAMES[p.source]?.[lang === "ar" ? 0 : 1] ?? p.source,
                n: p.count,
              })),
            )
          ) : (
            <p className="text-sm text-muted">{tx("بتبيّن مع أول طلبات", "Shows with the first orders")}</p>
          )}
          <p className="num mt-4 border-t border-line pt-3 text-sm text-muted">
            {detail.types
              .filter((p) => p.count)
              .map((p) => `${TYPE_NAMES[p.type][lang]} ${p.count}`)
              .join(" · ")}
          </p>
        </AdminCard>
        <AdminCard title={tx("معلومات", "Details")}>
          <dl className="divide-y divide-line text-sm">
            {m.map(([p, x]) => (
              <div key={p} className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-muted">{p}</dt>
                <dd className="num font-semibold">{x}</dd>
              </div>
            ))}
          </dl>
        </AdminCard>
        <AdminCard
          title={tx("حركات المطعم", "Activity")}
          action={
            <Link
              href={href(row.slug, "account")}
              className="flex min-h-11 items-center text-sm font-semibold text-brand-ink"
            >
              {tx("الحساب", "Account")}
            </Link>
          }
        >
          <PlacesTable rows={detail.audit.slice(0, 8)} data={data} tx={tx} lang={lang} short />
        </AdminCard>
      </div>
    </div>
  );
}

export function MoneyTab(e) {
  let { row, data, tx, lang, run, busy } = e,
    { now } = data,
    i = (oe) => localDay(yearLater(oe === row.plan && row.until && row.until > now ? row.until : now)),
    c = row.request ?? (row.lapsed || row.plan),
    [f, m] = useState(!!row.request || !!row.lapsed),
    [p, x] = useState(c),
    [T, E] = useState(() => i(c)),
    [v, g] = useState(() => String(PLANS[c].yearlyUsd)),
    [y, S] = useState(""),
    [w, N] = useState("transfer"),
    [P, k] = useState(""),
    [$, A] = useState(null),
    R = data.ledger.filter((oe) => oe.slug === row.slug),
    M = (oe) => R.reduce((ee, me) => (me.type === oe && me.status === "ok" ? ee + me.cents : ee), 0),
    _ = (oe) => {
      (x(oe), E(i(oe)), g(String(PLANS[oe].yearlyUsd)));
    },
    G = row.until && row.from ? row.until - row.from : 0,
    V = G > 0 ? Math.min(100, Math.max(0, ((now - row.from) / G) * 100)) : 0,
    B = (oe) => (ee) => oe(latinDigits(ee.target.value).replace(/[^\d.]/g, "")),
    X = Number(v || 0) - Number(y || 0),
    q =
      row.due > 0
        ? tx(
            `مرحباً ${row.owner ?? ""}، تذكير من زيتون: باقي على ${row.name} مبلغ ${formatMoney(row.due, "USD", "ar")}. إذا دفعت، بلّغنا من لوحتك: الإعدادات ← اشتراكي.`,
            `Hi ${row.owner ?? ""}, a reminder from Zaytoon: ${row.name} still owes ${formatMoney(row.due, "USD", "en")}. If you've paid, tell us from your dashboard: Settings → My plan.`,
          )
        : tx(
            `مرحباً ${row.owner ?? ""}، اشتراك ${row.name} بزيتون (${PLANS[row.plan].name.ar}) بينتهي بتاريخ ${row.until ? longDate(row.until, "ar") : ""}. بتحب نجدّدلك ياه؟`,
            `Hi ${row.owner ?? ""}, ${row.name}'s ${PLANS[row.plan].name.en} plan ends on ${row.until ? longDate(row.until, "en") : ""}. Shall we renew it?`,
          ),
    de = row.contact || row.whatsapp;
  return (
    <div className="space-y-5">
      {row.request && (
        <p role="status" className="rounded-2xl bg-alert-soft p-4 font-semibold leading-7 text-alert">
          {tx(
            `طلب الباقة ${PLANS[row.request].name.ar}. اتفق معه على الدفع، وبعدها فعّلها من تحت.`,
            `Asked for ${PLANS[row.request].name.en}. Agree on payment, then activate it below.`,
          )}{" "}
          <button
            type="button"
            onClick={() => run("reject", {}, tx("انشال الطلب", "Request dismissed"))}
            className="min-h-9 px-2 underline"
          >
            {tx("شيل الطلب", "Dismiss")}
          </button>
        </p>
      )}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.35fr]">
        <div className="space-y-5">
          <AdminCard title={tx("الاشتراك الحالي", "Current plan")} action={<PlanBadge plan={row.plan} lang={lang} />}>
            {row.plan === "free" ? (
              <p className="leading-7 text-muted">
                {row.lapsed ? (
                  <PlaceState row={row} now={now} tx={tx} lang={lang} />
                ) : (
                  tx("على المجانية، بلا تاريخ انتهاء.", "On Free, with no end date.")
                )}
              </p>
            ) : (
              <>
                <PlaceState row={row} now={now} tx={tx} lang={lang} />
                {G > 0 && (
                  <>
                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className={cx("h-full rounded-full", row.until - now < 30 * DAY ? "bg-alert-solid" : "bg-lime")}
                        style={{
                          width: `${V}%`,
                        }}
                      />
                    </div>
                    <p className="num mt-1.5 flex justify-between text-xs text-muted">
                      <span>{longDate(row.from, lang)}</span>
                      <span>{longDate(row.until, lang)}</span>
                    </p>
                  </>
                )}
              </>
            )}
            {!f && (
              <Button className="mt-4 w-full" onClick={() => m(true)}>
                {row.plan === "free"
                  ? tx("فعّل باقة", "Activate a plan")
                  : tx("جدّد أو غيّر الباقة", "Renew or change plan")}
              </Button>
            )}
          </AdminCard>
          <AdminCard title={tx("كشف الحساب", "Balance")}>
            <dl className="divide-y divide-line">
              {[
                [tx("المستحقات", "Charges"), M("charge")],
                [tx("دفع", "Paid"), M("payment")],
              ].map(([oe, ee]) => (
                <div key={oe} className="flex justify-between py-2.5">
                  <dt className="text-muted">{oe}</dt>
                  <dd className="font-semibold">
                    <Money v={ee} c="USD" lang={lang} />
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between py-3 text-lg">
                <dt className="font-bold">{tx("الباقي", "Balance")}</dt>
                <dd>
                  <Balance cents={row.due} tx={tx} lang={lang} />
                </dd>
              </div>
            </dl>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button onClick={() => A("payment")}>{tx("سجّل دفعة", "Record payment")}</Button>
              <Button variant="outline" onClick={() => A("charge")}>
                {tx("أضف مستحق", "Add charge")}
              </Button>
            </div>
            {de && (row.due > 0 || (row.plan !== "free" && row.until !== null)) && (
              <a
                href={whatsappLink(de, q)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
              >
                <MessageCircleIcon size={17} />{" "}
                {row.due > 0
                  ? tx("ذكّره بالمبلغ واتساب", "Remind about the balance")
                  : tx("ذكّره بالتجديد واتساب", "Remind about renewal")}
              </a>
            )}
          </AdminCard>
        </div>
        <div className="space-y-5">
          {f && (
            <AdminCard
              title={
                row.plan === "free" ? tx("تفعيل باقة", "Activate a plan") : tx("تجديد أو تغيير", "Renew or change")
              }
              action={
                <Button variant="ghost" onClick={() => m(false)}>
                  {tx("سكّر", "Close")}
                </Button>
              }
            >
              <form
                className="space-y-4"
                onSubmit={(oe) => {
                  oe.preventDefault();
                  let ee = p === "free";
                  run(
                    "plan",
                    {
                      plan: p,
                      until: ee ? null : endOfDay(T),
                      price: ee ? 0 : Number(v || 0),
                      amount: ee ? 0 : Number(y || 0),
                      method: w,
                      note: P,
                    },
                    tx("انحفظ الاشتراك", "Subscription saved"),
                  ).then((me) => {
                    me && (m(false), S(""), k(""));
                  });
                }}
              >
                <PlanPicker value={p} onPick={_} lang={lang} label={tx("الباقة", "Plan")} />
                {p !== "free" && (
                  <>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <Field label={tx("بتنتهي بتاريخ", "Ends on")} hint={tx("فاضي = بلا انتهاء", "Empty = never")}>
                        <DateInput value={T} onChange={(oe) => E(oe)} />
                      </Field>
                      <Field
                        label={tx("السعر المتفق ($)", "Agreed price ($)")}
                        hint={tx("بينضاف على حسابه", "Added to their balance")}
                      >
                        <input
                          inputMode="decimal"
                          dir="ltr"
                          value={v}
                          onChange={B(g)}
                          className={cx(inputClass, "num")}
                        />
                      </Field>
                      <Field
                        label={tx("دفع منه هلق ($)", "Paid now ($)")}
                        hint={
                          X > 0
                            ? tx(`بيبقى عليه ${X.toFixed(2)}`, `${X.toFixed(2)} will remain`)
                            : tx("دفع كامل", "Paid in full")
                        }
                      >
                        <input
                          inputMode="decimal"
                          dir="ltr"
                          value={y}
                          onChange={B(S)}
                          placeholder="0"
                          className={cx(inputClass, "num")}
                        />
                      </Field>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={tx("طريقة الدفع", "Method")}>
                        <select value={w} onChange={(oe) => N(oe.target.value)} className={inputClass}>
                          {Object.entries(payMethodNames(tx)).map(([oe, ee]) => (
                            <option key={oe} value={oe}>
                              {ee}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label={tx("ملاحظة", "Note")}>
                        <input value={P} maxLength={200} onChange={(oe) => k(oe.target.value)} className={inputClass} />
                      </Field>
                    </div>
                  </>
                )}
                <Button type="submit" busy={busy === "plan"}>
                  {p === "free"
                    ? tx("رجّعه للمجانية", "Move to Free")
                    : p === row.plan
                      ? tx("جدّد الاشتراك", "Renew")
                      : tx(`فعّل ${PLANS[p].name.ar}`, `Activate ${PLANS[p].name.en}`)}
                </Button>
                <p className="text-xs leading-5 text-muted">
                  {tx(
                    "بعد الانتهاء في 7 أيام سماح، وبعدها بيرجع للمجانية لحاله وبياناته بتضل محفوظة.",
                    "After it ends there are 7 days of grace, then it moves to Free on its own. All data is kept.",
                  )}
                </p>
              </form>
            </AdminCard>
          )}
          <section className="overflow-hidden rounded-2xl border border-line bg-surface">
            <h2 className="border-b border-line px-4 py-3.5 font-bold sm:px-5">
              {tx("كل الحركات المالية", "All entries")}
            </h2>
            {R.length ? (
              <MoveList {...e} rows={R} />
            ) : (
              <p className="px-5 py-12 text-center text-muted">
                {tx("ما في دفعات ولا مستحقات بعد", "No payments or charges yet")}
              </p>
            )}
          </section>
        </div>
      </div>
      {$ && <ClientMoneySheet {...e} slug={row.slug} type={$} suggest={row.due} onClose={() => A(null)} />}
    </div>
  );
}

export function BranchesTab({ row, data, tx, lang, run, busy }) {
  let [s, l] = useState(row.domain ?? ""),
    i = adminMenuUrl(row),
    c = data.site ? bareDomain(data.site) : "",
    f = !data.site,
    m = row.domain ? row.domainState : null,
    p = {
      live: {
        tone: "good",
        name: tx("شغّال", "Live"),
        text: tx(
          "الدومين مربوط، وروابط المطعم ورموزه الجديدة بتطلع عليه.",
          "Connected. The restaurant's links and new codes use it.",
        ),
      },
      nossl: {
        tone: "warn",
        name: tx("بلا شهادة أمان", "No certificate"),
        text: tx(
          "الدومين واصل للسيرفر، بس HTTPS لسا مش جاهز. انطر شوي أو راجع إعداد الشهادات على السيرفر.",
          "It reaches the server but HTTPS isn't ready. Wait a little, or check the server's certificates.",
        ),
      },
      other: {
        tone: "warn",
        name: tx("بيوصل لمكان تاني", "Points elsewhere"),
        text: tx(
          "الدومين موجود، بس مش واصل لسيرفر زيتون. راجع السجلات تحت.",
          "The domain exists but doesn't reach Zaytoon. Check the records below.",
        ),
      },
      none: {
        tone: "bad",
        name: tx("مش مربوط", "Not connected"),
        text: tx(
          "ما لقينا للدومين أي عنوان. أضف السجل تحت، وبياخد من دقايق لكذا ساعة.",
          "No address found for it. Add the record below; it takes minutes to a few hours.",
        ),
      },
    },
    x = [
      ["instagram", "انستغرام", "Instagram"],
      ["tiktok", "تيك توك", "TikTok"],
      ["whatsapp", "واتساب", "WhatsApp"],
      ["google", "خرائط جوجل", "Google Maps"],
    ],
    T = (E) =>
      run(
        "info",
        {
          domain: E,
          city: row.city,
          contact: row.contact,
          name: row.owner,
          email: row.email,
        },
        E
          ? tx("انحفظ الدومين. افحص الربط بعد ما تضيف السجل", "Domain saved. Check it after adding the record")
          : tx("انشال الدومين", "Domain removed"),
      );
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5">
        <AdminCard title={tx("رابط المنيو", "Menu link")}>
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-2 p-2 ps-4">
            <a
              href={i}
              target="_blank"
              dir="ltr"
              className="min-w-0 flex-1 basis-48 truncate py-2.5 font-bold hover:underline"
            >
              {bareDomain(i)}
            </a>
            <CopyText
              text={i}
              label={tx("انسخ الرابط", "Copy link")}
              tx={tx}
              className={"bg-brand px-4 text-on-brand hover:bg-brand/90 [&_svg]:text-current"}
            />
          </div>
          {f && (
            <p className="mt-3 text-sm leading-6 text-alert">
              {tx(
                "هاد عنوان مؤقت لهالجهاز. لما تنشر الموقع، حط رابطه بصفحة «إعدادات الموقع» وكل الروابط بتتغيّر لحالها.",
                "This address is temporary. Once the site is live, set its link under Site settings and every link updates itself.",
              )}
            </p>
          )}
          <p className="mb-1 mt-5 text-sm font-semibold">{tx("رابط لكل منصة", "A link per platform")}</p>
          <ul className="grid gap-x-4 sm:grid-cols-2">
            {x.map(([E, v, g]) => (
              <li key={E} className="flex items-center justify-between border-b border-line">
                <span className="text-sm">{lang === "ar" ? v : g}</span>
                <CopyText text={`${i}?src=${E}`} label={tx("انسخ", "Copy")} tx={tx} className="text-brand-ink" />
              </li>
            ))}
          </ul>
        </AdminCard>
        <AdminCard
          title={tx("دومين خاص بالمطعم", "Custom domain")}
          text={tx(
            "الزبون بيفتح المنيو من اسم المطعم نفسه، بدل رابط زيتون.",
            "Customers open the menu on the restaurant's own name.",
          )}
          action={m && <Tag tone={p[m].tone}>{p[m].name}</Tag>}
        >
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(E) => {
              (E.preventDefault(), T(s));
            }}
          >
            <div className="min-w-0 flex-1 basis-56">
              <Field label={tx("الدومين", "Domain")}>
                <input
                  dir="ltr"
                  value={s}
                  placeholder="menu.example.com"
                  onChange={(E) => l(E.target.value)}
                  className={inputClass}
                />
              </Field>
            </div>
            <Button type="submit" busy={busy === "info"} disabled={s.trim() === (row.domain ?? "")}>
              {tx("احفظ", "Save")}
            </Button>
          </form>
          {row.domain && (
            <div className="mt-4 space-y-4">
              {m && (
                <p className="text-sm leading-6 text-muted">
                  {p[m].text}{" "}
                  {row.domainAt && (
                    <span className="num">
                      {tx("آخر فحص", "Checked")} {longDate(row.domainAt, lang, true)}
                    </span>
                  )}
                </p>
              )}
              {m !== "live" && (
                <div className="rounded-xl bg-surface-2 p-4 text-sm leading-7">
                  <p className="font-semibold">
                    {tx("أضف هالسجل عند شركة الدومين:", "Add this record at the domain provider:")}
                  </p>
                  {c ? (
                    <dl dir="ltr" className="mt-2 grid grid-cols-[4rem_1fr] gap-y-1 text-start">
                      <dt className="text-muted">Type</dt>
                      <dd className="font-bold">CNAME</dd>
                      <dt className="text-muted">Name</dt>
                      <dd className="flex items-center break-all font-bold">
                        {row.domain.split(".").length > 2 ? row.domain.split(".")[0] : "@"}
                      </dd>
                      <dt className="text-muted">Value</dt>
                      <dd className="break-all font-bold">{c}</dd>
                    </dl>
                  ) : (
                    <p className="text-alert">
                      {tx(
                        "حدّد رابط الموقع أول من «إعدادات الموقع»، حتى نعطيك السجل الصحيح.",
                        "Set the site link under Site settings first, so we can show the right record.",
                      )}
                    </p>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="soft"
                  busy={busy === "checkDomain"}
                  onClick={() => run("checkDomain", {}, tx("انفحص الربط، شوف الحالة", "Checked, see the status"))}
                >
                  <RefreshCwIcon size={17} /> {tx("افحص الربط", "Check connection")}
                </Button>
                <Button
                  variant="ghost"
                  className="text-danger"
                  onClick={() => {
                    (l(""), T(""));
                  }}
                >
                  {tx("شيل الدومين", "Remove domain")}
                </Button>
              </div>
            </div>
          )}
        </AdminCard>
      </div>
      <AdminCard title={tx("رمز QR", "QR code")}>
        <div className="flex flex-col items-center gap-4">
          <QrCode
            text={`${i}?src=qr`}
            label={tx("رمز المنيو", "Menu code")}
            className="w-60 rounded-2xl border border-line"
          />
          <Button
            onClick={() => {
              drawQr(`qr-${row.slug}`, `${i}?src=qr`, row.name, tx("امسح وشوف المنيو", "Scan for the menu"));
            }}
          >
            <DownloadIcon size={18} /> {tx("نزّل الرمز للطباعة", "Download to print")}
          </Button>
          {f && (
            <p className="text-center text-sm font-semibold leading-6 text-danger">
              {tx(
                "لا تطبعه هلق: الرمز بيفتح على عنوان هالجهاز بس.",
                "Don't print it yet: it only opens this computer's address.",
              )}
            </p>
          )}
          <p className="flex items-center gap-2 text-center text-xs leading-5 text-muted">
            <GlobeIcon size={15} className="shrink-0" />{" "}
            <span dir="ltr" className="break-all">
              {bareDomain(menuUrl(row.slug))}
            </span>
          </p>
        </div>
      </AdminCard>
    </div>
  );
}

export function LinksTab({ row, detail, tx, lang, data, run, busy, act, say }) {
  let l = {
      name: row.owner ?? "",
      email: row.email ?? "",
      contact: row.contact,
      city: row.city,
    },
    [i, c] = useState(l),
    [f, m] = useState(row.notes),
    [p, x] = useState(""),
    [T, E] = useState(false),
    v = JSON.stringify(i) !== JSON.stringify(l),
    g = (w, N, P, k) => (
      <Field label={N} hint={k}>
        <input
          dir={P ? "ltr" : undefined}
          autoComplete="off"
          value={i[w]}
          onChange={($) =>
            c({
              ...i,
              [w]: w === "contact" ? latinDigits($.target.value) : $.target.value,
            })
          }
          className={cx(inputClass, P && "rtl:text-right")}
        />
      </Field>
    ),
    y = row.contact || row.whatsapp,
    S = tx(
      `أهلاً ${row.owner ?? ""} بزيتون!
منيو ${row.name}: ${adminMenuUrl(row)}
لوحة التحكم: ${siteUrl()}/login
إيميل الدخول: ${row.email}
كلمة السر بنبعتلك ياها برسالة لحالها.`,
      `Welcome to Zaytoon, ${row.owner ?? ""}!
${row.name} menu: ${adminMenuUrl(row)}
Dashboard: ${siteUrl()}/login
Sign-in email: ${row.email}
We'll send the password separately.`,
    );
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <div className="space-y-5">
        <AdminCard title={tx("بيانات صاحب المطعم", "Owner")}>
          <form
            className="space-y-4"
            onSubmit={(w) => {
              (w.preventDefault(),
                run(
                  "info",
                  {
                    ...i,
                    domain: row.domain ?? "",
                  },
                  tx("انحفظت البيانات", "Details saved"),
                ));
            }}
          >
            {row.email && (
              <div className="grid gap-4 sm:grid-cols-2">
                {g("name", tx("الاسم", "Name"))}
                {g("email", tx("إيميل الدخول", "Sign-in email"), true)}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {g("contact", tx("جواله الشخصي", "Personal phone"), true, tx("مع رمز الدولة", "With country code"))}
              {g("city", tx("المدينة", "City"))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" busy={busy === "info"} disabled={!v}>
                {tx("احفظ البيانات", "Save details")}
              </Button>
              {y && row.email && (
                <a
                  href={whatsappLink(y, S)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
                >
                  <MessageCircleIcon size={17} /> {tx("ابعتله بيانات الدخول", "Send sign-in details")}
                </a>
              )}
            </div>
          </form>
        </AdminCard>
        {row.email && (
          <AdminCard
            title={tx("كلمة سر جديدة", "New password")}
            text={tx("بيطلع من كل الأجهزة المفتوحة.", "They're signed out everywhere.")}
          >
            <PasswordField tx={tx} autoComplete="new-password" value={p} onChange={x} />
            <Button
              variant="soft"
              className="mt-3"
              busy={busy === "password"}
              disabled={p.length < 8}
              onClick={async () => {
                (await run(
                  "password",
                  {
                    password: p,
                  },
                  tx("تغيّرت كلمة السر", "Password changed"),
                )) && x("");
              }}
            >
              {tx("غيّر كلمة السر", "Change password")}
            </Button>
          </AdminCard>
        )}
        <AdminCard title={tx("حسابات الكاشير", "Cashiers")}>
          {detail ? (
            detail.cashiers.length ? (
              <ul className="divide-y divide-line">
                {detail.cashiers.map((w) => (
                  <li key={w.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{w.name}</p>
                      <p dir="ltr" className="truncate text-sm text-muted rtl:text-right">
                        {w.email ?? "–"}
                      </p>
                    </div>
                    <span className="text-sm text-muted">
                      {w.lastLogin ? daysAgo(w.lastLogin, data.now, tx) : tx("ما دخل بعد", "Never signed in")}
                    </span>
                    {!w.active && <Tag tone="bad">{tx("موقوف", "Off")}</Tag>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{tx("ما عنده كاشير", "No cashiers")}</p>
            )
          ) : (
            <div className="skeleton h-16 rounded-xl" />
          )}
        </AdminCard>
      </div>
      <div className="space-y-5">
        <AdminCard
          title={tx("ملاحظات الفريق", "Team notes")}
          text={tx("بيشوفها فريق زيتون بس.", "Only the Zaytoon team sees this.")}
        >
          <textarea
            value={f}
            onChange={(w) => m(w.target.value)}
            rows={5}
            maxLength={2e3}
            aria-label={tx("ملاحظات الفريق", "Team notes")}
            className={cx(inputClass, "h-auto py-2.5 leading-7")}
          />
          <Button
            variant="soft"
            className="mt-3"
            disabled={f === row.notes}
            busy={busy === "notes"}
            onClick={() =>
              run(
                "notes",
                {
                  notes: f,
                },
                tx("انحفظت الملاحظات", "Notes saved"),
              )
            }
          >
            {tx("احفظ الملاحظات", "Save notes")}
          </Button>
        </AdminCard>
        <AdminCard title={tx("سجل المطعم", "Restaurant log")}>
          {detail ? (
            <PlacesTable rows={detail.audit} data={data} tx={tx} lang={lang} short />
          ) : (
            <div className="skeleton h-32 rounded-xl" />
          )}
        </AdminCard>
        {!row.suspended && (
          <AdminCard title={tx("إيقاف المطعم", "Pause restaurant")}>
            <p className="mb-3 text-sm leading-6 text-muted">
              {tx(
                "المنيو بيسكّر عند الزباين، والمالك والكاشير ما بيقدروا يشتغلوا. البيانات بتضل محفوظة.",
                "Customers can't open the menu, and the owner and cashiers are locked out. Data is kept.",
              )}
            </p>
            {T ? (
              <div className="flex gap-2">
                <Button
                  className="bg-danger text-surface"
                  busy={busy === "suspend"}
                  onClick={() => {
                    (E(false),
                      run(
                        "suspend",
                        {
                          on: true,
                        },
                        tx("توقف المطعم", "Restaurant paused"),
                      ));
                  }}
                >
                  {tx("أكّد الإيقاف", "Confirm pause")}
                </Button>
                <Button variant="ghost" onClick={() => E(false)}>
                  {tx("لأ", "No")}
                </Button>
              </div>
            ) : (
              <Button variant="outline" className="text-danger" onClick={() => E(true)}>
                <CirclePauseIcon size={18} /> {tx("وقّفه", "Pause it")}
              </Button>
            )}
          </AdminCard>
        )}
        {!row.parent && !row.sample && <DeleteRestaurant row={row} tx={tx} act={act} say={say} />}
      </div>
    </div>
  );
}
