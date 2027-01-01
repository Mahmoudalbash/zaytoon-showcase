"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { Card, PageHead, SaveBar, SwitchRow, saveErrors, shrinkPhoto, useDash, useDraft } from "./kit";
import { APP_COLORS, APP_NAME_MAX, APP_SHORT_MAX } from "../lib/menuApp";
import { brandName } from "../lib/branches";
import { appVisits, drawAppIcon } from "./AppPage";
import { staffActions } from "../data/hooks";
import { Button, cx, inputClass } from "../ui/basics";
import { RefreshCwIcon, UploadIcon } from "../ui/icons";
import { ThemeColor } from "./MenuDesignPage";
import { AppDesigner } from "./AppDesigner";

export function BillingTab() {
  let { db, tx, now, lang, toast } = useDash(),
    o = db.restaurant,
    i = o.app,
    l = [...new Set([o.theme?.primary?.toLowerCase(), ...APP_COLORS].filter((P) => P !== undefined))],
    u = brandName(o),
    c = i
      ? {
          on: i.on,
          name: i.name,
          photo: i.photo,
          zoom: i.zoom,
          bg: i.bg,
          when: i.when,
        }
      : {
          on: false,
          name: [...(u.ar || u.en)].slice(0, APP_NAME_MAX).join(""),
          photo: null,
          zoom: 100,
          bg: l[0],
          when: "browse",
        },
    { value, dirty, set, revert } = useDraft(c),
    [S, v] = useState(null),
    [w, b] = useState(null),
    [x, k] = useState(""),
    [I, E] = useState("set"),
    z = useRef(null),
    C = (P) => {
      (set(P), v(null));
    },
    { photo, zoom, bg } = value,
    B = photo || o.logo ? "" : [...value.name.trim()][0];
  useEffect(() => {
    let P = true;
    return (
      drawAppIcon(value, o.logo).then(
        (se) => P && k(se),
        () => P && b(tx("ما قدرنا نفتح الصورة. جرّب صورة تانية", "We couldn't open this image. Try another one")),
      ),
      () => {
        P = false;
      }
    );
  }, [photo, zoom, bg, B, o.logo]);
  let M = [...value.name.trim()].length,
    R = async () => {
      if (!M) return v(tx("اكتب اسم التطبيق", "Enter the app name"));
      let P;
      try {
        P = await drawAppIcon(value, o.logo);
      } catch {
        return v(saveErrors(tx, "photo"));
      }
      let se = staffActions.updateRestaurant({
        app: {
          ...value,
          name: value.name.trim(),
          icon: P,
          from: value.photo ? "" : (o.logo ?? ""),
        },
      });
      if (!se.ok) return v(saveErrors(tx, se.error));
      (revert(),
        toast(
          value.on
            ? tx("انحفظ، والزباين فيهم يحمّلوا المنيو", "Saved. Customers can now get your menu")
            : tx("انحفظ. الرسالة مطفية", "Saved. The message is off"),
        ));
    },
    V = async (P) => {
      if (P) {
        if ((b(null), !/^image\/(png|jpeg|webp)$/.test(P.type)))
          return b(tx("الملف لازم يكون صورة PNG أو JPG أو WebP", "The file must be a PNG, JPG or WebP image"));
        if (P.size > 5e6)
          return b(
            tx("الصورة أكبر من 5 ميغا. صغّرها وجرّب مرة تانية", "The image is over 5 MB. Make it smaller and try again"),
          );
        try {
          let se = await createImageBitmap(P);
          if (Math.min(se.width, se.height) < 192)
            return b(
              tx(
                "الصورة صغيرة وبتطلع مغبّشة. اختار صورة 512 × 512 أو أكبر",
                "The image is too small and will look blurry. Choose 512 × 512 or larger",
              ),
            );
          C({
            photo: await shrinkPhoto(P, 1024),
            zoom: 100,
          });
        } catch {
          b(tx("ما قدرنا نفتح الصورة. جرّب صورة تانية", "We couldn't open this image. Try another one"));
        }
      }
    },
    Q = !!i && !i.photo && !value.photo && i.from !== (o.logo ?? ""),
    K = appVisits(db, now),
    q = [
      {
        id: "browse",
        title: tx("بعد ما يتصفّح شوي", "After browsing a little"),
        text: tx("بعد 30 ثانية. هاد اللي مننصح فيه", "After 30 seconds. This is what we suggest"),
      },
      {
        id: "open",
        title: tx("أول ما يفتح المنيو", "As soon as the menu opens"),
        text: tx("أسرع، بس ممكن يسكّرها قبل ما يشوف الأكل", "Faster, but they may close it before seeing the food"),
      },
      {
        id: "order",
        title: tx("بعد ما يبعت طلبه", "After placing an order"),
        text: tx("زبون جرّبك، وأقرب إنه يرجع", "They've tried you and are likelier to come back"),
      },
    ];
  return (
    <>
      <PageHead
        title={tx("تطبيق المنيو", "Menu app")}
        text={tx(
          "زبونك بيحط منيو محلّك على شاشة جواله، وبيفتحه بضغطة.",
          "Customers put your menu on their home screen and open it in one tap.",
        )}
        help="app"
      />
      <div
        role="radiogroup"
        aria-label={tx("شو بدك تشوف", "What to show")}
        className="mb-4 grid grid-cols-2 rounded-2xl bg-surface-2 p-1 lg:hidden"
      >
        {[
          ["set", tx("الإعدادات", "Settings")],
          ["phone", tx("جوال الزبون", "Customer's phone")],
        ].map(([P, se]) => (
          <button
            key={P}
            type="button"
            role="radio"
            aria-checked={I === P}
            onClick={() => E(P)}
            className={cx(
              "min-h-11 rounded-xl text-sm font-semibold",
              I === P ? "bg-surface shadow-card" : "text-muted",
            )}
          >
            {se}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_20.5rem]">
        <div className={cx("min-w-0 space-y-4", I === "phone" && "max-lg:hidden")}>
          <Card>
            <SwitchRow
              checked={value.on}
              onChange={(P) =>
                C({
                  on: P,
                })
              }
              label={<b>{tx("خلّي الزباين يحمّلوا المنيو", "Let customers get your menu")}</b>}
              hint={tx(
                "بتطلع للزبون رسالة صغيرة، وهو بيقرر.",
                "Customers see a small message and decide for themselves.",
              )}
            />
          </Card>
          <Card
            title={tx("صورة التطبيق", "App picture")}
            text={tx("مربعة، 512 × 512 أو أكبر. PNG أو JPG أو WebP.", "Square, 512 × 512 or larger. PNG, JPG or WebP.")}
          >
            <div className="flex gap-6">
              {[
                ["22%", tx("آيفون", "iPhone")],
                ["50%", tx("أندرويد", "Android")],
              ].map(([P, se]) => (
                <figure key={se} className="text-center text-sm text-muted">
                  {x ? (
                    <img
                      src={x}
                      alt={se}
                      className="mb-1.5 size-21 shadow-card"
                      style={{
                        borderRadius: P,
                      }}
                    />
                  ) : (
                    <span
                      className="skeleton mb-1.5 block size-21"
                      style={{
                        borderRadius: P,
                      }}
                    />
                  )}
                  {se}
                </figure>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="soft" onClick={() => z.current?.click()}>
                <UploadIcon size={18} /> {tx("ارفع صورة", "Upload a picture")}
              </Button>
              {value.photo && (
                <Button
                  variant="outline"
                  onClick={() => {
                    (b(null),
                      C({
                        photo: null,
                        zoom: 100,
                      }));
                  }}
                >
                  {tx("رجّع شعار المحل", "Use my logo")}
                </Button>
              )}
              <input
                ref={z}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                data-app-file
                onChange={(P) => {
                  let se = P.target.files?.[0];
                  (V(se), (P.target.value = ""));
                }}
              />
            </div>
            {w && (
              <p role="alert" className="mt-2 text-sm font-medium text-danger">
                {w}
              </p>
            )}
            {Q && (
              <p className="mt-3 flex flex-wrap items-center gap-x-3 rounded-xl bg-alert-soft px-3.5 py-1.5 text-sm font-semibold text-alert">
                {tx("شعارك تغيّر، والأيقونة لسا على القديم", "Your logo changed, but the icon still shows the old one")}
                <button type="button" onClick={R} className="inline-flex min-h-11 items-center gap-1.5 underline">
                  <RefreshCwIcon size={16} /> {tx("حدّث الأيقونة", "Update icon")}
                </button>
              </p>
            )}
            {(value.photo || o.logo) && (
              <label className="mt-4 block text-sm font-medium">
                {tx("حجم الصورة جوّا الأيقونة", "Picture size inside the icon")}
                <input
                  type="range"
                  min={60}
                  max={180}
                  value={value.zoom}
                  onChange={(P) =>
                    C({
                      zoom: Number(P.target.value),
                    })
                  }
                  className="mt-1 h-11 w-full accent-[var(--brand)]"
                />
              </label>
            )}
            <p id="app-bg" className="mb-2 mt-3 text-sm font-medium">
              {tx("لون الخلفية", "Background colour")}
            </p>
            <div role="radiogroup" aria-labelledby="app-bg" className="flex flex-wrap gap-2.5">
              {l.map((P) => (
                <button
                  key={P}
                  type="button"
                  role="radio"
                  aria-checked={value.bg === P}
                  aria-label={P}
                  onClick={() =>
                    C({
                      bg: P,
                    })
                  }
                  className={cx(
                    "size-11 rounded-xl border border-line",
                    value.bg === P && "outline-3 outline-offset-2 outline-brand",
                  )}
                  style={{
                    background: P,
                  }}
                />
              ))}
            </div>
            <div className="mt-4 max-w-64">
              <ThemeColor
                label={tx("أو اختر لونك الخاص", "Or pick your own colour")}
                value={value.bg}
                onChange={(P) =>
                  C({
                    bg: P,
                  })
                }
              />
            </div>
            {i?.on && (
              <p className="mt-4 text-sm leading-6 text-muted">
                {tx(
                  "إذا غيّرت الصورة أو الاسم، اللي حمّله قبل على الآيفون بتضل عنده الأيقونة القديمة.",
                  "If you change the picture or name, iPhones that already have it keep the old icon.",
                )}
              </p>
            )}
          </Card>
          <Card title={tx("اسم التطبيق", "App name")}>
            <input
              value={value.name}
              maxLength={APP_NAME_MAX}
              aria-label={tx("اسم التطبيق", "App name")}
              aria-invalid={!M}
              autoComplete="off"
              onChange={(P) =>
                C({
                  name: P.target.value,
                })
              }
              className={inputClass}
            />
            <p className="mt-1.5 flex justify-between gap-3 text-sm text-muted">
              {M ? (
                <span>
                  {M > APP_SHORT_MAX
                    ? tx("طويل شوي، والجوال ممكن يقصّه تحت الأيقونة", "A bit long. Phones may cut it under the icon")
                    : tx("بيبيّن كامل تحت الأيقونة", "It fits fully under the icon")}
                </span>
              ) : (
                <span role="alert" className="text-danger">
                  {tx("اكتب اسم التطبيق", "Enter the app name")}
                </span>
              )}
              <span dir="ltr" className="num">
                {M}
                {" / "}
                {APP_NAME_MAX}
              </span>
            </p>
          </Card>
          <Card title={tx("إيمتى بتطلع الرسالة؟", "When does the message show?")}>
            <div
              role="radiogroup"
              aria-label={tx("إيمتى بتطلع الرسالة؟", "When does the message show?")}
              className="space-y-2.5"
            >
              {q.map((P) => (
                <button
                  key={P.id}
                  type="button"
                  role="radio"
                  aria-checked={value.when === P.id}
                  onClick={() =>
                    C({
                      when: P.id,
                    })
                  }
                  className={cx(
                    "flex min-h-15 w-full items-center gap-3 rounded-2xl border px-4 py-2.5 text-start",
                    value.when === P.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2",
                  )}
                >
                  <span
                    className={cx(
                      "size-5 shrink-0 rounded-full",
                      value.when === P.id ? "border-[6px] border-brand" : "border-2 border-muted",
                    )}
                  />
                  <span>
                    <b className="block">{P.title}</b>
                    <span className="block text-sm leading-6 text-muted">{P.text}</span>
                  </span>
                </button>
              ))}
            </div>
          </Card>
          <Card
            title={tx("هالشهر", "This month")}
            text={tx(
              "الجوال بينعدّ مرة وحدة، أول ما يفتح من الأيقونة.",
              "Each phone counts once, the first time it opens from the icon.",
            )}
          >
            <dl className="grid grid-cols-3 gap-3">
              {[
                [K.phones, tx("جوال فتح من الأيقونة", "phones opened it")],
                [K.views, tx("زيارة منها", "visits from it")],
                [K.orders, tx("طلب منها", "orders from it")],
              ].map(([P, se]) => (
                <div key={se} className="flex flex-col-reverse">
                  <dt className="text-sm leading-6 text-muted">{se}</dt>
                  <dd className="num text-2xl font-bold">{P}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
        <aside className={cx("lg:sticky lg:top-20", I === "set" && "max-lg:hidden")}>
          <AppDesigner key={`${value.on}${value.when}${I}`} app={value} icon={x} db={db} lang={lang} tx={tx} />
        </aside>
      </div>
      <SaveBar
        dirty={dirty}
        onSave={() => {
          R();
        }}
        onRevert={() => {
          (revert(), v(null), b(null));
        }}
        error={S}
      />
    </>
  );
}
