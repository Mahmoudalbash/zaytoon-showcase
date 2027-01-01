"use client";
import { useState } from "react";
import { peopleFigures } from "./figures";
import { peopleOf } from "./finance";
import { AdminCard, AdminHead, Nothing } from "./kit";
import { DarkFigure, DarkFigures } from "./kit2";
import { BookList, BookSheet } from "./BookList";
import { MoneySheet, PeopleInput } from "./financeForms";
import { AgencyApplications } from "./ApplyList";
import { Button, Field, Money, cx, inputClass } from "../ui/basics";

function OwnerSheet({ row, ...e }) {
  let { tx, data } = e,
    [paidBy, setPaidBy] = useState(row.paidBy ?? ""),
    [receivedBy, setReceivedBy] = useState(row.receivedBy ?? "");
  return (
    <BookSheet
      {...e}
      row={row}
      action="ownerExpense"
      more={{ paidBy, receivedBy }}
      title={
        row.id
          ? tx("عدّل المصروف", "Edit the expense")
          : tx("سجّل مصروف من الجيبة", "Record an out-of-pocket expense")
      }
      hint={tx(
        "لمصاري دفعها واحد من الملاك من جيبته، مش من دخل الشركة. بتنكتب دين على الشركة إله.",
        "For money an owner paid out of pocket, not from the company's income. The company then owes it back.",
      )}
    >
      <Field label={tx("مين دفع من جيبته؟", "Who paid out of pocket?")}>
        <PeopleInput data={data} value={paidBy} onChange={setPaidBy} />
      </Field>
      <Field label={tx("لمين اندفعت؟ (اختياري)", "Paid to whom? (optional)")}>
        <input
          value={receivedBy}
          maxLength={60}
          onChange={(event) => setReceivedBy(event.target.value)}
          className={inputClass}
        />
      </Field>
    </BookSheet>
  );
}

/** What the owners paid out of their own pockets, and what the company still owes them. */
export function OwnersPage(e) {
  let { data, tx, lang } = e,
    people = peopleFigures(data),
    [chosen, setChosen] = useState(null),
    [sheet, setSheet] = useState(null),
    [move, setMove] = useState(null),
    total = (key) => people.reduce((sum, person) => sum + person[key], 0),
    mine = (row) => !chosen || peopleOf(row.paidBy).includes(chosen),
    back = data.moves.filter((row) => row.kind === "repay" && mine(row)),
    others = data.moves.filter(
      (row) => row.kind !== "repay" && (chosen ? mine(row) : row.kind === "partners" || row.kind === "capital"),
    ),
    line = (label, cents, tone) =>
      cents > 0 && (
        <span key={label} className="flex justify-between gap-3 py-1 text-sm">
          <span className="text-muted">{label}</span>
          <Money v={cents} c="USD" lang={lang} className={cx("font-bold", tone)} />
        </span>
      ),
    list = (title, text, rows) => (
      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="px-4 pt-4 sm:px-5">
          <h2 className="font-bold">{title}</h2>
          <p className="text-sm leading-6 text-muted">{text}</p>
        </div>
        {rows.length ? (
          <AgencyApplications {...e} rows={rows} onEdit={(row) => setMove({ row, type: row.type })} />
        ) : (
          <p className="px-5 py-8 text-center text-muted">{tx("ما في شي هون بعد", "Nothing here yet")}</p>
        )}
      </section>
    );
  return (
    <>
      <AdminHead
        title={tx("مصاريف الملاك", "Owners' expenses")}
        text={tx(
          "اللي دفعناه من جيبتنا، مش من دخل الشركة. هاد دين على الشركة.",
          "What we paid out of our own pockets, not from the company's income. The company owes it back.",
        )}
      >
        <Button
          variant="outline"
          onClick={() => setMove({ type: "out", start: { kind: "repay", paidBy: chosen ?? "" } })}
        >
          {tx("الشركة رجّعت مصاري", "The company paid back")}
        </Button>
        <Button onClick={() => setSheet({ paidBy: chosen ?? "" })}>{tx("سجّل مصروف", "Record an expense")}</Button>
      </AdminHead>
      <div className="mb-5 space-y-5">
        <DarkFigures>
          <DarkFigure
            lang={lang}
            label={tx("الدين على الشركة هلق", "The company owes now")}
            value={total("owed")}
            note={tx("لكل الملاك سوا", "To all owners together")}
          />
          <DarkFigure
            lang={lang}
            label={tx("دفعوا من جيبتهم", "Paid out of pocket")}
            value={total("own")}
            note={tx("من أول ما بلشنا", "Since we started")}
          />
          <DarkFigure
            lang={lang}
            label={tx("الشركة رجّعتلهم", "Paid back to them")}
            value={total("back")}
            note={tx("من صندوق الشركة", "From the company's till")}
          />
          <DarkFigure
            lang={lang}
            label={tx("أرباح أخدوها", "Profit taken")}
            value={total("took")}
            note={tx("ما إلها علاقة بالدين", "Not part of the debt")}
          />
        </DarkFigures>
        <AdminCard
          title={tx("كل واحد لحاله", "Per person")}
          text={tx("اضغط الاسم لتشوف حركاته بس", "Tap a name to see only those entries")}
        >
          {people.length ? (
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((person) => (
                <li key={person.name}>
                  <button
                    type="button"
                    aria-pressed={chosen === person.name}
                    onClick={() => setChosen(chosen === person.name ? null : person.name)}
                    className={cx(
                      "h-full w-full rounded-2xl border p-4 text-start",
                      chosen === person.name ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
                    )}
                  >
                    <b className="mb-1 block">{person.name}</b>
                    {line(tx("إله على الشركة", "The company owes"), person.owed, "text-danger")}
                    {line(tx("دفع من جيبته", "Paid out of pocket"), person.own)}
                    {line(tx("رجعله", "Paid back"), person.back)}
                    {line(tx("أرباح أخدها", "Profit taken"), person.took)}
                    {line(tx("مصاريف باسمه من الشركة", "Company costs under this name"), person.spent)}
                    {line(tx("رأس مال حطه", "Capital put in"), person.put)}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Nothing>{tx("سجّل أول مصروف وبيبيّن اسم اللي دفعه هون", "Record a first expense and its payer shows here")}</Nothing>
          )}
        </AdminCard>
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <AdminCard
            title={tx("مصاريف من الجيبة", "Out-of-pocket expenses")}
            text={chosen ?? tx("كل الملاك", "All owners")}
          >
            <BookList
              {...e}
              what="owner"
              rows={data.owners.filter(mine)}
              title={(row) => row.note}
              about={(row) => [
                row.paidBy
                  ? tx(`دفعها ${row.paidBy}`, `Paid by ${row.paidBy}`)
                  : tx("ما في اسم، عدّلها وحط مين دفع", "No name yet, edit it to add one"),
                row.receivedBy && tx(`لـ ${row.receivedBy}`, `To ${row.receivedBy}`),
              ]}
              onEdit={setSheet}
              empty={tx("ما في شي هون بعد", "Nothing here yet")}
            />
          </AdminCard>
          <div className="space-y-5">
            {list(
              tx("الشركة رجّعت", "Paid back"),
              tx("بتنزل من الدين، وبتنحسب مصروف على الشركة", "Lowers the debt and counts as a company expense"),
              back,
            )}
            {list(
              chosen ? tx(`باقي حركات ${chosen}`, `Other entries of ${chosen}`) : tx("أرباح ورأس مال", "Profit and capital"),
              tx("من صندوق الشركة", "From the company's till"),
              others,
            )}
          </div>
        </div>
      </div>
      {sheet && <OwnerSheet {...e} row={sheet} onClose={() => setSheet(null)} />}
      {move && <MoneySheet {...e} type={move.type} row={move.row} start={move.start} onClose={() => setMove(null)} />}
    </>
  );
}
