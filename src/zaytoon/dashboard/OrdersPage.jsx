"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { ConfirmSheet, PageHead, UpgradeBox, downloadCsv, useDash, useParamAction } from "./kit";
import { planHas } from "../lib/plans";
import { useSession } from "../ui/preferences";
import { addDays, businessDate } from "../lib/time";
import { HISTORY_DAYS, ORDER_FILTERS, OrderSheet } from "../staff/OrderSheet";
import { isWaiting, schedulingOn } from "../lib/schedule";
import { latinDigits } from "../lib/phone";
import { salesTotals } from "../lib/reports";
import {
  FilterChip,
  STATUS_LOOKS,
  StatusBadge,
  TypeBadge,
  WhenText,
  statusLabel,
  statusNames,
} from "../ui/orderStatus";
import { TYPE_NAMES, clockTime, orderNo, shortDate } from "../lib/orderTexts";
import { formatMoney, fromMinor } from "../lib/money";
import { sourceName } from "../lib/sources";
import { Button, DateInput, EmptyState, Field, Money, cx, inputClass } from "../ui/basics";
import {
  ArchiveArrowUpIcon,
  CalendarClockIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
  DownloadIcon,
  SearchIcon,
  TrashIcon,
} from "../ui/icons";
import { MAX_AD_LINKS, isPaidOpen } from "../lib/restaurantActions";
import { TYPE_ICONS } from "../ui/orderParts";
import { staffActions } from "../data/hooks";
import { FoodArt } from "../ui/foodArt";
import { payments } from "../data/pay";

export function OrdersPage() {
  let { db, tx } = useDash();
  return planHas(db.restaurant.plan, "ordersPage") ? (
    <OrdersView />
  ) : (
    <UpgradeBox
      feature="ordersPage"
      title={tx("كل طلباتك بصفحة وحدة", "All your orders in one place")}
      text={tx(
        "محلي وتوصيل واستلام، مع سجل كل طلب لشهرين. بباقتك الحالية الطلبات بتوصل على الواتساب بس.",
        "Dine-in, delivery and pickup with two months of history. On your plan orders arrive on WhatsApp only.",
      )}
    />
  );
}

export function OrdersView() {
  let { markSeen, db, lang, tx, now, toast } = useDash(),
    [i] = useSession(),
    l = db.restaurant,
    u = businessDate(l, now),
    c = addDays(u, -(HISTORY_DAYS - 1)),
    [f, m] = useState("today"),
    [p, y] = useState({
      from: addDays(u, -2),
      to: u,
    }),
    [S, v] = useState(false),
    [w, b] = useState(null),
    [x, k] = useState(null),
    [I, E] = useState(false),
    [z, C] = useState(""),
    [O, T] = useState(40),
    [A, B] = useState(null),
    [M, R] = useState(null),
    V = useRef(null);
  (useParamAction("open", B),
    useEffect(() => {
      A && markSeen(A);
    }, [A, markSeen]),
    useEffect(() => T(40), [f, w, x, z]),
    useEffect(() => {
      if (!S) return;
      let J = (Ze) => (Ze instanceof KeyboardEvent ? Ze.key === "Escape" : !V.current?.contains(Ze.target)) && v(false);
      return (
        document.addEventListener("pointerdown", J),
        document.addEventListener("keydown", J),
        () => {
          (document.removeEventListener("pointerdown", J), document.removeEventListener("keydown", J));
        }
      );
    }, [S]));
  let Q = `${u.slice(0, 8)}01`,
    K = addDays(Q, -1),
    q = (J, Ze) => (J > Ze ? J : Ze),
    P = {
      today: {
        from: u,
        to: u,
      },
      yesterday: {
        from: addDays(u, -1),
        to: addDays(u, -1),
      },
      week: {
        from: addDays(u, -6),
        to: u,
      },
      month: {
        from: Q,
        to: u,
      },
      last: {
        from: q(`${K.slice(0, 8)}01`, c),
        to: K,
      },
      custom: p,
      trash: {
        from: c,
        to: u,
      },
    },
    se = {
      today: tx("يوم العمل الحالي", "Current business day"),
      yesterday: tx("أمس", "Yesterday"),
      week: tx("آخر 7 أيام", "Last 7 days"),
      month: tx("هذا الشهر", "This month"),
      last: tx("الشهر الماضي", "Last month"),
      custom: tx("تاريخ مخصص", "Custom dates"),
      trash: tx("المحذوفة", "Deleted"),
    },
    { from, to } = P[f],
    Ge = db.orders.filter((J) => isWaiting(J, l, now)),
    st = db.orders.filter(
      (J) => !!J.deleted == (f === "trash") && J.businessDate >= q(from, c) && J.businessDate <= to,
    ),
    Ae = latinDigits(z.trim().toLowerCase()).replace(/^#?0*(?=\d)/, ""),
    lt = (I ? Ge : st).filter(
      (J) =>
        (!w || J.type === w) &&
        (!Ae ||
          String(J.no) === Ae ||
          J.customer.name.toLowerCase().includes(Ae) ||
          (Ae.length > 2 && J.customer.phone.includes(Ae))),
    ),
    ne = (J) => (f === "today" && (J.status === "completed" || J.status === "cancelled") ? 1 : 0),
    Y = (J, Ze) => J.status === Ze && !(Ze === "new" && isWaiting(J, l, now)),
    Me = lt
      .filter((J) => I || !x || Y(J, x))
      .sort(
        (J, Ze) =>
          (I ? J.scheduledFor - Ze.scheduledFor : 0) ||
          ne(J) - ne(Ze) ||
          (f === "trash" ? Ze.deleted.at - J.deleted.at : Ze.createdAt - J.createdAt),
      ),
    Z = salesTotals(Me, l.currency),
    ye = statusNames(tx),
    fe = db.orders.find((J) => J.id === A && !J.deleted) ?? null,
    nt = {
      kind: "owner",
      name: i?.name ?? "",
    },
    vt = from !== to || I,
    _e = () =>
      downloadCsv(`orders-${from}_${to}`, [
        [
          tx("الرقم", "No"),
          tx("يوم العمل", "Business day"),
          tx("الوقت", "Time"),
          tx("الموعد", "Scheduled for"),
          tx("النوع", "Type"),
          tx("الحالة", "Status"),
          tx("الزبون", "Customer"),
          tx("الجوال", "Phone"),
          tx("الأصناف", "Items"),
          tx("الخصم", "Discount"),
          tx("الإجمالي", "Total"),
          tx("العملة", "Currency"),
          tx("المصدر", "Source"),
        ],
        ...Me.map((J) => [
          J.no,
          J.businessDate,
          clockTime(J.createdAt, l.timezone, lang),
          J.scheduledFor ? clockTime(J.scheduledFor, l.timezone, lang) : "",
          TYPE_NAMES[J.type][lang],
          statusLabel(tx, J, l, now),
          J.customer.name,
          J.customer.phone,
          J.lines.map((Ze) => `${Ze.qty}× ${Ze.name[lang]}`).join(" | "),
          fromMinor(J.totals.discount, J.currency),
          fromMinor(J.totals.total, J.currency),
          J.currency,
          sourceName(db, J.source, tx),
        ]),
      ]);
  return (
    <>
      <PageHead
        title={tx("الطلبات", "Orders")}
        text={
          I
            ? tx("كل المواعيد الجاية", "Everything coming up")
            : se[f] +
              (f === "today"
                ? ` · ${shortDate(u, lang)}`
                : vt
                  ? ` · ${shortDate(q(from, c), lang)} – ${shortDate(to, lang)}`
                  : ` · ${shortDate(from, lang)}`)
        }
        help="orders"
      >
        <Button variant="outline" onClick={_e} disabled={!Me.length}>
          <DownloadIcon size={17} />
          {" CSV"}
        </Button>
        <div ref={V} className="relative">
          <Button variant="outline" aria-haspopup="menu" aria-expanded={S} onClick={() => v(!S)}>
            <CalendarDaysIcon size={18} /> {f === "today" ? tx("اليوم", "Today") : se[f]}{" "}
            <ChevronDownIcon size={16} className="text-muted" />
          </Button>
          {S && (
            <div
              role="menu"
              className="absolute top-12 z-20 w-56 max-sm:start-0 sm:end-0 rounded-2xl border border-line bg-surface p-1.5 shadow-float"
            >
              {Object.keys(se).map((J) => (
                <button
                  key={J}
                  type="button"
                  role="menuitemradio"
                  aria-checked={f === J}
                  onClick={() => {
                    (m(J), k(null), E(false), v(false));
                  }}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-start text-sm font-semibold hover:bg-surface-2",
                    f === J && "bg-brand-soft text-brand-ink",
                    J === "trash" && "mt-1 border-t border-line",
                  )}
                >
                  {se[J]}
                </button>
              ))}
            </div>
          )}
        </div>
      </PageHead>
      {f === "custom" && (
        <div className="mb-4 grid max-w-md grid-cols-2 gap-3">
          <Field label={tx("من", "From")}>
            <DateInput
              min={c}
              max={p.to}
              value={p.from}
              onChange={(J) =>
                J &&
                y({
                  ...p,
                  from: J,
                })
              }
            />
          </Field>
          <Field label={tx("إلى", "To")}>
            <DateInput
              min={p.from}
              max={u}
              value={p.to}
              onChange={(J) =>
                J &&
                y({
                  ...p,
                  to: J,
                })
              }
            />
          </Field>
        </div>
      )}
      {f === "trash" && (
        <p className="mb-4 rounded-xl bg-surface-2 p-4 text-sm leading-6">
          {tx(
            `الطلب المحذوف بيرجع خلال ${MAX_AD_LINKS} يوم، وبعدها بينمسح نهائياً. ما بينحسب بأي رقم.`,
            `Deleted orders can be restored for ${MAX_AD_LINKS} days, then they are erased. They count in no totals.`,
          )}
        </p>
      )}
      <div className="mb-3 flex gap-2 max-sm:flex-col">
        <label className="relative flex-1 sm:max-w-xs">
          <SearchIcon size={17} className="absolute start-3.5 top-3.5 text-muted" />
          <input
            type="search"
            value={z}
            onChange={(J) => C(J.target.value)}
            placeholder={tx("رقم، اسم أو جوال", "Number, name or phone")}
            aria-label={tx("بحث بالطلبات", "Search orders")}
            className={cx(inputClass, "ps-10")}
          />
        </label>
        <div className="flex gap-2">
          {["dine_in", "delivery", "pickup"].map((J) => {
            let Ze = TYPE_ICONS[J];
            return (
              <FilterChip
                key={J}
                on={w === J}
                onClick={() => b(w === J ? null : J)}
                className="border border-line max-sm:flex-1 max-sm:justify-center"
              >
                <Ze size={17} />
                {TYPE_NAMES[J][lang]}
              </FilterChip>
            );
          })}
        </div>
      </div>
      {f !== "trash" && (
        <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {(schedulingOn(l) || Ge.length > 0) && (
            <FilterChip
              on={I}
              onClick={() => {
                (E(!I), k(null));
              }}
              className="border border-line"
            >
              <CalendarClockIcon size={17} /> {tx("مجدولة", "Scheduled")}{" "}
              <span className="num opacity-80">{Ge.length}</span>
            </FilterChip>
          )}
          {ORDER_FILTERS.map((J) => (
            <FilterChip
              key={J}
              on={!I && x === J}
              onClick={() => {
                (E(false), k(!I && x === J ? null : J));
              }}
              className="border border-line"
            >
              <span aria-hidden className={cx("size-2 rounded-full", STATUS_LOOKS[J].solid)} />
              {ye[J]}{" "}
              <span className="num opacity-80">{st.filter((Ze) => (!w || Ze.type === w) && Y(Ze, J)).length}</span>
            </FilterChip>
          ))}
        </div>
      )}
      {Me.length ? (
        <>
          <p className="mb-2 flex flex-wrap items-baseline gap-x-3 text-sm text-muted">
            <span className="num">
              {Me.length} {tx("طلب", "orders")}
            </span>
            {f !== "trash" && (
              <span>
                {tx("المبيعات", "Sales")}
                {": "}
                <Money v={Z.total} c={l.currency} lang={lang} className="font-bold text-ink" />
              </span>
            )}
            {Z.otherCurrency > 0 && (
              <span className="num text-alert">
                {tx(
                  `${Z.otherCurrency} بعملة سابقة خارج المجموع`,
                  `${Z.otherCurrency} in a previous currency not included`,
                )}
              </span>
            )}
          </p>
          <ul className="overflow-hidden rounded-2xl border border-line bg-surface">
            {Me.slice(0, O).map((J, Ze) => (
              <li key={J.id} className="border-line not-first:border-t">
                {vt && f !== "trash" && J.businessDate !== Me[Ze - 1]?.businessDate && (
                  <p className="bg-surface-2 px-4 py-2 text-sm font-semibold text-muted">
                    {shortDate(J.businessDate, lang)}
                  </p>
                )}
                <div className="flex items-center">
                  <button
                    type="button"
                    disabled={f === "trash"}
                    onClick={() => B(J.id)}
                    className="grid min-h-16 min-w-0 flex-1 grid-cols-[3.75rem_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-2.5 text-start enabled:hover:bg-surface-2 sm:grid-cols-[4rem_10rem_1fr_7.5rem_7rem]"
                  >
                    <span dir="ltr" className="num font-bold rtl:text-right">
                      {orderNo(J.no)}
                    </span>
                    <span className="flex flex-wrap gap-1">
                      <TypeBadge order={J} lang={lang} />
                      {J.scheduledFor && <WhenText order={J} r={l} now={now} lang={lang} />}
                    </span>
                    <span className="min-w-0 truncate text-sm text-muted max-sm:order-last max-sm:col-span-2 max-sm:col-start-2">
                      {[
                        J.customer.name,
                        clockTime(J.createdAt, l.timezone, lang),
                        f === "trash" && `${tx("حذفه", "deleted by")} ${J.deleted.by}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                    <span className="max-sm:order-4 max-sm:col-start-3 max-sm:row-start-2 max-sm:justify-self-end">
                      <StatusBadge order={J} r={l} now={now} tx={tx} />
                    </span>
                    <Money
                      v={J.totals.total}
                      c={J.currency}
                      lang={lang}
                      className={cx(
                        "justify-self-end font-bold max-sm:col-start-3 max-sm:row-start-1",
                        J.status === "cancelled" && "line-through opacity-60",
                      )}
                    />
                  </button>
                  {f === "trash" && isPaidOpen(J) && (
                    <span className="me-2 rounded-lg bg-alert-soft px-2 py-1 text-xs font-semibold text-alert">
                      {tx("مدفوع وما رجع مبلغه", "Paid, not refunded")}
                    </span>
                  )}
                  {f === "trash" && (
                    <Button
                      variant="soft"
                      className="me-3"
                      onClick={() => {
                        (staffActions.restoreOrder(J.id),
                          toast(tx(`رجع الطلب ${orderNo(J.no)}`, `Order ${orderNo(J.no)} restored`)));
                      }}
                    >
                      <ArchiveArrowUpIcon size={17} /> {tx("استرجاع", "Restore")}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          {Me.length > O && (
            <Button variant="outline" className="mt-4 w-full" onClick={() => T(O + 60)}>
              {tx(`اعرض أكثر (باقي ${Me.length - O})`, `Show more (${Me.length - O} left)`)}
            </Button>
          )}
        </>
      ) : (
        <EmptyState
          art={<FoodArt kind={f === "trash" ? "soda" : "soup"} className="size-28 rounded-full" />}
          title={
            I && !Ae && !w
              ? tx("ما في طلبات مجدولة", "Nothing scheduled")
              : Ae || w || x
                ? tx("ما في طلبات بهالفلتر", "Nothing matches")
                : f === "trash"
                  ? tx("ما في طلبات محذوفة", "Nothing deleted")
                  : tx("ما في طلبات بهالفترة", "No orders in this period")
          }
          text={f === "today" ? tx("أول ما يوصل طلب بيطلع هون لحاله", "New orders appear here on their own") : ""}
        >
          {(Ae || w || x) && (
            <Button
              variant="soft"
              onClick={() => {
                (C(""), b(null), k(null));
              }}
            >
              {tx("امسح الفلاتر", "Clear filters")}
            </Button>
          )}
        </EmptyState>
      )}
      <OrderSheet
        order={fe}
        r={l}
        lang={lang}
        tx={tx}
        disabled={false}
        onClose={() => B(null)}
        onStatus={(J, Ze) => {
          (staffActions.setStatus(J.id, Ze),
            toast(tx(`${orderNo(J.no)} صار ${ye[Ze]}`, `${orderNo(J.no)} is now ${ye[Ze]}`), {
              undo: () => staffActions.undoStatus(J.id),
            }));
        }}
      >
        {fe && (
          <>
            <section>
              <h3 className="mb-2 text-sm font-semibold">{tx("من وين إجا الطلب", "Where it came from")}</h3>
              <p className="text-sm text-muted">
                {sourceName(db, fe.source, tx)}
                {fe.ad && ` · ${db.adLinks.find((J) => J.ad === fe.ad)?.label ?? fe.ad}`}
              </p>
            </section>
            <section>
              <h3 className="mb-1 text-sm font-semibold">{tx("سجل الحالات", "Status history")}</h3>
              <p className="mb-3 text-xs text-muted">
                {tx("بيظهر لك وحدك، مش للكاشير", "Only you can see this, not the cashier")}
              </p>
              <ol className="space-y-3 border-s-2 border-line ps-4">
                {fe.log.map((J, Ze) => (
                  <li
                    key={Ze}
                    className="relative text-sm leading-6 before:absolute before:-start-[1.4rem] before:top-1.5 before:size-3 before:rounded-full before:bg-brand"
                  >
                    <span className="font-semibold">{J.from ? ye[J.to] : tx("وصل الطلب", "Order placed")}</span>
                    {J.note === "undo" && (
                      <span className="text-alert">
                        {" ("}
                        {tx("تراجع", "undo")})
                      </span>
                    )}
                    <span className="num block text-muted">
                      {J.by.kind === "auto"
                        ? tx("إغلاق تلقائي", "Closed automatically")
                        : J.by.kind === "customer"
                          ? tx("الزبون", "Customer")
                          : J.by.name}
                      {" · "}
                      {clockTime(J.at, l.timezone, lang)}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
            {fe.status === "cancelled" && fe.payment?.status === "paid" && (
              <section className="rounded-xl bg-alert-soft p-4 text-sm leading-6 text-alert">
                <p className="font-semibold">
                  {tx("الزبون دافع، ولازم يرجعله المبلغ", "The customer paid and needs a refund")}
                </p>
                {fe.payment.via === "moyasar" && db.billing?.gateway ? (
                  <DeleteOrder key={fe.id} id={fe.id} total={formatMoney(fe.totals.total, fe.currency, lang)} />
                ) : (
                  <>
                    <p>
                      {tx(
                        "رجّعه من لوحة ميسر، وبعدها علّمه هون.",
                        "Refund it in Moyasar's dashboard, then mark it here.",
                      )}
                    </p>
                    <Button
                      variant="soft"
                      className="mt-3 bg-surface"
                      onClick={() => {
                        (staffActions.markRefunded(fe.id), toast(tx("انسجّل إنه رجع", "Marked as refunded")));
                      }}
                    >
                      {tx("رجّعت المبلغ", "I refunded it")}
                    </Button>
                  </>
                )}
              </section>
            )}
            {isPaidOpen(fe) ? (
              fe.status !== "cancelled" && (
                <section className="rounded-xl bg-surface-2 p-4 text-sm leading-6">
                  <p>
                    {tx(
                      "هالطلب مدفوع، فما بينحذف قبل ما يرجع المبلغ للزبون. ألغيه أول، وبعدها رجّع المبلغ من هون.",
                      "This order is paid, so it can't be deleted until the customer is refunded. Cancel it first, then refund it here.",
                    )}
                  </p>
                  <Button
                    variant="danger"
                    className="mt-3"
                    onClick={() => {
                      (staffActions.setStatus(fe.id, "cancelled"),
                        toast(
                          tx(
                            `انلغى الطلب ${orderNo(fe.no)}. رجّع المبلغ للزبون`,
                            `Order ${orderNo(fe.no)} cancelled. Now refund the customer`,
                          ),
                          {
                            undo: () => staffActions.undoStatus(fe.id),
                          },
                        ));
                    }}
                  >
                    {tx("ألغي الطلب", "Cancel order")}
                  </Button>
                </section>
              )
            ) : (
              <Button
                variant="ghost"
                className="w-full text-danger"
                onClick={() => {
                  (R(fe), B(null));
                }}
              >
                <TrashIcon size={17} /> {tx("احذف الطلب", "Delete order")}
              </Button>
            )}
          </>
        )}
      </OrderSheet>
      <ConfirmSheet
        open={!!M}
        onClose={() => R(null)}
        title={`${tx("حذف الطلب", "Delete order")} ${M ? orderNo(M.no) : ""}`}
        action={tx("احذف", "Delete")}
        text={
          M?.status === "cancelled"
            ? tx(
                `بيختفي من كل القوائم، وفيك ترجّعه خلال ${MAX_AD_LINKS} يوم من "المحذوفة".`,
                `It disappears from every list. You can restore it for ${MAX_AD_LINKS} days from "Deleted".`,
              )
            : tx(
                `رح ينخصم من المبيعات والتقارير. فيك ترجّعه خلال ${MAX_AD_LINKS} يوم من "المحذوفة".`,
                `It will be taken out of sales and reports. You can restore it for ${MAX_AD_LINKS} days from "Deleted".`,
              )
        }
        onConfirm={() => {
          let J = M;
          (staffActions.deleteOrder(J.id),
            R(null),
            toast(tx("انحذف الطلب", "Order deleted"), {
              undo: () => staffActions.restoreOrder(J.id),
            }));
        }}
      />
    </>
  );
}

export function DeleteOrder({ id, total }) {
  let { tx, toast } = useDash(),
    [r, o] = useState(false),
    [i, l] = useState(false),
    u = async () => {
      l(true);
      let c = await payments.refund(id);
      (l(false),
        o(false),
        toast(
          c.ok
            ? tx("رجع المبلغ للزبون عن طريق ميسر", "Refunded through Moyasar")
            : tx("ميسر ما قبلت الإرجاع. جرّب من لوحتهم", "Moyasar didn't accept the refund. Try from their dashboard"),
          {
            bad: !c.ok,
          },
        ));
    };
  return (
    <>
      <p>
        {tx(
          "بيرجع كامل المبلغ لنفس بطاقته، وما فيك تتراجع بعدها.",
          "The full amount goes back to their card. This can't be undone.",
        )}
      </p>
      <Button
        variant={r ? "danger" : "soft"}
        busy={i}
        className={r ? "mt-3" : "mt-3 bg-surface"}
        onClick={() => (r ? u() : o(true))}
      >
        {r ? tx(`متأكد؟ رجّع ${total}`, `Sure? Refund ${total}`) : tx(`رجّع ${total} للزبون`, `Refund ${total}`)}
      </Button>
    </>
  );
}
