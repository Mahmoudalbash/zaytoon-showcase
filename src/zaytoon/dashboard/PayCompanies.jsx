"use client";
import { Card, PlanGate, useDash } from "./kit";
import { ExternalLinkIcon, InfoIcon } from "../ui/icons";
import { cx } from "../ui/basics";

const t = (ar, en) => ({ ar, en });
const unknown = t("مش معلنة", "Not published");

/**
 * The payment companies an owner can choose. `ready` means it can be connected today; for the
 * others we only keep the choice. Fees come from their own sites, see FEES_CHECKED.
 */
export const FEES_CHECKED = "2026-12-25";

export const PAY_COMPANIES = [
  {
    id: "tap",
    name: t("تاب", "Tap"),
    site: "https://www.tap.company/en-sa",
    setup: t("لحد 5,000 ر.س، أو رسوم شهرية بدالها", "Up to SAR 5,000, or a monthly fee instead"),
    monthly: t("لحد 600 ر.س، أو التأسيس بدالها", "Up to SAR 600, or the setup fee instead"),
    mada: t("1% + 1 ر.س", "1% + SAR 1"),
    cards: t("2.5% + 1 ر.س", "2.5% + SAR 1"),
    payout: t("مدى 3 أيام عمل، والبطاقات 5", "mada 3 working days, cards 5"),
    needs: t("سجل تجاري أو رخصة، هوية المالك، آيبان", "Commercial registration or licence, owner ID, IBAN"),
  },
  {
    id: "moyasar",
    ready: true,
    name: t("ميسر", "Moyasar"),
    site: "https://moyasar.com",
    setup: t("موجودة، والمبلغ بيعطيك ياه فريقهم", "There is one, their sales team tells you how much"),
    monthly: unknown,
    mada: unknown,
    cards: unknown,
    payout: t("خلال 7 أيام عمل", "Within 7 working days"),
    needs: t("منشأة مرخّصة وحساب بنكي تجاري بالسعودية", "A licensed business and a Saudi business bank account"),
  },
  {
    id: "paytabs",
    name: t("باي تابس", "PayTabs"),
    site: "https://site.paytabs.com",
    setup: t("999 ر.س، وما بترجع", "SAR 999, non-refundable"),
    monthly: t("199 ر.س", "SAR 199"),
    mada: t("1 ر.س + نسبة البنك الشريك", "SAR 1 + the partner bank's rate"),
    cards: t("1 ر.س + نسبة البنك الشريك", "SAR 1 + the partner bank's rate"),
    payout: t("حسب البنك الشريك", "Depends on the partner bank"),
    needs: t("سجل تجاري محدّث", "An up-to-date commercial registration"),
  },
  {
    id: "edfapay",
    name: t("إدفع باي", "EdfaPay"),
    site: "https://edfapay.com",
    setup: t("بدون رسوم تأسيس", "No setup fee"),
    monthly: unknown,
    mada: unknown,
    cards: unknown,
    payout: unknown,
    needs: unknown,
  },
];

export function PayCompanies({ value, onPick }) {
  let { db, tx, lang } = useDash(),
    running = db.billing?.gateway ? "moyasar" : null,
    chosen = value ?? running;
  return (
    <Card
      title={tx("مين بيستلم الدفع عنك؟", "Who takes payments for you?")}
      text={tx(
        "كلهم اختياري، وبتختار وحدة. المصاري بتروح لحسابك مباشرة، مش لزيتون، وفيك تغيّر الشركة بأي وقت.",
        "All optional, pick one. Money goes straight to your account, not to Zaytoon, and you can switch companies any time.",
      )}
    >
      <PlanGate feature="onlinePayment">
        <div role="radiogroup" aria-label={tx("شركة الدفع", "Payment company")} className="space-y-3">
          {PAY_COMPANIES.map((c) => {
            let on = chosen === c.id;
            return (
              <div key={c.id} className={cx("overflow-hidden rounded-2xl border", on ? "border-brand" : "border-line")}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onPick(value === c.id ? null : c.id)}
                  className={cx(
                    "flex min-h-15 w-full items-start gap-3 px-4 py-3.5 text-start",
                    on ? "bg-brand-soft" : "hover:bg-surface-2",
                  )}
                >
                  <span
                    className={cx(
                      "mt-1 size-5 shrink-0 rounded-full",
                      on ? "border-[6px] border-brand bg-surface" : "border-2 border-muted",
                    )}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <b className="text-lg">{c.name[lang]}</b>
                      {running === c.id ? (
                        <Tag good>{tx("شغّالة", "In use")}</Tag>
                      ) : (
                        !c.ready && <Tag>{tx("منربطها إلك", "We connect it for you")}</Tag>
                      )}
                    </span>
                    <span className="block text-sm text-muted">{tx("مدى، فيزا، ماستركارد، Apple Pay", "mada, Visa, Mastercard, Apple Pay")}</span>
                    <span className="num mt-1 block text-sm font-semibold">
                      {tx("التأسيس:", "Setup:")} {c.setup[lang]}
                    </span>
                  </span>
                </button>
                {on && (
                  <div className="border-t border-line p-4">
                    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                      {[
                        [tx("رسوم شهرية", "Monthly fee"), c.monthly],
                        [tx("النسبة على مدى", "mada rate"), c.mada],
                        [tx("النسبة على فيزا وماستركارد", "Visa and Mastercard rate"), c.cards],
                        [tx("إيمتى بتوصلك المصاري", "When you get the money"), c.payout],
                        [tx("المطلوب لفتح الحساب", "To open an account"), c.needs],
                      ].map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-sm text-muted">{k}</dt>
                          <dd className="num font-semibold">{v[lang]}</dd>
                        </div>
                      ))}
                    </dl>
                    {!c.ready && (
                      <p role="status" className="mt-4 rounded-xl bg-surface-2 p-3 text-sm leading-6">
                        {tx(
                          `احفظ اختيارك لـ${c.name.ar} واحكي معنا من زر الدعم، ومنربطها إلك على حسابك.`,
                          `Save your choice of ${c.name.en} and message us from the support button; we'll connect it to your account.`,
                        )}{" "}
                        {running && tx("لحد ما نخلص الربط الدفع بيضل على ميسر.", "Until we finish, payments stay with Moyasar.")}
                      </p>
                    )}
                    <a
                      href={c.site}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-ink"
                    >
                      <ExternalLinkIcon size={17} /> {tx(`موقع ${c.name.ar}`, `${c.name.en}'s site`)}
                    </a>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-4 flex gap-2 text-sm leading-6 text-muted">
          <InfoIcon size={18} className="mt-0.5 shrink-0" />
          <span>
            {tx(
              "الرسوم بينك وبين الشركة، وزيتون ما بياخد منها شي. الأرقام للسعودية بدون ضريبة، من مواقعهم بتاريخ",
              "Fees are between you and the company, Zaytoon takes none of them. Figures are for Saudi Arabia before VAT, from their sites on",
            )}{" "}
            <bdi className="num">{FEES_CHECKED}</bdi>. {tx("تأكد منهم قبل ما تشترك.", "Check with them before you sign up.")}
          </span>
        </p>
      </PlanGate>
    </Card>
  );
}

const Tag = ({ good, children }) => (
  <span
    className={cx(
      "rounded-lg px-2 py-0.5 text-xs font-semibold",
      good ? "bg-brand text-on-brand" : "bg-surface-2 text-muted",
    )}
  >
    {children}
  </span>
);
