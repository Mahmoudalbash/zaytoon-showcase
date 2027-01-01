"use client";
import { exportCsv, placeName, requestNames } from "./kit";
import { financeNames } from "./financeKinds";
import { localDay, payMethodNames } from "../lib/dates";

/** Everything in the books as one file for Excel. */
export function exportBooks(data, tx) {
  let kinds = financeNames(tx),
    methods = payMethodNames(tx);
  exportCsv(`finance-${localDay(data.now)}.csv`, [
    ["التاريخ", "المطعم", "النوع", "عن", "المبلغ $", "الطريقة", "ملاحظة", "سجّلها", "الزبون", "لشو", "مين"],
    ...data.ledger.map((row) => [
      localDay(row.at),
      placeName(data, row.slug),
      row.type === "charge" ? "مستحق" : row.status === "pending" ? "دفعة ناطرة" : "دفعة مطعم",
      requestNames(tx)[row.kind],
      row.cents / 100,
      methods[row.method] ?? "",
      // The same money is also a line of its own below, so nobody adds it up twice.
      [row.note, row.copied && "محسوبة بالمعاملات كمان"].filter(Boolean).join(" · "),
      row.by,
      "",
      "المنيو",
      "",
    ]),
    ...data.moves.map((row) => [
      localDay(row.at),
      "",
      row.type === "out" ? "مصروف" : "دخل",
      kinds[row.kind],
      (row.type === "out" ? -row.cents : row.cents) / 100,
      methods[row.method] ?? "",
      row.note || row.category,
      row.by,
      row.client,
      row.part === "menu" || row.kind === "menu" ? "المنيو" : "الشركة",
      row.paidBy,
    ]),
    ...data.owners.map((row) => [
      localDay(row.at),
      "",
      "مصروف من جيبة الملاك",
      "",
      row.cents / 100,
      "",
      row.note,
      "",
      "",
      row.receivedBy ? `لـ ${row.receivedBy}` : "",
      row.paidBy,
    ]),
    ...data.funds.reserve.map((row) => [localDay(row.at), "", "احتياط", "", row.cents / 100, "", row.note, "", "", "", ""]),
  ]);
}
