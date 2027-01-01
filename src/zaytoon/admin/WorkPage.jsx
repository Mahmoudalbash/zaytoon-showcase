"use client";
import { useState } from "react";
import { AdminHead, Nothing, adminErrors } from "./kit";
import { shrinkPhoto } from "../dashboard/kit";
import { Button, Field, IconButton, Sheet, cx, inputClass } from "../ui/basics";
import { ArrowDownIcon, ArrowUpIcon, ExternalLinkIcon, ImagePlusIcon, PencilIcon, PlusIcon, TrashIcon } from "../ui/icons";

/** The names the website's filter looks for, with what the team reads. */
const SERVICES = [
  ["Web Development", "مواقع وتطبيقات"],
  ["Digital Strategy & Marketing", "استراتيجية وتسويق"],
  ["Ad Management", "إدارة إعلانات"],
  ["Social Media Management", "إدارة حسابات"],
  ["Creative Design & Video Production", "تصميم وفيديو"],
  ["SEO & Performance Optimization", "سيو وأداء"],
];
const listOf = (text, split) =>
  text
    .split(split)
    .map((part) => part.trim())
    .filter(Boolean);
const serviceName = (tx, name) => tx(SERVICES.find(([id]) => id === name)?.[1] ?? name, name);

function WorkSheet({ row, onClose, act, tx, say }) {
  let [form, setForm] = useState({
      title: row.title ?? "",
      ar: row.ar ?? "",
      en: row.en ?? "",
      photo: row.photo ?? "",
      link: row.link ?? "",
      results: (row.results ?? []).join("\n"),
      resultsAr: (row.resultsAr ?? []).join("\n"),
    }),
    [services, setServices] = useState(listOf(row.category ?? "", ",")),
    [error, setError] = useState(null),
    [busy, setBusy] = useState(false),
    set = (key) => (event) => {
      (setForm({ ...form, [key]: event.target.value }), setError(null));
    },
    pick = async (event) => {
      let file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      setBusy(true);
      try {
        let photo = await shrinkPhoto(file, 1600);
        (setForm((now) => ({ ...now, photo })), setError(null));
      } catch {
        setError(tx("ما قدرنا نفتح هالصورة، جرّب غيرها", "That picture could not be opened, try another"));
      }
      setBusy(false);
    },
    save = async () => {
      setBusy(true);
      let done = await act("workSave", {
        ...form,
        id: row.id,
        category: services.join(", "),
        results: listOf(form.results, "\n"),
        resultsAr: listOf(form.resultsAr, "\n"),
      });
      setBusy(false);
      if (!done.ok) return setError(workErrors(tx, done.error));
      (say(tx("انحفظ. بيبيّن على الموقع خلال دقيقة", "Saved. It shows on the website within a minute")), onClose());
    },
    area = (key, label, dir, hint) => (
      <Field label={label} hint={hint}>
        <textarea
          rows={3}
          dir={dir}
          value={form[key]}
          onChange={set(key)}
          className={cx(inputClass, "py-2.5 leading-7")}
        />
      </Field>
    ),
    names = [...SERVICES.map(([id]) => id), ...services.filter((name) => !SERVICES.some(([id]) => id === name))];
  return (
    <Sheet
      open
      onClose={onClose}
      title={row.id ? tx("عدّل العمل", "Edit the project") : tx("أضف عمل", "Add a project")}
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
      <div className="space-y-4 p-5">
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("الصورة", "Picture")}</p>
          {form.photo && (
            <img
              src={form.photo}
              alt=""
              className="mb-3 h-40 w-full rounded-xl border border-line bg-surface-2 object-contain"
            />
          )}
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink focus-within:ring-2 focus-within:ring-brand">
            <ImagePlusIcon size={18} /> {form.photo ? tx("بدّل الصورة", "Replace") : tx("ارفع صورة", "Upload")}
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={pick} />
          </label>
        </div>
        {!form.photo.startsWith("data:") && (
          <Field label={tx("أو رابط الصورة", "Or a link to the picture")}>
            <input dir="ltr" inputMode="url" value={form.photo} onChange={set("photo")} className={inputClass} />
          </Field>
        )}
        <Field label={tx("اسم العمل", "Project name")}>
          <input value={form.title} maxLength={200} onChange={set("title")} className={inputClass} />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("شو عملنالهم؟", "What did we do?")}</p>
          <div className="flex flex-wrap gap-2">
            {names.map((name) => {
              let on = services.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    (setServices(on ? services.filter((s) => s !== name) : [...services, name]), setError(null));
                  }}
                  className={cx(
                    "min-h-11 rounded-xl border px-3.5 text-sm font-semibold",
                    on ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                  )}
                >
                  {serviceName(tx, name)}
                </button>
              );
            })}
          </div>
        </div>
        {area("ar", tx("الوصف بالعربي", "Description in Arabic"), "rtl")}
        {area("en", tx("الوصف بالإنجليزي", "Description in English"), "ltr")}
        {area("resultsAr", tx("النتائج بالعربي", "Results in Arabic"), "rtl", tx("كل نتيجة بسطر", "One per line"))}
        {area("results", tx("النتائج بالإنجليزي", "Results in English"), "ltr", tx("كل نتيجة بسطر", "One per line"))}
        <Field label={tx("رابط العمل (اختياري)", "Link to the project (optional)")}>
          <input
            dir="ltr"
            inputMode="url"
            placeholder="https://"
            value={form.link}
            onChange={set("link")}
            className={inputClass}
          />
        </Field>
      </div>
    </Sheet>
  );
}

const workErrors = (tx, error) =>
  ({
    title: tx("اكتب اسم العمل", "Enter the project's name"),
    category: tx("اختر شو عملنالهم", "Choose what we did"),
    photo: tx("ارفع صورة، أو حط رابط بيبدأ بـ https://", "Upload a picture, or use a link that starts with https://"),
    link: tx("رابط العمل لازم يبدأ بـ https://", "The project's link must start with https://"),
  })[error] ?? adminErrors(tx, error);

/** The "Our work" page of the website. */
export function WorkPage(e) {
  let { data, act, tx, say } = e,
    [sheet, setSheet] = useState(null),
    [asked, setAsked] = useState(null),
    [busy, setBusy] = useState(false),
    run = async (action, input, text) => {
      setBusy(true);
      let done = await act(action, input);
      (setBusy(false), setAsked(null));
      if (!done.ok) say(workErrors(tx, done.error), true);
      else if (text) say(text);
    },
    move = (index, step) => {
      let items = data.work.map((row) => row.id);
      [items[index], items[index + step]] = [items[index + step], items[index]];
      run("workOrder", { items });
    };
  return (
    <>
      <AdminHead
        title={tx("أعمالنا", "Our work")}
        text={tx(
          "الأعمال اللي بتبيّن بصفحة «أعمالنا» على الموقع، بنفس هالترتيب.",
          `The projects on the website's "Our work" page, in this order.`,
        )}
      >
        <a
          href="/work"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm font-semibold hover:bg-surface-2"
        >
          <ExternalLinkIcon size={18} /> {tx("شوف الصفحة", "See the page")}
        </a>
        <Button onClick={() => setSheet({})}>
          <PlusIcon size={18} /> {tx("أضف عمل", "Add a project")}
        </Button>
      </AdminHead>
      {data.work.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.work.map((row, index) => (
            <li key={row.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
              <div className="h-40 border-b border-line bg-surface-2">
                {row.photo && <img src={row.photo} alt="" loading="lazy" className="h-full w-full object-contain" />}
              </div>
              <div className="flex-1 p-4">
                <h2 className="font-bold">{row.title}</h2>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {listOf(row.category, ",")
                    .map((name) => serviceName(tx, name))
                    .join(" · ")}
                </p>
              </div>
              <div className="flex items-center gap-1 border-t border-line p-2">
                {asked === row.id ? (
                  <>
                    <Button
                      className="bg-danger text-surface"
                      busy={busy}
                      onClick={() => run("workRemove", { id: row.id }, tx("انحذف", "Deleted"))}
                    >
                      {tx("أكّد الحذف", "Confirm")}
                    </Button>
                    <Button variant="ghost" onClick={() => setAsked(null)}>
                      {tx("لأ", "No")}
                    </Button>
                  </>
                ) : (
                  <>
                    <IconButton
                      label={tx("قدّمه", "Move earlier")}
                      disabled={busy || index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUpIcon size={18} />
                    </IconButton>
                    <IconButton
                      label={tx("أخّره", "Move later")}
                      disabled={busy || index === data.work.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDownIcon size={18} />
                    </IconButton>
                    <span className="flex-1" />
                    <IconButton label={tx("عدّل", "Edit")} onClick={() => setSheet(row)}>
                      <PencilIcon size={18} />
                    </IconButton>
                    <IconButton
                      label={tx("احذف", "Delete")}
                      onClick={() => setAsked(row.id)}
                      className="text-muted hover:text-danger"
                    >
                      <TrashIcon size={18} />
                    </IconButton>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Nothing>{tx("ما في أعمال بعد، أضف أول واحد", "No projects yet, add the first one")}</Nothing>
      )}
      {sheet && <WorkSheet {...e} row={sheet} onClose={() => setSheet(null)} />}
    </>
  );
}
