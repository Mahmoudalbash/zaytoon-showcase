"use client";
import { useState } from "react";
import { adminErrors } from "./kit";
import { cleanAmount } from "./financeForms";
import { dayToMs, localDay, longDate } from "../lib/dates";
import { Button, DateInput, Field, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { PencilIcon, TrashIcon } from "../ui/icons";

/** A plain list out of the company's books, with edit and delete. */
export function BookList({ rows, what, title, about, onEdit, act, tx, lang, say, empty }) {
  let [asked, setAsked] = useState(null),
    [busy, setBusy] = useState(false),
    remove = async (id) => {
      setBusy(true);
      let done = await act("removeFund", { what, id });
      (setBusy(false), setAsked(null), say(done.ok ? tx("انحذفت", "Deleted") : adminErrors(tx, done.error), !done.ok));
    };
  if (!rows.length) return <p className="py-8 text-center leading-7 text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
          <div className="min-w-0 flex-1 basis-36">
            <p className="font-semibold">{title(row)}</p>
            <p className="num text-sm leading-6 text-muted">
              {[longDate(row.at, lang), ...about(row)].filter(Boolean).join(" · ")}
            </p>
          </div>
          <Money v={row.cents} c="USD" lang={lang} className="font-bold" />
          {asked === row.id ? (
            <span className="flex gap-1">
              <Button className="bg-danger text-surface" busy={busy} onClick={() => remove(row.id)}>
                {tx("أكّد الحذف", "Confirm")}
              </Button>
              <Button variant="ghost" onClick={() => setAsked(null)}>
                {tx("لأ", "No")}
              </Button>
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <IconButton label={tx("عدّل", "Edit")} onClick={() => onEdit(row)} className="text-muted hover:text-ink">
                <PencilIcon size={18} />
              </IconButton>
              <IconButton
                label={tx("احذف", "Delete")}
                onClick={() => setAsked(row.id)}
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

/** Amount, day and note, with room for the fields that differ. */
export function BookSheet({ title, action, row, more, onClose, act, tx, say, hint, children }) {
  let [amount, setAmount] = useState(row?.id ? String(row.cents / 100) : ""),
    [day, setDay] = useState(() => localDay(row?.at ?? Date.now())),
    [note, setNote] = useState(row?.note ?? ""),
    [error, setError] = useState(null),
    [busy, setBusy] = useState(false),
    save = async () => {
      if (!(Number(amount) > 0)) return setError(tx("اكتب المبلغ", "Enter the amount"));
      setBusy(true);
      let done = await act(action, {
        ...more,
        id: row?.id,
        amount: Number(amount),
        at: row?.at && day === localDay(row.at) ? row.at : dayToMs(day),
        note,
      });
      setBusy(false);
      if (!done.ok) return setError(adminErrors(tx, done.error));
      (say(tx("انحفظت", "Saved")), onClose());
    };
  return (
    <Sheet
      open
      onClose={onClose}
      title={title}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <>
          {error && (
            <p role="alert" className="mb-3 text-sm font-semibold text-danger">
              {error}
            </p>
          )}
          <Button className="w-full" busy={busy} onClick={save}>
            {tx("احفظ", "Save")}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4 p-5"
        onSubmit={(event) => {
          (event.preventDefault(), save());
        }}
      >
        {hint && <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm leading-6">{hint}</p>}
        <div className="grid grid-cols-2 gap-3">
          <Field label={tx("المبلغ ($)", "Amount ($)")}>
            <input
              autoFocus
              inputMode="decimal"
              dir="ltr"
              value={amount}
              onChange={(event) => {
                (setAmount(cleanAmount(event.target.value)), setError(null));
              }}
              className={cx(inputClass, "num text-lg font-bold")}
            />
          </Field>
          <Field label={tx("التاريخ", "Date")}>
            <DateInput value={day} max={localDay(Date.now())} onChange={setDay} />
          </Field>
        </div>
        {children}
        <Field label={tx("عن شو؟", "What for?")}>
          <input value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} className={inputClass} />
        </Field>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
