"use client";
import { readable } from "../data/address";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { Card, PageHead, PhotoInput, useDash } from "./kit";
import {
  BeforeAfter,
  LookPicker,
  PhotoTips,
  ResultButtons,
  WaitingPhotos,
  WorkingNote,
  aiError,
  photoData,
  usePhotoLook,
} from "./PhotoTools";
import { ai } from "../data/ai";
import { staffActions } from "../data/hooks";
import { Button, EmptyState, cx, inputClass } from "../ui/basics";
import { CameraIcon, CheckIcon, DownloadIcon, ImagePlusIcon, RotateCcwIcon, WandSparklesIcon } from "../ui/icons";
import { sizedPhoto } from "../lib/photoUrl";
import { FoodArt } from "../ui/foodArt";

export function PhotosPage() {
  let { db, tx, lang, toast } = useDash(),
    [r, o] = usePhotoLook(),
    [i, l] = useState([]),
    [u, c] = useState([]),
    [f, m] = useState([]),
    [p, y] = useState([]),
    S = useRef(db);
  S.current = db;
  let v = useRef(false),
    w = useCallback(async () => m(await ai.waiting()), []);
  useEffect(
    () => (
      w(),
      (v.current = false),
      () => {
        v.current = true;
      }
    ),
    [w],
  );
  let b = db.billing?.ai,
    x = b ? Math.max(0, b.total - b.used) : 0,
    k = (Z) => Z.name[lang] || Z.name.ar || Z.name.en,
    I = f.filter((Z) => db.items.some((ye) => ye.id === Z.item)),
    E = f.filter((Z) => !db.items.some((ye) => ye.id === Z.item)),
    [z, C] = useState({}),
    [O, T] = useState(0),
    A = useRef([]),
    B = useRef(0),
    M = new Set(I.map((Z) => Z.item)),
    R = (Z) => !!Z.photo && !M.has(Z.id) && !u.includes(Z.id),
    V = db.items.filter((Z) => Z.photo),
    Q = V.filter((Z) => Z.photoLook === r).length,
    K = db.items.filter((Z) => R(Z) && Z.photoLook !== r),
    q = i.filter((Z) => db.items.some((ye) => ye.id === Z && R(ye))),
    P = async (Z, ye) => {
      c((nt) => [...nt, Z.id]);
      let fe = await ai.photo({
        item: Z.id,
        name: Z.name.en || Z.name.ar,
        image: ye,
        style: r,
        kind: Z.art,
      });
      return (
        c((nt) => nt.filter((vt) => vt !== Z.id)),
        fe.ok
          ? (m((nt) => [...nt.filter((vt) => vt.id !== fe.value.id), fe.value]), true)
          : (toast(`${k(Z)}: ${aiError(tx, fe.error)}`, {
              bad: true,
            }),
            ["blocked", "empty", "photo"].includes(fe.error))
      );
    },
    se = async (Z) => {
      l([]);
      let ye = [...Z],
        fe = true;
      await Promise.all(
        [0, 1].map(async () => {
          for (; fe && !v.current && ye.length;) {
            let nt = ye.shift(),
              vt = S.current.items.find((_e) => _e.id === nt);
            vt?.photo && !(await P(vt, vt.photoOriginal ?? vt.photo)) && (fe = false);
          }
        }),
      );
    },
    [de, Le] = useState(null),
    Ge = async (Z, ye, fe) => {
      let nt = db.items.find((_e) => _e.id === Z.item),
        vt = await ai.photo({
          item: Z.item,
          name: nt ? nt.name.en || nt.name.ar : "",
          image: ye,
          style: r,
          kind: nt?.art,
          fix: fe,
        });
      if (!vt.ok)
        return toast(aiError(tx, vt.error), {
          bad: true,
        });
      (ai.settle(Z.id, false),
        nt ||
          C((_e) => ({
            ..._e,
            [vt.value.id]: ye,
          })),
        m((_e) => _e.map((J) => (J.id === Z.id ? vt.value : J))),
        Le(null));
    },
    st = () => {
      for (; B.current < 2 && A.current.length && !v.current;) {
        let Z = A.current.shift();
        (B.current++,
          ai
            .photo({
              item: "",
              name: "",
              image: Z,
              style: r,
            })
            .then((ye) => {
              (ye.ok
                ? (C((fe) => ({
                    ...fe,
                    [ye.value.id]: Z,
                  })),
                  m((fe) => [...fe, ye.value]))
                : (toast(aiError(tx, ye.error), {
                    bad: true,
                  }),
                  ["blocked", "empty", "photo"].includes(ye.error) || (A.current = [])),
                B.current--,
                T(A.current.length + B.current),
                st());
            }));
      }
    },
    Ae = (Z) => {
      (A.current.push(Z), T(A.current.length + B.current), st());
    },
    lt = async (Z) => {
      try {
        let ye = URL.createObjectURL(await (await fetch(readable(Z.photo))).blob()),
          fe = document.createElement("a");
        ((fe.href = ye),
          (fe.download = `photo-${Z.id.slice(0, 6)}.jpg`),
          fe.click(),
          setTimeout(() => URL.revokeObjectURL(ye), 1e4));
      } catch {
        toast(aiError(tx, "network"), {
          bad: true,
        });
      }
    },
    ne = async (Z, ye) => {
      y((fe) => [...fe, Z.id]);
      try {
        let fe = await photoData(Z.photo),
          nt = S.current.items.find((_e) => _e.id === (ye ?? Z.item)),
          vt = staffActions.saveItem({
            ...nt,
            photo: fe,
            photoOriginal: ye ? z[Z.id] : (nt.photoOriginal ?? nt.photo),
            photoLook: Z.style,
          });
        if (!vt.ok) throw new Error(vt.error);
        (await ai.settle(Z.id, true),
          m((_e) => _e.filter((J) => J.id !== Z.id)),
          ye && toast(tx(`صارت صورة «${k(nt)}»`, `Now the photo of "${k(nt)}"`)));
      } catch {
        toast(tx("ما قدرنا نحفظ الصورة، جرّب من جديد", "We couldn't save the photo, try again"), {
          bad: true,
        });
      }
      y((fe) => fe.filter((nt) => nt !== Z.id));
    },
    Y = async (Z) => {
      (m((ye) => ye.filter((fe) => fe.id !== Z.id)), await ai.settle(Z.id, false));
    },
    Me = async (Z, ye) => {
      (staffActions.saveItem({
        ...Z,
        photo: ye,
        photoOriginal: undefined,
        photoLook: undefined,
      }),
        b?.photos && x ? await P(Z, ye) : toast(tx("انحفظت الصورة", "Photo saved")));
    };
  return (
    <>
      <PageHead
        title={tx("استوديو الصور", "Photo studio")}
        text={tx(
          "صوّر الصنف بجوالك، والذكاء بيظبط الإضاءة والخلفية.",
          "Take a photo on your phone and AI fixes the light and background.",
        )}
        help="ai"
      />
      <div className="space-y-5">
        {b && !b.photos && (
          <p role="status" className="rounded-2xl bg-alert-soft p-4 font-semibold leading-7 text-alert">
            {aiError(tx, "off")}
          </p>
        )}
        <WaitingPhotos />
        <Card
          title={tx("شكل واحد لكل المنيو", "One look for the whole menu")}
          text={tx(
            "اختر الشكل مرة وحدة، وكل الصور بتطلع بنفس الخلفية ونفس الإضاءة ونفس القياس.",
            "Choose once and every photo gets the same background, light and framing.",
          )}
        >
          <LookPicker value={r} onChange={o} />
          {V.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line p-4">
              <div className="min-w-0 flex-1 basis-48">
                <p className="num font-semibold">
                  {Q === V.length
                    ? tx("كل صورك موحّدة", "All your photos match")
                    : tx(`${Q} من ${V.length} صورة على هالشكل`, `${Q} of ${V.length} photos have this look`)}
                </p>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full bg-brand transition-all"
                    style={{
                      width: `${(Q / V.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
              {K.length > 0 && (
                <Button
                  disabled={!b?.photos || !x}
                  onClick={() => {
                    (l(K.slice(0, x).map((Z) => Z.id)),
                      toast(
                        x < K.length
                          ? tx(
                              `اخترنا ${x}، لأن رصيدك ما بيكفي كلهم`,
                              `Picked ${x}, as your credit doesn't cover them all`,
                            )
                          : tx(
                              "اخترنا الباقي. شيل اللي ما بدك ياه واضغط عدّلهم",
                              "Picked the rest. Untick any you don't want, then press edit",
                            ),
                      ));
                  }}
                >
                  <WandSparklesIcon size={18} />{" "}
                  {tx(`وحّد الباقي (${Math.min(x, K.length)})`, `Match the rest (${Math.min(x, K.length)})`)}
                </Button>
              )}
            </div>
          )}
          <div className="mt-3">
            <PhotoTips />
          </div>
        </Card>
        <Card
          title={tx("صورة من برّا المنيو", "A photo from outside the menu")}
          text={tx(
            "أي صورة من جوالك، حتى لو صنفها لسا مش بالمنيو. بتنتعدّل بنفس الشكل، وبعدها بتحطها لصنف أو بتنزّلها.",
            "Any photo from your phone, even if the dish isn't on the menu yet. It gets the same look, then you put it on an item or download it.",
          )}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <TakePhotoButton
              camera
              icon={<CameraIcon size={20} />}
              text={tx("صوّر هلق", "Take a photo")}
              disabled={!b?.photos || !x}
              onPhoto={Ae}
            />
            <TakePhotoButton
              many
              icon={<ImagePlusIcon size={20} />}
              text={tx("اختر من الصور (وحدة أو كذا وحدة)", "Choose photos (one or several)")}
              disabled={!b?.photos || !x}
              onPhoto={Ae}
            />
          </div>
          {O > 0 && (
            <p role="status" className="num mt-3 flex items-center gap-2.5 text-sm font-semibold">
              <span className="size-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
              {tx(`عم نعدّل ${O === 1 ? "صورة" : `${O} صور`}`, `Editing ${O} photo${O === 1 ? "" : "s"}`)}
            </p>
          )}
          {E.length > 0 && (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {E.map((Z) => (
                <li key={Z.id} className="rounded-2xl border border-line p-3">
                  {z[Z.id] ? (
                    <BeforeAfter before={z[Z.id]} after={Z.photo} />
                  ) : (
                    <img src={Z.photo} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
                  )}
                  {db.items.length > 0 && (
                    <select
                      aria-label={tx("حطها لصنف", "Put it on an item")}
                      value=""
                      disabled={p.includes(Z.id)}
                      onChange={(ye) => ne(Z, ye.target.value)}
                      className={cx(inputClass, "mt-3 font-semibold")}
                    >
                      <option value="" disabled>
                        {tx("حطها لصنف…", "Put it on an item…")}
                      </option>
                      {db.items.map((ye) => (
                        <option key={ye.id} value={ye.id}>
                          {k(ye)}
                        </option>
                      ))}
                    </select>
                  )}
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Button variant="soft" onClick={() => lt(Z)}>
                      <DownloadIcon size={17} /> {tx("نزّلها", "Download")}
                    </Button>
                    <Button variant="outline" onClick={() => (z[Z.id] ? Le(Z.id) : Y(Z))}>
                      {z[Z.id] ? tx("ما عجبتني", "Not happy") : tx("شيلها", "Discard")}
                    </Button>
                  </div>
                  {Z.warn && <WorkingNote />}
                  {de === Z.id && (
                    <div className="mt-2">
                      <ResultButtons
                        onRedo={(ye) => Ge(Z, z[Z.id], ye)}
                        onDrop={() => Y(Z)}
                        onCancel={() => Le(null)}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
        {I.length > 0 && (
          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                {tx("جاهزة، قارن وقرّر", "Ready. Compare and decide")} <span className="num text-muted">{I.length}</span>
              </h2>
              {I.length > 1 && (
                <Button
                  busy={p.length > 1}
                  onClick={async () => {
                    for (let Z of I) Z.warn || (await ne(Z));
                  }}
                >
                  <CheckIcon size={18} /> {tx("اعتمد الكل", "Use all")}
                </Button>
              )}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {I.map((Z) => {
                let ye = db.items.find((fe) => fe.id === Z.item);
                return (
                  <li key={Z.id} className="rounded-2xl border border-line bg-surface p-3">
                    <BeforeAfter before={ye.photoOriginal ?? ye.photo ?? Z.photo} after={Z.photo} />
                    <p className="my-2.5 truncate px-1 font-semibold">{k(ye)}</p>
                    {Z.warn && (
                      <div className="mb-2">
                        <WorkingNote />
                      </div>
                    )}
                    {de === Z.id ? (
                      <ResultButtons
                        onRedo={(fe) => Ge(Z, ye.photoOriginal ?? ye.photo, fe)}
                        onDrop={() => Y(Z)}
                        onCancel={() => Le(null)}
                      />
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Button busy={p.includes(Z.id)} onClick={() => ne(Z)}>
                          <CheckIcon size={17} /> {tx("استعملها", "Use it")}
                        </Button>
                        <Button variant="outline" onClick={() => Le(Z.id)}>
                          {tx("ما عجبتني", "Not happy")}
                        </Button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">{tx("أصنافك", "Your items")}</h2>
            {K.length > 0 && (
              <Button variant="ghost" onClick={() => l(q.length ? [] : K.slice(0, x).map((Z) => Z.id))}>
                {q.length
                  ? tx("ألغي الاختيار", "Clear selection")
                  : tx("اختر غير الموحّدين", "Select the ones that don't match")}
              </Button>
            )}
          </div>
          {db.items.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {db.items.map((Z) => {
                let ye = q.includes(Z.id),
                  fe = u.includes(Z.id);
                return (
                  <li
                    key={Z.id}
                    className={cx(
                      "overflow-hidden rounded-2xl border-2 bg-surface",
                      ye ? "border-brand" : "border-line",
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={ye}
                      disabled={!R(Z)}
                      onClick={() =>
                        l((nt) => (ye ? nt.filter((vt) => vt !== Z.id) : [...nt.filter((vt) => vt !== Z.id), Z.id]))
                      }
                      className="relative block aspect-[4/3] w-full bg-surface-2"
                    >
                      {Z.photo ? (
                        <img src={sizedPhoto(Z.photo, 400)} alt="" loading="lazy" className="size-full object-cover" />
                      ) : (
                        <FoodArt kind={Z.art} id={Z.id} className="size-full" />
                      )}
                      {R(Z) && (
                        <span
                          className={cx(
                            "absolute start-2 top-2 grid size-7 place-items-center rounded-full border-2 border-white shadow-card",
                            ye ? "bg-brand text-on-brand" : "bg-black/30",
                          )}
                        >
                          {ye && <CheckIcon size={16} strokeWidth={3} />}
                        </span>
                      )}
                      {Z.photoOriginal && !fe && (
                        <span className="absolute bottom-2 start-2 rounded-lg bg-black/65 px-2 py-0.5 text-xs font-semibold text-white">
                          {Z.photoLook === r ? tx("موحّدة", "Matching") : tx("معدّلة", "Edited")}
                        </span>
                      )}
                      {fe && (
                        <span
                          role="status"
                          className="absolute inset-0 grid place-items-center bg-black/55 text-center text-sm font-semibold text-white"
                        >
                          <span>
                            <span className="mx-auto mb-2 block size-7 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            {tx("عم تتعدّل", "Editing")}
                          </span>
                        </span>
                      )}
                    </button>
                    <p className="truncate px-3 pt-2.5 text-sm font-semibold">{k(Z)}</p>
                    <div className="flex items-center gap-1 p-1.5">
                      <PhotoDrop
                        label={`${tx("صوّر", "Photograph")} ${k(Z)}`}
                        disabled={fe}
                        onPhoto={(nt) => Me(Z, nt)}
                        text={Z.photo ? tx("غيّرها", "Retake") : tx("صوّره", "Take photo")}
                      />
                      {Z.photoOriginal && !fe && (
                        <button
                          type="button"
                          title={tx("رجّع الأصلية", "Restore original")}
                          aria-label={`${tx("رجّع الصورة الأصلية لـ", "Restore the original photo of")} ${k(Z)}`}
                          onClick={() => {
                            let nt = Z;
                            (staffActions.saveItem({
                              ...Z,
                              photo: Z.photoOriginal,
                              photoOriginal: undefined,
                              photoLook: undefined,
                            }),
                              toast(tx("رجعت الأصلية", "Original restored"), {
                                undo: () => staffActions.saveItem(nt),
                              }));
                          }}
                          className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2"
                        >
                          <RotateCcwIcon size={17} />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              art={<FoodArt kind="salad" className="size-28 rounded-full" />}
              title={tx("ما في أصناف بعد", "No items yet")}
              text={tx("أضف أصنافك أول، وبعدها صوّرهم من هون", "Add your items first, then photograph them here")}
            />
          )}
        </section>
      </div>
      {q.length > 0 && (
        <div
          data-savebar
          className="fixed inset-x-3 bottom-20 z-30 mx-auto flex max-w-2xl animate-[rise_.2s_ease-out] flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface p-3 shadow-float lg:bottom-5"
        >
          <p className="num min-w-0 flex-1 ps-2 text-sm font-semibold">
            {q.length > x
              ? tx(`مختار ${q.length}، وباقي عندك ${x} بس`, `${q.length} selected, but only ${x} left`)
              : tx(`مختار ${q.length} صورة`, `${q.length} selected`)}
          </p>
          <Button variant="ghost" onClick={() => l([])}>
            {tx("إلغاء", "Cancel")}
          </Button>
          <Button disabled={!b?.photos || q.length > x} onClick={() => se(q)}>
            <WandSparklesIcon size={18} /> {tx("عدّلهم بالذكاء", "Edit with AI")}
          </Button>
        </div>
      )}
    </>
  );
}

export function TakePhotoButton({ icon, text, disabled, onPhoto, many, camera }) {
  let [i, l] = useState(false);
  return (
    <label
      className={cx(
        "flex min-h-14 cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-brand-soft px-4 text-center font-semibold text-brand-ink hover:brightness-95 focus-within:ring-2 focus-within:ring-brand",
        (i || disabled) && "pointer-events-none opacity-50",
      )}
    >
      {icon}
      {text}
      <PhotoInput
        many={many}
        camera={camera}
        label={text}
        max={1200}
        busy={i || disabled}
        setBusy={l}
        onChange={onPhoto}
      />
    </label>
  );
}

export function PhotoDrop({ label, text, disabled, onPhoto }) {
  let [r, o] = useState(false);
  return (
    <label
      className={cx(
        "flex min-h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-2 text-sm font-semibold text-brand-ink hover:bg-brand-soft focus-within:ring-2 focus-within:ring-brand",
        (r || disabled) && "pointer-events-none opacity-50",
      )}
    >
      <CameraIcon size={17} className="shrink-0" />
      <span className="truncate">{text}</span>
      <PhotoInput label={label} max={1200} busy={r || disabled} setBusy={o} onChange={onPhoto} />
    </label>
  );
}
