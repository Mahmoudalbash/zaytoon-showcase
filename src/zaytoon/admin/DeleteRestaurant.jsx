"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminCard, adminErrors } from "./kit";
import { longDate } from "../lib/dates";
import { Button, Field, Sheet, inputClass } from "../ui/basics";
import { TrashIcon } from "../ui/icons";

/** Nothing happens until the restaurant's own link name is typed. */
function TypeToDelete({ open, onClose, slug, title, action, busy, onConfirm, tx, children }) {
  const [typed, setTyped] = useState("");
  const close = () => (setTyped(""), onClose());
  return (
    <Sheet
      open={open}
      onClose={close}
      title={title}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={close}>
            {tx("رجوع", "Go back")}
          </Button>
          <Button
            variant="danger"
            className="flex-1"
            busy={busy}
            disabled={typed.trim() !== slug}
            onClick={() => onConfirm(typed.trim())}
          >
            {action}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 p-5 leading-7">
        {children}
        <Field
          label={
            <>
              {tx("لتأكّد، اكتب", "To confirm, type")} <b dir="ltr">{slug}</b>
            </>
          }
        >
          <input
            dir="ltr"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className={inputClass}
          />
        </Field>
      </div>
    </Sheet>
  );
}

export function DeleteRestaurant({ row, tx, act, say }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <AdminCard title={tx("حذف المطعم", "Delete restaurant")}>
      <p className="mb-3 text-sm leading-6 text-muted">
        {tx(
          "بيختفي المطعم وحسابه من كل مكان. فيك ترجّعه بعدين من «المحذوفين» بصفحة المطاعم.",
          "The restaurant and its account disappear everywhere. You can bring it back later from Deleted on the Restaurants page.",
        )}
      </p>
      <Button variant="outline" className="text-danger" onClick={() => setOpen(true)}>
        <TrashIcon size={18} /> {tx("احذف المطعم", "Delete restaurant")}
      </Button>
      <TypeToDelete
        open={open}
        onClose={() => setOpen(false)}
        slug={row.slug}
        title={tx(`حذف ${row.brand}`, `Delete ${row.brand}`)}
        action={tx("احذفه", "Delete")}
        busy={busy}
        tx={tx}
        onConfirm={async (confirm) => {
          setBusy(true);
          const got = await act("delete", { slug: row.slug, confirm });
          if (!got.ok) return (setBusy(false), say(adminErrors(tx, got.error), true));
          say(tx("انحذف المطعم", "Restaurant deleted"));
          router.push("/admin?tab=restaurants");
        }}
      >
        <p>
          {tx(
            "المنيو بيسكّر عند الزباين فوراً، والمالك والكاشير بيطلعوا من حساباتهم وما بيقدروا يدخلوا.",
            "Customers can't open the menu any more, and the owner and cashiers are signed out and locked out.",
          )}
          {row.branches > 1 && (
            <b> {tx(`كل فروعه (${row.branches}) بتنحذف معه.`, `All of its ${row.branches} branches go with it.`)}</b>
          )}
        </p>
      </TypeToDelete>
    </AdminCard>
  );
}

export function DeletedRestaurants({ data, act, say, tx, lang }) {
  const [erase, setErase] = useState(null);
  const [busy, setBusy] = useState("");
  if (!data.deleted.length) return null;
  const run = async (action, r, extra, done) => {
    setBusy(action + r.id);
    const got = await act(action, { id: r.id, ...extra });
    setBusy("");
    say(got.ok ? done : adminErrors(tx, got.error), !got.ok);
    if (got.ok) setErase(null);
  };
  return (
    <details className="mt-6 rounded-2xl border border-line bg-surface">
      <summary className="flex min-h-14 cursor-pointer items-center gap-2 px-4 font-bold">
        <TrashIcon size={18} className="text-muted" /> {tx("المحذوفين", "Deleted")}
        <span className="num text-muted">{data.deleted.length}</span>
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {data.deleted.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1 basis-52">
              <p className="truncate font-bold">{r.name}</p>
              <p className="num truncate text-sm text-muted">
                {[r.email, `${tx("انحذف", "Deleted")} ${longDate(r.at, lang)}`].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Button
              variant="soft"
              busy={busy === "restore" + r.id}
              onClick={() => run("restore", r, {}, tx("رجع المطعم متل ما كان", "The restaurant is back as it was"))}
            >
              {tx("رجّعه", "Bring back")}
            </Button>
            <Button variant="ghost" className="text-danger" onClick={() => setErase(r)}>
              {tx("احذفه نهائياً", "Erase for good")}
            </Button>
          </li>
        ))}
      </ul>
      {erase && (
        <TypeToDelete
          open
          onClose={() => setErase(null)}
          slug={erase.slug}
          title={tx(`حذف ${erase.name} نهائياً`, `Erase ${erase.name} for good`)}
          action={tx("احذف كل شي", "Erase everything")}
          busy={busy === "erase" + erase.id}
          tx={tx}
          onConfirm={(confirm) => run("erase", erase, { confirm }, tx("انحذف كل شي نهائياً", "Everything was erased"))}
        >
          <p className="font-semibold text-danger">
            {tx("هالخطوة ما بترجع.", "This can't be undone.")}
          </p>
          <p>
            {tx(
              "بينحذف المنيو والصور والطلبات والزباين وحسابات الدخول. دفعاته إلنا بتضل بالمالية. وبعدها فيك تستعمل نفس الإيميل والرابط لمطعم جديد.",
              "The menu, photos, orders, customers and sign-in accounts are removed. What it paid us stays in Finance. After that the same email and link can be used for a new restaurant.",
            )}
          </p>
        </TypeToDelete>
      )}
    </details>
  );
}
