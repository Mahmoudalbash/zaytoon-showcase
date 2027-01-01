"use client";
import { Fragment, useState } from "react";
import Link from "next/link";
import {
  ConfirmSheet,
  PageHead,
  PageTabs,
  Segments,
  SortableList,
  SwitchRow,
  TextPair,
  saveErrors,
  useDash,
} from "./kit";
import { itemCategories } from "../lib/orders";
import { newId } from "../lib/menuApp";
import { Button, EmptyState, Field, IconButton, Sheet, cx, inputClass } from "../ui/basics";
import { EyeIcon, EyeOffIcon, PencilIcon, PlusIcon, TrashIcon } from "../ui/icons";
import { staffActions } from "../data/hooks";
import { FoodArt } from "../ui/foodArt";

export function CategoriesPage() {
  let { db, lang, tx, toast } = useDash(),
    [r, o] = useState(null),
    [i, l] = useState(null),
    [u, c] = useState(""),
    [f, m] = useState(null),
    p = (x) => x.name[lang] || x.name.ar,
    y = (x) => db.items.filter((k) => k.categoryId === x).length,
    S = (x) => db.items.filter((k) => itemCategories(k).includes(x)).length,
    v = r && !db.categories.some((x) => x.id === r.id),
    w = (x) => {
      (m(null), o(structuredClone(x)));
    },
    b = () => ({
      id: newId(),
      name: {
        ar: "",
        en: "",
      },
      role: "main",
    });
  return (
    <>
      <PageHead
        title={tx("الأقسام", "Categories")}
        text={tx(
          "اسحب لترتّبها. نفس الترتيب بيظهر للزبون فوراً.",
          "Drag to reorder. Customers see the same order right away.",
        )}
        help="items"
      >
        <Button onClick={() => w(b())}>
          <PlusIcon size={18} /> {tx("قسم جديد", "New category")}
        </Button>
      </PageHead>
      <PageTabs
        links={[
          {
            href: "/dashboard/items",
            label: tx("الأصناف", "Items"),
            on: false,
          },
          {
            href: "/dashboard/categories",
            label: tx("الأقسام", "Categories"),
            on: true,
          },
        ]}
      />
      {db.categories.length ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <SortableList
            items={db.categories}
            label={p}
            onReorder={(x) => staffActions.reorder("categories", x)}
            render={(x, k) => (
              <div className="flex min-h-16 items-center gap-1 pe-2 ps-1">
                {k}
                <Link
                  href={`/dashboard/items?cat=${x.id}`}
                  className="flex min-h-14 min-w-0 flex-1 flex-col justify-center rounded-lg px-2 hover:text-brand-ink"
                >
                  <span className={cx("truncate font-semibold", x.hidden && "text-muted")}>{p(x)}</span>
                  <span className="num text-sm text-muted">
                    {S(x.id)} {tx("صنف", "items")}
                    {x.hidden && ` · ${tx("مخفي عن الزبون", "hidden from customers")}`}
                  </span>
                </Link>
                <IconButton
                  label={x.hidden ? tx("أظهره", "Show") : tx("أخفيه", "Hide")}
                  aria-pressed={!!x.hidden}
                  onClick={() =>
                    staffActions.saveCategory({
                      ...x,
                      hidden: !x.hidden,
                    })
                  }
                >
                  {x.hidden ? <EyeOffIcon size={18} className="text-muted" /> : <EyeIcon size={18} />}
                </IconButton>
                <IconButton label={`${tx("عدّل", "Edit")} ${p(x)}`} onClick={() => w(x)}>
                  <PencilIcon size={18} />
                </IconButton>
                <IconButton
                  label={`${tx("احذف", "Delete")} ${p(x)}`}
                  onClick={() => {
                    (c(""), l(x));
                  }}
                  className="hover:text-danger"
                >
                  <TrashIcon size={18} />
                </IconButton>
              </div>
            )}
          />
        </div>
      ) : (
        <EmptyState
          art={<FoodArt kind="combo" className="size-28 rounded-full" />}
          title={tx("ابدأ بأول قسم", "Start with your first category")}
          text={tx(
            "متل: ساندويتشات، مشاوي، مشروبات. بعدها بتضيف الأصناف جواته.",
            "Like sandwiches, grills or drinks. Then add items inside it.",
          )}
        >
          <Button onClick={() => w(b())}>{tx("أضف قسم", "Add a category")}</Button>
        </EmptyState>
      )}
      <Sheet
        open={!!r}
        onClose={() => o(null)}
        title={v ? tx("قسم جديد", "New category") : tx("تعديل القسم", "Edit category")}
        closeLabel={tx("إغلاق", "Close")}
        footer={
          <Button
            className="w-full"
            onClick={() => {
              let x = staffActions.saveCategory(r);
              if (!x.ok) return m(saveErrors(tx, x.error));
              (o(null), toast(tx("انحفظ القسم", "Category saved")));
            }}
          >
            {tx("حفظ", "Save")}
          </Button>
        }
      >
        {r && (
          <div className="space-y-5 p-5">
            <TextPair
              label={tx("اسم القسم", "Category name")}
              value={r.name}
              onChange={(x) => {
                (o({
                  ...r,
                  name: x,
                }),
                  m(null));
              }}
              error={f}
            />
            <div>
              <p className="mb-1.5 text-sm font-medium">{tx("شو فيه؟", "What's in it?")}</p>
              <Segments
                label={tx("نوع القسم", "Category kind")}
                value={r.role}
                onChange={(x) =>
                  o({
                    ...r,
                    role: x,
                  })
                }
                options={[
                  {
                    id: "main",
                    label: tx("أطباق", "Mains"),
                  },
                  {
                    id: "side",
                    label: tx("جوانب", "Sides"),
                  },
                  {
                    id: "drink",
                    label: tx("مشروبات", "Drinks"),
                  },
                  {
                    id: "other",
                    label: tx("غير ذلك", "Other"),
                  },
                ]}
              />
              <p className="mt-1.5 text-xs leading-5 text-muted">
                {tx(
                  "منستعملها لنقترح بالسلة مشروب أو جانبي ناقص",
                  "We use it to suggest a missing drink or side in the cart",
                )}
              </p>
            </div>
            <SwitchRow
              checked={!r.hidden}
              onChange={(x) =>
                o({
                  ...r,
                  hidden: !x,
                })
              }
              label={tx("ظاهر للزبون", "Visible to customers")}
            />
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={!!i}
        onClose={() => l(null)}
        title={`${tx("حذف", "Delete")} «${i ? p(i) : ""}»`}
        action={tx("احذف القسم", "Delete category")}
        disabled={!!i && y(i.id) > 0 && !u}
        text={
          i && y(i.id)
            ? tx(
                `فيه ${y(i.id)} صنف. اختر وين ننقلهم قبل الحذف.`,
                `It has ${y(i.id)} items. Choose where to move them first.`,
              )
            : i && S(i.id)
              ? tx(
                  "أصنافه موجودة بأقسام تانية كمان، فبتضل بالمنيو.",
                  "Its items are in other categories too, so they stay on the menu.",
                )
              : tx("القسم فاضي، وما رح يتأثر أي صنف.", "This category is empty, no items are affected.")
        }
        onConfirm={() => {
          let x = {
              items: db.items,
              categories: db.categories,
            },
            k = staffActions.deleteCategory(i.id, u || undefined);
          (l(null),
            toast(
              k.ok ? tx("انحذف القسم", "Category deleted") : saveErrors(tx, k.error),
              k.ok
                ? {
                    undo: () => staffActions.restoreMenu(x),
                  }
                : {
                    bad: true,
                  },
            ));
        }}
      >
        {i && y(i.id) > 0 && (
          <Field label={tx("انقل الأصناف لـ", "Move items to")}>
            <select value={u} onChange={(x) => c(x.target.value)} className={inputClass}>
              <option value="">{tx("اختر قسم", "Choose a category")}</option>
              {db.categories
                .filter((x) => x.id !== i.id)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {p(x)}
                  </option>
                ))}
            </select>
          </Field>
        )}
      </ConfirmSheet>
    </>
  );
}
