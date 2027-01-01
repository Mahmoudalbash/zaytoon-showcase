"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDash } from "./kit";
import { Button, EmptyState, Sheet, cx } from "../ui/basics";
import { SEARCH_INDEX, searchText } from "./helpIndex";
import { paymentOpen } from "../lib/payment";
import { orderNo } from "../lib/orderTexts";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CirclePauseIcon,
  ReceiptTextIcon,
  SearchIcon,
  UtensilsCrossedIcon,
} from "../ui/icons";
import { ZAYTOON, whatsappLink } from "../ui/WhatsApp";

export function SearchSheet({ open, onClose }) {
  let { tx } = useDash();
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={tx("دوّر باللوحة", "Search the dashboard")}
      closeLabel={tx("إغلاق", "Close")}
    >
      {open && <SearchBody onClose={onClose} />}
    </Sheet>
  );
}

export function SearchBody({ onClose }) {
  let { db, lang, tx } = useDash(),
    r = useRouter(),
    [o, i] = useState(""),
    [l, u] = useState(0),
    c = useRef(null);
  useEffect(() => {
    c.current?.focus();
  }, []);
  let f = searchText(o.trim()).split(/\s+/).filter(Boolean),
    m = useMemo(() => {
      let y = (w) => {
          let b = searchText(w);
          return f.every((x) => b.includes(x));
        },
        S = [],
        v = f.length === 1 && /^#?\d{1,4}$/.test(f[0]) ? Number(f[0].replace("#", "")) : null;
      if (v)
        for (let w of db.orders
          .filter((b) => b.no === v && !b.deleted)
          .slice(-3)
          .reverse())
          S.push({
            key: w.id,
            href: `/dashboard/orders?open=${w.id}`,
            title: `${tx("طلب", "Order")} ${orderNo(w.no)}`,
            hint: `${w.customer.name} ${w.businessDate}`,
            icon: <ReceiptTextIcon size={19} />,
          });
      for (let w of SEARCH_INDEX.filter((b) => paymentOpen(db) || !b.href.endsWith("tab=payment")))
        (f.length ? y(`${w.name.ar} ${w.name.en} ${w.where.ar} ${w.where.en} ${w.words}`) : w.top) &&
          S.push({
            key: w.name.en,
            href: w.href,
            title: w.name[lang],
            hint: w.where[lang],
            icon: lang === "ar" ? <ArrowLeftIcon size={18} /> : <ArrowRightIcon size={18} />,
          });
      if (f.length)
        for (let w of db.items.filter((b) => y(`${b.name.ar} ${b.name.en}`)).slice(0, 5))
          S.push({
            key: w.id,
            href: `/dashboard/items?edit=${w.id}`,
            title: w.name[lang] || w.name.ar,
            hint: tx("عدّل الصنف", "Edit item"),
            icon: <UtensilsCrossedIcon size={18} />,
          });
      return S.slice(0, 9);
    }, [db, lang, o, tx]),
    p = (y) => {
      (onClose(), r.push(y));
    };
  return (
    <div className="p-4">
      <label className="relative block">
        <SearchIcon size={20} className="absolute start-4 top-4 text-muted" />
        <input
          ref={c}
          type="search"
          value={o}
          placeholder={tx("شو بدك تعمل؟", "What do you want to do?")}
          aria-label={tx("بحث", "Search")}
          onChange={(y) => {
            (i(y.target.value), u(0));
          }}
          onKeyDown={(y) => {
            ((y.key === "ArrowDown" || y.key === "ArrowUp") &&
              (y.preventDefault(), u((S) => Math.max(0, Math.min(m.length - 1, S + (y.key === "ArrowDown" ? 1 : -1))))),
              y.key === "Enter" && m[l] && p(m[l].href));
          }}
          className="h-13 w-full rounded-xl border border-line bg-bg pe-4 ps-12 text-base focus:border-brand focus:outline-none"
        />
      </label>
      <p className="mb-1 mt-4 px-2 text-xs font-semibold text-muted">
        {f.length ? tx("النتائج", "Results") : tx("الأكثر استعمالاً", "Most used")}
      </p>
      <ul>
        {m.map((y, S) => (
          <li key={y.key}>
            <button
              type="button"
              onClick={() => p(y.href)}
              onMouseEnter={() => u(S)}
              className={cx(
                "flex min-h-14 w-full items-center gap-3 rounded-xl px-3 text-start",
                S === l && "bg-brand-soft",
              )}
            >
              <span className="text-brand-ink">{y.icon}</span>
              <span className="min-w-0">
                <span className="block truncate font-semibold">{y.title}</span>
                <span className="block text-xs text-muted">{y.hint}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {!m.length && (
        <p className="py-8 text-center text-sm text-muted">
          {tx("ما لقينا شي. جرّب كلمة تانية", "Nothing found. Try another word")}
        </p>
      )}
    </div>
  );
}

export function NoRestaurant({ tx, onLogout }) {
  return (
    <EmptyState
      art={
        <span className="grid size-28 place-items-center rounded-full bg-alert-soft text-alert">
          <CirclePauseIcon size={44} />
        </span>
      }
      title={tx("حساب المطعم متوقف مؤقتاً", "This restaurant's account is paused")}
      text={tx(
        "المنيو والطلبات واقفين، وبياناتك محفوظة كلها. احكي معنا لنرجّعه.",
        "The menu and orders are off, and all your data is safe. Contact us to turn it back on.",
      )}
    >
      <div className="flex flex-wrap justify-center gap-2">
        <a
          href={whatsappLink(ZAYTOON.phone, tx("مرحباً، حساب مطعمي متوقف", "Hi, my restaurant's account is paused"))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-xl bg-brand px-5 font-semibold text-on-brand"
        >
          {tx("راسلنا واتساب", "Message us")}
        </a>
        <Button variant="ghost" onClick={onLogout}>
          {tx("خروج", "Sign out")}
        </Button>
      </div>
    </EmptyState>
  );
}
