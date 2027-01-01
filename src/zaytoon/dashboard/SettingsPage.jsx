"use client";
import { Fragment, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BellIcon,
  ClockIcon,
  CoinsIcon,
  CreditCardIcon,
  PersonCyclingIcon,
  PlugIcon,
  StoreIcon,
  UserRoundIcon,
  WalletIcon,
} from "../ui/icons";
import { Card, ConfirmSheet, PageHead, SaveBar, saveErrors, useDash, useDraft, useTab } from "./kit";
import { staffActions } from "../data/hooks";
import { hoursProblem } from "../lib/restaurantActions";
import { cx } from "../ui/basics";
import { paymentOpen } from "../lib/payment";
import { GeneralTab } from "./GeneralTab";
import { OrderingTab } from "./OrderingTab";
import { DeliverySettings } from "./DeliverySettings";
import { PaymentRules, PaymentTab } from "./PaymentTab";
import { HoursTab } from "./HoursTab";
import { AlertsTab } from "./AlertsTab";
import { TrackingTab } from "./TrackingTab";
import { AiTab } from "./AiTab";
import { TranslationTab } from "./TranslationTab";

export const SETTING_TABS = [
  "general",
  "hours",
  "orders",
  "menu",
  "payment",
  "alerts",
  "tracking",
  "billing",
  "account",
];

export const OWNER_TABS = ["billing", "account"];

export const TAB_ICONS = {
  general: StoreIcon,
  hours: ClockIcon,
  orders: PersonCyclingIcon,
  menu: CoinsIcon,
  payment: CreditCardIcon,
  alerts: BellIcon,
  tracking: PlugIcon,
  billing: WalletIcon,
  account: UserRoundIcon,
};

export const SAVED_FIELDS = [
  "name",
  "address",
  "phone",
  "whatsapp",
  "timezone",
  "currency",
  "languages",
  "orderTypes",
  "tables",
  "deliveryFee",
  "delivery",
  "eta",
  "tax",
  "autoCloseHours",
  "graceMinutes",
  "schedule",
  "googleReview",
  "social",
  "hours",
  "alerts",
  "tracking",
  "payment",
];

export function SettingsPage() {
  let { db, lang, tx, toast } = useDash(),
    r = db.restaurant,
    tabs = SETTING_TABS.filter((k) => k !== "payment" || paymentOpen(db)),
    o = useTab(tabs),
    i = Object.fromEntries(SAVED_FIELDS.map((k) => [k, r[k]])),
    l = useDraft(i),
    [u, c] = useState(null),
    [f, m] = useState(false),
    p = (k) => {
      (l.set(k), c(null));
    },
    y = SAVED_FIELDS.filter((k) => JSON.stringify(l.value[k]) !== JSON.stringify(i[k])),
    S = () => {
      m(false);
      let k = staffActions.updateRestaurant(Object.fromEntries(y.map((I) => [I, l.value[I]])));
      if (!k.ok) return c(saveErrors(tx, k.error));
      (l.revert(), toast(tx("انحفظت الإعدادات", "Settings saved")));
    },
    v = () => {
      if (!y.includes("hours")) return S();
      let k = hoursProblem(l.value.hours);
      if (k) return c(saveErrors(tx, k));
      m(true);
    },
    w = useSearchParams().get("tab"),
    b = {
      general: [tx("معلومات المطعم", "Restaurant"), tx("الاسم والعنوان والأرقام", "Name, address and phones")],
      hours: [tx("ساعات العمل", "Opening hours"), tx("إيمتى بتستقبل طلبات", "When you take orders")],
      orders: [tx("الطلبات والتوصيل", "Orders & delivery"), tx("الأنواع والرسوم والطاولات", "Types, fees and tables")],
      menu: [tx("العملة واللغات", "Currency & languages"), tx("لكل المنيو والتقارير", "For the menu and reports")],
      payment: [tx("الدفع الإلكتروني", "Online payment"), tx("اختر شركة الدفع", "Choose a payment company")],
      alerts: [tx("التنبيهات والصوت", "Alerts & sound"), tx("نغمة الطلب الجديد", "The new-order tone")],
      tracking: [tx("الربط والتتبع", "Integrations"), tx("بكسل وWebhook وAPI", "Pixels, webhook and API")],
      billing: [tx("اشتراكي", "My plan"), tx("الباقة والدفعات", "Plan and payments")],
      account: [tx("حسابي", "My account"), tx("الإيميل وكلمة السر", "Email and password")],
    },
    x = {
      value: l.value,
      set: p,
    };
  return (
    <>
      <PageHead
        title={tx("الإعدادات", "Settings")}
        help={o === "hours" ? "hours" : o === "tracking" ? "pixel" : "settings"}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[17rem_1fr]">
        <nav
          className={cx(
            "rounded-2xl border border-line bg-surface p-2 max-xl:grid max-xl:gap-1 sm:max-xl:grid-cols-2 xl:sticky xl:top-24",
            w && "max-xl:hidden",
          )}
        >
          {tabs.filter((k) => !db.billing?.locked || !OWNER_TABS.includes(k)).map((k) => {
            let I = TAB_ICONS[k],
              E = o === k;
            return (
              <Link
                key={k}
                href={`?tab=${k}`}
                aria-current={E && w ? "page" : undefined}
                className={cx(
                  "flex min-h-15 items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-surface-2",
                  E && "xl:bg-brand-soft xl:text-brand-ink",
                )}
              >
                <I size={21} className="shrink-0 text-brand-ink" />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{b[k][0]}</span>
                  <span className="block truncate text-xs text-muted">{b[k][1]}</span>
                </span>
              </Link>
            );
          })}
        </nav>
        <div className={cx("min-w-0 max-w-3xl space-y-5 max-xl:mx-auto max-xl:w-full", !w && "max-xl:hidden")}>
          <div className="flex items-center gap-2 xl:hidden">
            <Link
              href="?"
              scroll={false}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-surface-2 px-4 text-sm font-semibold"
            >
              {lang === "ar" ? <ArrowRightIcon size={17} /> : <ArrowLeftIcon size={17} />}{" "}
              {tx("كل الإعدادات", "All settings")}
            </Link>
            <h2 className="font-bold">{b[o][0]}</h2>
          </div>
          {db.billing?.locked && OWNER_TABS.includes(o) ? (
            <p className="rounded-2xl bg-surface-2 p-5 leading-7">
              {tx("هالقسم لصاحب المطعم بس.", "Only the restaurant's owner can see this.")}
            </p>
          ) : o === "general" ? (
            <GeneralTab {...x} />
          ) : o === "menu" ? (
            <>
              <OrderingTab {...x} />
              <Card
                title={tx("ترجمة المنيو", "Menu translation")}
                text={tx(
                  "منترجم كل نص ناقص بلغاتك، وبتراجعهن قبل ما ينحفظوا.",
                  "We translate every text that's missing in your languages, and you review before saving.",
                )}
              >
                <TranslationTab />
              </Card>
            </>
          ) : o === "orders" ? (
            <DeliverySettings {...x} />
          ) : o === "payment" ? (
            <PaymentRules {...x} />
          ) : o === "hours" ? (
            <HoursTab {...x} />
          ) : o === "alerts" ? (
            <AlertsTab {...x} />
          ) : o === "tracking" ? (
            <TrackingTab {...x} />
          ) : o === "billing" ? (
            <AiTab />
          ) : (
            <PaymentTab />
          )}
        </div>
      </div>
      <SaveBar
        dirty={l.dirty}
        onSave={v}
        onRevert={() => {
          (l.revert(), c(null));
        }}
        error={u}
      />
      <ConfirmSheet
        open={f}
        onClose={() => m(false)}
        title={tx("تغيير ساعات العمل", "Change opening hours")}
        action={tx("احفظ الساعات", "Save hours")}
        onConfirm={S}
        text={tx(
          "التغيير بيسري على الطلبات الجاية بس، وما بيعدّل أيام سابقة. إذا كان في دوام هلق، بداية ونهاية اليوم الحالي للكاشير بتتبع الساعات الجديدة.",
          "This applies to future orders only and never changes past days. If you're open now, the cashier's current day follows the new hours.",
        )}
      />
    </>
  );
}
