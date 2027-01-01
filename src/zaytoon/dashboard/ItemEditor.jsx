"use client";
import { Fragment, useState } from "react";
import { newId } from "../lib/menuApp";
import {
  ColorField,
  ConfirmSheet,
  FoldCard,
  NumberInput,
  PhotoField,
  PlanGate,
  SwitchRow,
  TextPair,
  saveErrors,
  useDash,
} from "./kit";
import { CURRENCIES, toMinor } from "../lib/money";
import { Button, Field, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { CheckIcon, PlusIcon, TrashIcon, XIcon } from "../ui/icons";
import { FoodArt, ItemPhoto } from "../ui/foodArt";
import { comboSaving } from "../lib/cart";
import { staffActions } from "../data/hooks";
import { DescribeButton, EditPhotoSheet } from "./PhotoTools";
import { planHas } from "../lib/plans";

export const ART_KINDS = [
  "wrap",
  "burger",
  "falafel",
  "skewers",
  "rice",
  "flatbread",
  "soup",
  "fries",
  "hummus",
  "salad",
  "sauce",
  "knafeh",
  "cake",
  "juice",
  "soda",
  "tea",
  "combo",
];

export const emptyChoice = () => ({
  id: newId(),
  name: {
    ar: "",
    en: "",
  },
  price: 0,
});

export function ArtPicker({ value, onChange, label }) {
  let { db, lang } = useDash();
  return (
    <label className="flex min-h-11 w-32 shrink-0 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
      <span className="text-muted">+</span>
      <NumberInput
        aria-label={label}
        value={value || undefined}
        placeholder="0"
        onChange={(o) => onChange(o ?? 0)}
        className="min-h-10! min-w-0 flex-1 border-0! bg-transparent! px-0! py-0! text-center! text-base ring-0!"
      />
      <span className="shrink-0 text-xs text-muted">{CURRENCIES[db.restaurant.currency].symbol[lang]}</span>
    </label>
  );
}

export function ChoiceRow({ o: e, onChange, onRemove, base, calories }) {
  let { tx, db, lang } = useDash(),
    [u, c] = useState(!!(e.desc?.ar || e.desc?.en)),
    f = db.restaurant.currency,
    m = e.name[lang] || e.name.ar || tx("الخيار", "option");
  return (
    <li className="flex items-start gap-2 rounded-xl bg-surface-2 p-2.5 sm:gap-3 sm:p-3">
      <PhotoField
        label={`${tx("صورة", "Photo of")} ${m}`}
        value={e.photo}
        onChange={(p) =>
          onChange({
            photo: p,
          })
        }
      />
      <div className="min-w-0 flex-1 space-y-2">
        <TextPair
          small
          label={tx("الاسم", "Name")}
          value={e.name}
          onChange={(p) =>
            onChange({
              name: p,
            })
          }
        />
        {u && (
          <TextPair
            small
            label={`${tx("وصف", "Description of")} ${m}`}
            placeholder={tx("مثلاً: بيكفي شخص واحد", "e.g. Serves one person")}
            value={
              e.desc ?? {
                ar: "",
                en: "",
              }
            }
            onChange={(p) =>
              onChange({
                desc: p,
              })
            }
          />
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <ArtPicker
            label={`${tx("زيادة السعر لـ", "Extra price for")} ${m}`}
            value={e.price}
            onChange={(p) =>
              onChange({
                price: p,
              })
            }
          />
          {base !== undefined && base > 0 && (
            <span className="text-sm text-muted">
              {tx("بيصير", "Total")}{" "}
              <Money v={toMinor(base + e.price, f)} c={f} lang={lang} className="font-semibold text-ink" />
            </span>
          )}
          {calories && (
            <label className="flex min-h-11 w-36 shrink-0 items-center gap-1 rounded-xl border border-line bg-surface px-3 text-sm focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
              <NumberInput
                whole
                aria-label={`${tx("سعرات", "Calories of")} ${m}`}
                value={e.calories || undefined}
                placeholder="–"
                onChange={(p) =>
                  onChange({
                    calories: p || undefined,
                  })
                }
                className="min-h-10! min-w-0 flex-1 border-0! bg-transparent! px-0! py-0! text-center! text-base ring-0!"
              />
              <span className="shrink-0 text-xs text-muted">{tx("سعرة", "kcal")}</span>
            </label>
          )}
          {!u && (
            <Button variant="ghost" className="px-2.5 text-brand-ink" onClick={() => c(true)}>
              <PlusIcon size={15} /> {tx("وصف", "Description")}
            </Button>
          )}
        </div>
      </div>
      <IconButton label={`${tx("احذف", "Remove")} ${m}`} disabled={!onRemove} onClick={onRemove} className="-me-1">
        <XIcon size={17} />
      </IconButton>
    </li>
  );
}

export function ChoiceList({ list, onChange, addLabel, min = 0, base, calories }) {
  return (
    <>
      <ul className="space-y-2">
        {list.map((i) => (
          <ChoiceRow
            key={i.id}
            o={i}
            base={base}
            calories={calories}
            onChange={(l) =>
              onChange(
                list.map((u) =>
                  u.id === i.id
                    ? {
                        ...u,
                        ...l,
                      }
                    : u,
                ),
              )
            }
            onRemove={list.length > min ? () => onChange(list.filter((l) => l.id !== i.id)) : undefined}
          />
        ))}
      </ul>
      <Button variant="soft" className="mt-3" onClick={() => onChange([...list, emptyChoice()])}>
        <PlusIcon size={17} /> {addLabel}
      </Button>
    </>
  );
}

export function WithoutList({ list, onChange }) {
  let { tx } = useDash();
  return (
    <div className="space-y-2">
      {list.map((n) => (
        <div key={n.id} className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <TextPair
              small
              label={tx("المكوّن", "Ingredient")}
              value={n.name}
              onChange={(r) =>
                onChange(
                  list.map((o) =>
                    o.id === n.id
                      ? {
                          ...o,
                          name: r,
                        }
                      : o,
                  ),
                )
              }
            />
          </div>
          <IconButton label={tx("احذف", "Remove")} onClick={() => onChange(list.filter((r) => r.id !== n.id))}>
            <XIcon size={17} />
          </IconButton>
        </div>
      ))}
      <Button variant="soft" onClick={() => onChange([...list, emptyChoice()])}>
        <PlusIcon size={17} /> {tx("مكوّن", "Ingredient")}
      </Button>
    </div>
  );
}

export function ItemPicker({ ids, onChange, exclude, max }) {
  let { db, lang, tx } = useDash(),
    l = (c) => c.name[lang] || c.name.ar,
    u = db.items.filter((c) => c.id !== exclude && !c.combo && !ids.includes(c.id));
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ids.map((c) => {
        let f = db.items.find((m) => m.id === c);
        return (
          f && (
            <span key={c} className="inline-flex items-center gap-2 rounded-xl bg-surface-2 ps-1.5 text-sm font-medium">
              <ItemPhoto item={f} className="size-8 rounded-lg" />
              {l(f)}
              <IconButton label={`${tx("شيل", "Remove")} ${l(f)}`} onClick={() => onChange(ids.filter((m) => m !== c))}>
                <XIcon size={15} />
              </IconButton>
            </span>
          )
        );
      })}
      {(!max || ids.length < max) && (
        <select
          aria-label={tx("أضف صنف", "Add an item")}
          value=""
          onChange={(c) => c.target.value && onChange([...ids, c.target.value])}
          className={cx(inputClass, "w-auto min-w-40 text-sm")}
        >
          <option value="">{tx("+ أضف صنف", "+ Add an item")}</option>
          {db.categories.map((c) => {
            let f = u.filter((m) => m.categoryId === c.id);
            return (
              f.length > 0 && (
                <optgroup key={c.id} label={c.name[lang] || c.name.ar}>
                  {f.map((m) => (
                    <option key={m.id} value={m.id}>
                      {l(m)}
                    </option>
                  ))}
                </optgroup>
              )
            );
          })}
        </select>
      )}
    </div>
  );
}

export function ItemEditor({ initial, onClose }) {
  let { db, lang, tx, toast } = useDash(),
    [i, l] = useState(initial),
    [u, c] = useState(initial.price || undefined),
    [f, m] = useState(null),
    [p, y] = useState(false),
    S = db.restaurant.currency,
    v = CURRENCIES[S].symbol[lang],
    w = !db.items.some((M) => M.id === i.id),
    b = (M) => {
      (l((R) => ({
        ...R,
        ...M,
      })),
        m(null));
    },
    x = {
      ...i,
      price: u ?? 0,
    },
    k = JSON.stringify(x) !== JSON.stringify(initial),
    I = () => (k ? y(true) : onClose()),
    E = i.combo ? comboSaving(x, db.items) : 0,
    z = (M) => M.name.ar.trim() || M.name.en.trim() || M.price > 0,
    C = () => {
      if (u === undefined) return m("price");
      let M = (Q) =>
          Q.filter(z).map((K) => ({
            ...K,
            desc: K.desc?.ar.trim() || K.desc?.en.trim() ? K.desc : undefined,
          })),
        R = (Q) => {
          let K = Q && M(Q);
          return K?.length ? K : undefined;
        },
        V = staffActions.saveItem({
          ...x,
          options: i.options
            ?.map((Q) => ({
              ...Q,
              choices: M(Q.choices),
            }))
            .filter((Q) => Q.choices.length || Q.name.ar.trim()),
          extras: R(i.extras),
          without: R(i.without),
          suggested: i.suggested?.length ? i.suggested : undefined,
          alsoIn: i.alsoIn?.length ? i.alsoIn : undefined,
        });
      if (!V.ok) return m(V.error);
      (toast(w ? tx("انضاف الصنف للمنيو", "Item added to the menu") : tx("انحفظت التعديلات", "Changes saved")),
        onClose());
    },
    O = (M, R, V) => (M ? `${M} ${M === 1 ? R : V}` : tx("بلا", "None")),
    T = () =>
      b({
        options: [
          ...(i.options ?? []),
          {
            id: newId(),
            name: {
              ar: "الحجم",
              en: "Size",
            },
            choices: [
              ["صغير", "Small"],
              ["وسط", "Medium"],
              ["كبير", "Large"],
            ].map(([M, R]) => ({
              ...emptyChoice(),
              name: {
                ar: M,
                en: R,
              },
            })),
          },
        ],
      }),
    A = (M, R) =>
      b({
        combo: i.combo.map((V) =>
          V.id === M
            ? {
                ...V,
                ...R,
              }
            : V,
        ),
      }),
    B = (M, R) =>
      b({
        options: i.options.map((V) =>
          V.id === M
            ? {
                ...V,
                ...R,
              }
            : V,
        ),
      });
  return (
    <>
      <Sheet
        open
        onClose={I}
        title={
          w ? (i.combo ? tx("كومبو جديد", "New combo") : tx("صنف جديد", "New item")) : tx("تعديل الصنف", "Edit item")
        }
        closeLabel={tx("إغلاق", "Close")}
        variant="wide"
        footer={
          <>
            {f && (
              <p role="alert" className="mb-3 text-sm font-semibold text-danger">
                {saveErrors(tx, f)}
              </p>
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={I}>
                {tx("إلغاء", "Cancel")}
              </Button>
              <Button className="flex-1" onClick={C}>
                {tx("حفظ ونشر", "Save & publish")}
              </Button>
            </div>
          </>
        }
      >
        <div className="space-y-4 p-4 sm:p-5">
          <div className="grid gap-5 md:grid-cols-[14rem_1fr]">
            <div>
              <ColorField
                label={tx("صورة الصنف", "Item photo")}
                value={i.photo}
                max={1e3}
                onChange={(M) =>
                  b({
                    photo: M ?? undefined,
                    photoOriginal: undefined,
                    photoLook: undefined,
                  })
                }
                className="size-28 rounded-2xl md:aspect-square md:h-auto md:w-full"
                fallback={<FoodArt kind={i.art} id={i.id} className="size-full" />}
              />
              {i.photo ? (
                <EditPhotoSheet
                  item={x}
                  photo={i.photo}
                  original={i.photoOriginal}
                  onChange={(M, R, V) =>
                    b({
                      photo: M,
                      photoOriginal: R,
                      photoLook: V,
                    })
                  }
                />
              ) : (
                <details className="mt-2">
                  <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-ink">
                    {tx("ما عندك صورة؟ اختر رسمة", "No photo? Pick a drawing")}
                  </summary>
                  <div
                    role="radiogroup"
                    aria-label={tx("رسمة بديلة", "Drawing instead")}
                    className="flex flex-wrap gap-1.5"
                  >
                    {ART_KINDS.map((M) => (
                      <button
                        key={M}
                        type="button"
                        role="radio"
                        aria-checked={i.art === M}
                        aria-label={M}
                        onClick={() =>
                          b({
                            art: M,
                          })
                        }
                        className={cx(
                          "rounded-xl border-2 p-0.5",
                          i.art === M ? "border-brand" : "border-transparent hover:border-line",
                        )}
                      >
                        <FoodArt kind={M} className="size-10 rounded-lg" />
                      </button>
                    ))}
                  </div>
                </details>
              )}
            </div>
            <div className="min-w-0 space-y-5">
              <TextPair
                label={tx("اسم الصنف", "Item name")}
                value={i.name}
                onChange={(M) =>
                  b({
                    name: M,
                  })
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <Field label={`${tx("السعر", "Price")} (${v})`}>
                  <NumberInput
                    value={u}
                    onChange={(M) => {
                      (c(M), m(null));
                    }}
                    className="text-lg! font-bold"
                  />
                </Field>
                <Field label={tx("القسم", "Category")}>
                  <select
                    value={i.categoryId}
                    onChange={(M) =>
                      b({
                        categoryId: M.target.value,
                        alsoIn: i.alsoIn?.filter((R) => R !== M.target.value),
                      })
                    }
                    className={inputClass}
                  >
                    {db.categories.map((M) => (
                      <option key={M.id} value={M.id}>
                        {M.name[lang] || M.name.ar}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <div>
                <TextPair
                  label={tx("الوصف (اختياري)", "Description (optional)")}
                  value={i.desc}
                  onChange={(M) =>
                    b({
                      desc: M,
                    })
                  }
                  area
                />
                <div className="mt-2">
                  <DescribeButton
                    item={i}
                    onAccept={(M) =>
                      b({
                        desc: M,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
          {db.categories.length > 1 && (
            <FoldCard
              open={!!i.alsoIn?.length}
              title={tx("بيّنه بأقسام تانية كمان", "Show it in other categories too")}
              text={tx(
                'متل "الأكثر طلباً" أو "عروض اليوم". بتعدّله مرة وحدة وبيتعدّل بكل مكان',
                `Like "Popular" or "Today's deals". Edit it once and it changes everywhere`,
              )}
              state={O(i.alsoIn?.length, tx("قسم", "category"), tx("أقسام", "categories"))}
            >
              <div className="flex flex-wrap gap-2">
                {db.categories
                  .filter((M) => M.id !== i.categoryId)
                  .map((M) => {
                    let R = !!i.alsoIn?.includes(M.id);
                    return (
                      <button
                        key={M.id}
                        type="button"
                        aria-pressed={R}
                        onClick={() =>
                          b({
                            alsoIn: R ? i.alsoIn.filter((V) => V !== M.id) : [...(i.alsoIn ?? []), M.id],
                          })
                        }
                        className={cx(
                          "flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition",
                          R ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                        )}
                      >
                        {R ? <CheckIcon size={16} /> : <PlusIcon size={16} />}
                        {M.name[lang] || M.name.ar}
                      </button>
                    );
                  })}
              </div>
            </FoldCard>
          )}
          <SwitchRow
            checked={i.available}
            onChange={(M) =>
              b({
                available: M,
              })
            }
            label={tx("متوفر للطلب", "Available to order")}
            hint={tx('إذا وقفته بيظهر "نفد اليوم"', "When off it shows as sold out")}
          />
          {i.combo ? (
            <FoldCard
              open
              title={tx("مكونات الكومبو", "Combo parts")}
              text={tx(
                "كل خانة بيختار منها الزبون صنف واحد. أول صنف هو الأساسي، والباقي فيك تحط عليه فرق سعر.",
                "Customers pick one item from each slot. The first is the default, others can cost extra.",
              )}
            >
              <div className="space-y-4">
                {i.combo.map((M) => (
                  <div key={M.id} className="rounded-2xl border border-line p-4">
                    <div className="mb-3 flex gap-2">
                      <div className="flex-1">
                        <TextPair
                          small
                          label={tx("اسم الخانة", "Slot name")}
                          value={M.name}
                          onChange={(R) =>
                            A(M.id, {
                              name: R,
                            })
                          }
                        />
                      </div>
                      <IconButton
                        label={tx("احذف الخانة", "Remove slot")}
                        disabled={i.combo.length <= 2}
                        onClick={() =>
                          b({
                            combo: i.combo.filter((R) => R.id !== M.id),
                          })
                        }
                      >
                        <TrashIcon size={17} />
                      </IconButton>
                    </div>
                    <ul className="mb-2 space-y-2">
                      {M.items.map((R, V) => {
                        let Q = db.items.find((K) => K.id === R.itemId);
                        return (
                          Q && (
                            <li key={R.itemId} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                              <ItemPhoto item={Q} className="size-10 rounded-lg" />
                              <span className="min-w-28 flex-1 font-medium">
                                {Q.name[lang] || Q.name.ar}
                                {V === 0 && (
                                  <span className="text-muted">
                                    {" · "}
                                    {tx("الأساسي", "default")}
                                  </span>
                                )}
                              </span>
                              {V > 0 && (
                                <ArtPicker
                                  label={tx("فرق السعر", "Price difference")}
                                  value={R.delta}
                                  onChange={(K) =>
                                    A(M.id, {
                                      items: M.items.map((q) =>
                                        q.itemId === R.itemId
                                          ? {
                                              ...q,
                                              delta: K,
                                            }
                                          : q,
                                      ),
                                    })
                                  }
                                />
                              )}
                              <IconButton
                                label={tx("شيل", "Remove")}
                                onClick={() =>
                                  A(M.id, {
                                    items: M.items
                                      .filter((K) => K.itemId !== R.itemId)
                                      .map((K, q) =>
                                        q === 0
                                          ? {
                                              ...K,
                                              delta: 0,
                                            }
                                          : K,
                                      ),
                                  })
                                }
                              >
                                <XIcon size={16} />
                              </IconButton>
                            </li>
                          )
                        );
                      })}
                    </ul>
                    <select
                      aria-label={tx("أضف صنف للخانة", "Add an item to this slot")}
                      value=""
                      onChange={(R) =>
                        R.target.value &&
                        A(M.id, {
                          items: [
                            ...M.items,
                            {
                              itemId: R.target.value,
                              delta: 0,
                            },
                          ],
                        })
                      }
                      className={cx(inputClass, "text-sm")}
                    >
                      <option value="">{tx("+ أضف صنف للخانة", "+ Add an item")}</option>
                      {db.categories.map((R) => {
                        let V = db.items.filter(
                          (Q) => Q.categoryId === R.id && !Q.combo && !M.items.some((K) => K.itemId === Q.id),
                        );
                        return (
                          V.length > 0 && (
                            <optgroup key={R.id} label={R.name[lang] || R.name.ar}>
                              {V.map((Q) => (
                                <option key={Q.id} value={Q.id}>
                                  {Q.name[lang] || Q.name.ar}
                                </option>
                              ))}
                            </optgroup>
                          )
                        );
                      })}
                    </select>
                  </div>
                ))}
                <Button
                  variant="soft"
                  onClick={() =>
                    b({
                      combo: [
                        ...i.combo,
                        {
                          id: newId(),
                          name: {
                            ar: "",
                            en: "",
                          },
                          items: [],
                        },
                      ],
                    })
                  }
                >
                  <PlusIcon size={17} /> {tx("خانة جديدة", "New slot")}
                </Button>
                {E > 0 && (
                  <p className="text-sm font-semibold text-brand-ink">
                    {tx("الزبون بيشوف: وفّر", "Customers see: Save")} <Money v={toMinor(E, S)} c={S} lang={lang} />
                  </p>
                )}
              </div>
            </FoldCard>
          ) : (
            <>
              <FoldCard
                open={!!i.options?.length}
                title={tx("أحجام وخيارات", "Sizes and choices")}
                text={tx(
                  "الزبون لازم يختار واحد، متل الحجم أو نوع الخبز",
                  "Customers must pick one, like size or bread",
                )}
                state={O(i.options?.length, tx("مجموعة", "group"), tx("مجموعات", "groups"))}
              >
                <div className="space-y-4">
                  {i.options?.map((M) => (
                    <div key={M.id} className="rounded-2xl border border-line p-3 sm:p-4">
                      <div className="mb-3 flex items-end gap-1">
                        <div className="min-w-0 flex-1">
                          <TextPair
                            label={tx("اسم المجموعة", "Group name")}
                            value={M.name}
                            onChange={(R) =>
                              B(M.id, {
                                name: R,
                              })
                            }
                          />
                        </div>
                        <IconButton
                          label={tx("احذف المجموعة", "Remove group")}
                          onClick={() =>
                            b({
                              options: i.options.filter((R) => R.id !== M.id),
                            })
                          }
                        >
                          <TrashIcon size={17} />
                        </IconButton>
                      </div>
                      <ChoiceList
                        list={M.choices}
                        min={1}
                        base={u}
                        calories
                        onChange={(R) =>
                          B(M.id, {
                            choices: R,
                          })
                        }
                        addLabel={tx("خيار", "Choice")}
                      />
                    </div>
                  ))}
                  {!!i.options?.length && (
                    <p className="text-sm leading-6 text-muted">
                      {tx(
                        "أول خيار هو الافتراضي. الرقم زيادة فوق سعر الصنف، وفاضي يعني بلا زيادة. الصورة والوصف والسعرات اختياريين.",
                        "The first choice is the default. The number is added to the item's price, empty means no extra. Photo, description and calories are optional.",
                      )}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="soft" onClick={T}>
                      <PlusIcon size={17} /> {tx("صغير، وسط، كبير", "Small, medium, large")}
                    </Button>
                    <Button
                      variant="soft"
                      onClick={() =>
                        b({
                          options: [
                            ...(i.options ?? []),
                            {
                              id: newId(),
                              name: {
                                ar: "",
                                en: "",
                              },
                              choices: [emptyChoice(), emptyChoice()],
                            },
                          ],
                        })
                      }
                    >
                      <PlusIcon size={17} /> {tx("مجموعة من عندك", "Your own group")}
                    </Button>
                  </div>
                </div>
              </FoldCard>
              <FoldCard
                open={!!i.extras?.length}
                title={tx("إضافات بسعر", "Paid extras")}
                text={tx(
                  "متل جبنة زيادة. الزبون بيضيف قد ما بده",
                  "Like extra cheese. Customers add as many as they want",
                )}
                state={O(i.extras?.length, tx("إضافة", "extra"), tx("إضافات", "extras"))}
              >
                <ChoiceList
                  list={i.extras ?? []}
                  onChange={(M) =>
                    b({
                      extras: M,
                    })
                  }
                  addLabel={tx("إضافة", "Extra")}
                />
              </FoldCard>
              <FoldCard
                open={!!i.without?.length}
                title={tx('"بدون"', '"Without"')}
                text={tx("شو بيقدر الزبون يشيل من الصنف، متل البصل", "What customers can leave out, like onions")}
                state={O(i.without?.length, tx("مكوّن", "ingredient"), tx("مكوّنات", "ingredients"))}
              >
                <WithoutList
                  list={i.without ?? []}
                  onChange={(M) =>
                    b({
                      without: M,
                    })
                  }
                />
              </FoldCard>
              <FoldCard
                open={!!i.suggested?.length}
                title={tx("أصناف مقترحة معه", "Suggested with it")}
                text={tx(
                  'بتظهر بالسلة تحت "أضف معها؟"، وبترفع قيمة الطلب. حتى 3 أصناف',
                  'Shown in the cart under "Add with it?" to raise the order. Up to 3',
                )}
                state={O(i.suggested?.length, tx("صنف", "item"), tx("أصناف", "items"))}
              >
                <PlanGate feature="upsell">
                  <ItemPicker
                    ids={i.suggested ?? []}
                    exclude={i.id}
                    max={3}
                    onChange={(M) =>
                      b({
                        suggested: M,
                      })
                    }
                  />
                </PlanGate>
              </FoldCard>
            </>
          )}
          <FoldCard
            open={!!(i.oldPrice || i.calories || i.prepMinutes)}
            title={tx("خصم وسعرات ووقت التحضير", "Discount, calories and prep time")}
            text={tx("كلها اختيارية", "All optional")}
          >
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9.5rem),1fr))] gap-4">
              <Field
                label={`${tx("السعر قبل الخصم", "Old price")} (${v})`}
                hint={tx("بيظهر مشطوب", "Shown crossed out")}
              >
                <NumberInput
                  value={i.oldPrice}
                  onChange={(M) =>
                    b({
                      oldPrice: M,
                    })
                  }
                  placeholder={tx("بدون", "None")}
                />
              </Field>
              <Field label={tx("السعرات", "Calories")}>
                <NumberInput
                  value={i.calories}
                  onChange={(M) =>
                    b({
                      calories: M || undefined,
                    })
                  }
                />
              </Field>
              <Field label={tx("وقت التحضير (دقيقة)", "Prep time (min)")}>
                <NumberInput
                  value={i.prepMinutes}
                  onChange={(M) =>
                    b({
                      prepMinutes: M || undefined,
                    })
                  }
                />
              </Field>
            </div>
          </FoldCard>
          {!planHas(db.restaurant.plan, "combos") && i.combo && (
            <p className="text-sm text-alert">{saveErrors(tx, "plan")}</p>
          )}
        </div>
      </Sheet>
      <ConfirmSheet
        open={p}
        onClose={() => y(false)}
        onConfirm={onClose}
        title={tx("في تغييرات غير محفوظة", "Unsaved changes")}
        text={tx(
          "لو سكّرت هلق، بتروح تعديلاتك على هالصنف.",
          "If you close now, your changes to this item will be lost.",
        )}
        action={tx("سكّر بدون حفظ", "Close without saving")}
      />
    </>
  );
}
