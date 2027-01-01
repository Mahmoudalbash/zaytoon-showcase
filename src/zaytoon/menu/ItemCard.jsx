"use client";
import { comboSaving, isAvailable } from "../lib/cart";
import { Money, cx } from "../ui/basics";
import { toMinor } from "../lib/money";
import { ClockIcon, FlameIcon, PlusIcon } from "../ui/icons";
import { isRtl, pickText } from "../lib/languages";
import { ItemPhoto } from "../ui/foodArt";

export function ItemCard({ item, db, lang, t, layout, best, canOrder, onOpen, onQuickAdd, inCart = 0 }) {
  let f = db.restaurant.currency,
    m = isAvailable(item, db.items),
    p = comboSaving(item, db.items),
    y = !item.options?.length && !item.combo?.length,
    S = (
      <span className="flex flex-wrap items-baseline gap-x-2">
        <Money v={toMinor(item.price, f)} c={f} lang={lang} className="text-lg font-bold text-brand-ink" />
        {item.oldPrice && (
          <Money v={toMinor(item.oldPrice, f)} c={f} lang={lang} className="text-sm text-muted line-through" />
        )}
      </span>
    ),
    v = m ? (
      p > 0 ? (
        <span className="rounded-full bg-alert-solid px-2.5 py-1 text-xs font-bold text-on-alert">
          {t("save")} <Money v={toMinor(p, f)} c={f} lang={lang} />
        </span>
      ) : best ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-semibold text-alert">
          <FlameIcon size={13} /> {t("bestSellers")}
        </span>
      ) : null
    ) : (
      <span className="rounded-full bg-surface/95 px-2.5 py-1 text-xs font-bold text-danger">{t("soldOut")}</span>
    ),
    w = (
      <button
        type="button"
        onClick={onOpen}
        aria-label={pickText(item.name, lang)}
        className="absolute inset-0 z-[1] rounded-[inherit]"
      />
    ),
    b = canOrder && m && (
      <button
        type="button"
        onClick={y ? onQuickAdd : onOpen}
        aria-label={`${t("add")} ${pickText(item.name, lang)}`}
        className="relative z-[2] grid size-11 shrink-0 place-items-center rounded-xl bg-brand text-on-brand shadow-[0_4px_12px_-4px_var(--brand)] transition hover:bg-brand-hover active:scale-90"
      >
        {inCart > 0 ? (
          <span className="num text-base font-bold">{inCart}</span>
        ) : (
          <PlusIcon size={22} strokeWidth={2.5} />
        )}
      </button>
    ),
    x =
      "group relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:border-brand/50";
  if (layout === "list")
    return (
      <article className={cx(x, "flex min-h-32 items-stretch")}>
        {w}
        <div className="relative w-32 shrink-0">
          <ItemPhoto w={400} item={item} dim={!m} className="absolute inset-0" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col p-3" dir={isRtl(lang) ? "rtl" : "ltr"}>
          <h3 className="font-semibold leading-6">{pickText(item.name, lang)}</h3>
          <p className="line-clamp-2 text-sm leading-5 text-muted">{pickText(item.desc, lang)}</p>
          {v && <div className={"mt-1 [&>span]:bg-surface-2 [&>span]:py-0.5"}>{v}</div>}
          <div className="mt-auto flex items-end justify-between gap-2 pt-1">
            {S}
            {b}
          </div>
        </div>
      </article>
    );
  let k = layout === "cards";
  return (
    <article className={cx(x, "flex flex-col")}>
      {w}
      <div className="relative">
        <ItemPhoto
          w={k ? 640 : 400}
          item={item}
          dim={!m}
          className={k ? "aspect-[2/1] sm:aspect-[3/2]" : "aspect-[5/4]"}
        />
        {v && <div className="absolute start-2.5 top-2.5">{v}</div>}
      </div>
      <div className={cx("flex flex-1 flex-col", k ? "p-3.5 sm:p-4" : "p-3")}>
        <h3 className={cx("font-semibold leading-6", k ? "text-lg" : "line-clamp-2")}>{pickText(item.name, lang)}</h3>
        {pickText(item.desc, lang) && (
          <p className={cx("mt-0.5 text-sm leading-6 text-muted", k ? "line-clamp-2" : "line-clamp-1")}>
            {pickText(item.desc, lang)}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div className="flex min-h-11 min-w-0 flex-wrap items-center gap-x-3">
            {S}
            {k && item.prepMinutes && (
              <span className="num flex items-center gap-1 text-xs text-muted">
                <ClockIcon size={13} /> {item.prepMinutes} {t("minutes")}
              </span>
            )}
          </div>
          {b}
        </div>
      </div>
    </article>
  );
}
