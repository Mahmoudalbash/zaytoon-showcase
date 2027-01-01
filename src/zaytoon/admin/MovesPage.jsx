"use client";
import { useState } from "react";
import { AdminHead, Nothing, placeName, requestNames } from "./kit";
import { AgencyApplications } from "./ApplyList";
import { ClientMoneySheet, MoneySheet } from "./financeForms";
import { exportBooks } from "./financeExport";
import { financeNames } from "./financeKinds";
import { Button, Money, cx, inputClass } from "../ui/basics";
import { DownloadIcon } from "../ui/icons";

const STEP = 100;

/** Every transaction since the first day, newest first, month by month. */
export function MovesPage(e) {
  let { data, tx, lang } = e,
    [type, setType] = useState("all"),
    [kind, setKind] = useState("all"),
    [year, setYear] = useState("all"),
    [find, setFind] = useState(""),
    [limit, setLimit] = useState(STEP),
    [adding, setAdding] = useState(null),
    [edit, setEdit] = useState(null),
    names = financeNames(tx),
    all = [
      ...data.moves,
      // A restaurant's payment is income too. The copied ones are already in the list.
      ...data.ledger
        .filter((row) => row.type === "payment" && row.status === "ok" && !row.copied)
        .map((row) => ({
          ...row,
          id: `p${row.id}`,
          entry: row,
          type: "in",
          kind: "menu",
          client: placeName(data, row.slug),
          category: "",
          note: row.note || requestNames(tx)[row.kind],
        })),
    ].sort((a, b) => b.at - a.at),
    yearOf = (row) => new Date(row.at).getFullYear(),
    years = [...new Set(all.map(yearOf))],
    kinds = [...new Set(all.filter((row) => type === "all" || row.type === type).map((row) => row.kind))],
    words = find.trim().toLowerCase(),
    rows = all.filter(
      (row) =>
        (type === "all" || row.type === type) &&
        (kind === "all" || row.kind === kind) &&
        (year === "all" || yearOf(row) === year) &&
        [row.note, row.category, row.client, row.paidBy, row.employee, row.by, names[row.kind], row.cents / 100]
          .join(" ")
          .toLowerCase()
          .includes(words),
    ),
    sum = (list, side) => list.reduce((total, row) => (row.type === side ? total + row.cents : total), 0),
    monthName = new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-GB", {
      month: "long",
      year: "numeric",
    }),
    months = new Map(),
    change = (set) => (value) => (set(value), setLimit(STEP));
  for (let row of rows.slice(0, limit)) {
    let name = monthName.format(row.at);
    months.set(name, [...(months.get(name) ?? []), row]);
  }
  let choose = (label, value, set, options) => (
      <select
        aria-label={label}
        value={value}
        onChange={(event) => change(set)(options.find(([id]) => String(id) === event.target.value)[0])}
        className={cx(inputClass, "num min-w-0 flex-1")}
      >
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    ),
    total = (label, cents, tone) => (
      <div className="min-w-0 flex-1 rounded-2xl border border-line bg-surface p-3 sm:p-4">
        <p className="text-sm text-muted">{label}</p>
        <Money v={cents} c="USD" lang={lang} className={cx("text-lg font-bold sm:text-2xl", tone)} />
      </div>
    ),
    into = sum(rows, "in"),
    out = sum(rows, "out");
  return (
    <>
      <AdminHead
        title={tx("المعاملات", "Transactions")}
        text={tx("كل معاملة صارت من أول ما بلشنا.", "Every transaction since we started.")}
      >
        <Button variant="outline" onClick={() => exportBooks(data, tx)}>
          <DownloadIcon size={18} /> {tx("نزّل إكسل", "Export")}
        </Button>
        <Button variant="outline" onClick={() => setAdding("in")}>
          {tx("سجّل دخل", "Record income")}
        </Button>
        <Button onClick={() => setAdding("out")}>{tx("سجّل مصروف", "Record an expense")}</Button>
      </AdminHead>
      <div className="mb-4 space-y-3">
        <input
          type="search"
          value={find}
          onChange={(event) => change(setFind)(event.target.value)}
          placeholder={tx("دوّر باسم أو ملاحظة أو مبلغ", "Search a name, note or amount")}
          aria-label={tx("دوّر بالمعاملات", "Search the transactions")}
          className={inputClass}
        />
        <div className="flex gap-2">
          {choose(tx("دخل أو مصروف", "Income or expense"), type, (value) => (setType(value), setKind("all")), [
            ["all", tx("الكل", "All")],
            ["in", tx("دخل", "Income")],
            ["out", tx("مصاريف", "Expenses")],
          ])}
          {choose(tx("النوع", "Type"), kind, setKind, [
            ["all", tx("كل الأنواع", "All types")],
            ...kinds.map((id) => [id, names[id]]),
          ])}
          {choose(tx("السنة", "Year"), year, setYear, [
            ["all", tx("كل السنين", "All years")],
            ...years.map((y) => [y, String(y)]),
          ])}
        </div>
        <div className="flex gap-2">
          {total(tx("دخل", "In"), into, "text-brand-ink")}
          {total(tx("مصاريف", "Out"), out)}
          {total(tx("الصافي", "Net"), into - out, into < out ? "text-danger" : "text-brand-ink")}
        </div>
        <p className="num text-sm text-muted">{tx(`${rows.length} معاملة`, `${rows.length} transactions`)}</p>
      </div>
      {rows.length ? (
        <div className="space-y-4">
          {[...months].map(([name, list]) => (
            <section key={name} className="overflow-hidden rounded-2xl border border-line bg-surface">
              <h2 className="border-b border-line bg-surface-2 px-4 py-2.5 font-bold sm:px-5">{name}</h2>
              <AgencyApplications {...e} rows={list} onEdit={setEdit} />
            </section>
          ))}
          {rows.length > limit && (
            <Button variant="outline" className="w-full" onClick={() => setLimit(limit + STEP)}>
              {tx("أظهر معاملات أقدم", "Show older transactions")}
            </Button>
          )}
        </div>
      ) : (
        <Nothing>{tx("ما في معاملات هيك", "No transactions like that")}</Nothing>
      )}
      {adding && <MoneySheet {...e} type={adding} onClose={() => setAdding(null)} />}
      {edit &&
        (edit.entry ? (
          <ClientMoneySheet {...e} slug={edit.slug} type="payment" row={edit.entry} onClose={() => setEdit(null)} />
        ) : (
          <MoneySheet {...e} type={edit.type} row={edit} onClose={() => setEdit(null)} />
        ))}
    </>
  );
}
