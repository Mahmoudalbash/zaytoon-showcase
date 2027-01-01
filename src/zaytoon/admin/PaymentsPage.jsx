"use client";
import { useState } from "react";
import Link from "next/link";
import { AdminHead, Nothing } from "./kit";
import { ClientMoneySheet, MoveList } from "./financeForms";
import { PaidByYear } from "./YearMoney";
import { Button, Money, cx } from "../ui/basics";

/** What the restaurants paid and still owe. */
export function PaymentsPage(e) {
  let { data, tx, lang, href } = e,
    lists = {
      payment: [tx("الدفعات", "Payments"), (row) => row.type === "payment" && row.status === "ok"],
      charge: [tx("المستحقات", "Charges"), (row) => row.type === "charge"],
      pending: [tx("ناطرة تأكيد", "To confirm"), (row) => row.status === "pending"],
    },
    waiting = data.ledger.some(lists.pending[1]),
    [list, setList] = useState(waiting ? "pending" : "payment"),
    [adding, setAdding] = useState(false),
    rows = data.ledger.filter(lists[list][1]),
    owing = data.restaurants.filter((row) => row.due > 0).sort((a, b) => b.due - a.due);
  return (
    <>
      <AdminHead
        title={tx("مدفوعات المطاعم", "Restaurant payments")}
        text={tx("مين دفع، قديش، ومين لسا عليه.", "Who paid, how much, and who still owes.")}
      >
        <Button onClick={() => setAdding(true)}>{tx("سجّل دفعة مطعم", "Record a payment")}</Button>
      </AdminHead>
      <div className="mb-5 space-y-5">
        <PaidByYear data={data} tx={tx} lang={lang} href={href} />
        <div className="grid items-start gap-5 lg:grid-cols-[1.7fr_1fr]">
          <section className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line p-2">
              {Object.entries(lists).map(([id, [name, fits]]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={list === id}
                  onClick={() => setList(id)}
                  className={cx(
                    "min-h-11 shrink-0 rounded-xl px-4 text-sm font-semibold",
                    list === id ? "bg-brand-soft text-brand-ink" : "text-muted hover:bg-surface-2",
                  )}
                >
                  {name} <span className="num opacity-70">{data.ledger.filter(fits).length}</span>
                </button>
              ))}
            </div>
            {rows.length ? (
              <MoveList {...e} rows={rows} withName />
            ) : (
              <p className="px-5 py-12 text-center text-muted">{tx("ما في شي هون بعد", "Nothing here yet")}</p>
            )}
          </section>
          <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="mb-2 font-bold">{tx("مين عليه مبلغ؟", "Who owes?")}</h2>
            {owing.length ? (
              <ul className="divide-y divide-line">
                {owing.map((row) => (
                  <li key={row.slug}>
                    <Link
                      href={href(row.slug, "money")}
                      className="flex min-h-13 items-center gap-3 py-2 hover:text-brand-ink"
                    >
                      <span className="min-w-0 flex-1 truncate font-semibold">{row.name}</span>
                      <Money v={row.due} c="USD" lang={lang} className="font-bold text-danger" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Nothing>{tx("كل المطاعم خالصة", "Everyone is settled")}</Nothing>
            )}
          </section>
        </div>
      </div>
      {adding && <ClientMoneySheet {...e} slug={null} type="payment" onClose={() => setAdding(false)} />}
    </>
  );
}
