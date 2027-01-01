"use client";
import { useState } from "react";
import Link from "next/link";
import { adminErrors } from "./kit";
import { financeNames } from "./financeKinds";
import { longDate, payMethodNames } from "../lib/dates";
import { Button, IconButton, Money, cx } from "../ui/basics";
import { PencilIcon, TrashIcon } from "../ui/icons";

export function AgencyApplications({ rows, act, tx, lang, say, onEdit }) {
  let [o, s] = useState(null),
    [l, i] = useState(false),
    c = async (f) => {
      i(true);
      let m = await (f.entry
        ? act("removeEntry", { id: f.entry.id, type: f.entry.type })
        : act("removeMove", { id: f.id }));
      (i(false), s(null), say(m.ok ? tx("انحذفت الحركة", "Entry deleted") : adminErrors(tx, m.error), !m.ok));
    };
  return (
    <ul className="divide-y divide-line">
      {rows.map((f) => (
        <li key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:px-5">
          <div className="min-w-0 flex-1 basis-36">
            <p className="font-semibold">{f.client || f.note || f.category || financeNames(tx)[f.kind]}</p>
            <p className="num text-sm leading-6 text-muted">
              {[
                longDate(f.at, lang),
                (f.note || f.client || f.category) && financeNames(tx)[f.kind],
                f.client && f.note,
                (f.client || f.note) && f.category !== f.note && !f.invest && f.category,
                f.paidBy,
                f.employee,
                f.part === "menu" && tx("للمنيو", "For the menu"),
                payMethodNames(tx)[f.method],
                f.by,
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <span className={cx("num font-bold", f.type === "in" ? "text-brand-ink" : "text-ink")}>
            <bdi dir="ltr">{f.type === "in" ? "+" : "−"}</bdi> <Money v={f.cents} c="USD" lang={lang} />
          </span>
          {f.invest ? (
            <Link href="/admin?tab=money&view=funds" className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink hover:underline">
              {tx("عدّلها من الاستثمار", "Edit under Investments")}
            </Link>
          ) : o === f.id ? (
            <span className="flex gap-1">
              <Button
                className="bg-danger text-surface"
                busy={l}
                onClick={() => {
                  c(f);
                }}
              >
                {tx("أكّد الحذف", "Confirm")}
              </Button>
              <Button variant="ghost" onClick={() => s(null)}>
                {tx("لأ", "No")}
              </Button>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <IconButton
                label={tx("عدّل الحركة", "Edit entry")}
                onClick={() => onEdit(f)}
                className="text-muted hover:text-ink"
              >
                <PencilIcon size={18} />
              </IconButton>
              <IconButton
                label={tx("احذف الحركة", "Delete entry")}
                onClick={() => s(f.id)}
                className="text-muted hover:text-danger"
              >
                <TrashIcon size={18} />
              </IconButton>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
