"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { Card, ConfirmSheet, PageHead, SwitchRow, UpgradeBox, saveErrors, useDash } from "./kit";
import { account, accountErrors, useMe } from "../data/account";
import { planHas } from "../lib/plans";
import { addDays, businessDate } from "../lib/time";
import { cashierReport, ordersIn } from "../lib/reports";
import { staffActions } from "../data/hooks";
import { newId } from "../lib/menuApp";
import { MonitorSmartphoneIcon, PencilIcon, PlusIcon, TrashIcon } from "../ui/icons";
import { Button, EmptyState, Field, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { FoodArt } from "../ui/foodArt";
import { PasswordField } from "../account/AuthLayout";

export function CashiersPage() {
  let { db, lang, tx, now, toast } = useDash(),
    [o, i] = useState(null),
    [l, u] = useState(null),
    [c, f] = useState(null),
    [m, p] = useState({
      email: "",
      password: "",
    }),
    [y, S] = useState(null),
    [v, w] = useState(false),
    b = useMe(),
    x = db.restaurant;
  if (!planHas(x.plan, "cashiers"))
    return (
      <UpgradeBox
        feature="cashiers"
        title={tx("حساب لكل كاشير", "An account for each cashier")}
        text={tx(
          "شاشة للطلبات مع تنبيه صوتي، وبتعرف كل واحد شو عمل، بدون ما يشوفوا الإعدادات.",
          "An order screen with sound alerts. You see who did what, and they never see settings.",
        )}
      />
    );
  let k = businessDate(x, now),
    I = cashierReport(
      ordersIn(db.orders, {
        from: addDays(k, -6),
        to: k,
      }),
      x.currency,
    ),
    E = (O) => {
      (f(null),
        S(null),
        p({
          email: b.emails[O.id] ?? "",
          password: "",
        }),
        i(O));
    },
    z = async () => {
      let O = o;
      if (!O.name.trim()) return f(saveErrors(tx, "name"));
      if (db.cashiers.some((B) => B.id !== O.id && B.name === O.name.trim())) return f(saveErrors(tx, "taken"));
      w(true);
      let T = await account.saveCashier({
        cashierId: O.id,
        name: O.name,
        active: O.active,
        ...m,
      });
      if ((w(false), !T.ok)) return S(T.error);
      (i(null),
        b.reload(),
        toast(tx("انحفظ الحساب. بيدخل من صفحة تسجيل الدخول", "Account saved. They sign in from the login page")));
    },
    C = () => ({
      id: newId(),
      name: "",
      active: true,
    });
  return (
    <>
      <PageHead
        title={tx("حسابات الكاشير", "Cashiers")}
        text={tx(
          "كل كاشير بإيميله وكلمة سره، وبيبيّن بالسجل مين عمل شو.",
          "Each cashier has their own email and password, and the log shows who did what.",
        )}
        help="cashiers"
      >
        <a
          href="/cashier"
          target="_blank"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold"
        >
          <MonitorSmartphoneIcon size={18} /> {tx("افتح الشاشة", "Open the screen")}
        </a>
        <Button onClick={() => E(C())}>
          <PlusIcon size={18} /> {tx("كاشير جديد", "New cashier")}
        </Button>
      </PageHead>
      {db.cashiers.length ? (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
          {db.cashiers.map((O) => {
            let T = I.find((A) => A.key === O.id);
            return (
              <li key={O.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex items-center gap-3">
                  <span
                    className={cx(
                      "grid size-12 place-items-center rounded-full text-lg font-bold",
                      O.active ? "bg-brand-soft text-brand-ink" : "bg-surface-2 text-muted",
                    )}
                  >
                    {O.name.trim()[0]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{O.name}</p>
                    <p dir="ltr" className="truncate text-sm text-muted rtl:text-right">
                      {b.emails[O.id] || (b.loaded && tx("بلا إيميل دخول بعد", "No sign-in email yet"))}
                    </p>
                    <p className={cx("text-sm", O.active ? "text-muted" : "font-semibold text-danger")}>
                      {O.active ? tx("فعّال", "Active") : tx("موقوف، ما بيقدر يدخل", "Off, can't sign in")}
                    </p>
                  </div>
                  <IconButton label={`${tx("عدّل", "Edit")} ${O.name}`} onClick={() => E(O)}>
                    <PencilIcon size={18} />
                  </IconButton>
                  <IconButton
                    label={`${tx("احذف", "Delete")} ${O.name}`}
                    onClick={() => u(O)}
                    className="hover:text-danger"
                  >
                    <TrashIcon size={18} />
                  </IconButton>
                </div>
                <p className="mb-1.5 mt-4 text-xs text-muted">{tx("آخر 7 أيام", "Last 7 days")}</p>
                <dl className="num grid grid-cols-3 gap-2 rounded-xl bg-surface-2 p-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted">{tx("طلبات", "Orders")}</dt>
                    <dd className="font-bold">{T?.handled ?? 0}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{tx("متوسط الرد", "Avg reply")}</dt>
                    <dd className="font-bold">{T?.reply ? `${T.reply.toFixed(1)} ${tx("د", "min")}` : "–"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{tx("سلّم بقيمة", "Completed")}</dt>
                    <dd className="font-bold">
                      <Money v={T?.total ?? 0} c={x.currency} lang={lang} />
                    </dd>
                  </div>
                </dl>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          art={<FoodArt kind="tea" className="size-28 rounded-full" />}
          title={tx("ما في كاشير بعد", "No cashiers yet")}
          text={tx(
            "أضف أول واحد، وبيشوف طلبات اليوم بس بدون أي إعدادات",
            "Add the first one. They only see today's orders, never settings",
          )}
        >
          <Button onClick={() => E(C())}>{tx("أضف كاشير", "Add a cashier")}</Button>
        </EmptyState>
      )}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Card title={tx("شو بيقدر يعمل الكاشير", "What a cashier can do")}>
          <ul className="list-disc space-y-1.5 ps-5 text-sm leading-6">
            <li>
              {tx(
                "يشوف طلبات يوم العمل الحالي بس، ويأكّدها ويلغيها ويعدّل حالتها",
                "See only the current business day's orders, and confirm, cancel or change them",
              )}
            </li>
            <li>{tx("يضيف طلب يدوي، ويوقّف صنف نفد", "Add manual orders and mark items sold out")}</li>
            <li>
              {tx(
                "ما بيفتح الإعدادات ولا التقارير، وما بيحذف طلبات",
                "Never open settings or reports, or delete orders",
              )}
            </li>
          </ul>
        </Card>
        <Card
          title={tx("السجل الصامت", "The silent log")}
          text={tx(
            "كل تغيير بينكتب مين عمله وإيمتى، بدون ما يسأل الكاشير عن سبب. بتلاقيه بتفاصيل كل طلب.",
            "Every change records who and when, without asking the cashier why. Find it in each order's details.",
          )}
        >
          <Link
            href="/dashboard/stats?tab=cashiers"
            className="inline-flex min-h-11 items-center rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
          >
            {tx("تقرير أداء الكاشير", "Cashier report")}
          </Link>
        </Card>
      </div>
      <Sheet
        open={!!o}
        onClose={() => i(null)}
        title={
          o && db.cashiers.some((O) => O.id === o.id)
            ? tx("تعديل الحساب", "Edit account")
            : tx("كاشير جديد", "New cashier")
        }
        closeLabel={tx("إغلاق", "Close")}
        footer={
          <Button className="w-full" busy={v} onClick={z}>
            {tx("حفظ", "Save")}
          </Button>
        }
      >
        {o && (
          <div className="space-y-4 p-5">
            <Field label={tx("الاسم", "Name")} error={c}>
              <input
                value={o.name}
                maxLength={30}
                onChange={(O) => {
                  (i({
                    ...o,
                    name: O.target.value,
                  }),
                    f(null));
                }}
                className={inputClass}
              />
            </Field>
            <Field
              label={tx("إيميل الدخول", "Sign-in email")}
              error={y === "email" || y === "taken" ? accountErrors(tx, y) : null}
            >
              <input
                type="email"
                dir="ltr"
                autoComplete="off"
                value={m.email}
                onChange={(O) => {
                  (p({
                    ...m,
                    email: O.target.value,
                  }),
                    S(null));
                }}
                className={cx(inputClass, "rtl:text-right")}
              />
            </Field>
            <Field
              label={
                b.emails[o.id]
                  ? tx("كلمة سر جديدة (اتركها فاضية إذا ما بدك تغيّرها)", "New password (leave empty to keep it)")
                  : tx("كلمة السر", "Password")
              }
              hint={tx(
                "8 أحرف على الأقل. أعطيها للكاشير بإيدك",
                "At least 8 characters. Give it to the cashier yourself",
              )}
              error={y && !["email", "taken"].includes(y) ? accountErrors(tx, y) : null}
            >
              <PasswordField
                tx={tx}
                autoComplete="new-password"
                value={m.password}
                onChange={(O) => {
                  (p({
                    ...m,
                    password: O,
                  }),
                    S(null));
                }}
              />
            </Field>
            <SwitchRow
              checked={o.active}
              onChange={(O) =>
                i({
                  ...o,
                  active: O,
                })
              }
              label={tx("يقدر يدخل", "Can sign in")}
              hint={tx("إذا وقفته بيطلع من الشاشة فوراً", "Switching off signs them out right away")}
            />
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={!!l}
        onClose={() => u(null)}
        title={`${tx("حذف حساب", "Delete account")} ${l?.name ?? ""}`}
        action={tx("احذف", "Delete")}
        text={tx(
          "بيطلع من الشاشة فوراً. اسمه بيضل بالسجل والتقارير القديمة.",
          "They are signed out right away. Their name stays in past logs and reports.",
        )}
        onConfirm={() => {
          let O = l;
          (staffActions.deleteCashier(O.id),
            u(null),
            toast(tx("انحذف الحساب", "Account deleted")));
        }}
      />
    </>
  );
}
