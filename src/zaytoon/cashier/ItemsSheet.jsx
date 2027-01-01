"use client";
import { useState } from "react";
import { Sheet, cx, inputClass } from "../ui/basics";
import { SearchIcon } from "../ui/icons";
import { ItemPhoto } from "../ui/foodArt";
import { staffActions } from "../data/hooks";

export function ItemsSheet({ db, lang, tx, disabled, onClose }) {
  let [o, l] = useState(""),
    i = db.items.filter((s) => !s.combo && `${s.name.ar} ${s.name.en}`.toLowerCase().includes(o.trim().toLowerCase()));
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("شو نفد اليوم؟", "What's sold out?")}
      closeLabel={tx("إغلاق", "Close")}
      variant="side"
    >
      <div className="p-5">
        <label className="relative mb-4 block">
          <SearchIcon size={18} className="absolute start-3.5 top-3 text-muted" />
          <input
            type="search"
            value={o}
            onChange={(s) => l(s.target.value)}
            placeholder={tx("دوّر على صنف", "Search items")}
            aria-label={tx("دوّر على صنف", "Search items")}
            className={cx(inputClass, "ps-10")}
          />
        </label>
        <ul className="divide-y divide-line">
          {i.map((s) => (
            <li key={s.id} className="flex min-h-16 items-center gap-3">
              <ItemPhoto item={s} dim={!s.available} className="size-11 rounded-lg" />
              <span className="flex-1 font-medium">{s.name[lang]}</span>
              <span className={cx("text-sm font-semibold", s.available ? "text-muted" : "text-danger")}>
                {s.available ? tx("متوفر", "Available") : tx("نفد", "Sold out")}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={s.available}
                aria-label={s.name[lang]}
                disabled={disabled}
                onClick={() => staffActions.setItemAvailable(s.id, !s.available)}
                className="grid h-11 w-14 place-items-center disabled:opacity-50"
              >
                <span
                  className={cx(
                    "flex h-7 w-12 rounded-full p-1 transition",
                    s.available ? "justify-end bg-brand" : "justify-start bg-line",
                  )}
                >
                  <span className="size-5 rounded-full bg-white shadow" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
