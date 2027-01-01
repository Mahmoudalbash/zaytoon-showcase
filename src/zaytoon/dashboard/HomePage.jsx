"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { Card, FoldCard, PlanTag, Switch, saveErrors, useDash } from "./kit";
import { adviceList, menuIssues, setupSteps } from "./advice";
import { staffActions } from "../data/hooks";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BadgePercentIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleExclamationPointIcon,
  CircleOffIcon,
  CopyIcon,
  EyeOffIcon,
  LightbulbIcon,
  PlusIcon,
  TriangleExclamationPointIcon,
  XIcon,
} from "../ui/icons";
import { Button, IconButton, Money, cx } from "../ui/basics";
import { HELP_TOPICS } from "./helpTopics";
import { dailySummary, ordersIn, percentChange, salesTotals } from "../lib/reports";
import { ORDER_TYPES, typePausedUntil } from "../lib/payment";
import { TYPE_ICONS } from "../ui/orderParts";
import { TYPE_NAMES, clockTime, orderNo, shortDate } from "../lib/orderTexts";
import { useSession } from "../ui/preferences";
import { useMenuUrl } from "./links";
import { addDays, businessDate } from "../lib/time";
import { planHas } from "../lib/plans";
import { LeafGhost } from "../ui/Logo";
import { StatusBadge, TypeBadge } from "../ui/orderStatus";

export function SetupCard() {
  let { db, tx, toast } = useDash(),
    n = db.restaurant.setupHidden ?? [],
    r = setupSteps(db),
    o = r.filter((w) => w.must),
    i = r.filter((w) => !w.must && !n.includes(w.id)),
    l = o.filter((w) => !w.done),
    u = i.filter((w) => !w.done),
    [c, f] = useState(l[0]?.id ?? null),
    [m, p] = useState(false),
    y = (w) =>
      staffActions.updateRestaurant({
        setupHidden: w,
      });
  if (!l.length && !u.length) return null;
  let S = o.length - l.length,
    v = (w) => (
      <SetupStep
        key={w.id}
        step={w}
        open={c === w.id}
        onToggle={() => f(c === w.id ? null : w.id)}
        onHide={
          w.must
            ? undefined
            : () => {
                (y([...n, w.id]),
                  toast(tx("تخبّت الخطوة", "Step hidden"), {
                    undo: () => y(n),
                  }));
              }
        }
      />
    );
  return (
    <Card
      title={l.length ? tx("جهّز منيو محلّك", "Get your menu ready") : tx("إضافات بتفيدك", "Nice extras")}
      text={
        l.length
          ? tx(
              "خلّص المهم أول، والباقي على راحتك. اضغط أي خطوة وبيطلعلك كيف.",
              "Finish the important ones first, the rest can wait. Tap any step to see how.",
            )
          : tx(
              "المهم كله جاهز. هدول بيزيدوا مبيعاتك، وفيك تخبّي اللي ما بدك ياه.",
              "Everything important is done. These help you sell more; hide any you don't need.",
            )
      }
      action={
        l.length > 0 && (
          <span className="num shrink-0 text-sm font-bold text-brand-ink">
            {S} {tx("من", "of")} {o.length}
          </span>
        )
      }
    >
      {l.length > 0 && (
        <>
          <div
            className="mb-2 h-2 overflow-hidden rounded-full bg-surface-2"
            role="progressbar"
            aria-valuenow={S}
            aria-valuemin={0}
            aria-valuemax={o.length}
            aria-label={tx("تقدّم التجهيز", "Setup progress")}
          >
            <div
              className="h-full rounded-full bg-lime transition-[width]"
              style={{
                width: `${(S / o.length) * 100}%`,
              }}
            />
          </div>
          <ul className="divide-y divide-line">{l.map(v)}</ul>
          {S > 0 && (
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <CheckIcon size={16} className="text-brand-ink" />{" "}
              {o
                .filter((w) => w.done)
                .map((w) => tx(w.title.ar, w.title.en))
                .join(tx("، ", ", "))}
            </p>
          )}
        </>
      )}
      {(u.length > 0 || n.length > 0) && (
        <div className={cx(l.length > 0 && "mt-3 border-t border-line pt-1")}>
          {l.length > 0 && (
            <button
              type="button"
              aria-expanded={m}
              onClick={() => p(!m)}
              className="flex min-h-12 w-full items-center gap-2 text-start font-semibold text-muted"
            >
              <span className="flex-1">
                {tx("اختياري", "Optional")} <span className="num">({u.length})</span>
              </span>
              <ChevronDownIcon size={18} className={cx("transition", m && "rotate-180")} />
            </button>
          )}
          {(m || !l.length) && (
            <>
              <ul className="divide-y divide-line">{u.map(v)}</ul>
              {n.length > 0 && (
                <button
                  type="button"
                  onClick={() => y([])}
                  className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink underline underline-offset-4"
                >
                  {tx(`رجّع اللي خبّيته (${n.length})`, `Show hidden steps (${n.length})`)}
                </button>
              )}
            </>
          )}
        </div>
      )}
    </Card>
  );
}

export function SetupStep({ step, open, onToggle, onHide }) {
  let { tx, lang } = useDash(),
    Icon = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon,
    l = HELP_TOPICS.find((u) => u.id === step.article);
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-start"
      >
        <span className={cx("size-6 shrink-0 rounded-full border-2", step.must ? "border-brand" : "border-line")} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-6">{step.title[lang]}</span>
          {step.note && <span className="num block text-sm text-muted">{step.note[lang]}</span>}
        </span>
        <ChevronDownIcon size={18} className={cx("shrink-0 text-muted transition", open && "rotate-180")} />
      </button>
      {open && (
        <div className="mb-3 rounded-2xl bg-surface-2 p-4">
          <p className="leading-7">{step.why[lang]}</p>
          {l && (
            <ol className="mt-3 space-y-2">
              {l.steps.slice(0, 5).map((u, c) => (
                <li key={u.en} className="flex gap-3 text-sm leading-6">
                  <span
                    aria-hidden
                    className="num grid size-6 shrink-0 place-items-center rounded-full bg-brand text-xs font-bold text-on-brand"
                  >
                    {c + 1}
                  </span>
                  <span className="min-w-0">{u[lang]}</span>
                </li>
              ))}
            </ol>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={step.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand px-5 font-semibold text-on-brand"
            >
              {tx("يلا نعملها", "Do it now")} <Icon size={17} />
            </Link>
            {onHide && (
              <Button variant="ghost" onClick={onHide}>
                <EyeOffIcon size={17} /> {tx("ما بدي ياها، خبّيها", "Not for me, hide it")}
              </Button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export function Delta({ now, before, label, onDark }) {
  let { tx } = useDash(),
    o = percentChange(now, before),
    i = onDark ? "text-white/75" : "text-muted";
  if (o === null)
    return <p className={cx("mt-1 text-xs", i)}>{tx("ما في رقم سابق للمقارنة", "Nothing earlier to compare")}</p>;
  let Icon = o < 0 ? ArrowDownIcon : ArrowUpIcon;
  return (
    <p
      className={cx(
        "num mt-1 flex flex-wrap items-center gap-1 text-xs",
        onDark ? (o < 0 ? "text-[#ffb4ab]" : "text-lime-soft") : o < 0 ? "text-danger" : "text-brand-ink",
      )}
    >
      <span className="inline-flex items-center gap-0.5 font-bold">
        {o !== 0 && <Icon size={14} />}
        <span dir="ltr">{Math.abs(o)}%</span>
      </span>
      <span className={i}>{label}</span>
    </p>
  );
}

export function Figure({ label, value, children }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="num mt-1 text-lg font-bold min-[420px]:text-2xl">{value}</p>
      {children}
    </div>
  );
}

export function LoyaltyFigures() {
  let { db, lang, tx, now, toast } = useDash(),
    o = db.restaurant;
  return (
    <Card
      title={tx("شو بتستقبل هلق؟", "What are you taking right now?")}
      text={tx("اللي بتطفيه بيختفي من المنيو فوراً", "Anything you switch off leaves the menu right away")}
    >
      <div className="grid gap-2 sm:grid-cols-3">
        {ORDER_TYPES.map((i) => {
          let Icon = TYPE_ICONS[i],
            u = o.orderTypes[i],
            c = u ? typePausedUntil(o, i, now) : null,
            f = () => {
              let m = staffActions.updateRestaurant({
                orderTypes: {
                  ...o.orderTypes,
                  [i]: !u,
                },
              });
              if (!m.ok)
                return toast(saveErrors(tx, m.error), {
                  bad: true,
                });
              toast(
                u
                  ? tx(
                      `انلغى ${TYPE_NAMES[i].ar}، واختفى من المنيو`,
                      `${TYPE_NAMES[i].en} is off and gone from the menu`,
                    )
                  : tx(`رجع ${TYPE_NAMES[i].ar} للمنيو`, `${TYPE_NAMES[i].en} is back on the menu`),
                {
                  undo: () =>
                    staffActions.updateRestaurant({
                      orderTypes: {
                        ...o.orderTypes,
                      },
                    }),
                },
              );
            };
          return (
            <div
              key={i}
              className={cx(
                "rounded-2xl border transition",
                c ? "border-alert-solid" : u ? "border-brand/40 bg-brand-soft" : "border-line",
              )}
            >
              <button
                type="button"
                role="switch"
                aria-checked={u}
                onClick={f}
                className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-start"
              >
                <Icon size={22} className={u ? "text-brand-ink" : "text-muted"} />
                <span className="flex-1">
                  <span className="block font-bold">{TYPE_NAMES[i][lang]}</span>
                  <span className={cx("num block text-xs", c ? "text-alert" : "text-muted")}>
                    {u
                      ? c
                        ? tx(
                            `وقّفه ${o.typePause[i].by} لحد ${clockTime(c, o.timezone, lang)}`,
                            `Paused by ${o.typePause[i].by} until ${clockTime(c, o.timezone, lang)}`,
                          )
                        : tx("شغّال", "On")
                      : tx("ملغي من المنيو", "Off the menu")}
                  </span>
                </span>
                <Switch on={u} />
              </button>
              {c && (
                <Button
                  variant="ghost"
                  className="mb-1 ms-1 text-alert"
                  onClick={() => staffActions.pauseType(i, null)}
                >
                  {tx("رجّعه هلق", "Resume now")}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function HomePage() {
  let { db, lang, tx, now, openPlans, toast } = useDash(),
    [i] = useSession(),
    l = useMenuUrl(),
    u = db.restaurant,
    c = businessDate(u, now),
    { today, before } = dailySummary(db, c, now),
    p = adviceList(db, now),
    [y, S] = useState(false),
    Icon = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon,
    w = tx("عن أمس لنفس الساعة", "vs yesterday by this hour"),
    b = planHas(u.plan, "ordersPage")
      ? db.orders
          .filter((C) => C.businessDate === c && !C.deleted)
          .sort((C, O) => O.createdAt - C.createdAt)
          .slice(0, 6)
      : [],
    x = Array.from(
      {
        length: 7,
      },
      (C, O) => {
        let T = addDays(c, O - 6);
        return {
          d: T,
          total: salesTotals(
            ordersIn(db.orders, {
              from: T,
              to: T,
            }),
            u.currency,
          ).total,
        };
      },
    ),
    k = Math.max(1, ...x.map((C) => C.total)),
    I = !db.orders.length,
    E = async () => {
      try {
        (await navigator.clipboard.writeText(l),
          toast(tx("انتسخ رابط المنيو. الصقه وين ما بدك", "Menu link copied. Paste it anywhere")));
      } catch {
        toast(tx("ما قدرنا ننسخ. بتلاقي الرابط بصفحة الرابط ورمز QR", "Couldn't copy. Find it under Link & QR code"), {
          bad: true,
        });
      }
    },
    z =
      "flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface px-4 text-start font-semibold transition hover:border-brand";
  return (
    <>
      <header className="mb-5">
        <h1 className="text-2xl font-bold sm:text-3xl">
          {tx("أهلاً", "Welcome")} {i?.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-muted">{shortDate(c, lang)}</p>
      </header>
      {db.billing &&
        (db.billing.lapsed ||
          (u.plan !== "free" && db.billing.until !== null && db.billing.until < now + 14 * 864e5)) &&
        (() => {
          let C = db.billing,
            O = C.until === null ? 0 : Math.ceil((C.until - now) / 864e5);
          return (
            <Link
              href="/dashboard/settings?tab=billing"
              role="status"
              className={cx(
                "mb-4 flex min-h-14 items-center gap-3 rounded-2xl p-4 font-semibold leading-7",
                C.lapsed || O <= 0 ? "bg-danger-soft text-danger" : "bg-alert-soft text-alert",
              )}
            >
              <span className="flex-1">
                {C.lapsed
                  ? tx(
                      "خلص اشتراكك ورجع الحساب للمجانية. بياناتك محفوظة وبترجع مع التجديد",
                      "Your plan ended and the account moved to Free. Your data is safe and returns when you renew",
                    )
                  : O <= 0
                    ? tx(
                        `خلص اشتراكك. جدّده خلال ${Math.max(1, 7 + O)} أيام قبل ما يرجع مجاني`,
                        `Your plan ended. Renew within ${Math.max(1, 7 + O)} days before it moves to Free`,
                      )
                    : tx(`اشتراكك بينتهي بعد ${O} يوم`, `Your plan ends in ${O} days`)}
              </span>
              <Icon size={18} className="shrink-0" />
            </Link>
          );
        })()}
      <section className="relative overflow-hidden rounded-3xl bg-deep p-5 text-white sm:p-7">
        <LeafGhost className="-bottom-40 end-6 h-[28rem] w-auto text-white/[.05]" />
        <div className="relative grid gap-7 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p className="text-white/80">{tx("مبيعات اليوم", "Sales today")}</p>
            <p className="num mt-1 text-4xl font-bold sm:text-5xl">
              <Money v={today.total} c={u.currency} lang={lang} />
            </p>
            <Delta onDark now={today.total} before={before.total} label={w} />
            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-white/15 pt-4">
              {[
                [tx("طلبات", "Orders"), today.count, before.count],
                [tx("متوسط الطلب", "Average"), <Money key="a" v={today.average} c={u.currency} lang={lang} />, null],
                [tx("زيارات المنيو", "Menu visits"), today.visits, before.visits],
              ].map(([C, O]) => (
                <div key={C}>
                  <dt className="text-xs text-white/75">{C}</dt>
                  <dd className="num mt-0.5 text-xl font-bold">{O}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Link
            href="/dashboard/stats"
            className="flex flex-col rounded-2xl bg-white/[.07] p-4 transition hover:bg-white/10"
            aria-label={tx("مبيعات آخر 7 أيام، افتح الإحصائيات", "Sales for the last 7 days, open statistics")}
          >
            <span className="flex items-center justify-between text-sm font-semibold">
              {tx("آخر 7 أيام", "Last 7 days")} <Icon size={17} />
            </span>
            <span className="mt-4 flex h-32 shrink-0 items-end gap-2 lg:mt-auto lg:h-40">
              {x.map((C, O) => (
                <span
                  key={C.d}
                  title={shortDate(C.d, lang)}
                  className="flex h-full flex-1 flex-col justify-end gap-1.5 text-center"
                >
                  <span
                    className={cx("w-full rounded-t-md", O === 6 ? "bg-lime" : "bg-white/35")}
                    style={{
                      height: `${Math.max(3, (C.total / k) * 100)}%`,
                    }}
                  />
                  <span className="num text-[.7rem] text-white/75">{Number(C.d.slice(8))}</span>
                </span>
              ))}
            </span>
          </Link>
        </div>
      </section>
      <nav aria-label={tx("أفعال سريعة", "Quick actions")} className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href="/dashboard/items?new=1" className={z}>
          <PlusIcon size={22} className="shrink-0 text-brand-ink" /> {tx("أضف صنف", "Add an item")}
        </Link>
        <button type="button" onClick={E} className={z}>
          <CopyIcon size={21} className="shrink-0 text-brand-ink" /> {tx("انسخ رابط المنيو", "Copy menu link")}
        </button>
        <Link href="/dashboard/items" className={z}>
          <CircleOffIcon size={21} className="shrink-0 text-brand-ink" /> {tx("وقّف صنف نفد", "Mark sold out")}
        </Link>
        <Link href="/dashboard/offers?new=1" className={z}>
          <BadgePercentIcon size={22} className="shrink-0 text-brand-ink" /> {tx("اعمل خصم", "Create a discount")}
        </Link>
      </nav>
      <div className="mt-5 space-y-5">
        {I && <SetupCard />}
        {planHas(u.plan, "orders") && <LoyaltyFigures />}
        <div className="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
          {planHas(u.plan, "ordersPage") ? (
            <Card
              title={tx("آخر الطلبات", "Latest orders")}
              action={
                <Link
                  href="/dashboard/orders"
                  className="-my-2 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-brand-ink"
                >
                  {tx("كل الطلبات", "All orders")} <Icon size={16} />
                </Link>
              }
            >
              {b.length ? (
                <ul className="-my-1 divide-y divide-line">
                  {b.map((C) => (
                    <li key={C.id}>
                      <Link
                        href={`/dashboard/orders?open=${C.id}`}
                        className="flex min-h-16 items-center gap-3 rounded-lg px-1 py-2 hover:bg-surface-2"
                      >
                        <span dir="ltr" className="num font-bold">
                          {orderNo(C.no)}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5">
                          <TypeBadge order={C} lang={lang} />
                          <StatusBadge order={C} r={u} now={now} tx={tx} className="sm:ms-auto" />
                        </span>
                        <Money
                          v={C.totals.total}
                          c={C.currency}
                          lang={lang}
                          className="shrink-0 text-end font-bold sm:min-w-20"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="py-6 text-center leading-7 text-muted">
                  {tx(
                    "ما في طلبات اليوم لسا. انشر رابط محلّك، وأول طلب بيظهر هون.",
                    "No orders yet today. Share your menu link and the first one appears here.",
                  )}
                </p>
              )}
            </Card>
          ) : (
            <Card
              title={tx("الطلبات بتوصلك على الواتساب", "Orders reach you on WhatsApp")}
              text={tx(
                "مع الباقة الفضية بتوصل هون مع صوت، وبتتابعها خطوة بخطوة.",
                "On Silver they arrive here with a sound, and you follow them step by step.",
              )}
            >
              <Button onClick={openPlans}>{tx("شوف الباقات", "See plans")}</Button>
            </Card>
          )}
          <div className="space-y-5">
            {p.length > 0 && (
              <Card title={tx("بدها انتباهك", "Needs your attention")}>
                <ul className="-my-1 divide-y divide-line">
                  {(y ? p : p.slice(0, 3)).map((C) => {
                    let O = C.level === "critical" ? CircleExclamationPointIcon : TriangleExclamationPointIcon;
                    return (
                      <li key={C.id} className="flex items-start gap-3 py-2.5">
                        <O
                          size={20}
                          className={cx("mt-0.5 shrink-0", C.level === "critical" ? "text-danger" : "text-alert")}
                          aria-label={C.level === "critical" ? tx("مهم جداً", "Critical") : tx("تنبيه", "Warning")}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium leading-6">{C.text[lang]}</p>
                          <Link
                            href={C.href}
                            className="-mb-2 inline-flex min-h-11 min-w-11 items-center gap-1 text-sm font-bold text-brand-ink"
                          >
                            {C.action[lang]} <Icon size={15} />
                          </Link>
                        </div>
                        {C.level === "warning" && (
                          <IconButton
                            label={tx("أخفيه 7 أيام", "Hide for 7 days")}
                            onClick={() => staffActions.dismissAlert(C.id)}
                            className="-my-1.5 text-muted"
                          >
                            <XIcon size={17} />
                          </IconButton>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {p.length > 3 && (
                  <Button variant="ghost" className="mt-2" onClick={() => S(!y)}>
                    {y ? tx("اعرض أقل", "Show less") : tx(`اعرض الكل (${p.length})`, `Show all (${p.length})`)}
                  </Button>
                )}
              </Card>
            )}
            {!I && <SetupCard />}
            <FoldCard
              title={tx("أفكار لتزيد مبيعاتك", "Ways to sell more")}
              text={tx("من أرقام مطعمك نفسه", "From your own numbers")}
            >
              <ul className="-my-1 divide-y divide-line">
                {menuIssues(db).map((C) => {
                  let O = planHas(u.plan, C.feature),
                    T = (
                      <>
                        <LightbulbIcon size={20} className="mt-0.5 shrink-0 text-alert" />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                            {C.title[lang]} {!O && <PlanTag feature={C.feature} />}
                          </span>
                          <span className="mt-0.5 block text-sm leading-6 text-muted">{C.text[lang]}</span>
                        </span>
                      </>
                    ),
                    A = "flex w-full gap-3 rounded-lg px-1 py-3 text-start hover:bg-surface-2";
                  return (
                    <li key={C.id}>
                      {O ? (
                        <Link href={C.href} className={A}>
                          {T}
                        </Link>
                      ) : (
                        <button type="button" onClick={openPlans} className={A}>
                          {T}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </FoldCard>
          </div>
        </div>
      </div>
    </>
  );
}
