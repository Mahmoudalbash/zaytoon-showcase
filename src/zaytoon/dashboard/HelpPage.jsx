"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, PageHead, PlanTag, useDash } from "./kit";
import { HELP_TOPICS } from "./helpTopics";
import { paymentOpen } from "../lib/payment";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  ChevronDownIcon,
  CircleQuestionMarkIcon,
  MailIcon,
  MessageCircleIcon,
  SearchIcon,
  TrendingUpIcon,
} from "../ui/icons";
import { planHas } from "../lib/plans";
import { Button, EmptyState, cx, inputClass } from "../ui/basics";
import { FoodArt } from "../ui/foodArt";
import { WhatsAppSheet, ZAYTOON } from "../ui/WhatsApp";

export const helpWords = (e) =>
  e
    .toLowerCase()
    .replace(/[\u064b-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

export const POPULAR_HELP = ["items", "hours", "qr", "orders", "cashiers"];

export function HelpPage() {
  let { db, lang, tx } = useDash(),
    n = useSearchParams().get("a"),
    [r, o] = useState(n),
    [i, l] = useState(null),
    [u, c] = useState(""),
    [f, m] = useState(false),
    [p, y] = useState(""),
    S = useRef(null);
  useEffect(() => {
    n &&
      (o(n),
      l(null),
      c(""),
      requestAnimationFrame(() =>
        S.current?.scrollIntoView({
          block: "center",
        }),
      ));
  }, [n]);
  let v = db.restaurant,
    w = helpWords(u.trim()).split(/\s+/).filter(Boolean),
    b = (T) => {
      let A = helpWords(
        [T.title.ar, T.title.en, T.intro.ar, T.intro.en, T.words, ...T.steps.flatMap((B) => [B.ar, B.en])].join(" "),
      );
      return w.every((B) => A.includes(B));
    },
    x = !w.length && !i && !n,
    k = HELP_TOPICS.filter((T) => (T.id !== "payment" || paymentOpen(db)) && b(T) && (w.length > 0 || !i || T.group === i) && (!x || POPULAR_HELP.includes(T.id))),
    I = [
      {
        id: "sell",
        icon: TrendingUpIcon,
        label: tx("زيد مبيعاتك", "Sell more"),
        text: tx("خطوات بترفع عدد الطلبات وقيمة كل طلب", "Steps that bring more orders and raise each one"),
      },
      {
        id: "use",
        icon: BookOpenIcon,
        label: tx("دليل اللوحة", "Using the dashboard"),
        text: tx("كيف تعمل كل شي بزيتون", "How to do everything in Zaytoon"),
      },
      {
        id: "faq",
        icon: CircleQuestionMarkIcon,
        label: tx("أسئلة سريعة", "Quick questions"),
        text: tx("أجوبة قصيرة", "Short answers"),
      },
      {
        id: "email",
        icon: MailIcon,
        label: tx("التسويق بالبريد", "Email marketing"),
        text: tx("لمين عنده إيميلات زباينه", "If you have your customers' emails"),
      },
    ],
    E = HELP_TOPICS.find((T) => T.id === r),
    z = [
      tx("مرحباً، محتاج مساعدة بزيتون.", "Hello, I need help with Zaytoon."),
      `${tx("المطعم", "Restaurant")}: ${v.name[lang] || v.name.ar} (${v.slug})`,
      E && `${tx("الموضوع", "Topic")}: ${E.title[lang]}`,
      p.trim() && `${tx("المشكلة", "Issue")}: ${p.trim()}`,
    ].filter(Boolean).join(`
`),
    C = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon,
    O = (T) => {
      let A = r === T.id,
        B = T.feature && !planHas(v.plan, T.feature);
      return (
        <li key={T.id} ref={T.id === n ? S : undefined}>
          <button
            type="button"
            aria-expanded={A}
            aria-controls={`help-${T.id}`}
            onClick={() => o(A ? null : T.id)}
            className={cx(
              "flex min-h-14 w-full items-center gap-3 px-4 py-3 text-start transition sm:px-5",
              A ? "text-brand-ink" : "hover:bg-surface-2",
            )}
          >
            <span className="min-w-0 flex-1 font-semibold leading-7">{T.title[lang]}</span>
            {B && <PlanTag feature={T.feature} />}
            <ChevronDownIcon size={20} className={cx("shrink-0 text-muted transition", A && "rotate-180")} />
          </button>
          {A && (
            <div id={`help-${T.id}`} className="animate-[rise_.2s_ease-out] px-4 pb-5 sm:px-5">
              <p className="max-w-prose leading-7 text-muted">{T.intro[lang]}</p>
              {T.steps.length > 0 && (
                <ol className="mt-4 max-w-prose space-y-3">
                  {T.steps.map((M, R) => (
                    <li key={R} className="flex gap-3">
                      <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-ink">
                        {R + 1}
                      </span>
                      <p className="min-w-0 leading-7">{M[lang]}</p>
                    </li>
                  ))}
                </ol>
              )}
              {T.href && (
                <Link
                  href={T.href}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink"
                >
                  {tx("افتح الصفحة", "Open the page")} <C size={16} />
                </Link>
              )}
            </div>
          )}
        </li>
      );
    };
  return (
    <>
      <PageHead
        title={tx("المساعدة", "Help")}
        text={tx("اضغط على السؤال، وجوابه بيطلع تحته.", "Tap a question and its answer opens below.")}
      />
      <div className="max-w-3xl">
        <label className="relative block">
          <SearchIcon size={19} className="absolute start-4 top-4 text-muted" />
          <input
            type="search"
            value={u}
            onChange={(T) => c(T.target.value)}
            placeholder={tx("دوّر: كوبون، ساعات، طاولة...", "Search: coupon, hours, table...")}
            aria-label={tx("بحث بالمساعدة", "Search help")}
            className={cx(inputClass, "min-h-13 ps-11")}
          />
        </label>
        {!w.length && (
          <div
            role="group"
            aria-label={tx("المواضيع", "Topics")}
            className="mb-6 mt-4 grid grid-cols-2 gap-2.5 sm:gap-3"
          >
            {I.map((T) => (
              <button
                key={T.id}
                type="button"
                aria-pressed={i === T.id}
                onClick={() => l(i === T.id ? null : T.id)}
                className={cx(
                  "flex min-h-20 items-center gap-3 rounded-2xl border p-3.5 text-start transition sm:p-4",
                  i === T.id ? "border-brand bg-brand-soft" : "border-line bg-surface hover:border-brand/50",
                )}
              >
                <span
                  className={cx(
                    "grid size-11 shrink-0 place-items-center rounded-xl max-sm:size-9",
                    i === T.id ? "bg-brand text-on-brand" : "bg-brand-soft text-brand-ink",
                  )}
                >
                  <T.icon size={21} />
                </span>
                <span className="min-w-0">
                  <span className="block font-bold leading-6">{T.label}</span>
                  <span className="num block text-sm text-muted">
                    {tx(
                      `${HELP_TOPICS.filter((A) => A.group === T.id).length} أجوبة`,
                      `${HELP_TOPICS.filter((A) => A.group === T.id).length} answers`,
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
        {!k.length && (
          <EmptyState
            art={<FoodArt kind="soup" className="size-28 rounded-full" />}
            title={tx("ما لقينا جواب عن هالموضوع", "No answer about that")}
            text={tx("جرّب كلمة تانية، أو تواصل مع الدعم", "Try another word, or contact support")}
          />
        )}
        <div className="mt-6 space-y-8">
          {x && (
            <section>
              <h2 className="mb-3 text-lg font-bold">{tx("ابدأ من هون", "Start here")}</h2>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {k.map(O)}
              </ul>
            </section>
          )}
          {!x &&
            I.map((T) => {
              let A = k.filter((B) => B.group === T.id);
              return (
                A.length > 0 && (
                  <section key={T.id}>
                    <h2 className="flex items-center gap-2.5 text-lg font-bold">
                      <T.icon size={21} className="text-brand-ink" />
                      {T.label}
                    </h2>
                    <p className="mb-3 text-sm leading-6 text-muted">{T.text}</p>
                    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                      {A.map(O)}
                    </ul>
                  </section>
                )
              );
            })}
          <Card
            title={tx("ما لقيت جوابك؟", "Didn't find your answer?")}
            text={tx(
              "احكيلنا شو صار، والرسالة بتطلع جاهزة مع اسم مطعمك.",
              "Tell us what happened. The message is prepared with your restaurant's name.",
            )}
          >
            <textarea
              rows={2}
              aria-label={tx("شو المشكلة؟", "What's the issue?")}
              value={p}
              onChange={(T) => y(T.target.value)}
              placeholder={tx("مثلاً: ما عم يطلع صوت عند الكاشير", "e.g. No sound on the cashier screen")}
              className={inputClass}
            />
            <Button className="mt-3" onClick={() => m(true)}>
              <MessageCircleIcon size={18} /> {tx("تواصل مع الدعم بالواتساب", "Contact support on WhatsApp")}
            </Button>
          </Card>
        </div>
      </div>
      <WhatsAppSheet
        open={f}
        onClose={() => m(false)}
        to={tx("دعم زيتون", "Zaytoon support")}
        message={z}
        lang={lang}
        phone={ZAYTOON.phone}
        note={tx("بيفتح واتساب بهالرسالة، وإنت بتضغط إرسال.", "WhatsApp opens with this message and you press send.")}
      />
    </>
  );
}
