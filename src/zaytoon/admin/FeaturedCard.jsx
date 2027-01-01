"use client";
import { useState } from "react";
import { AdminCard, adminErrors } from "./kit";
import { cx, inputClass } from "../ui/basics";
import { XIcon } from "../ui/icons";

/** Which restaurants the menu's own landing page shows. */
export function FeaturedCard({ data, act, tx, say }) {
  let [busy, setBusy] = useState(false),
    places = data.restaurants.filter((row) => !row.sample && !row.parent),
    on = places.filter((row) => row.featured),
    set = async (slug, value) => {
      setBusy(true);
      let done = await act("feature", { slug, on: value });
      setBusy(false);
      if (!done.ok) say(adminErrors(tx, done.error), true);
    };
  return (
    <AdminCard
      title={tx("مطاعم صفحة المنيو", "Restaurants on the menu page")}
      text={tx("بتبيّن شعاراتهم بصفحة zaytoon.site/menu", "Their logos show on zaytoon.site/menu")}
    >
      {on.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {on.map((row) => (
            <li key={row.slug}>
              <button
                type="button"
                disabled={busy}
                aria-label={tx(`شيل ${row.name}`, `Remove ${row.name}`)}
                onClick={() => set(row.slug, false)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-3.5 text-sm font-semibold text-brand-ink disabled:opacity-50"
              >
                {row.name}
                {row.suspended && <span className="font-normal">{tx("(موقوف، ما بيبيّن)", "(suspended, hidden)")}</span>}
                <XIcon size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <select
        value=""
        disabled={busy}
        aria-label={tx("أضف مطعم", "Add a restaurant")}
        onChange={(event) => set(event.target.value, true)}
        className={cx(inputClass, "text-sm")}
      >
        <option value="">{tx("أضف مطعم...", "Add a restaurant...")}</option>
        {places
          .filter((row) => !row.featured && !row.suspended)
          .map((row) => (
            <option key={row.slug} value={row.slug}>
              {row.name}
            </option>
          ))}
      </select>
      {!on.length && (
        <p className="mt-2 text-sm leading-6 text-muted">
          {tx("ما في ولا مطعم، فهالقسم مخفي من الصفحة", "None chosen, so the section is hidden on the page")}
        </p>
      )}
    </AdminCard>
  );
}
