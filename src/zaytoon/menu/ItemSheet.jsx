"use client";
import { Fragment, useState } from "react";
import { Button, Money, Sheet, Stepper, cx, inputClass } from "../ui/basics";
import { pickText } from "../lib/languages";
import { sizedPhoto } from "../lib/photoUrl";
import { CheckIcon, ClockIcon, FlameIcon, PlusIcon } from "../ui/icons";
import { planHas } from "../lib/plans";
import { customerText } from "../texts/customer";
import { boughtWith, comboSaving, defaultLine, isAvailable, priceLine } from "../lib/cart";
import { toMinor } from "../lib/money";
import { ItemPhoto } from "../ui/foodArt";
import { byId } from "../lib/orders";

export function OptionGroup({ title, tag, children }) {
  return (
    <fieldset className="mt-6">
      <legend className="flex w-full items-center justify-between pb-2">
        <span className="font-semibold">{title}</span>
        <span className="text-xs text-muted">{tag}</span>
      </legend>
      {children}
    </fieldset>
  );
}

export function OptionRow({ type, name, checked, disabled, onChange, label, side }) {
  return (
    <label
      className={cx(
        "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2 transition",
        checked ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
        disabled && "pointer-events-none opacity-45",
      )}
    >
      <input
        type={type}
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        className="size-5 shrink-0 accent-[var(--brand)]"
      />
      <span className="flex-1 text-sm font-medium">{label}</span>
      {side && <span className="text-sm text-muted">{side}</span>}
    </label>
  );
}

export function ChoiceText({ c, lang }) {
  let a = c.desc && pickText(c.desc, lang);
  return (
    <span className="flex items-center gap-3">
      {c.photo && (
        <img
          src={sizedPhoto(c.photo, 200)}
          alt=""
          loading="lazy"
          className="size-14 shrink-0 rounded-lg object-cover"
        />
      )}
      <span className="min-w-0">
        <span className="block">{pickText(c.name, lang)}</span>
        {a && <span className="block text-xs font-normal leading-5 text-muted">{a}</span>}
        {!!c.calories && (
          <span className="num mt-0.5 flex items-center gap-1 text-xs font-normal leading-5 text-muted">
            <FlameIcon size={13} /> {c.calories} {customerText(lang)("calories")}
          </span>
        )}
      </span>
    </span>
  );
}

/** "Often ordered with": one press puts it in the cart (or asks for its size first), the open item stays open. */
export function OftenWith({ item, db, lang, inCart, onAdd }) {
  let t = customerText(lang),
    c = db.restaurant.currency,
    { items, real } = boughtWith(item, db);
  if (!items.length) return null;
  return (
    <section className="mt-7">
      <h3 className="mb-3 text-lg font-bold">{t(real ? "oftenWith" : "addWith")}</h3>
      <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
        {items.map((f) => {
          let n = inCart?.get(f.id) ?? 0,
            off = f.oldPrice > f.price ? Math.round((1 - f.price / f.oldPrice) * 100) : 0;
          return (
            <li key={f.id} className="w-34 shrink-0">
              <div className="relative overflow-hidden rounded-2xl">
                <ItemPhoto w={400} item={f} className="aspect-square" />
                {off > 0 && (
                  <span
                    dir="ltr"
                    className="num absolute bottom-0 start-0 rounded-se-xl bg-alert-solid px-2.5 py-1 text-xs font-bold text-on-alert"
                  >
                    -{off}%
                  </span>
                )}
              </div>
              <div className="mt-2 flex items-start justify-between gap-2">
                <span className="min-w-0">
                  <Money
                    v={toMinor(f.price, c)}
                    c={c}
                    lang={lang}
                    className={cx("block font-bold", off > 0 && "text-danger")}
                  />
                  {off > 0 && (
                    <Money v={toMinor(f.oldPrice, c)} c={c} lang={lang} className="block text-xs text-muted line-through" />
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => onAdd(f)}
                  aria-label={`${t("add")} ${pickText(f.name, lang)}`}
                  className={cx(
                    "grid size-11 shrink-0 place-items-center rounded-xl border transition active:scale-90",
                    n ? "border-brand bg-brand text-on-brand" : "border-line bg-surface shadow-card hover:border-brand",
                  )}
                >
                  {n > 1 ? <span className="num font-bold">{n}</span> : n ? <CheckIcon size={20} /> : <PlusIcon size={20} strokeWidth={2.5} />}
                </button>
              </div>
              <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5">{pickText(f.name, lang)}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ItemSheet({ item, initial, db, lang, canOrder, inCart, onAddOther, onClose, onSubmit }) {
  return item ? (
    <ItemForm
      key={item.id + (initial ? "e" : "")}
      item={item}
      initial={initial}
      db={db}
      lang={lang}
      canOrder={canOrder}
      inCart={inCart}
      onAddOther={onAddOther}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  ) : null;
}

export function ItemForm({ item, initial, db, lang, canOrder, inCart, onAddOther, onClose, onSubmit }) {
  let l = customerText(lang),
    u = db.restaurant.currency,
    [c, f] = useState(() => initial ?? defaultLine(item, db.items)),
    [other, setOther] = useState(null),
    m = priceLine(c, db, u),
    p = isAvailable(item, db.items),
    y = comboSaving(item, db.items),
    S = (x) =>
      f((k) => ({
        ...k,
        ...x,
      })),
    v = (x, k) => (x.includes(k) ? x.filter((I) => I !== k) : [...x, k]),
    w = (x) =>
      x ? (
        <>
          +<Money v={toMinor(x, u)} c={u} lang={lang} />
        </>
      ) : undefined,
    b = p ? (
      canOrder ? (
        <div className="flex items-center gap-3">
          <Stepper
            value={c.qty}
            onChange={(x) =>
              S({
                qty: x,
              })
            }
            label={l("quantity")}
          />
          <Button className="flex-1 justify-between text-base" disabled={!m} onClick={() => onSubmit(c)}>
            <span>{l(initial ? "update" : "addToCart")}</span>
            {m && <Money v={m.total} c={u} lang={lang} className="font-bold" />}
          </Button>
        </div>
      ) : undefined
    ) : (
      <p className="py-2 text-center font-semibold text-danger">{l("soldOut")}</p>
    );
  return (
    <>
    <Sheet open onClose={onClose} title={pickText(item.name, lang)} closeLabel={l("close")} footer={b} bare>
      <ItemPhoto w={640} item={item} dim={!p} className="h-56" />
      <div className="p-5">
        <h2 className="text-2xl font-bold">{pickText(item.name, lang)}</h2>
        <p className="mt-1 leading-7 text-muted">{pickText(item.desc, lang)}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="flex items-baseline gap-2">
            <Money v={toMinor(item.price, u)} c={u} lang={lang} className="text-xl font-bold text-brand-ink" />
            {item.oldPrice && <Money v={toMinor(item.oldPrice, u)} c={u} lang={lang} className="line-through" />}
          </span>
          {y > 0 && (
            <span className="font-semibold text-alert">
              {l("save")} <Money v={toMinor(y, u)} c={u} lang={lang} />
            </span>
          )}
          {item.calories && (
            <span className="num flex items-center gap-1">
              <FlameIcon size={15} /> {item.calories} {l("calories")}
            </span>
          )}
          {item.prepMinutes && (
            <span className="num flex items-center gap-1">
              <ClockIcon size={15} /> {item.prepMinutes} {l("minutes")}
            </span>
          )}
        </div>
        {item.combo?.map((x) => (
          <OptionGroup key={x.id} title={pickText(x.name, lang)} tag={l("required")}>
            <div className="grid gap-2">
              {x.items.map((k) => {
                let I = byId(db.items, k.itemId);
                return I ? (
                  <OptionRow
                    key={k.itemId}
                    type="radio"
                    name={x.id}
                    disabled={!I.available}
                    checked={c.combo[x.id] === k.itemId}
                    onChange={() =>
                      S({
                        combo: {
                          ...c.combo,
                          [x.id]: k.itemId,
                        },
                      })
                    }
                    label={
                      <span className="flex items-center gap-3">
                        <ItemPhoto item={I} className="size-10 rounded-lg" />
                        {pickText(I.name, lang)}
                      </span>
                    }
                    side={I.available ? w(k.delta) : l("soldOut")}
                  />
                ) : null;
              })}
            </div>
          </OptionGroup>
        ))}
        {item.options?.map((x) => (
          <OptionGroup key={x.id} title={pickText(x.name, lang)} tag={l("required")}>
            <div
              className={cx(
                "grid gap-2",
                !x.choices.some(hasDetails) && "grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]",
              )}
            >
              {x.choices.map((k) => (
                <OptionRow
                  key={k.id}
                  type="radio"
                  name={x.id}
                  checked={c.options[x.id] === k.id}
                  onChange={() =>
                    S({
                      options: {
                        ...c.options,
                        [x.id]: k.id,
                      },
                    })
                  }
                  label={<ChoiceText c={k} lang={lang} />}
                  side={w(k.price)}
                />
              ))}
            </div>
          </OptionGroup>
        ))}
        {!!item.extras?.length && (
          <OptionGroup title={l("extras")} tag={l("optional")}>
            <div className="grid gap-2">
              {item.extras.map((x) => (
                <OptionRow
                  key={x.id}
                  type="checkbox"
                  name="extras"
                  checked={c.extras.includes(x.id)}
                  onChange={() =>
                    S({
                      extras: v(c.extras, x.id),
                    })
                  }
                  label={<ChoiceText c={x} lang={lang} />}
                  side={w(x.price)}
                />
              ))}
            </div>
          </OptionGroup>
        )}
        {!!item.without?.length && (
          <OptionGroup title={l("without")} tag={l("optional")}>
            <div className="flex flex-wrap gap-2">
              {item.without.map((x) => {
                let k = c.without.includes(x.id);
                return (
                  <button
                    key={x.id}
                    type="button"
                    aria-pressed={k}
                    onClick={() =>
                      S({
                        without: v(c.without, x.id),
                      })
                    }
                    className={cx(
                      "min-h-11 rounded-xl border px-4 text-sm font-medium transition",
                      k ? "border-danger bg-danger-soft text-danger line-through" : "border-line hover:bg-surface-2",
                    )}
                  >
                    {pickText(x.name, lang)}
                  </button>
                );
              })}
            </div>
          </OptionGroup>
        )}
        {canOrder && p && !initial && onAddOther && planHas(db.restaurant.plan, "upsell") && (
          <OftenWith item={item} db={db} lang={lang} inCart={inCart} onAdd={(x) => (x.options?.length ? setOther(x) : onAddOther(x))} />
        )}
        {canOrder && p && (
          <label className="mt-6 block">
            <span className="mb-2 block font-semibold">{l("itemNote")}</span>
            <textarea
              rows={2}
              maxLength={140}
              value={c.note}
              onChange={(x) =>
                S({
                  note: x.target.value,
                })
              }
              placeholder={l("itemNotePh")}
              className={inputClass}
            />
          </label>
        )}
      </div>
    </Sheet>
      {other && (
        <ItemForm
          key={other.id}
          item={other}
          db={db}
          lang={lang}
          canOrder={canOrder}
          onClose={() => setOther(null)}
          onSubmit={(x) => {
            (onAddOther(other, x), setOther(null));
          }}
        />
      )}
    </>
  );
}

export const hasDetails = (e) => !!(e.photo || e.calories || e.desc?.ar.trim() || e.desc?.en.trim());
