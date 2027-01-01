"use client";
import { Fragment, useState } from "react";
import { Card, PageHead, PlanGate, useDash } from "./kit";
import { useBranchParam, useMenuUrl } from "./links";
import { CheckIcon, CopyIcon, DownloadIcon, ExternalLinkIcon, PrinterIcon, Share2Icon } from "../ui/icons";
import { whatsappLink } from "../ui/WhatsApp";
import { QrCode, drawQr } from "../ui/QrCode";
import { Button, cx } from "../ui/basics";
import { staffActions } from "../data/hooks";
import { DomainCard } from "./DomainCard";
import { PlaceLogo } from "../ui/Logo";

export const LINK_PLACES = [
  {
    id: "instagram",
    ar: "انستغرام",
    en: "Instagram",
    tipAr: "حطّه بالبايو أو بملصق الرابط بالستوري",
    tipEn: "Put it in your bio or a story link sticker",
    color: "#c13584",
  },
  {
    id: "tiktok",
    ar: "تيك توك",
    en: "TikTok",
    tipAr: "حطّه برابط البروفايل",
    tipEn: "Put it in your profile link",
    color: "#111111",
  },
  {
    id: "snapchat",
    ar: "سناب شات",
    en: "Snapchat",
    tipAr: "أضفه كمرفق مع السناب",
    tipEn: "Attach it to a snap",
    color: "#b8a200",
  },
  {
    id: "facebook",
    ar: "فيسبوك",
    en: "Facebook",
    tipAr: "حطّه بزر الصفحة أو بمنشور",
    tipEn: "Use it as the page button or in a post",
    color: "#1877f2",
  },
  {
    id: "whatsapp",
    ar: "واتساب",
    en: "WhatsApp",
    tipAr: "حطّه برسالة الترحيب أو بالحالة",
    tipEn: "Use it in your greeting or status",
    color: "#128c4a",
  },
  {
    id: "google",
    ar: "خرائط جوجل",
    en: "Google Maps",
    tipAr: "حطّه بخانة رابط المنيو بملفك التجاري",
    tipEn: "Add it as the menu link in your profile",
    color: "#c5221f",
  },
];

export function QrPage() {
  let { db, lang, tx, toast } = useDash(),
    r = db.restaurant,
    o = useMenuUrl(),
    i = useBranchParam(),
    [l, u] = useState(1),
    [c, f] = useState(null),
    m = `${o}?src=qr`,
    p = (x) => `${o}?${i}table=${x}&src=qr`,
    y = r.name[lang] || r.name.ar || r.name.en,
    S = Array.from(
      {
        length: r.tables,
      },
      (x, k) => k + 1,
    );
  if (!o) return null;
  let v = tx(`شوف منيو ${y} واطلب من جوالك:`, `See the ${y} menu and order from your phone:`),
    w = async (x, k) => {
      try {
        (await navigator.clipboard.writeText(k), f(x), setTimeout(() => f(null), 1800));
      } catch {
        toast(tx("ما قدرنا ننسخ. حدّد الرابط وانسخه بإيدك", "Couldn't copy. Select the link and copy it"), {
          bad: true,
        });
      }
    },
    b = async () => {
      if (!navigator.share) return w("main", o);
      await navigator
        .share({
          title: y,
          text: v,
          url: o,
        })
        .catch(() => {});
    };
  return (
    <>
      <div className="print:hidden">
        <PageHead
          title={tx("الرابط ورمز QR", "Link & QR code")}
          text={tx(
            "انشر رابط محلّك، أو خلّي الزبون يمسح الرمز.",
            "Share your menu link, or let customers scan the code.",
          )}
          help="qr"
        />
        <section className="relative mb-5 overflow-hidden rounded-3xl bg-deep p-5 text-white sm:p-7">
          <h2 className="text-lg font-bold">{tx("رابط المنيو", "Your menu link")}</h2>
          <div className="mt-3 flex flex-wrap items-stretch gap-2">
            <p
              dir="ltr"
              className="flex min-h-13 min-w-0 flex-1 basis-64 items-center overflow-x-auto whitespace-nowrap rounded-xl bg-white px-4 text-lg font-bold text-[#1f3513]"
            >
              {o.replace(/^https?:\/\//, "")}
            </p>
            <button
              type="button"
              onClick={() => w("main", o)}
              className="inline-flex min-h-13 items-center gap-2 rounded-xl bg-lime px-6 font-bold text-on-lime transition hover:bg-lime-hover active:scale-[.98]"
            >
              {c === "main" ? <CheckIcon size={20} /> : <CopyIcon size={20} />}{" "}
              {c === "main" ? tx("انتسخ", "Copied") : tx("انسخ الرابط", "Copy link")}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
            <button
              type="button"
              onClick={b}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/12 px-4 hover:bg-white/20"
            >
              <Share2Icon size={17} /> {tx("شارك", "Share")}
            </button>
            <a
              href={whatsappLink(
                "",
                `${v}
${o}?src=whatsapp`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/12 px-4 hover:bg-white/20"
            >
              {tx("ابعته بالواتساب", "Send on WhatsApp")}
            </a>
            <a
              href={o}
              target="_blank"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/12 px-4 hover:bg-white/20"
            >
              <ExternalLinkIcon size={17} /> {tx("افتحه", "Open it")}
            </a>
          </div>
          {i && (
            <p className="mt-4 text-sm leading-6 text-white/80">
              {tx(
                "نفس الرابط والرمز لكل فروعك، والزبون بيختار فرعه أول ما يفتح. رموز الطاولات بس بتخص هالفرع.",
                "The same link and code for all your branches. Customers pick theirs when they open it. Only table codes belong to this branch.",
              )}
            </p>
          )}
          {/localhost|127\.0\.0\.1/.test(o) && (
            <p className="mt-4 text-sm leading-6 text-white/80">
              {tx(
                "هلق الموقع شغّال على جهازك بس. لما ينرفع على zaytoon.site، الرابط والرمز بيفتحوا من أي جوال.",
                "The site is running on your computer only for now. Once it's on zaytoon.site, the link and code open on any phone.",
              )}
            </p>
          )}
        </section>
        <div className="mb-5 grid items-start gap-5 lg:grid-cols-2">
          <Card
            title={tx("رمز المنيو", "Menu QR code")}
            text={tx(
              "للباب والكيس والكرت. بيفتح المنيو، والزبون بيختار كيف بده يطلب.",
              "For the door, bags and cards. It opens the menu and the customer picks how to order.",
            )}
          >
            <div className="flex flex-col items-center gap-4">
              <QrCode
                text={m}
                label={tx("رمز المنيو العام", "General menu code")}
                className="w-56 rounded-2xl border border-line"
              />
              <Button
                onClick={() => {
                  (drawQr(`qr-${r.slug}`, m, y, tx("امسح وشوف المنيو", "Scan for the menu")),
                    staffActions.markQrDownloaded());
                }}
              >
                <DownloadIcon size={18} /> {tx("نزّل الرمز", "Download code")}
              </Button>
            </div>
          </Card>
          <Card
            title={tx("رمز لكل طاولة", "A code for each table")}
            text={tx(
              `عندك ${r.tables} طاولة. كل رمز بيعرف رقم طاولته لحاله.`,
              `You have ${r.tables} tables. Each code already knows its number.`,
            )}
          >
            <PlanGate feature="tableQr">
              <div className="flex flex-col items-center gap-4">
                <QrCode
                  text={p(l)}
                  label={`${tx("رمز طاولة", "Code for table")} ${l}`}
                  className="w-56 rounded-2xl border border-line"
                />
                <div
                  role="radiogroup"
                  aria-label={tx("اختر الطاولة", "Choose a table")}
                  className="flex max-h-40 flex-wrap justify-center gap-1.5 overflow-y-auto"
                >
                  {S.map((x) => (
                    <button
                      key={x}
                      type="button"
                      role="radio"
                      aria-checked={l === x}
                      onClick={() => u(x)}
                      className={cx(
                        "num size-11 rounded-xl border text-sm font-bold",
                        l === x ? "border-brand bg-brand-soft text-brand-ink" : "border-line hover:bg-surface-2",
                      )}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    onClick={() => {
                      (drawQr(`qr-table-${l}`, p(l), y, `${tx("طاولة", "Table")} ${l}`),
                        staffActions.markQrDownloaded());
                    }}
                  >
                    <DownloadIcon size={18} /> {tx(`نزّل طاولة ${l}`, `Download table ${l}`)}
                  </Button>
                  <Button
                    variant="soft"
                    onClick={() => {
                      (staffActions.markQrDownloaded(), print());
                    }}
                  >
                    <PrinterIcon size={18} /> {tx("اطبع كل الطاولات", "Print all tables")}
                  </Button>
                </div>
              </div>
            </PlanGate>
          </Card>
        </div>
        <Card
          className="mb-5"
          title={tx("رابط لكل منصة", "A link for each platform")}
          text={tx(
            "انسخ رابط المنصة اللي بدك تنشر عليها، وبتعرف من الإحصائيات كم زبون جابت.",
            "Copy the link for where you're posting, and statistics will show how many customers it brought.",
          )}
        >
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {LINK_PLACES.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => w(x.id, `${o}?src=${x.id}`)}
                  className={cx(
                    "flex min-h-18 w-full items-center gap-3 rounded-2xl border p-3 text-start transition",
                    c === x.id ? "border-brand bg-brand-soft" : "border-line hover:border-muted",
                  )}
                >
                  <span
                    className="grid size-11 shrink-0 place-items-center rounded-xl font-bold text-white"
                    style={{
                      background: x.color,
                    }}
                  >
                    {x.en[0]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{lang === "ar" ? x.ar : x.en}</span>
                    <span className="block text-xs leading-5 text-muted">{lang === "ar" ? x.tipAr : x.tipEn}</span>
                  </span>
                  {c === x.id ? (
                    <CheckIcon size={19} className="text-brand-ink" />
                  ) : (
                    <CopyIcon size={18} className="text-muted" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </Card>
        <DomainCard />
      </div>
      <div className="hidden grid-cols-2 gap-6 bg-white p-6 text-black print:grid" aria-hidden>
        {S.map((x) => (
          <div
            key={x}
            className="flex h-[46vh] break-inside-avoid flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-neutral-300 p-4 text-center"
          >
            <PlaceLogo photo={r.logo} name={y} className="size-12 rounded-full" />
            <p className="text-lg font-bold">{y}</p>
            <QrCode text={p(x)} label="" className="h-[24vh]" />
            <p className="text-3xl font-bold">
              {tx("طاولة", "Table")} {x}
            </p>
            <p className="text-sm">{tx("امسح الرمز واطلب من مكانك", "Scan to order from your seat")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
