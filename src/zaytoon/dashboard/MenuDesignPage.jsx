"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Card,
  ColorField,
  FoldCard,
  PageHead,
  PlanGate,
  SaveBar,
  Segments,
  SwitchRow,
  TabBar,
  TextPair,
  saveErrors,
  useDash,
  useDraft,
  useTab,
} from "./kit";
import { staffActions } from "../data/hooks";
import { Button, IconButton, Money, Sheet, cx } from "../ui/basics";
import {
  CheckIcon,
  LayoutGridIcon,
  PipetteIcon,
  PlusIcon,
  RotateCcwIcon,
  Rows3Icon,
  SmartphoneIcon,
  SquareIcon,
  WandSparklesIcon,
  XIcon,
} from "../ui/icons";
import { PREVIEW_MESSAGE, PREVIEW_READY } from "../menu/MenuPage";
import {
  DEFAULT_THEME,
  FONTS,
  PRESETS,
  colorsFromPixels,
  contrast,
  darkVersion,
  fontStack,
  isHex,
  textOn,
  themeProblems,
} from "../lib/theme";
import { readable } from "../data/address";
import { toMinor } from "../lib/money";
import { Avatar, PlaceLogo } from "../ui/Logo";
import { newId } from "../lib/menuApp";
import { planHas } from "../lib/plans";
import { isRtl, languageOf, menuLanguages, missingTexts, translationProgress } from "../lib/languages";
import { TranslationTab } from "./TranslationTab";

export const DESIGN_TABS = ["look", "brand", "layout", "translation"];

export const BUTTON_COLORS = [
  "#435c2b",
  "#17694f",
  "#14607a",
  "#2c4373",
  "#663a72",
  "#a83a5b",
  "#9b2c3b",
  "#c2410c",
  "#f2c14e",
  "#6b4329",
];

export function MenuDesignPage() {
  let { db, tx, toast } = useDash(),
    n = db.restaurant,
    r = useTab(DESIGN_TABS),
    o = {
      logo: n.logo,
      cover: n.cover,
      name: n.name,
      welcome: n.welcome,
      badges: n.badges,
      theme: n.theme,
      layout: n.layout,
      allowLayoutSwitch: n.allowLayoutSwitch,
    },
    i = useDraft(o),
    [l, u] = useState(null),
    [c, f] = useState(false),
    m = (y) => {
      (i.set(y), u(null));
    },
    p = () => {
      let y = staffActions.updateRestaurant(i.value);
      if (!y.ok) return u(saveErrors(tx, y.error));
      (i.revert(), toast(tx("انحفظ وانتشر على المنيو", "Saved and live on your menu")));
    };
  return (
    <>
      <PageHead
        title={tx("شكل المنيو", "Menu look")}
        text={tx(
          "المعاينة هي المنيو الفعلي بأصنافك، وبتتغيّر قبل ما تحفظ.",
          "The preview is your real menu with your items, and it changes before you save.",
        )}
        help="design"
      >
        <Button variant="soft" className="lg:hidden" onClick={() => f(true)}>
          <SmartphoneIcon size={18} /> {tx("المعاينة", "Preview")}
        </Button>
      </PageHead>
      <TabBar
        value={r}
        tabs={[
          {
            id: "look",
            label: tx("الألوان والخط", "Colours & font"),
          },
          {
            id: "brand",
            label: tx("الشعار والغلاف", "Logo & cover"),
          },
          {
            id: "layout",
            label: tx("شكل العرض", "Layout"),
          },
          {
            id: "translation",
            label: tx("الترجمة", "Translation"),
          },
        ]}
      />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20.5rem]">
        <div className="min-w-0 space-y-5">
          {r === "look" && <LookTab value={i.value} set={m} />}
          {r === "brand" && <BrandTab value={i.value} set={m} />}
          {r === "layout" && <LayoutTab value={i.value} set={m} />}
          {r === "translation" && <TranslationEditor />}
        </div>
        <aside className="sticky top-20 hidden lg:block">
          <MenuPreview draft={i.value} />
        </aside>
      </div>
      <Sheet open={c} onClose={() => f(false)} title={tx("المعاينة", "Preview")} closeLabel={tx("إغلاق", "Close")}>
        <div className="grid place-items-center p-4">
          <MenuPreview draft={i.value} />
        </div>
      </Sheet>
      <SaveBar
        dirty={i.dirty}
        onSave={p}
        onRevert={() => {
          (i.revert(), u(null));
        }}
        error={l}
      />
    </>
  );
}

export function MenuPreview({ draft }) {
  let { db, tx } = useDash(),
    n = useRef(null),
    r = useRef(draft);
  r.current = draft;
  let o = () =>
    n.current?.contentWindow?.postMessage(
      {
        type: PREVIEW_MESSAGE,
        restaurant: r.current,
      },
      "*",
    );
  useEffect(() => {
    let l = (u) => u.source === n.current?.contentWindow && u.data?.type === PREVIEW_READY && o();
    return (addEventListener("message", l), () => removeEventListener("message", l));
  }, []);
  let i = JSON.stringify(draft);
  return (
    useEffect(o, [i]),
    (
      <div className="h-[39rem] w-[20.5rem] overflow-hidden rounded-[2.25rem] border-8 border-[#22301a] bg-bg shadow-float dark:border-line">
        <iframe
          ref={n}
          src={`/menu/${db.restaurant.slug}?preview=1`}
          title={tx("معاينة المنيو", "Menu preview")}
          className="h-[46rem] w-[23.6rem] origin-top-left rtl:origin-top-right"
          style={{
            transform: "scale(.826)",
          }}
        />
      </div>
    )
  );
}

export function ThemeColor({ label, value, onChange, problem }) {
  let [r, o] = useState(value);
  return (
    useEffect(() => o(value), [value]),
    (
      <div>
        <span className="mb-1.5 block text-sm font-medium">{label}</span>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-surface p-1.5">
          <input
            type="color"
            aria-label={label}
            value={value}
            onChange={(i) => onChange(i.target.value)}
            className="size-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
          />
          <input
            dir="ltr"
            aria-label={`${label} HEX`}
            value={r}
            maxLength={7}
            onChange={(i) => {
              (o(i.target.value), isHex(i.target.value) && onChange(i.target.value.toLowerCase()));
            }}
            onBlur={() => o(value)}
            className="num min-h-9 w-full min-w-0 bg-transparent text-sm focus:outline-none"
          />
        </div>
        {problem && <p className="mt-1 text-sm text-danger">{problem}</p>}
      </div>
    )
  );
}

export async function imagePixels(e) {
  let t = new Image();
  ((t.crossOrigin = "anonymous"), (t.src = readable(e)), await t.decode());
  let a = document.createElement("canvas");
  a.width = a.height = 72;
  let n = a.getContext("2d");
  return (n.drawImage(t, 0, 0, 72, 72), colorsFromPixels(n.getImageData(0, 0, 72, 72).data));
}

export function PresetCard({ t: e, name, on, onPick }) {
  let r = e.button ?? e.primary;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onPick}
      className={cx(
        "overflow-hidden rounded-xl border-2 text-start transition",
        on ? "border-brand" : "border-line hover:border-muted",
      )}
    >
      <span
        className="block p-2.5"
        style={{
          background: e.background,
        }}
      >
        <span
          className="block h-1.5 w-3/5 rounded-full"
          style={{
            background: e.text,
          }}
        />
        <span className="mt-2 flex items-center gap-2 rounded-lg bg-white p-1.5">
          <span className="flex-1 space-y-1">
            <span
              className="block h-1.5 w-4/5 rounded-full opacity-70"
              style={{
                background: e.text,
              }}
            />
            <span
              className="block h-1.5 w-2/5 rounded-full"
              style={{
                background: e.primary,
              }}
            />
          </span>
          <span
            className="grid size-6 place-items-center rounded-md text-sm font-bold leading-none"
            style={{
              background: r,
              color: textOn(r),
            }}
          >
            +
          </span>
        </span>
      </span>
      <span className="flex min-h-10 items-center justify-between gap-1 px-2.5 py-1 text-sm font-semibold leading-5">
        <span className="min-w-0">{name}</span>
        {on && <CheckIcon size={16} className="shrink-0 text-brand-ink" />}
      </span>
    </button>
  );
}

export function LookTab({ value, set }) {
  let { db, tx, lang, toast } = useDash(),
    i = value.theme ?? DEFAULT_THEME,
    [l, u] = useState([]);
  useEffect(() => u([]), [value.logo]);
  let c = ({ primary, button, background, text }) =>
      S({
        primary: primary,
        button: button,
        background: background,
        text: text,
      }),
    f = (E) => ["primary", "button", "background", "text"].every((z) => E[z] === i[z]),
    m = tx("قريب كتير من الخلفية", "Too close to the background"),
    p = () => {
      let E = value.theme,
        z = darkVersion(i);
      if (z === i) return toast(tx("ألوانك متناسقة وواضحة، ما بدها تعديل", "Your colours already work well together"));
      (set({
        theme: z,
      }),
        toast(tx("تعدّلت الألوان وصارت متناسقة", "Colours adjusted to fit together"), {
          undo: () =>
            set({
              theme: E,
            }),
        }));
    },
    y = db.items.find((E) => E.available) ?? db.items[0],
    S = (E) =>
      set({
        theme: {
          ...i,
          preset: undefined,
          ...E,
        },
      }),
    v = (E) =>
      set({
        theme: {
          ...i,
          ...E,
        },
      }),
    w = themeProblems(i),
    b = PRESETS.find((E) => E.presets.some((z) => z.id === i.preset)),
    [x, k] = useState(null),
    I = PRESETS.find((E) => E.id === x) ?? b ?? PRESETS[0];
  return (
    <>
      <FoldCard
        title={tx("ألوان جاهزة", "Ready themes")}
        text={tx("اختر نوع محلّك وشوف ألوانه", "Pick your kind of place to see its themes")}
        state={b?.presets.find((E) => E.id === i.preset)?.name[lang] ?? tx("ألوانك الخاصة", "Your own")}
      >
        <PlanGate feature="themePresets">
          <div role="tablist" aria-label={tx("نوع المحل", "Kind of place")} className="mb-4 flex flex-wrap gap-2">
            {PRESETS.map((E) => (
              <button
                key={E.id}
                type="button"
                role="tab"
                aria-selected={E === I}
                onClick={() => k(E.id)}
                className={cx(
                  "min-h-11 rounded-xl border px-3.5 text-sm font-semibold",
                  E === I ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                )}
              >
                {E.name[lang]}
              </button>
            ))}
          </div>
          <div
            role="radiogroup"
            aria-label={I.name[lang]}
            className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
          >
            {I.presets.map((E) => (
              <PresetCard
                key={E.id}
                t={E}
                name={E.name[lang]}
                on={i.preset === E.id}
                onPick={() =>
                  v({
                    preset: E.id,
                    primary: E.primary,
                    button: E.button,
                    background: E.background,
                    text: E.text,
                  })
                }
              />
            ))}
          </div>
        </PlanGate>
      </FoldCard>
      <Card
        title={tx("ألوانك الخاصة", "Your own colours")}
        action={
          value.theme && (
            <Button
              variant="ghost"
              className="-my-2"
              onClick={() =>
                set({
                  theme: null,
                })
              }
            >
              <RotateCcwIcon size={16} /> {tx("ألوان زيتون", "Zaytoon colours")}
            </Button>
          )
        }
      >
        <PlanGate feature="themeCustom">
          <div className="mb-5 rounded-2xl bg-surface-2 p-4">
            <Button
              variant="soft"
              className="bg-surface"
              disabled={!value.logo}
              onClick={async () => {
                let E = await imagePixels(value.logo).catch(() => []);
                if (!E.length)
                  return toast(tx("ما قدرنا نقرأ الشعار", "We couldn't read the logo"), {
                    bad: true,
                  });
                (u(E), c(E[0]));
              }}
            >
              <PipetteIcon size={17} /> {tx("استخرج الألوان من شعاري", "Take colours from my logo")}
            </Button>
            <p className="mt-2 text-sm leading-6 text-muted">
              {value.logo
                ? tx(
                    "بياخد الخلفية والنص والرئيسي والأزرار سوا، متناسقين مع بعض.",
                    "Takes background, text, main colour and buttons together, already matched.",
                  )
                : tx("ارفع شعارك أول من تبويب الشعار والغلاف", "Upload your logo first in the Logo & cover tab")}
            </p>
            {l.length > 0 && (
              <div
                role="radiogroup"
                aria-label={tx("ألوان من الشعار", "Colours from the logo")}
                className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2"
              >
                {l.map((E) => (
                  <PresetCard key={E.name.en} t={E} name={E.name[lang]} on={f(E)} onPick={() => c(E)} />
                ))}
              </div>
            )}
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-4">
            <ThemeColor
              label={tx("اللون الرئيسي", "Main colour")}
              value={i.primary}
              onChange={(E) =>
                S({
                  primary: E,
                })
              }
              problem={w.includes("primary") ? m : undefined}
            />
            <ThemeColor
              label={tx("الأزرار", "Buttons")}
              value={i.button ?? i.primary}
              onChange={(E) =>
                S({
                  button: E,
                })
              }
              problem={w.includes("button") ? m : undefined}
            />
            <ThemeColor
              label={tx("الخلفية", "Background")}
              value={i.background}
              onChange={(E) =>
                S({
                  background: E,
                })
              }
              problem={
                w.includes("background")
                  ? tx(
                      "غامقة. بطاقات الأصناف بيضا، فبدها خلفية فاتحة",
                      "Too dark. Item cards are white, so use a light background",
                    )
                  : undefined
              }
            />
            <ThemeColor
              label={tx("النص", "Text")}
              value={i.text}
              onChange={(E) =>
                S({
                  text: E,
                })
              }
              problem={
                w.includes("text")
                  ? `${tx("صعب ينقرأ. التباين", "Hard to read. Contrast")} ${contrast(i.text, i.background).toFixed(1)}، ${tx("والمطلوب 4.5", "needs 4.5")}`
                  : undefined
              }
            />
          </div>
          <div
            className={cx(
              "mt-4 flex flex-wrap items-center gap-3",
              w.length > 0 && "rounded-xl bg-alert-soft p-3 text-alert",
            )}
          >
            <Button variant={w.length ? "primary" : "soft"} onClick={p}>
              <WandSparklesIcon size={17} /> {tx("عدّل الألوان", "Fix colours")}
            </Button>
            <p className="min-w-0 flex-1 text-sm leading-6">
              {w.length
                ? tx("في ألوان ما ركبت مع بعض. ضغطة وحدة وبتتناسق.", "Some colours clash. One tap makes them fit.")
                : tx(
                    "بيحافظ على ألوانك، وبيظبط درجتها حتى يركبوا مع بعض.",
                    "Keeps your colours and tunes their shades to fit together.",
                  )}
            </p>
          </div>
        </PlanGate>
      </Card>
      <Card title={tx("شكل الأزرار", "Button shape")}>
        <PlanGate feature="themePresets">
          <Segments
            label={tx("شكل الأزرار", "Button shape")}
            value={i.corner}
            onChange={(E) =>
              v({
                corner: E,
              })
            }
            options={[
              {
                id: "sharp",
                label: tx("حاد", "Sharp"),
              },
              {
                id: "round",
                label: tx("ناعم", "Soft"),
              },
              {
                id: "pill",
                label: tx("مدوّر", "Pill"),
              },
            ]}
          />
        </PlanGate>
      </Card>
      <FoldCard
        title={tx("الخط", "Font")}
        text={tx("كل خط بيبان باسم محلّك وصنف من عندك", "Each font is shown with your own name and an item")}
        state={FONTS[i.font].name[lang]}
      >
        <PlanGate feature="themePresets">
          <div
            role="radiogroup"
            aria-label={tx("الخط", "Font")}
            className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-2"
          >
            {Object.keys(FONTS).map((E) => {
              let z = i.font === E;
              return (
                <button
                  key={E}
                  type="button"
                  role="radio"
                  aria-checked={z}
                  onClick={() =>
                    v({
                      font: E,
                    })
                  }
                  className={cx(
                    "min-w-0 rounded-xl border-2 p-3.5 text-start transition",
                    z ? "border-brand bg-brand-soft" : "border-line hover:border-muted",
                  )}
                >
                  <span className="flex items-center justify-between gap-2 text-xs text-muted">
                    <span>
                      <b className="text-ink">{FONTS[E].name[lang]}</b>
                      {" · "}
                      {FONTS[E].mood[lang]}
                    </span>
                    {z && <CheckIcon size={16} className="shrink-0 text-brand-ink" />}
                  </span>
                  <span
                    className="mt-2 block"
                    style={{
                      fontFamily: fontStack(E),
                    }}
                  >
                    <span className="block truncate text-xl font-bold leading-9">
                      {value.name[lang] || value.name.ar}
                    </span>
                    {y && (
                      <span className="flex items-baseline justify-between gap-2 leading-7">
                        <span className="truncate">{y.name[lang] || y.name.ar}</span>
                        <Money
                          v={toMinor(y.price, db.restaurant.currency)}
                          c={db.restaurant.currency}
                          lang={lang}
                          className="font-bold"
                        />
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </PlanGate>
      </FoldCard>
    </>
  );
}

export function BrandTab({ value, set }) {
  let { tx, db } = useDash();
  return (
    <>
      <Card>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,18.5rem),1fr))] gap-6">
          <ColorField
            label={tx("الشعار", "Logo")}
            value={value.logo}
            max={320}
            onChange={(r) =>
              set({
                logo: r,
              })
            }
            className="size-20 rounded-full"
            fallback={<PlaceLogo name={value.name.ar || value.name.en} className="size-full" />}
          />
          <ColorField
            label={tx("صورة الغلاف", "Cover photo")}
            value={value.cover}
            max={1200}
            onChange={(r) =>
              set({
                cover: r,
              })
            }
            className="h-20 w-36 rounded-xl"
            fallback={<Avatar color={value.theme?.primary} className="size-full" />}
          />
        </div>
      </Card>
      <Card>
        <div className="space-y-5">
          <TextPair
            label={tx("اسم المطعم", "Restaurant name")}
            value={value.name}
            onChange={(r) =>
              set({
                name: r,
              })
            }
          />
          <TextPair
            label={tx("رسالة الترحيب", "Welcome message")}
            value={value.welcome}
            onChange={(r) =>
              set({
                welcome: r,
              })
            }
          />
        </div>
      </Card>
      <Card
        title={tx("الشارات", "Badges")}
        text={tx(
          "كلمتين تلاتة عن شو بيميّزك. اختر لون جاهز أو أي لون بدك ياه.",
          "A few words on what makes you special. Pick a ready colour or any colour you like.",
        )}
      >
        <ul className="space-y-4">
          {value.badges.map((r) => {
            let o = (i) =>
              set({
                badges: value.badges.map((l) =>
                  l.id === r.id
                    ? {
                        ...l,
                        ...i,
                      }
                    : l,
                ),
              });
            return (
              <li key={r.id} className="rounded-xl bg-surface-2 p-3">
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <TextPair
                      small
                      label={tx("نص الشارة", "Badge text")}
                      value={r.text}
                      onChange={(i) =>
                        o({
                          text: i,
                        })
                      }
                    />
                  </div>
                  <IconButton
                    label={tx("احذف الشارة", "Remove badge")}
                    onClick={() =>
                      set({
                        badges: value.badges.filter((i) => i.id !== r.id),
                      })
                    }
                  >
                    <XIcon size={17} />
                  </IconButton>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {BUTTON_COLORS.map((i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={i}
                      aria-pressed={r.color === i}
                      onClick={() =>
                        o({
                          color: i,
                        })
                      }
                      className="grid size-11 place-items-center"
                    >
                      <span
                        className={cx(
                          "size-7 rounded-full ring-offset-2 ring-offset-surface-2",
                          r.color === i && "ring-2 ring-ink",
                        )}
                        style={{
                          background: i,
                        }}
                      />
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
                  <div className="w-44">
                    <ThemeColor
                      label={tx("لون على كيفك", "Your own colour")}
                      value={r.color}
                      onChange={(i) =>
                        o({
                          color: i,
                        })
                      }
                    />
                  </div>
                  <span
                    className="mb-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                    style={{
                      background: r.color,
                      color: textOn(r.color),
                    }}
                  >
                    {r.text.ar || tx("معاينة", "Preview")}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        {value.badges.length < 6 && (
          <Button
            variant="soft"
            className="mt-4"
            onClick={() =>
              set({
                badges: [
                  ...value.badges,
                  {
                    id: newId(),
                    text: {
                      ar: "",
                      en: "",
                    },
                    color: db.restaurant.theme?.primary ?? BUTTON_COLORS[0],
                  },
                ],
              })
            }
          >
            <PlusIcon size={17} /> {tx("شارة", "Badge")}
          </Button>
        )}
      </Card>
    </>
  );
}

export function LayoutTab({ value, set }) {
  let { tx, db } = useDash(),
    r = [
      {
        id: "cards",
        icon: SquareIcon,
        name: tx("طولي", "Cards"),
        text: tx("صورة كبيرة لكل صنف. الأحلى لو صورك حلوة", "A large photo per item. Best with great photos"),
      },
      {
        id: "grid",
        icon: LayoutGridIcon,
        name: tx("مربعات", "Grid"),
        text: tx("صنفين بالسطر. مناسب للمنيو الطويل", "Two per row. Good for long menus"),
      },
      {
        id: "list",
        icon: Rows3Icon,
        name: tx("قائمة", "List"),
        text: tx(
          "سطر لكل صنف وصورة صغيرة على اليسار. الأسرع",
          "One line per item with a small photo on the left. Fastest",
        ),
      },
    ];
  return (
    <Card title={tx("الشكل اللي بيفتح عليه الزبون", "The layout customers see first")}>
      <div
        role="radiogroup"
        aria-label={tx("شكل العرض", "Layout")}
        className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2"
      >
        {r.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={value.layout === o.id}
            onClick={() =>
              set({
                layout: o.id,
              })
            }
            className={cx(
              "flex items-center gap-4 rounded-xl border-2 p-4 text-start",
              value.layout === o.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
            )}
          >
            <o.icon size={26} className="shrink-0 text-brand-ink" />
            <span>
              <span className="block font-bold">{o.name}</span>
              <span className="mt-0.5 block text-sm leading-6 text-muted">{o.text}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-4 border-t border-line pt-2">
        <SwitchRow
          checked={value.allowLayoutSwitch && planHas(db.restaurant.plan, "menuLayouts")}
          disabled={!planHas(db.restaurant.plan, "menuLayouts")}
          onChange={(o) =>
            set({
              allowLayoutSwitch: o,
            })
          }
          label={tx("اسمح للزبون يبدّل الشكل", "Let customers switch")}
          hint={
            planHas(db.restaurant.plan, "menuLayouts")
              ? tx("اختياره بينحفظ بجواله", "Their choice is remembered on their phone")
              : tx("متوفرة من الباقة البرونزية", "Available from the Bronze plan")
          }
        />
      </div>
    </Card>
  );
}

export function TranslationEditor() {
  let { db, tx, toast } = useDash(),
    [n, r] = useState(null),
    o = {
      restaurant: tx("المطعم", "Restaurant"),
      badges: tx("الشارات", "Badges"),
      categories: tx("الأقسام", "Categories"),
      items: tx("أسماء الأصناف", "Item names"),
      desc: tx("الأوصاف", "Descriptions"),
      options: tx("الخيارات والإضافات", "Options & extras"),
    },
    i = menuLanguages(db.restaurant).map((c) => ({
      l: c,
      ...translationProgress(db, c),
    })),
    l = n ?? i.find((c) => c.missing)?.l ?? i.at(-1).l,
    u = missingTexts(db, l);
  return (
    <>
      <Card title={tx("ترجمة تلقائية", "Automatic translation")}>
        <PlanGate feature="aiTools">
          <TranslationTab />
        </PlanGate>
      </Card>
      <Card
        title={tx("اكتمال كل لغة", "Completion per language")}
        text={tx(
          "كلمات الواجهة (السلة، التوصيل...) مترجمة جاهزة. هون نصوصك إنت.",
          "Interface words are already translated. These are your own texts.",
        )}
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {i.map((c) => (
            <button
              key={c.l}
              type="button"
              aria-pressed={l === c.l}
              onClick={() => r(c.l)}
              className={cx(
                "block w-full rounded-xl border p-3 text-start",
                l === c.l ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
              )}
            >
              <span className="block truncate text-sm font-semibold">{languageOf(c.l).native}</span>
              <span className="num block text-xs leading-5 text-muted">
                {c.missing
                  ? `${c.percent}% · ${tx(`ناقص ${c.missing}`, `${c.missing} missing`)}`
                  : tx("كاملة", "Complete")}
              </span>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-2">
                <span
                  className="block h-full rounded-full bg-brand"
                  style={{
                    width: `${c.percent}%`,
                  }}
                />
              </span>
            </button>
          ))}
        </div>
        <Link
          href="/dashboard/settings?tab=menu"
          className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink"
        >
          {tx("ضيف لغات أو شيل", "Add or remove languages")}
        </Link>
      </Card>
      <Card
        title={`${tx("النصوص الناقصة", "Missing texts")}: ${languageOf(l).native}`}
        text={
          u.length
            ? tx(
                "اكتب الترجمة واضغط Enter. لحين ما تكمّلها، الزبون بيشوفها بالإنجليزي أو العربي.",
                "Type and press Enter. Until then customers see it in English or Arabic.",
              )
            : undefined
        }
      >
        {u.length ? (
          <ul className="space-y-3">
            {u.map((c) => (
              <TranslationRow
                key={l + c.path.join()}
                item={c}
                group={o[c.group]}
                target={l}
                onSave={(f) => {
                  (staffActions.translate(c.path, l, f), toast(tx("انحفظت الترجمة", "Translation saved")));
                }}
              />
            ))}
          </ul>
        ) : (
          <p className="flex items-center gap-2 text-sm font-medium text-brand-ink">
            <CheckIcon size={18} /> {tx("كل نصوصك مترجمة", "Everything is translated")}
          </p>
        )}
      </Card>
    </>
  );
}

export function TranslationRow({ item, group, target, onSave }) {
  let { tx } = useDash(),
    [o, i] = useState(""),
    l = target !== "ar" && item.text.ar.trim() ? "ar" : "en",
    { native, html } = languageOf(target);
  return (
    <li>
      <form
        className="grid items-center gap-2 sm:grid-cols-2"
        onSubmit={(f) => {
          (f.preventDefault(), o.trim() && onSave(o));
        }}
      >
        <p className="text-sm">
          <span className="block text-xs text-muted">{[group, item.where].filter(Boolean).join(" · ")}</span>
          <span lang={l} className="font-semibold">
            {item.text[l]}
          </span>
        </p>
        <div className="flex gap-2">
          <input
            lang={html ?? target}
            dir={isRtl(target) ? "rtl" : "ltr"}
            aria-label={`${tx("ترجمة", "Translate")} ${item.text[l]}`}
            value={o}
            onChange={(f) => i(f.target.value)}
            placeholder={native}
            className="min-h-11 w-full min-w-0 rounded-xl border border-line bg-surface px-3 text-sm focus:border-brand focus:outline-none"
          />
          <Button type="submit" variant="soft" disabled={!o.trim()}>
            {tx("حفظ", "Save")}
          </Button>
        </div>
      </form>
    </li>
  );
}
