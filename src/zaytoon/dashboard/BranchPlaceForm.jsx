"use client";
import { Fragment, useState } from "react";
import { accountErrors } from "../data/account";
import { Button, Sheet, cx, inputClass } from "../ui/basics";
import { PasswordField } from "../account/AuthLayout";
import { KeyRoundIcon } from "../ui/icons";

export function BranchNameField({ brand, value, onChange, tx, autoFocus }) {
  return (
    <span className="flex min-h-11 items-stretch overflow-hidden rounded-xl border border-line bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
      <span className="flex max-w-[50%] items-center border-e border-line bg-surface-2 px-3 text-sm font-semibold text-muted">
        <span className="truncate">{brand}</span>
      </span>
      <input
        autoFocus={autoFocus}
        aria-label={tx("اسم الفرع", "Branch name")}
        value={value}
        maxLength={50}
        placeholder={tx("مثلاً: حي النسيم", "e.g. Naseem district")}
        onChange={(o) => onChange(o.target.value)}
        className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base focus:outline-none"
      />
    </span>
  );
}

export function BranchNamesSheet({ list, tx, onSave, onClose }) {
  let [r, o] = useState({
      ar: list[0].brand,
      en: list[0].brandEn,
    }),
    [i, l] = useState(() =>
      list.map((b) => ({
        slug: b.slug,
        name: b.part,
        nameEn: b.partEn,
      })),
    ),
    [u, c] = useState(() => list.some((b) => b.partEn)),
    [f, m] = useState(null),
    [p, y] = useState(false),
    S = (b, x) => {
      (l(
        i.map((k, I) =>
          I === b
            ? {
                ...k,
                ...x,
              }
            : k,
        ),
      ),
        m(null));
    },
    v = (b) => !!i[b].name.trim() && i.some((x, k) => k !== b && x.name.trim() === i[b].name.trim()),
    w = async () => {
      if (!r.ar.trim() || i.some((x) => !x.name.trim()))
        return m(
          tx("اكتب اسم لكل فرع، متل اسم الشارع أو الحي", "Give every branch a name, such as its street or area"),
        );
      y(true);
      let b = await onSave({
        brand: r.ar,
        brandEn: r.en,
        names: i,
      });
      (y(false), b ? m(accountErrors(tx, b) ?? tx("ما زبط، جرّب من جديد", "That didn't work, try again")) : onClose());
    };
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("أسماء الفروع", "Branch names")}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <>
          {f && (
            <p role="alert" className="mb-2.5 text-sm font-semibold text-danger">
              {f}
            </p>
          )}
          <Button className="min-h-13 w-full text-base" busy={p} onClick={w}>
            {tx("احفظ الأسماء", "Save names")}
          </Button>
        </>
      }
    >
      <form
        noValidate
        className="space-y-6 p-5"
        onSubmit={(b) => {
          (b.preventDefault(), w());
        }}
      >
        <label className="block">
          <span className="mb-1.5 block font-semibold">{tx("اسم المطعم", "Restaurant name")}</span>
          <input
            value={r.ar}
            maxLength={60}
            onChange={(b) => {
              (o({
                ...r,
                ar: b.target.value,
              }),
                m(null));
            }}
            placeholder={tx("مثلاً: معلم الشام", "e.g. Shami")}
            className={inputClass}
          />
          <span className="mt-1 block text-xs text-muted">
            {tx(
              "نفسه لكل الفروع، وبينكتب لحاله قبل اسم كل فرع",
              "The same for every branch, added before each branch name",
            )}
          </span>
        </label>
        <div>
          <p className="mb-2 font-semibold">{tx("اسم كل فرع", "Each branch's name")}</p>
          <ol className="space-y-3">
            {i.map((b, x) => (
              <li key={b.slug} className="rounded-2xl border border-line p-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="num grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink"
                  >
                    {list[x].no}
                  </span>
                  <input
                    aria-label={`${tx("اسم الفرع", "Name of branch")} ${list[x].no}`}
                    value={b.name}
                    maxLength={50}
                    onChange={(k) =>
                      S(x, {
                        name: k.target.value,
                      })
                    }
                    placeholder={tx(
                      ["شارع رغد", "حي النسيم", "وسط البلد"][x % 3],
                      ["Raghad Street", "Naseem", "Downtown"][x % 3],
                    )}
                    aria-invalid={v(x) || undefined}
                    className={cx(inputClass, "font-semibold")}
                  />
                </div>
                {u && (
                  <input
                    dir="ltr"
                    aria-label={`${tx("بالإنجليزي", "In English")} ${list[x].no}`}
                    value={b.nameEn}
                    maxLength={50}
                    onChange={(k) =>
                      S(x, {
                        nameEn: k.target.value,
                      })
                    }
                    placeholder="English name"
                    className={cx(inputClass, "mt-2 rtl:text-right")}
                  />
                )}
                <p className={cx("mt-2 text-sm", v(x) ? "font-semibold text-danger" : "text-muted")}>
                  {v(x) ? (
                    tx("في فرع تاني بنفس الاسم", "Another branch has this name")
                  ) : (
                    <>
                      {tx("الزبون بيشوفه:", "Customers see:")}{" "}
                      <b className="text-ink">{[r.ar.trim(), b.name.trim() || "…"].join(" ")}</b>
                    </>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </div>
        {u ? (
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">
              {tx("اسم المطعم بالإنجليزي", "Restaurant name in English")}
            </span>
            <input
              dir="ltr"
              value={r.en}
              maxLength={60}
              onChange={(b) =>
                o({
                  ...r,
                  en: b.target.value,
                })
              }
              className={cx(inputClass, "rtl:text-right")}
            />
          </label>
        ) : (
          <button
            type="button"
            onClick={() => c(true)}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink underline underline-offset-4"
          >
            {tx("أضف الأسماء بالإنجليزي كمان", "Add English names too")}
          </button>
        )}
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}

export function BranchKeyField({ has, onSave, tx }) {
  let [n, r] = useState(false),
    [o, i] = useState(""),
    [l, u] = useState(null),
    [c, f] = useState(false),
    m = async (p) => {
      f(true);
      let y = await onSave(p);
      if ((f(false), y)) return u(accountErrors(tx, y) ?? tx("ما زبط، جرّب من جديد", "That didn't work, try again"));
      (r(false), i(""));
    };
  return n ? (
    <form
      noValidate
      className="w-full rounded-xl bg-surface-2 p-4"
      onSubmit={(p) => {
        (p.preventDefault(), m(o));
      }}
    >
      <p className="mb-2.5 text-sm leading-6">
        {tx(
          "مدير الفرع بيدخل بنفس إيميل المطعم وهالكلمة، وبيفتحله هالفرع بس. ما بيشوف باقي الفروع ولا الاشتراك.",
          "The branch manager signs in with the restaurant's email and this password, and sees only this branch. No other branches, no billing.",
        )}
      </p>
      <PasswordField
        tx={tx}
        autoComplete="new-password"
        value={o}
        onChange={(p) => {
          (i(p), u(null));
        }}
      />
      <p className="mt-1.5 text-xs text-muted">
        {tx(
          `${8} أحرف على الأقل، ومختلفة عن كلمة سر الحساب وباقي الفروع`,
          `At least ${8} characters, different from the account and other branches`,
        )}
      </p>
      {l && (
        <p role="alert" className="mt-2 text-sm font-semibold text-danger">
          {l}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="submit" busy={c} disabled={o.length < 8}>
          {tx("احفظها", "Save")}
        </Button>
        {has && (
          <Button variant="danger" disabled={c} onClick={() => m("")}>
            {tx("شيل كلمة السر", "Remove password")}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            (r(false), i(""), u(null));
          }}
        >
          {tx("إلغاء", "Cancel")}
        </Button>
      </div>
    </form>
  ) : (
    <Button variant="ghost" onClick={() => r(true)}>
      <KeyRoundIcon size={17} />{" "}
      {has ? tx("غيّر كلمة سر الفرع", "Change branch password") : tx("حط كلمة سر للفرع", "Set a branch password")}
    </Button>
  );
}
