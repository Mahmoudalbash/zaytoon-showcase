"use client";
import { Fragment, useMemo, useState } from "react";
import { Card, PageHead, TabBar, UpgradeBox, downloadCsv, useDash, useTab } from "./kit";
import { addDays, businessDate, minutesOf } from "../lib/time";
import { HISTORY_DAYS } from "../staff/OrderSheet";
import {
  busyHours,
  cashierReport,
  ordersIn,
  rangeBefore,
  rangeDays,
  salesByDay,
  salesBySource,
  salesByType,
  salesTotals,
  topItems,
  visitFunnel,
  visitsIn,
} from "../lib/reports";
import { planHas } from "../lib/plans";
import { TYPE_NAMES, WEEKDAYS, shortDate } from "../lib/orderTexts";
import { FilterChip } from "../ui/orderStatus";
import { Button, DateInput, EmptyState, Field, Money, cx } from "../ui/basics";
import { ChevronDownIcon, DownloadIcon } from "../ui/icons";
import { FoodArt } from "../ui/foodArt";
import { Delta, Figure } from "./HomePage";
import { fromMinor } from "../lib/money";
import { BarChart, HeatGrid, RankBars } from "../ui/charts";
import { sourceName } from "../lib/sources";

export const STAT_TABS = ["sales", "items", "sources", "cashiers", "visits"];

export const STAT_FEATURES = {
  sales: "reports",
  items: "reports",
  sources: "sourceStats",
  cashiers: "cashierStats",
  visits: "visitStats",
};

export function StatsPage() {
  let { db, lang, tx, now } = useDash(),
    r = db.restaurant,
    o = useTab(STAT_TABS),
    i = businessDate(r, now),
    l = addDays(i, -(HISTORY_DAYS - 1)),
    [u, c] = useState("30"),
    [f, m] = useState({
      from: addDays(i, -13),
      to: i,
    }),
    p =
      u === "custom"
        ? f
        : {
            from: addDays(i, u === "today" ? 0 : 1 - Number(u)),
            to: i,
          },
    { from, to } = p,
    v = useMemo(() => {
      let k = {
          from: from,
          to: to,
        },
        I = rangeBefore(k);
      return {
        orders: ordersIn(db.orders, k),
        before: ordersIn(db.orders, I),
        visits: visitsIn(db.visits, k),
        visitsBefore: visitsIn(db.visits, I),
        prevComplete: I.from >= addDays(i, -(HISTORY_DAYS - 1)),
      };
    }, [db, from, to, i]),
    w = {
      sales: tx("المبيعات", "Sales"),
      items: tx("الأصناف", "Items"),
      sources: tx("المصادر", "Sources"),
      cashiers: tx("أداء الكاشير", "Cashiers"),
      visits: tx("الزيارات", "Visits"),
    },
    b = !planHas(r.plan, STAT_FEATURES[o]),
    x = {
      ...v,
      range: p,
    };
  return (
    <>
      <PageHead
        title={tx("الإحصائيات", "Statistics")}
        text={from === to ? shortDate(from, lang) : `${shortDate(from, lang)} – ${shortDate(to, lang)}`}
        help="stats"
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {[
          ["today", tx("اليوم", "Today")],
          ["7", tx("7 أيام", "7 days")],
          ["30", tx("30 يوم", "30 days")],
          ["custom", tx("تاريخ مخصص", "Custom")],
        ].map(([k, I]) => (
          <FilterChip key={k} on={u === k} onClick={() => c(k)} className="border border-line">
            {I}
          </FilterChip>
        ))}
      </div>
      {u === "custom" && (
        <div className="mb-4 grid max-w-md grid-cols-2 gap-3">
          <Field label={tx("من", "From")}>
            <DateInput
              min={l}
              max={f.to}
              value={f.from}
              onChange={(k) =>
                k &&
                m({
                  ...f,
                  from: k,
                })
              }
            />
          </Field>
          <Field label={tx("إلى", "To")}>
            <DateInput
              min={f.from}
              max={i}
              value={f.to}
              onChange={(k) =>
                k &&
                m({
                  ...f,
                  to: k,
                })
              }
            />
          </Field>
        </div>
      )}
      <TabBar
        tabs={STAT_TABS.map((k) => ({
          id: k,
          label: w[k],
        }))}
        value={o}
      />
      {b ? (
        <UpgradeBox
          feature={STAT_FEATURES[o]}
          title={tx(`تقرير ${w[o]} مقفول بباقتك`, `${w[o]} is locked on your plan`)}
          text={tx(
            "الأرقام عم تتجمّع، وبتشوفها كلها أول ما ترقّي.",
            "Your numbers are being collected and will all be here when you upgrade.",
          )}
        />
      ) : o === "sales" ? (
        <SalesStats {...x} />
      ) : o === "items" ? (
        <ItemStats {...x} />
      ) : o === "sources" ? (
        <SourceStats {...x} />
      ) : o === "cashiers" ? (
        <CashierStats {...x} />
      ) : (
        <VisitStats {...x} />
      )}
    </>
  );
}

export function CsvButton({ name, range, rows }) {
  return (
    <Button variant="outline" onClick={() => downloadCsv(`${name}-${range.from}_${range.to}`, rows())}>
      <DownloadIcon size={17} />
      {" CSV"}
    </Button>
  );
}

export function NothingYet() {
  let { tx } = useDash();
  return (
    <EmptyState
      art={<FoodArt kind="tea" className="size-28 rounded-full" />}
      title={tx("ما في بيانات بهالفترة", "No data in this period")}
      text={tx("جرّب فترة أطول", "Try a longer period")}
    />
  );
}

export function SalesStats({ orders, before, range, prevComplete }) {
  let { db, lang, tx } = useDash(),
    l = db.restaurant.currency,
    u = salesTotals(orders, l),
    c = salesTotals(prevComplete ? before : [], l),
    f = salesByDay(orders, range, l),
    m = tx(
      `عن ${rangeDays(range) === 1 ? "اليوم السابق" : `الـ${rangeDays(range)} يوم قبلها`}`,
      `vs previous ${rangeDays(range) === 1 ? "day" : `${rangeDays(range)} days`}`,
    ),
    p = busyHours(orders, db.restaurant),
    y = Object.values(db.restaurant.hours).flat(),
    S = y.length ? Math.min(...y.map((b) => Math.floor(minutesOf(b.from) / 60))) : 0,
    v = Array.from(
      {
        length: 24,
      },
      (b, x) => (S + x) % 24,
    ).filter((b) => p.some((x) => x[b]));
  if (!orders.length) return <NothingYet />;
  let w = (b, x) => <Money v={b} c={l} lang={lang} className={x} />;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label={tx("المبيعات", "Sales")} value={w(u.total)}>
          <Delta now={u.total} before={c.total} label={m} />
        </Figure>
        <Figure label={tx("الطلبات", "Orders")} value={u.count}>
          <Delta now={u.count} before={c.count} label={m} />
        </Figure>
        <Figure label={tx("متوسط الطلب", "Average order")} value={w(u.average)}>
          <Delta now={u.average} before={c.average} label={m} />
        </Figure>
        <Figure label={tx("الملغي", "Cancelled")} value={u.cancelled}>
          <p className="num mt-1 text-xs text-muted">
            {Math.round((u.cancelled / orders.length) * 100)}
            {"% "}
            {tx("من الطلبات", "of orders")}
            {u.estimated > 0 && ` · ${u.estimated} ${tx("مُسلَّم تقديري", "estimated delivered")}`}
          </p>
        </Figure>
      </div>
      {u.otherCurrency > 0 && (
        <p className="rounded-xl bg-alert-soft p-3 text-sm font-medium text-alert">
          {tx(
            `${u.otherCurrency} طلب بعملة سابقة. عددها محسوب، ومبالغها مش داخلة بالمبيعات لأن ما منحوّل عملات.`,
            `${u.otherCurrency} orders use a previous currency. They are counted, but their amounts are left out because we don't convert.`,
          )}
        </p>
      )}
      {f.length > 1 && (
        <Card
          title={tx("المبيعات كل يوم عمل", "Sales per business day")}
          action={
            <CsvButton
              name="sales"
              range={range}
              rows={() => [
                [
                  tx("يوم العمل", "Business day"),
                  tx("الطلبات", "Orders"),
                  tx("المبيعات", "Sales"),
                  tx("العملة", "Currency"),
                ],
                ...f.map((b) => [b.date, b.count, fromMinor(b.total, l), l]),
              ]}
            />
          }
        >
          <div className="pt-6">
            <BarChart
              label={tx("المبيعات كل يوم", "Sales per day")}
              data={f.map((b) => ({
                id: b.date,
                label: shortDate(b.date, lang),
                value: b.total,
              }))}
              format={(b) => w(b)}
              tip={(b) => {
                let x = f.find((k) => k.date === b);
                return (
                  <p className="num">
                    {w(x.total)}
                    {" · "}
                    {x.count} {tx("طلب", "orders")}
                  </p>
                );
              }}
            />
          </div>
          <details className="mt-4 border-t border-line pt-2">
            <summary className="flex min-h-11 items-center text-sm font-semibold text-brand-ink">
              {tx("اعرضها كجدول", "Show as a table")}
            </summary>
            <StatTable
              head={[tx("اليوم", "Day"), tx("الطلبات", "Orders"), tx("المبيعات", "Sales")]}
              rows={[...f].reverse().map((b) => [shortDate(b.date, lang), b.count, w(b.total)])}
            />
          </details>
        </Card>
      )}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.7fr]">
        <Card title={tx("حسب نوع الطلب", "By order type")}>
          <RankBars
            rows={salesByType(orders, l).map((b) => ({
              id: b.type,
              label: TYPE_NAMES[b.type][lang],
              value: b.count,
              text: b.count,
              note: w(b.total),
            }))}
          />
        </Card>
        <Card
          title={tx("أوقات الزحمة", "Busy hours")}
          text={tx("عدد الطلبات حسب يوم العمل والساعة", "Orders by business day and hour")}
        >
          <HeatGrid
            grid={p}
            days={WEEKDAYS.map((b) => b[lang])}
            hours={v}
            legend={[tx("أقل", "Fewer"), tx("أكثر", "More")]}
            cellLabel={(b, x, k) =>
              `${WEEKDAYS[b][lang]} ${String(x).padStart(2, "0")}:00 · ${k} ${tx("طلب", "orders")}`
            }
          />
        </Card>
      </div>
    </div>
  );
}

export function ItemStats({ orders, range }) {
  let { db, lang, tx } = useDash(),
    o = db.restaurant.currency,
    [i, l] = useState(false),
    u = topItems(orders, o),
    c = db.items.filter((m) => !u.some((p) => p.itemId === m.id)),
    f = (m, p) => {
      let y = db.items.find((S) => S.id === m)?.name ?? p;
      return y[lang] || y.ar;
    };
  return u.length ? (
    <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
      <Card
        title={tx("الأكثر مبيعاً", "Best sellers")}
        text={tx("حسب الكمية", "By quantity")}
        action={
          <CsvButton
            name="items"
            range={range}
            rows={() => [
              [tx("الصنف", "Item"), tx("الكمية", "Quantity"), tx("المبيعات", "Sales"), tx("العملة", "Currency")],
              ...u.map((m) => [f(m.itemId, m.name), m.qty, fromMinor(m.total, o), o]),
            ]}
          />
        }
      >
        <RankBars
          rows={u.slice(0, i ? undefined : 10).map((m) => ({
            id: m.itemId,
            label: f(m.itemId, m.name),
            value: m.qty,
            text: m.qty,
            note: <Money v={m.total} c={o} lang={lang} />,
          }))}
        />
        {u.length > 10 && (
          <Button variant="ghost" className="mt-3" onClick={() => l(!i)}>
            {i ? tx("اعرض أقل", "Show less") : tx(`اعرض الكل (${u.length})`, `Show all (${u.length})`)}
          </Button>
        )}
      </Card>
      <Card
        title={tx("ما انطلبت بهالفترة", "Not ordered in this period")}
        text={tx("راجع سعرها أو صورتها، أو شيلها من المنيو", "Check the price or photo, or take them off the menu")}
      >
        {c.length ? (
          <ul className="space-y-2 text-sm">
            {c.map((m) => (
              <li key={m.id} className="flex justify-between gap-3">
                <span>{m.name[lang] || m.name.ar}</span>
                {!m.available && <span className="font-semibold text-danger">{tx("موقوف كنافد", "Sold out")}</span>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{tx("كل الأصناف انطلبت", "Every item was ordered")}</p>
        )}
      </Card>
    </div>
  ) : (
    <NothingYet />
  );
}

export function SourceStats({ orders, visits, range }) {
  let { db, lang, tx } = useDash(),
    i = db.restaurant.currency,
    [l, u] = useState(null),
    c = salesBySource(orders, visits, i),
    f = (v) => db.adLinks.find((w) => w.ad === v)?.label ?? v ?? "",
    m = (v) => (v === null ? "–" : `${v.toFixed(1)}%`);
  if (!c.length) return <NothingYet />;
  let p = (v) => [
      v.visits || "–",
      v.carts || "–",
      v.orders,
      <span key="c" dir="ltr">
        {m(v.conversion)}
      </span>,
      <Money key="t" v={v.total} c={i} lang={lang} className="font-bold" />,
      <Money key="a" v={v.average} c={i} lang={lang} />,
      v.discount ? <Money key="d" v={v.discount} c={i} lang={lang} /> : "–",
    ],
    y = "px-3 py-3 text-start whitespace-nowrap",
    S = [
      tx("المصدر", "Source"),
      tx("الزيارات", "Visits"),
      tx("أضاف للسلة", "Carts"),
      tx("الطلبات", "Orders"),
      tx("التحويل", "Conversion"),
      tx("المبيعات", "Sales"),
      tx("المتوسط", "Average"),
      tx("الخصم", "Discount"),
    ];
  return (
    <Card
      title={tx("من وين عم يجيك الزبون", "Where customers come from")}
      text={tx(
        "كل طلب إله مصدر واحد: الكوبون أولاً، بعدين أول رابط فتحه خلال 7 أيام. اضغط على مصدر لتشوف إعلاناته.",
        "Each order has one source: its coupon first, then the first link opened within 7 days. Tap a source to see its ads.",
      )}
      action={
        <CsvButton
          name="sources"
          range={range}
          rows={() => [
            [...S.slice(0, 1), tx("الإعلان", "Ad"), ...S.slice(1), tx("العملة", "Currency")],
            ...c
              .flatMap((v) => [v, ...v.ads])
              .map((v) => [
                sourceName(db, v.source, tx),
                f(v.ad),
                v.visits,
                v.carts,
                v.orders,
                v.conversion === null ? null : Number(v.conversion.toFixed(1)),
                fromMinor(v.total, i),
                fromMinor(v.average, i),
                fromMinor(v.discount, i),
                i,
              ]),
          ]}
        />
      }
    >
      <div className="-mx-4 overflow-x-auto sm:-mx-5">
        <table className="num w-full text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              {S.map((v) => (
                <th key={v} className="whitespace-nowrap px-3 py-2 text-start font-medium first:ps-5">
                  {v}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {c.map((v) => (
              <Fragment key={v.source}>
                <tr className="border-b border-line">
                  <th scope="row" className="py-1 pe-3 ps-3 text-start font-semibold">
                    {v.ads.length ? (
                      <button
                        type="button"
                        aria-expanded={l === v.source}
                        onClick={() => u(l === v.source ? null : v.source)}
                        className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 hover:bg-surface-2"
                      >
                        {sourceName(db, v.source, tx)}{" "}
                        <ChevronDownIcon
                          size={16}
                          className={cx("text-muted transition", l === v.source && "rotate-180")}
                        />
                      </button>
                    ) : (
                      <span className="flex min-h-11 items-center whitespace-nowrap px-2">
                        {sourceName(db, v.source, tx)}
                      </span>
                    )}
                  </th>
                  {p(v).map((w, b) => (
                    <td key={b} className={y}>
                      {w}
                    </td>
                  ))}
                </tr>
                {l === v.source &&
                  v.ads.map((w) => (
                    <tr key={w.ad} className="border-b border-line bg-surface-2/60 text-muted">
                      <th scope="row" className="whitespace-nowrap py-3 pe-3 ps-9 text-start font-medium">
                        {f(w.ad)}
                      </th>
                      {p(w).map((b, x) => (
                        <td key={x} className={y}>
                          {b}
                        </td>
                      ))}
                    </tr>
                  ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function CashierStats({ orders, range }) {
  let { db, lang, tx } = useDash(),
    o = db.restaurant.currency,
    i = cashierReport(orders, o);
  if (!i.length) return <NothingYet />;
  let l = (c) =>
      c.key === "auto"
        ? tx("تلقائي (بعد المهلة)", "Automatic (timed out)")
        : (db.cashiers.find((f) => f.id === c.key)?.name ?? c.name),
    u = [
      tx("الكاشير", "Cashier"),
      tx("تعامل مع", "Handled"),
      tx("أكّد", "Confirmed"),
      tx("سلّم", "Completed"),
      tx("ألغى", "Cancelled"),
      tx("متوسط الرد", "Avg reply"),
      tx("مبيعات ما سلّمه", "Completed sales"),
    ];
  return (
    <Card
      title={tx("أداء كل كاشير", "Performance per cashier")}
      text={tx(
        "من السجل الصامت: كل واحد محسوب عليه اللي عمله هو. وقت الرد من وصول الطلب لأول إجراء.",
        "From the silent log: everyone is credited with their own actions. Reply time runs from arrival to the first action.",
      )}
      action={
        <CsvButton
          name="cashiers"
          range={range}
          rows={() => [
            [...u, tx("العملة", "Currency")],
            ...i.map((c) => [
              l(c),
              c.handled,
              c.confirmed,
              c.completed,
              c.cancelled,
              c.reply === null ? null : Number(c.reply.toFixed(1)),
              fromMinor(c.total, o),
              o,
            ]),
          ]}
        />
      }
    >
      <StatTable
        head={u}
        rows={i.map((c) => [
          <b key="n">{l(c)}</b>,
          c.handled,
          c.confirmed || "–",
          c.completed,
          c.cancelled || "–",
          c.reply === null ? "–" : `${c.reply.toFixed(1)} ${tx("د", "min")}`,
          <Money key="m" v={c.total} c={o} lang={lang} className="font-bold" />,
        ])}
      />
    </Card>
  );
}

export function VisitStats({ visits, visitsBefore, orders, before, range, prevComplete }) {
  let { db, tx, lang } = useDash(),
    c = visitFunnel(visits, orders),
    f = visitFunnel(prevComplete ? visitsBefore : [], prevComplete ? before : []),
    m = c.views ? (c.orders / c.views) * 100 : 0,
    p = f.views ? (f.orders / f.views) * 100 : 0,
    y = visits.filter((k) => k.source === "qr").reduce((k, I) => k + I.views, 0),
    S = tx("عن الفترة قبلها", "vs previous period");
  if (!c.views) return <NothingYet />;
  let v = (k) => `${Math.round((k / c.views) * 100)}%`,
    w = [
      [tx("فتح المنيو", "Opened the menu"), c.views],
      [tx("فتح صنف", "Opened an item"), c.items],
      [tx("أضاف للسلة", "Added to cart"), c.carts],
      [tx("بدأ التأكيد", "Started checkout"), c.checkouts],
      [tx("طلب", "Ordered"), c.orders],
    ],
    b = new Map();
  for (let k of visits) b.set(k.date, (b.get(k.date) ?? 0) + k.views);
  let x = planHas(db.restaurant.plan, "orders");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label={tx("زيارات المنيو", "Menu visits")} value={c.views}>
          <Delta now={c.views} before={f.views} label={S} />
        </Figure>
        <Figure label={tx("زوار مختلفين يومياً", "Daily unique visitors")} value={c.visitors}>
          <Delta now={c.visitors} before={f.visitors} label={S} />
        </Figure>
        <Figure label={tx("مسح رمز QR", "QR scans")} value={y}>
          <p className="num mt-1 text-xs text-muted">
            {v(y)} {tx("من الزيارات", "of visits")}
          </p>
        </Figure>
        <Figure label={tx("من فتح وطلب", "Visit to order")} value={<span dir="ltr">{m.toFixed(1)}%</span>}>
          <Delta now={m} before={p} label={S} />
        </Figure>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {x && (
          <Card
            title={tx("الطريق من الزيارة للطلب", "From visit to order")}
            text={tx(
              "كل ما الشريط بيقصر فجأة، هون عم يطلع الزبون",
              "Where a bar shrinks sharply, customers are leaving",
            )}
          >
            <RankBars
              rows={w.map(([k, I]) => ({
                id: k,
                label: k,
                value: I,
                text: I,
                note: <span dir="ltr">{v(I)}</span>,
              }))}
            />
          </Card>
        )}
        <Card
          title={tx("الزيارات كل يوم", "Visits per day")}
          action={
            <CsvButton
              name="visits"
              range={range}
              rows={() => [
                [
                  tx("اليوم", "Day"),
                  tx("المصدر", "Source"),
                  tx("الإعلان", "Ad"),
                  tx("زيارات", "Visits"),
                  tx("زوار", "Visitors"),
                  tx("فتح صنف", "Items"),
                  tx("سلة", "Carts"),
                  tx("بدأ التأكيد", "Checkouts"),
                ],
                ...visits.map((k) => [
                  k.date,
                  sourceName(db, k.source, tx),
                  k.ad ?? "",
                  k.views,
                  k.visitors,
                  k.items,
                  k.carts,
                  k.checkouts,
                ]),
              ]}
            />
          }
        >
          <div className="pt-6">
            <BarChart
              label={tx("الزيارات كل يوم", "Visits per day")}
              data={[...b].sort().map(([k, I]) => ({
                id: k,
                label: shortDate(k, lang),
                value: I,
              }))}
              format={(k) => <span className="num">{k}</span>}
              tip={(k) => (
                <p className="num">
                  {b.get(k)} {tx("زيارة", "visits")}
                </p>
              )}
            />
          </div>
        </Card>
      </div>
      <p className="text-sm text-muted">
        {tx(
          "الأرقام مجمّعة بدون أي بيانات شخصية عن الزوار.",
          "Numbers are aggregated, with no personal data about visitors.",
        )}
      </p>
    </div>
  );
}

export function StatTable({ head, rows }) {
  return (
    <div className="-mx-4 overflow-x-auto sm:-mx-5">
      <table className="num w-full text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            {head.map((a, n) => (
              <th key={n} className="whitespace-nowrap px-3 py-2 text-start font-medium first:ps-5 last:pe-5">
                {a}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((a, n) => (
            <tr key={n} className="border-b border-line last:border-0">
              {a.map((r, o) => (
                <td key={o} className="whitespace-nowrap px-3 py-3 first:ps-5 last:pe-5">
                  {r}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
