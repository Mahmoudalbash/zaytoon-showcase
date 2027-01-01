"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import { FINANCE_KINDS, peopleOf } from "./finance";
import { dayToMs, localDay, longDate, payMethodNames } from "../lib/dates";
import { PlanBadge, Tag, adminErrors, placeName, requestNames } from "./kit";
import { Button, DateInput, Field, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { latinDigits } from "../lib/phone";
import { financeNames } from "./financeKinds";
import { PencilIcon, TrashIcon } from "../ui/icons";

/** The partners and whoever was written down before, to pick from while typing. */
export function PeopleInput({ data, value, onChange }) {
  let names = [
    ...new Set(
      [...data.moves.map((row) => row.paidBy), ...data.owners.map((row) => row.paidBy)].flatMap(
        peopleOf,
      ),
    ),
  ];
  return (
    <>
      <input
        value={value}
        maxLength={60}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      />
      {names.length > 0 && (
        <span className="mt-2 flex flex-wrap gap-2">
          {names.slice(0, 8).map((name) => {
            let chosen = peopleOf(value),
              on = chosen.includes(name);
            return (
              <button
                key={name}
                type="button"
                aria-pressed={on}
                onClick={() => onChange((on ? chosen.filter((n) => n !== name) : [...chosen, name]).join("، "))}
                className={cx(
                  "min-h-11 rounded-xl border px-3.5 text-sm font-semibold",
                  on ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                )}
              >
                {name}
              </button>
            );
          })}
        </span>
      )}
    </>
  );
}

export function MoneySheet({ type, row, start, onClose, act, tx, say, data }) {
  let s = type === "out",
    [l, i] = useState(row ? String(row.cents / 100) : ""),
    [c, f] = useState(row?.kind ?? start?.kind ?? FINANCE_KINDS[type][0]),
    [m, p] = useState(() => localDay(row?.at ?? Date.now())),
    [x, T] = useState(row ? row.note || row.category : ""),
    [E, v] = useState(row?.client ?? ""),
    [g, y] = useState(row ? row.method : "transfer"),
    [S, w] = useState(row?.part ?? "all"),
    [who, setWho] = useState(row?.paidBy ?? start?.paidBy ?? ""),
    kinds = FINANCE_KINDS[type].includes(c) ? FINANCE_KINDS[type] : [...FINANCE_KINDS[type], c],
    N = [...new Set(data.moves.map((_) => _.client).filter(Boolean))],
    P = c === "partners" || c === "repay",
    [k, $] = useState(null),
    [A, R] = useState(false),
    M = async () => {
      if (!(Number(l) > 0)) return $(tx("اكتب المبلغ", "Enter the amount"));
      R(true);
      let _ = await act("move", {
        id: row?.id,
        type: type,
        amount: Number(l),
        kind: c,
        at: row && m === localDay(row.at) ? row.at : dayToMs(m),
        paidBy: who,
        note: x,
        client: E,
        method: g,
        part: P ? "all" : S,
      });
      if ((R(false), !_.ok)) return $(adminErrors(tx, _.error));
      (say(
        row
          ? tx("انحفظ التعديل", "Changes saved")
          : s
            ? tx("انسجّل المصروف", "Expense recorded")
            : tx("انسجّل الدخل", "Income recorded"),
      ),
        onClose());
    };
  return (
    <Sheet
      open
      onClose={onClose}
      title={
        row
          ? s
            ? tx("عدّل المصروف", "Edit the expense")
            : tx("عدّل الدخل", "Edit the income")
          : s
            ? tx("سجّل مصروف", "Record an expense")
            : tx("سجّل دخل برّا المنيو", "Record income outside the menu")
      }
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <>
          {k && (
            <p role="alert" className="mb-3 text-sm font-semibold text-danger">
              {k}
            </p>
          )}
          <Button className="w-full" busy={A} onClick={M}>
            {row ? tx("احفظ", "Save") : tx("سجّلها", "Record it")}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4 p-5"
        onSubmit={(_) => {
          (_.preventDefault(), M());
        }}
      >
        {!s && !row && (
          <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm leading-6">
            {tx(
              "دفعات المطاعم ما بتنكتب هون. سجّلها من «مدفوعات المطاعم»، وبتنحسب بالدخل لحالها.",
              `Don't add restaurant payments here. Use "Restaurant payments" and they count as income automatically.`,
            )}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label={tx("المبلغ ($)", "Amount ($)")}>
            <input
              autoFocus
              inputMode="decimal"
              dir="ltr"
              value={l}
              onChange={(_) => {
                (i(latinDigits(_.target.value).replace(/[^\d.]/g, "")), $(null));
              }}
              className={cx(inputClass, "num text-lg font-bold")}
            />
          </Field>
          <Field label={tx("التاريخ", "Date")}>
            <DateInput value={m} max={localDay(Date.now())} onChange={(_) => p(_)} />
          </Field>
        </div>
        <Field label={tx("النوع", "Type")}>
          <select value={c} onChange={(_) => f(_.target.value)} className={inputClass}>
            {kinds.map((_) => (
              <option key={_} value={_}>
                {financeNames(tx)[_]}
              </option>
            ))}
          </select>
        </Field>
        {(s || c === "capital") && (
          <Field
            label={
              P
                ? tx("مين أخد؟", "Who took it?")
                : c === "capital"
                  ? tx("مين حطها؟", "Who put it in?")
                  : tx("مين صرف؟", "Who spent it?")
            }
            hint={tx("إذا أكتر من واحد بتنقسم بينهم بالتساوي", "With more than one name it is split equally")}
          >
            <PeopleInput data={data} value={who} onChange={setWho} />
          </Field>
        )}
        {!s && c !== "capital" && (
          <Field
            label={tx("مين الزبون؟", "Which client?")}
            hint={tx("اختياري. بيخليك تعرف مين أكتر زبون دفع", "Optional. It shows you which clients pay the most")}
          >
            <input
              value={E}
              maxLength={80}
              list="clients"
              autoComplete="off"
              onChange={(_) => v(_.target.value)}
              className={inputClass}
            />
            <datalist id="clients">
              {N.map((_) => (
                <option key={_} value={_} />
              ))}
            </datalist>
          </Field>
        )}
        {s && !P && (
          <div>
            <p className="mb-1.5 text-sm font-medium">{tx("المصروف لشو؟", "What is it for?")}</p>
            <div
              role="radiogroup"
              aria-label={tx("المصروف لشو؟", "What is it for?")}
              className="grid grid-cols-2 gap-2"
            >
              {[
                ["all", tx("الشركة كلها", "The whole company")],
                ["menu", tx("المنيو الإلكتروني", "The digital menu")],
              ].map(([_, G]) => (
                <button
                  key={_}
                  type="button"
                  role="radio"
                  aria-checked={S === _}
                  onClick={() => w(_)}
                  className={cx(
                    "min-h-11 rounded-xl border-2 px-2 text-sm font-semibold",
                    S === _ ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:border-muted",
                  )}
                >
                  {G}
                </button>
              ))}
            </div>
          </div>
        )}
        <Field label={tx("طريقة الدفع", "Method")}>
          <select value={g} onChange={(_) => y(_.target.value)} className={inputClass}>
            {!g && <option value="">{tx("مش مسجّلة", "Not recorded")}</option>}
            {Object.entries(payMethodNames(tx)).map(([_, G]) => (
              <option key={_} value={_}>
                {G}
              </option>
            ))}
          </select>
        </Field>
        <Field label={tx("ملاحظة", "Note")}>
          <input
            value={x}
            maxLength={300}
            placeholder={
              s
                ? tx("مثلاً: إعلان انستغرام لزيتون", "e.g. Instagram ad for Zaytoon")
                : tx("مثلاً: دفعة شهر 12", "e.g. December payment")
            }
            onChange={(_) => T(_.target.value)}
            className={inputClass}
          />
        </Field>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}

export const cleanAmount = (e) => latinDigits(e).replace(/[^\d.]/g, "");

export function MoveList({ rows, withName, ...a }) {
  let { data, act, tx, lang, say, href } = a,
    [c, f] = useState(null),
    [m, p] = useState(null),
    [edit, setEdit] = useState(null),
    x = async (T, E, v) => {
      p(E.id);
      let g = await act(T, {
        id: E.id,
        type: E.type,
      });
      (p(null), f(null), say(g.ok ? v : adminErrors(tx, g.error), !g.ok));
    };
  return (
    <ul className="divide-y divide-line">
      {edit && <ClientMoneySheet {...a} slug={edit.slug} type={edit.type} row={edit} onClose={() => setEdit(null)} />}
      {rows.map((T) => {
        let E = T.type === "charge",
          v = T.status === "pending";
        return (
          <li
            key={T.id}
            className={cx("flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2.5 sm:px-5", v && "bg-alert-soft/60")}
          >
            <div className="min-w-0 flex-1 basis-36">
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {withName ? (
                  <Link
                    href={href(T.slug, "money")}
                    className="inline-flex min-h-11 items-center font-bold hover:text-brand-ink hover:underline"
                  >
                    {placeName(data, T.slug)}
                  </Link>
                ) : E ? (
                  tx("مستحق", "Charge")
                ) : (
                  tx("دفعة", "Payment")
                )}
                <span className="text-sm font-normal text-muted">{requestNames(tx)[T.kind]}</span>
                {T.kind === "plan" && T.plan !== "free" && <PlanBadge plan={T.plan} lang={lang} />}
                {v && <Tag tone="warn">{tx("ناطرة تأكيدك", "Awaiting you")}</Tag>}
              </p>
              <p className="num text-sm leading-6 text-muted">
                {[longDate(T.at, lang), payMethodNames(tx)[T.method], T.note, T.by].filter(Boolean).join(" · ")}
              </p>
            </div>
            <span className={cx("num font-bold", E ? "text-ink" : v ? "text-alert" : "text-brand-ink")}>
              {E ? "" : "+ "}
              <Money v={T.cents} c="USD" lang={lang} />
            </span>
            {c === T.id ? (
              <span className="flex gap-1">
                <Button
                  className="bg-danger text-surface"
                  busy={m === T.id}
                  onClick={() => x("removeEntry", T, tx("انحذف السطر", "Entry deleted"))}
                >
                  {v ? tx("ارفضها", "Reject") : tx("أكّد الحذف", "Confirm")}
                </Button>
                <Button variant="ghost" onClick={() => f(null)}>
                  {tx("لأ", "No")}
                </Button>
              </span>
            ) : (
              <span className="flex items-center gap-1">
                {v && (
                  <Button
                    busy={m === T.id}
                    onClick={() => x("confirmPayment", T, tx("تأكدت الدفعة وانحسبت", "Payment confirmed"))}
                  >
                    {tx("وصلتني", "Received")}
                  </Button>
                )}
                {!v && (
                  <IconButton
                    label={tx("عدّل السطر", "Edit entry")}
                    onClick={() => setEdit(T)}
                    className="text-muted hover:text-ink"
                  >
                    <PencilIcon size={18} />
                  </IconButton>
                )}
                <IconButton
                  label={v ? tx("ارفض الدفعة", "Reject payment") : tx("احذف السطر", "Delete entry")}
                  onClick={() => f(T.id)}
                  className="text-muted hover:text-danger"
                >
                  <TrashIcon size={18} />
                </IconButton>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ClientMoneySheet({ slug, type, suggest, row, onClose, ...r }) {
  let { data, act, tx, lang, say } = r,
    f = type === "payment",
    [m, p] = useState(slug ?? ""),
    [x, T] = useState(row ? String(row.cents / 100) : suggest && suggest > 0 ? String(suggest / 100) : ""),
    [E, v] = useState(row?.kind ?? (f ? "plan" : "branch")),
    [g, y] = useState(row ? row.method : "transfer"),
    [S, w] = useState(() => localDay(row?.at ?? Date.now())),
    [N, P] = useState(row?.note ?? ""),
    [k, $] = useState(null),
    [A, R] = useState(false),
    M = data.restaurants.find((V) => V.slug === m),
    _ = async () => {
      if (!m) return $(tx("اختر المطعم", "Choose the restaurant"));
      if (!(Number(x) > 0)) return $(tx("اكتب المبلغ", "Enter the amount"));
      R(true);
      let V = await act(row ? "editEntry" : type, {
        id: row?.id,
        slug: m,
        amount: Number(x),
        kind: E,
        method: g,
        at: row && S === localDay(row.at) ? row.at : dayToMs(S),
        note: N,
      });
      if ((R(false), !V.ok)) return $(adminErrors(tx, V.error));
      (say(row ? tx("انحفظ التعديل", "Changes saved") : f ? tx("انسجّلت الدفعة", "Payment recorded") : tx("انضاف المستحق", "Charge added")), onClose());
    },
    G = Object.entries(requestNames(tx));
  return (
    <Sheet
      open
      onClose={onClose}
      title={`${row ? tx("عدّل السطر", "Edit entry") : f ? tx("سجّل دفعة", "Record a payment") : tx("أضف مستحق", "Add a charge")}${slug && M ? ` · ${M.name}` : ""}`}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <>
          {k && (
            <p role="alert" className="mb-3 text-sm font-semibold text-danger">
              {k}
            </p>
          )}
          <Button className="w-full" busy={A} onClick={_}>
            {row ? tx("احفظ", "Save") : f ? tx("سجّل الدفعة", "Record payment") : tx("أضف المستحق", "Add charge")}
          </Button>
        </>
      }
    >
      <form
        className="space-y-4 p-5"
        onSubmit={(V) => {
          (V.preventDefault(), _());
        }}
      >
        {!slug && (
          <Field label={tx("المطعم", "Restaurant")}>
            <select
              value={m}
              onChange={(V) => {
                (p(V.target.value), $(null));
              }}
              className={inputClass}
            >
              <option value="">{tx("اختر...", "Choose...")}</option>
              {data.restaurants.map((V) => (
                <option key={V.slug} value={V.slug}>
                  {V.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        {M && f && !row && (
          <p className="rounded-xl bg-surface-2 px-4 py-3 text-sm font-semibold">
            {M.due > 0 ? tx("باقي عليه", "Still owes") : tx("ما عليه شي", "Owes nothing")}{" "}
            {M.due > 0 && <Money v={M.due} c="USD" lang={lang} className="font-bold" />}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Field label={tx("المبلغ ($)", "Amount ($)")}>
            <input
              autoFocus
              inputMode="decimal"
              dir="ltr"
              value={x}
              onChange={(V) => {
                (T(cleanAmount(V.target.value)), $(null));
              }}
              className={cx(inputClass, "num text-lg font-bold")}
            />
          </Field>
          <Field label={tx("التاريخ", "Date")}>
            <DateInput value={S} max={localDay(Date.now())} onChange={(V) => w(V)} />
          </Field>
        </div>
        <Field label={tx("عن شو؟", "What for?")}>
          <select value={E} onChange={(V) => v(V.target.value)} className={inputClass}>
            {G.map(([V, B]) => (
              <option key={V} value={V}>
                {B}
              </option>
            ))}
          </select>
        </Field>
        {f && (
          <Field label={tx("طريقة الدفع", "Method")}>
            <select value={g} onChange={(V) => y(V.target.value)} className={inputClass}>
              {!g && <option value="">{tx("مش مسجّلة", "Not recorded")}</option>}
              {Object.entries(payMethodNames(tx)).map(([V, B]) => (
                <option key={V} value={V}>
                  {B}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field
          label={tx("ملاحظة", "Note")}
          hint={
            f
              ? tx("رقم الحوالة، أو المبلغ بالعملة المحلية", "Transfer number, or the amount in local currency")
              : undefined
          }
        >
          <input value={N} maxLength={200} onChange={(V) => P(V.target.value)} className={inputClass} />
        </Field>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
