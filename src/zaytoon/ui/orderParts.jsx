"use client";
import { Fragment } from "react";
import { customerText } from "../texts/customer";
import { Money } from "./basics";
import { isRtl, pickText } from "../lib/languages";
import { PersonCyclingIcon, ShoppingBagIcon, UtensilsIcon } from "./icons";

export function Totals({ totals, c: t, lang, couponCode, pendingFee }) {
  let o = customerText(lang),
    i = (u, c, f = "text-muted", m = false) => (
      <div className={`flex justify-between ${f}`}>
        <dt>{u}</dt>
        <dd>
          <Money v={m ? -c : c} c={t} lang={lang} />
        </dd>
      </div>
    ),
    l = totals.subtotal === totals.total && !totals.discount && !totals.reward && !pendingFee;
  return (
    <dl className="space-y-1.5 text-sm">
      {!l && i(o("subtotal"), totals.subtotal)}
      {totals.discount > 0 &&
        i(
          `${o("discount")}${couponCode ? ` (${couponCode})` : ""}`,
          totals.discount,
          "font-semibold text-brand-ink",
          true,
        )}
      {!!totals.reward && i(o("reward"), totals.reward, "font-semibold text-brand-ink", true)}
      {pendingFee ? (
        <div className="flex justify-between text-muted">
          <dt>{o("deliveryFee")}</dt>
          <dd>{o("loc_later")}</dd>
        </div>
      ) : (
        totals.deliveryFee > 0 && i(o("deliveryFee"), totals.deliveryFee)
      )}
      {!totals.taxInclusive && totals.tax > 0 && i(o("tax"), totals.tax)}
      {i(o("total"), totals.total, "pt-1 text-lg font-bold text-ink")}
      {totals.taxInclusive && totals.tax > 0 && (
        <p className="text-xs text-muted">
          {o("taxIncluded")}
          {" ("}
          <Money v={totals.tax} c={t} lang={lang} />)
        </p>
      )}
    </dl>
  );
}

export function LineDetails({ line, lang }) {
  let a = customerText(lang),
    n = isRtl(lang) ? "، " : ", ";
  return (
    <>
      {line.details.length > 0 && (
        <p className="text-sm leading-6 text-muted">{line.details.map((r) => pickText(r, lang)).join(n)}</p>
      )}
      {line.without.length > 0 && (
        <p className="text-sm font-medium text-danger">
          {a("without")} {line.without.map((r) => pickText(r, lang)).join(n)}
        </p>
      )}
      {line.note && <p className="text-sm font-medium text-alert">{line.note}</p>}
    </>
  );
}

export const TYPE_ICONS = {
  dine_in: UtensilsIcon,
  delivery: PersonCyclingIcon,
  pickup: ShoppingBagIcon,
};
