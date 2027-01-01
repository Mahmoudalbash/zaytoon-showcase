"use client";
import { Fragment, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ConfirmSheet,
  PageHead,
  PageTabs,
  PlanTag,
  SortableList,
  Switch,
  saveErrors,
  useDash,
  useParamAction,
} from "./kit";
import { PLANS, planHas } from "../lib/plans";
import { newId } from "../lib/menuApp";
import { itemCategories } from "../lib/orders";
import { Button, EmptyState, IconButton, Money, Sheet, cx, inputClass } from "../ui/basics";
import { FoodArt, ItemPhoto } from "../ui/foodArt";
import { toMinor } from "../lib/money";
import { staffActions } from "../data/hooks";
import { CopyIcon, EllipsisVerticalIcon, PencilIcon, PercentIcon, PlusIcon, SearchIcon, TrashIcon } from "../ui/icons";
import { FilterChip } from "../ui/orderStatus";
import { BulkPriceSheet } from "./BulkPriceSheet";
import { ItemEditor } from "./ItemEditor";

export function ItemsPage() {
  let { db, lang, tx, toast, openPlans } = useDash(),
    o = db.restaurant,
    i = o.currency,
    l = useSearchParams(),
    [u, c] = useState(l.get("cat")),
    [f, m] = useState(l.get("filter") === "soldout"),
    [p, y] = useState(""),
    [S, v] = useState(null),
    [w, b] = useState(null),
    [x, k] = useState(false),
    [I, E] = useState(null),
    z = l.get("filter");
  (useEffect(() => {
    z === "soldout" && m(true);
  }, [z]),
    useEffect(() => {
      u && !db.categories.some((P) => P.id === u) && c(null);
    }, [u, db.categories]));
  let C = PLANS[o.plan].maxItems,
    O = C !== null && db.items.length >= C,
    T = (P = false) => ({
      id: newId(),
      categoryId: P
        ? (db.categories.find((se) => db.items.some((de) => de.combo && de.categoryId === se.id))?.id ??
          db.categories[0]?.id ??
          "")
        : (u ?? db.categories[0]?.id ?? ""),
      name: {
        ar: "",
        en: "",
      },
      desc: {
        ar: "",
        en: "",
      },
      price: 0,
      art: P ? "combo" : "wrap",
      available: true,
      sold30: 0,
      ...(P && {
        combo: [
          {
            id: newId(),
            name: {
              ar: "الطبق الرئيسي",
              en: "Main",
            },
            items: [],
          },
          {
            id: newId(),
            name: {
              ar: "المشروب",
              en: "Drink",
            },
            items: [],
          },
        ],
      }),
    }),
    A = (P) => {
      (b(null), v(structuredClone(P)));
    },
    B = (P = false) => {
      if (P && !planHas(o.plan, "combos")) return openPlans();
      if (O)
        return (
          toast(saveErrors(tx, "limit"), {
            bad: true,
          }),
          openPlans()
        );
      A(T(P));
    };
  (useParamAction("edit", (P) => {
    let se = db.items.find((de) => de.id === P);
    se && A(se);
  }),
    useParamAction("new", (P) => B(P === "combo")),
    useParamAction("prices", () => k(db.items.length > 0)));
  let M = (P) => P.name[lang] || P.name.ar,
    R = p.trim().toLowerCase(),
    V = !!R || f,
    Q = (P) => (!R || `${P.name.ar} ${P.name.en}`.toLowerCase().includes(R)) && (!f || !P.available),
    K = db.categories
      .filter((P) => !u || P.id === u)
      .map((P) => ({
        category: P,
        items: db.items.filter((se) => itemCategories(se).includes(P.id) && Q(se)),
      }))
      .filter((P) => P.items.length || (!V && P.category.id === u)),
    q = (P, se) => (
      <div className={cx("flex min-h-[4.75rem] items-center gap-2 pe-2", se ? "ps-1" : "ps-4")}>
        {se}
        <button type="button" onClick={() => A(P)} className="flex min-w-0 flex-1 items-center gap-3 py-2 text-start">
          <ItemPhoto item={P} dim={!P.available} className="size-14 shrink-0 rounded-xl" />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{M(P)}</span>
            <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <Money v={toMinor(P.price, i)} c={i} lang={lang} className="font-bold text-brand-ink" />
              {P.oldPrice && <Money v={toMinor(P.oldPrice, i)} c={i} lang={lang} className="text-muted line-through" />}
              <span className="num text-xs text-muted max-sm:hidden">
                {P.combo
                  ? tx("كومبو", "Combo")
                  : [
                      P.options?.length && `${P.options.length} ${tx("خيارات", "options")}`,
                      P.extras?.length && `${P.extras.length} ${tx("إضافات", "extras")}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
              </span>
            </span>
          </span>
        </button>
        <button
          type="button"
          role="switch"
          aria-checked={P.available}
          aria-label={`${M(P)}: ${P.available ? tx("متوفر", "available") : tx("نفد", "sold out")}`}
          onClick={() => staffActions.setItemAvailable(P.id, !P.available)}
          className="flex min-h-11 items-center gap-2 px-1"
        >
          <span className={cx("text-xs font-semibold max-sm:sr-only", P.available ? "text-muted" : "text-danger")}>
            {P.available ? tx("متوفر", "Available") : tx("نفد", "Sold out")}
          </span>
          <Switch on={P.available} />
        </button>
        <IconButton label={`${tx("خيارات", "Actions for")} ${M(P)}`} onClick={() => b(P)}>
          <EllipsisVerticalIcon size={19} />
        </IconButton>
      </div>
    );
  return (
    <>
      <PageHead
        title={tx("الأصناف", "Items")}
        text={
          C === null
            ? `${db.items.length} ${tx("صنف", "items")}`
            : tx(`${db.items.length} من ${C} صنف بباقتك`, `${db.items.length} of ${C} items on your plan`)
        }
        help="items"
      >
        <Button variant="outline" onClick={() => k(true)} disabled={!db.items.length}>
          <PercentIcon size={18} /> {tx("عدّل الأسعار", "Change prices")}
        </Button>
        <Button variant="outline" onClick={() => B(true)}>
          <PlusIcon size={18} /> {tx("كومبو", "Combo")} {!planHas(o.plan, "combos") && <PlanTag feature="combos" />}
        </Button>
        <Button onClick={() => B()} disabled={!db.categories.length}>
          <PlusIcon size={18} /> {tx("صنف جديد", "New item")}
        </Button>
      </PageHead>
      <PageTabs
        links={[
          {
            href: "/dashboard/items",
            label: tx("الأصناف", "Items"),
            on: true,
          },
          {
            href: "/dashboard/categories",
            label: tx("الأقسام", "Categories"),
            on: false,
          },
        ]}
      />
      <div className="mb-3 flex flex-wrap gap-2">
        <label className="relative min-w-52 flex-1 sm:max-w-xs">
          <SearchIcon size={17} className="absolute start-3.5 top-3.5 text-muted" />
          <input
            type="search"
            value={p}
            onChange={(P) => y(P.target.value)}
            placeholder={tx("دوّر على صنف", "Search items")}
            aria-label={tx("دوّر على صنف", "Search items")}
            className={cx(inputClass, "ps-10")}
          />
        </label>
        <FilterChip on={f} onClick={() => m(!f)} className="border border-line">
          {tx("النافدة بس", "Sold out only")} <span className="num">{db.items.filter((P) => !P.available).length}</span>
        </FilterChip>
      </div>
      <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <FilterChip on={!u} onClick={() => c(null)} className="border border-line">
          {tx("الكل", "All")}
        </FilterChip>
        {db.categories.map((P) => (
          <FilterChip
            key={P.id}
            on={u === P.id}
            onClick={() => c(u === P.id ? null : P.id)}
            className="border border-line"
          >
            {P.name[lang] || P.name.ar}
          </FilterChip>
        ))}
      </div>
      {K.length ? (
        K.map((P) => (
          <section key={P.category.id} className="mb-6">
            <h2 className="mb-2 px-1 font-bold">
              {P.category.name[lang] || P.category.name.ar}{" "}
              <span className="num text-sm font-normal text-muted">{P.items.length}</span>
            </h2>
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              {V ? (
                <ul className="divide-y divide-line">
                  {P.items.map((se) => (
                    <li key={se.id}>{q(se, null)}</li>
                  ))}
                </ul>
              ) : P.items.length ? (
                <SortableList
                  items={P.items}
                  label={M}
                  onReorder={(se) => staffActions.reorder("items", se)}
                  render={q}
                />
              ) : (
                <p className="p-5 text-sm text-muted">
                  {tx("ما في أصناف بهالقسم بعد", "No items in this category yet")}
                </p>
              )}
            </div>
          </section>
        ))
      ) : (
        <EmptyState
          art={<FoodArt kind="salad" className="size-28 rounded-full" />}
          title={V ? tx("ما لقينا أصناف", "No items found") : tx("المنيو فاضي", "Your menu is empty")}
          text={
            V
              ? tx("غيّر البحث أو الفلتر", "Change the search or filter")
              : tx("أضف قسم أول، وبعدها أول صنف", "Add a category, then your first item")
          }
        >
          {V && (
            <Button
              variant="soft"
              onClick={() => {
                (y(""), m(false));
              }}
            >
              {tx("امسح الفلاتر", "Clear filters")}
            </Button>
          )}
        </EmptyState>
      )}
      {x && (
        <BulkPriceSheet
          start={u ? db.items.filter((P) => P.categoryId === u).map((P) => P.id) : []}
          onClose={() => k(false)}
        />
      )}
      {S && <ItemEditor initial={S} onClose={() => v(null)} />}
      <Sheet open={!!w} onClose={() => b(null)} title={w ? M(w) : ""} closeLabel={tx("إغلاق", "Close")}>
        {w && (
          <div className="grid p-3">
            <Button variant="ghost" className="min-h-14 justify-start text-base" onClick={() => A(w)}>
              <PencilIcon size={19} /> {tx("تعديل", "Edit")}
            </Button>
            <Button
              variant="ghost"
              className="min-h-14 justify-start text-base"
              onClick={() => {
                if (O)
                  return (
                    toast(saveErrors(tx, "limit"), {
                      bad: true,
                    }),
                    b(null)
                  );
                A({
                  ...w,
                  id: newId(),
                  sold30: 0,
                  name: {
                    ar: `${w.name.ar} (نسخة)`,
                    en: w.name.en && `${w.name.en} (copy)`,
                  },
                });
              }}
            >
              <CopyIcon size={19} /> {tx("اعمل نسخة", "Duplicate")}
            </Button>
            <Button
              variant="ghost"
              className="min-h-14 justify-start text-base text-danger"
              onClick={() => {
                (E(w), b(null));
              }}
            >
              <TrashIcon size={19} /> {tx("حذف", "Delete")}
            </Button>
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={!!I}
        onClose={() => E(null)}
        title={`${tx("حذف", "Delete")} «${I ? M(I) : ""}»`}
        action={tx("احذف الصنف", "Delete item")}
        text={(() => {
          let P = I ? db.items.filter((se) => se.combo?.some((de) => de.items.some((Le) => Le.itemId === I.id))) : [];
          return (
            (P.length
              ? tx(
                  `موجود بكومبو: ${P.map(M).join("، ")}، ورح ينشال منه. `,
                  `It is part of: ${P.map(M).join(", ")} and will be removed from it. `,
                )
              : "") +
            tx(
              "الطلبات القديمة ما بتتأثر. إذا نفد اليوم بس، وقّفه من الزر بدل الحذف.",
              "Past orders aren't affected. If it's only sold out today, switch it off instead.",
            )
          );
        })()}
        onConfirm={() => {
          let P = {
            items: db.items,
            categories: db.categories,
          };
          (staffActions.deleteItem(I.id),
            E(null),
            toast(tx("انحذف الصنف", "Item deleted"), {
              undo: () => staffActions.restoreMenu(P),
            }));
        }}
      />
    </>
  );
}
