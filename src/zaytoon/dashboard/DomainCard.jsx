"use client";
import { Fragment, useEffect, useState } from "react";
import { FoldCard, PlanGate, useDash } from "./kit";
import { account } from "../data/account";
import { Button, cx, inputClass } from "../ui/basics";
import { CheckIcon, CopyIcon, RefreshCwIcon } from "../ui/icons";

export function DomainCard() {
  let { db, tx, toast } = useDash(),
    n = db.billing?.ownDomain,
    [r, o] = useState(n?.domain ?? ""),
    [i, l] = useState(null),
    [u, c] = useState(null),
    [f, m] = useState(false);
  if (
    (useEffect(() => {
      window.location.hash === "#domain" &&
        (m(true), requestAnimationFrame(() => document.getElementById("domain")?.scrollIntoView()));
    }, []),
    !n || db.billing?.locked)
  )
    return null;
  let p = r
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, ""),
    y =
      /^[a-z0-9-]+\.(com|net|org|info|me|co|shop|store|online|site|food|menu)$|^[a-z0-9-]+\.(com|net|org)\.[a-z]{2}$/.test(
        p,
      )
        ? `menu.${p}`
        : null,
    S = async (I) => {
      l("save");
      let E = await account.setDomain(I);
      if ((l(null), !E.ok))
        return c(
          {
            domaintaken: tx("هالدومين مربوط بمطعم تاني", "Another restaurant uses this domain"),
            domain: tx("اكتبه متل: menu.sham.com", "Write it like: menu.example.com"),
          }[E.error] ?? tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
        );
      (c(null),
        o(I),
        toast(I ? tx("انحفظ. كمّل الخطوة 3", "Saved. Continue with step 3") : tx("انشال الدومين", "Domain removed")));
    },
    v = async (I) => {
      try {
        (await navigator.clipboard.writeText(I), toast(tx("انتسخ", "Copied")));
      } catch {
        toast(tx("حدّده وانسخه بإيدك", "Select and copy it by hand"), {
          bad: true,
        });
      }
    },
    w = n.state === "live",
    b = {
      live: tx("شغّال! الزبون بيفتح المنيو من اسمك", "Live! Customers open the menu on your own name"),
      nossl: tx(
        "وصل لعنا، وعم نجهّزله شهادة الأمان. جرّب بعد شوي",
        "It reaches us and its security certificate is on the way. Try again shortly",
      ),
      other: tx(
        "الدومين موجود بس بيودّي لمكان تاني. تأكد من السجل بالخطوة 3",
        "The domain exists but points elsewhere. Check the record in step 3",
      ),
      none: tx(
        "لسا ما وصل. بعد ما تضيف السجل بياخد من دقايق لكذا ساعة",
        "Not connected yet. After adding the record it takes minutes to a few hours",
      ),
    },
    x = (I, E, z, C) => (
      <li className={cx("flex gap-3", C && "opacity-45")} inert={C || undefined}>
        <span
          aria-hidden
          className="num grid size-8 shrink-0 place-items-center rounded-full bg-brand font-bold text-on-brand"
        >
          {I}
        </span>
        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-semibold">{E}</p>
          <div className="mt-1.5">{z}</div>
        </div>
      </li>
    ),
    k = (I, E) => (
      <div className="flex items-center gap-2 border-t border-line py-1.5 first:border-0">
        <span className="w-16 shrink-0 text-xs font-semibold text-muted">{I}</span>
        <bdi dir="ltr" className="min-w-0 flex-1 break-all text-start font-bold">
          {E}
        </bdi>
        <button
          type="button"
          aria-label={`${tx("انسخ", "Copy")} ${I}`}
          onClick={() => v(E)}
          className="grid size-11 shrink-0 place-items-center rounded-xl text-brand-ink hover:bg-brand-soft"
        >
          <CopyIcon size={17} />
        </button>
      </div>
    );
  return (
    <div id="domain" className="scroll-mt-24">
      <FoldCard
        open={f || !!n.domain}
        state={w ? tx("شغّال", "Live") : n.domain ? tx("ناقصه خطوة", "Almost there") : undefined}
        title={tx("دومين خاص بمحلّك", "Your own domain")}
        text={tx(
          "بدل رابط زيتون، الزبون بيفتح المنيو من اسمك، متل menu.sham.com.",
          "Instead of a Zaytoon link, customers open the menu on your own name, like menu.example.com.",
        )}
      >
        <PlanGate feature="customDomain">
          {w ? (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-brand-soft p-4">
              <CheckIcon size={22} className="shrink-0 text-brand-ink" />
              <div className="min-w-0 flex-1 basis-52">
                <bdi dir="ltr" className="block text-lg font-bold">
                  {n.domain}
                </bdi>
                <p className="text-sm text-brand-ink">{b.live}</p>
              </div>
              <Button variant="ghost" className="text-danger" onClick={() => S("")}>
                {tx("شيله", "Remove")}
              </Button>
            </div>
          ) : (
            <ol className="space-y-6">
              {x(
                1,
                tx("جيب دومين", "Get a domain"),
                <p className="text-sm leading-6 text-muted">
                  {tx(
                    "عندك واحد؟ كمّل. ما عندك؟ اشتريه باسمك من أي شركة دومينات، متل Namecheap أو GoDaddy. عادةً بحدود 10 لـ15 دولار بالسنة، وبتدفعه للشركة مباشرة.",
                    "Have one? Continue. If not, buy it in your name from any registrar such as Namecheap or GoDaddy, usually around $10 to $15 a year, paid to them directly.",
                  )}
                </p>,
              )}
              {x(
                2,
                tx("اكتبه هون", "Type it here"),
                <form
                  onSubmit={(I) => {
                    (I.preventDefault(), S(p));
                  }}
                >
                  <div className="flex gap-2">
                    <input
                      dir="ltr"
                      inputMode="url"
                      autoCapitalize="none"
                      value={r}
                      placeholder="menu.sham.com"
                      aria-label={tx("الدومين", "Domain")}
                      onChange={(I) => {
                        (o(I.target.value), c(null));
                      }}
                      className={inputClass}
                    />
                    <Button type="submit" busy={i === "save"} disabled={!p || p === n.domain}>
                      {tx("احفظ", "Save")}
                    </Button>
                  </div>
                  {u && (
                    <p role="alert" className="mt-1.5 text-sm font-semibold text-danger">
                      {u}
                    </p>
                  )}
                  {y && (
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {tx("الأسهل تستعمل", "It's easier to use")}{" "}
                      <button
                        type="button"
                        onClick={() => o(y)}
                        className="min-h-9 font-bold text-brand-ink underline underline-offset-4"
                      >
                        <bdi dir="ltr">{y}</bdi>
                      </button>
                      {tx("، وموقعك القديم بيضل متل ما هو.", ", and your existing website stays as it is.")}
                    </p>
                  )}
                </form>,
              )}
              {x(
                3,
                tx("أضف هالسجل عند شركة الدومين", "Add this record at your registrar"),
                n.host ? (
                  <>
                    <div className="rounded-xl border border-line px-3">
                      {k("Type", "CNAME")}
                      {k("Name", n.domain && n.domain.split(".").length > 2 ? n.domain.split(".")[0] : "menu")}
                      {k("Value", n.host)}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      {tx(
                        "افتح حسابك عند الشركة، وادخل على DNS، واضغط Add record، والصق هالتلات خانات. ما بتعرف؟ ابعتهم لدعم الشركة وبيضيفوه إلك.",
                        "Open your registrar account, go to DNS, press Add record and paste these three. Not sure? Send them to the registrar's support and they'll add it.",
                      )}
                    </p>
                  </>
                ) : (
                  <p className="text-sm leading-6 text-alert">
                    {tx(
                      "السجل بيطلع هون أول ما ينتشر موقع زيتون. احفظ دومينك هلق وبنخبرك.",
                      "The record appears here once the Zaytoon site is live. Save your domain now and we'll let you know.",
                    )}
                  </p>
                ),
                !n.domain,
              )}
              {x(
                4,
                tx("افحص", "Check"),
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="soft"
                    busy={i === "check"}
                    onClick={async () => {
                      (l("check"), await account.checkDomain(), l(null));
                    }}
                  >
                    <RefreshCwIcon size={17} /> {tx("افحص الربط", "Check connection")}
                  </Button>
                  {n.state && (
                    <p role="status" className="min-w-0 flex-1 basis-52 text-sm font-semibold leading-6">
                      {b[n.state]}
                    </p>
                  )}
                </div>,
                !n.domain || !n.host,
              )}
            </ol>
          )}
        </PlanGate>
      </FoldCard>
    </div>
  );
}
