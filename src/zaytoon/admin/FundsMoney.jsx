"use client";
import { useState } from "react";
import { tillFigures } from "./figures";
import { AdminCard } from "./kit";
import { BookList, BookSheet } from "./BookList";
import { TillNow } from "./YearMoney";
import { Button, Field, Money, inputClass } from "../ui/basics";

function InvestSheet({ row, ...e }) {
  let { tx, data, lang } = e,
    [category, setCategory] = useState(row.category ?? ""),
    free = tillFigures(data).free + (row.cents ?? 0);
  return (
    <BookSheet
      {...e}
      row={row}
      action="invest"
      more={{ category }}
      title={row.id ? tx("عدّل الاستثمار", "Edit the investment") : tx("سجّل استثمار", "Record an investment")}
      hint={
        <>
          {tx("المتاح", "Available")} <Money v={free} c="USD" lang={lang} className="font-bold" />
          {" · "}
          {tx("بينزل لحاله بالمصاريف كمان", "It is added to the spending by itself")}
        </>
      }
    >
      <Field label={tx("بشو استثمرتوا؟", "Invested in what?")}>
        <input
          value={category}
          maxLength={60}
          onChange={(event) => setCategory(event.target.value)}
          className={inputClass}
        />
      </Field>
    </BookSheet>
  );
}

export function FundsMoney(e) {
  let { data, tx, lang } = e,
    [sheet, setSheet] = useState(null),
    card = (what, title, text, rows, heading, about) => (
      <AdminCard
        title={title}
        text={text}
        action={<Button onClick={() => setSheet({ what, row: {} })}>{tx("سجّل", "Record")}</Button>}
      >
        <BookList
          {...e}
          what={what}
          rows={rows}
          title={heading}
          about={about}
          onEdit={(row) => setSheet({ what, row })}
          empty={tx("ما في شي هون بعد", "Nothing here yet")}
        />
      </AdminCard>
    );
  return (
    <div className="mb-5 space-y-5">
      <TillNow data={data} tx={tx} lang={lang} />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        {card(
          "invest",
          tx("الاستثمارات", "Investments"),
          tx("مصاري رجعت انحطت بالشركة", "Money put back into the company"),
          data.funds.invest,
          (row) => row.category || row.note,
          (row) => [row.category && row.note !== row.category && row.note],
        )}
        {card(
          "reserve",
          tx("الاحتياط", "Reserve"),
          tx("مصاري على جنب للطوارئ", "Money set aside for emergencies"),
          data.funds.reserve,
          (row) => row.note || tx("احتياط", "Reserve"),
          () => [],
        )}
      </div>
      {sheet?.what === "invest" && <InvestSheet {...e} row={sheet.row} onClose={() => setSheet(null)} />}
      {sheet?.what === "reserve" && (
        <BookSheet
          {...e}
          row={sheet.row}
          action="reserve"
          title={sheet.row.id ? tx("عدّل الاحتياط", "Edit the reserve") : tx("سجّل احتياط", "Record a reserve")}
          onClose={() => setSheet(null)}
        />
      )}
    </div>
  );
}
