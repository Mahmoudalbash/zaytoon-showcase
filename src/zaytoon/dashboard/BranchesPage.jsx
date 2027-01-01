"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { Card, ConfirmSheet, PageHead, useDash, useEnterBranch } from "./kit";
import { account, accountErrors } from "../data/account";
import { teamAction } from "../data/team";
import { useSession } from "../ui/preferences";
import { Button, Field, Money, cx, inputClass } from "../ui/basics";
import { toMinor } from "../lib/money";
import { EXTRA_BRANCH, GRACE_DAYS, renewalState } from "../lib/plans";
import {
  CircleExclamationPointIcon,
  CirclePauseIcon,
  CirclePlayIcon,
  ClockIcon,
  CopyIcon,
  ExternalLinkIcon,
  LogInIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  RocketIcon,
  StoreIcon,
} from "../ui/icons";
import { branchCount, branchName } from "../lib/branches";
import { BranchKeyField, BranchNameField, BranchNamesSheet } from "./BranchPlaceForm";
import { PlaceLogo } from "../ui/Logo";
import { longDate } from "../lib/dates";
import { BranchMap } from "../ui/BranchMap";
import { countryOf } from "../lib/countries";
import { PhoneField, lengthText } from "../ui/PhoneField";

export function BranchesPage() {
  let { db, tx, lang, toast, now } = useDash(),
    [o, i] = useState(null),
    [l, u] = useState(false),
    [c, f] = useState(null),
    [m, p] = useState(null),
    [me] = useSession(),
    y = useEnterBranch(),
    S = db.restaurant.slug,
    v = db.billing?.branchRequests ?? [],
    w = db.billing?.branches.map((T) => T.renews).join() ?? "",
    b = useCallback(async () => {
      let T = await account.branches();
      T && i(T);
    }, []);
  useEffect(() => {
    b();
  }, [b, w]);
  let x = <Money v={toMinor(EXTRA_BRANCH.extraBranch, "USD")} c="USD" lang={lang} className="font-bold" />,
    k = async (T) => {
      p(T);
      let A = await account.renewBranch(T);
      (p(null),
        toast(
          A.ok
            ? tx("وصلنا طلب التجديد، ومنتواصل معك للدفع", "Renewal request received. We'll contact you about payment")
            : tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
          {
            bad: !A.ok,
          },
        ));
    },
    // Only the Zaytoon team turns a branch off and on.
    turn = async (T, on) => {
      p(`t${T.slug}`);
      let A = await teamAction("branchTurn", { slug: T.slug, on });
      (p(null),
        toast(
          A.ok
            ? on
              ? tx("رجع الفرع، وصار ظاهر للزباين", "The branch is back and visible to customers")
              : tx("انوقف الفرع، وما عاد يبيّن للزباين", "Branch turned off and hidden from customers")
            : tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
          { bad: !A.ok },
        ),
        b());
    },
    I = o?.find((T) => T.slug === S)?.name ?? "",
    E = !!o && o.length > 1,
    z = E && o.every((T) => T.currency === o[0].currency),
    [C, O] = useState(false);
  return (
    <>
      <PageHead
        title={tx("الفروع", "Branches")}
        text={tx(
          "رابط ورمز واحد لكل الفروع، والزبون بيختار فرعه. والأصناف والأسعار والكاشير والإحصائيات لكل فرع لحاله.",
          "One link and code for every branch, and customers pick theirs. Items, prices, cashiers and statistics are separate.",
        )}
        help="branches"
      >
        {E && (
          <Button variant="soft" onClick={() => O(true)}>
            <PencilIcon size={17} /> {tx("غيّر الأسماء", "Edit names")}
          </Button>
        )}
        {!l && (
          <Button onClick={() => u(true)}>
            <PlusIcon size={18} /> {tx("أضف فرع", "Add a branch")}
          </Button>
        )}
      </PageHead>
      <div className="max-w-4xl space-y-5">
        {l && <AddBranchSheet onClose={() => u(false)} />}
        {v.map((T) => (
          <div
            key={T.id}
            role="status"
            className="flex flex-wrap items-center gap-3 rounded-2xl bg-alert-soft p-4 text-alert"
          >
            <ClockIcon size={20} className="shrink-0" />
            <p className="min-w-0 flex-1 basis-56 leading-7">
              <b>{T.name}</b>
              {" · "}
              {T.renew
                ? tx("ناطر التجديد. منتواصل معك للدفع.", "Waiting for renewal. We'll contact you about payment.")
                : tx("ناطر التفعيل. منتواصل معك للدفع.", "Waiting for activation. We'll contact you about payment.")}
            </p>
            <Button
              variant="ghost"
              onClick={async () => {
                let A = await account.cancelBranch(T.id);
                toast(
                  A.ok
                    ? tx("انلغى الطلب", "Request cancelled")
                    : tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
                  {
                    bad: !A.ok,
                  },
                );
              }}
            >
              {tx("ألغي الطلب", "Cancel request")}
            </Button>
          </div>
        ))}
        {o ? (
          <>
            {E && (
              <p className="num flex flex-wrap items-baseline gap-x-2 text-muted">
                <b className="text-lg text-ink">{o[0].brand}</b> {branchCount(o.length)[lang]}
                {" · "}
                {tx("طلبات اليوم", "orders today")} <b className="text-ink">{o.reduce((T, A) => T + A.count, 0)}</b>
                {z && (
                  <>
                    {" · "}
                    {tx("المبيعات", "sales")}{" "}
                    <Money
                      v={o.reduce((T, A) => T + A.total, 0)}
                      c={o[0].currency}
                      lang={lang}
                      className="font-bold text-ink"
                    />
                  </>
                )}
              </p>
            )}
            {E && o.some((T) => !T.part) && (
              <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl bg-alert-soft p-4 text-alert">
                <CircleExclamationPointIcon size={20} className="shrink-0" />
                <p className="min-w-0 flex-1 basis-52 font-semibold leading-7">
                  {tx(
                    "في فروع بلا اسم أو بنفس الاسم. سمّي كل واحد باسم شارعه أو حيّه.",
                    "Some branches have no name or share one. Name each after its street or area.",
                  )}
                </p>
                <Button onClick={() => O(true)}>{tx("سمّيهم هلق", "Name them now")}</Button>
              </div>
            )}
            {C && (
              <BranchNamesSheet
                list={o}
                tx={tx}
                onClose={() => O(false)}
                onSave={async (T) => {
                  let A = await account.setNames(T);
                  return A.ok ? (toast(tx("انحفظت الأسماء", "Names saved")), b(), null) : A.error;
                }}
              />
            )}
            <ul className="space-y-3">
              {o.map((T) => {
                let A = renewalState(T.renews, now),
                  B = v.some((M) => M.branch === T.slug);
                return (
                  <li
                    key={T.slug}
                    className={cx(
                      "rounded-2xl border bg-surface p-4 sm:p-5",
                      T.slug === S ? "border-brand" : "border-line",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                      <PlaceLogo photo={T.logo} name={T.name} className="size-12 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1 basis-44">
                        <p className="text-lg font-bold">{E ? branchName(T, lang) : T.name}</p>
                        {T.address && <p className="text-sm text-muted">{T.address}</p>}
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className={cx("size-2 rounded-full", T.open && !T.stopped ? "bg-brand" : "bg-danger")}
                            />
                            {T.stopped
                              ? tx("موقوف", "Stopped")
                              : T.fresh
                                ? tx("لسا مش ظاهر للزباين", "Not visible to customers yet")
                                : T.open
                                  ? tx("مفتوح", "Open")
                                  : T.paused
                                    ? tx("الاستلام موقوف", "Ordering paused")
                                    : tx("مغلق", "Closed")}
                          </span>
                          {T.renews && (
                            <span className="num">
                              {"· "}
                              {A === "off" || A === "grace" ? tx("خلص", "Ended") : tx("مدفوع لحد", "Paid until")}{" "}
                              {longDate(T.renews, lang)}
                            </span>
                          )}
                        </p>
                      </div>
                      <dl className="flex gap-6 text-center">
                        <div>
                          <dt className="text-xs text-muted">{tx("طلبات اليوم", "Orders today")}</dt>
                          <dd className="num text-lg font-bold">{T.count}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-muted">{tx("مبيعات اليوم", "Sales today")}</dt>
                          <dd className="text-lg font-bold">
                            <Money v={T.total} c={T.currency} lang={lang} />
                          </dd>
                        </div>
                      </dl>
                    </div>
                    {T.renews && A !== "ok" && (
                      <div
                        role="status"
                        className={cx(
                          "mt-4 flex flex-wrap items-center gap-3 rounded-xl p-3.5 text-sm font-semibold leading-6",
                          A === "off" ? "bg-danger-soft text-danger" : "bg-alert-soft text-alert",
                        )}
                      >
                        <CircleExclamationPointIcon size={19} className="shrink-0" />
                        <p className="num min-w-0 flex-1 basis-52">
                          {A === "off"
                            ? tx(
                                "وقف الفرع لأن اشتراكه ما تجدد. جدّده وبيرجع فوراً، وكل بياناته محفوظة.",
                                "This branch stopped because it wasn't renewed. Renew it and it's back at once, with all its data.",
                              )
                            : A === "grace"
                              ? tx(
                                  `خلص اشتراك الفرع. بيوقف لحاله بتاريخ ${longDate(T.renews + GRACE_DAYS * 864e5, "ar")} إذا ما تجدد.`,
                                  `The branch subscription ended. It stops on ${longDate(T.renews + GRACE_DAYS * 864e5, "en")} unless renewed.`,
                                )
                              : tx(
                                  `اشتراك الفرع بيخلص بعد ${Math.ceil((T.renews - now) / 864e5)} يوم.`,
                                  `The branch subscription ends in ${Math.ceil((T.renews - now) / 864e5)} days.`,
                                )}
                        </p>
                        {!B && (
                          <Button busy={m === T.slug} onClick={() => k(T.slug)}>
                            <RefreshCwIcon size={17} /> {tx("جدّد سنة", "Renew a year")}{" "}
                            <Money v={toMinor(EXTRA_BRANCH.extraBranch, "USD")} c="USD" lang={lang} />
                          </Button>
                        )}
                      </div>
                    )}
                    {T.fresh && !T.stopped && (
                      <div
                        role="status"
                        className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-brand-soft p-3.5 text-sm leading-6 text-brand-ink"
                      >
                        <p className="min-w-0 flex-1 basis-52 font-semibold">
                          {tx(
                            "كل شي منسوخ وجاهز. راجع عنوانه وساعاته، وأضف كاشيره، وبعدها افتحه للزباين.",
                            "Everything is copied and ready. Check its address and hours, add its cashier, then open it to customers.",
                          )}
                        </p>
                        <Button
                          busy={m === `l${T.slug}`}
                          onClick={async () => {
                            p(`l${T.slug}`);
                            let M = await account.launchBranch(T.slug);
                            (p(null),
                              toast(
                                M.ok
                                  ? tx("الفرع صار ظاهر للزباين", "The branch is now visible to customers")
                                  : tx("ما زبط، جرّب من جديد", "That didn't work, try again"),
                                {
                                  bad: !M.ok,
                                },
                              ),
                              b());
                          }}
                        >
                          <RocketIcon size={17} /> {tx("افتحه للزباين", "Open it to customers")}
                        </Button>
                      </div>
                    )}
                    {T.off && (
                      <div
                        role="status"
                        className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-alert-soft p-3.5 text-sm font-semibold leading-6 text-alert"
                      >
                        <CircleExclamationPointIcon size={19} className="shrink-0" />
                        <p className="min-w-0 flex-1 basis-52">
                          {me?.acting
                            ? tx(
                                "الفرع موقوف وما بيبيّن للزباين. فيك تجهّزه، وبعدها شغّله.",
                                "This branch is off and hidden from customers. Prepare it, then turn it on.",
                              )
                            : tx(
                                "الفرع موقوف وما بيبيّن للزباين. فيك تجهّزه، وتواصل مع زيتون لنشغّله.",
                                "This branch is off and hidden from customers. You can prepare it; contact Zaytoon to turn it on.",
                              )}
                        </p>
                        {me?.acting && (
                          <Button busy={m === `t${T.slug}`} onClick={() => turn(T, true)}>
                            <CirclePlayIcon size={17} /> {tx("شغّل الفرع", "Turn it on")}
                          </Button>
                        )}
                      </div>
                    )}
                    {(!T.stopped || T.off) && (
                      <div className="mt-4 flex flex-wrap items-start gap-2">
                        {T.slug === S ? (
                          <span className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-soft px-4 text-sm font-semibold text-brand-ink">
                            <StoreIcon size={17} /> {tx("إنت هون هلق", "You're here now")}
                          </span>
                        ) : (
                          <Button
                            busy={m === T.slug}
                            onClick={async () => {
                              (p(T.slug), await y(T.slug), p(null));
                            }}
                          >
                            <LogInIcon size={17} /> {tx("افتح لوحته", "Open its dashboard")}
                          </Button>
                        )}
                        {!T.stopped && (
                          <a
                            href={`/menu/${T.slug}`}
                            target="_blank"
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:bg-surface-2"
                          >
                            <ExternalLinkIcon size={17} /> {tx("المنيو", "Menu")}
                          </a>
                        )}
                        {T.slug !== S && (
                          <Button variant="ghost" onClick={() => f(T)}>
                            <CopyIcon size={17} /> {tx("انسخ المنيو لعنده", "Copy the menu to it")}
                          </Button>
                        )}
                        {me?.acting && !T.main && !T.stopped && !T.fresh && (
                          <Button variant="ghost" busy={m === `t${T.slug}`} onClick={() => turn(T, false)}>
                            <CirclePauseIcon size={17} /> {tx("وقّف الفرع", "Turn it off")}
                          </Button>
                        )}
                        {E && (
                          <BranchKeyField
                            has={T.hasKey}
                            tx={tx}
                            onSave={async (M) => {
                              let R = await account.branchKey(T.slug, M);
                              return R.ok
                                ? (toast(
                                    M
                                      ? tx("انحفظت كلمة سر الفرع", "Branch password saved")
                                      : tx("انشالت كلمة السر", "Password removed"),
                                  ),
                                  b(),
                                  null)
                                : R.error;
                            }}
                          />
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <div className="skeleton h-40 rounded-2xl" />
        )}
        {!l && (
          <Card>
            <p className="leading-7">
              {tx("كل فرع إضافي بـ", "Each extra branch is")} {x}{" "}
              {tx(
                "كل سنة، فوق سعر باقتك. السنة بتنحسب من يوم التفعيل، وإذا ما تجدد الفرع بيوقف لحاله وبياناته بتضل محفوظة.",
                "every year, on top of your plan. The year starts on activation. A branch that isn't renewed stops by itself and keeps its data.",
              )}
            </p>
          </Card>
        )}
      </div>
      <ConfirmSheet
        open={!!c}
        onClose={() => f(null)}
        title={tx("نسخ المنيو", "Copy the menu")}
        action={tx("انسخ", "Copy")}
        text={tx(
          `أقسام وأصناف «${c?.name ?? ""}» (${c?.items ?? 0} صنف) بتنشال، وبينزل مكانها منيو «${I}» بأسعاره. الطلبات القديمة ما بتتأثر.`,
          `The categories and items in "${c?.name ?? ""}" (${c?.items ?? 0} items) will be replaced by the menu of "${I}", prices included. Past orders aren't affected.`,
        )}
        onConfirm={async () => {
          let T = c;
          f(null);
          let A = await account.copyMenu(T.slug);
          (toast(
            A.ok
              ? tx("انتسخ المنيو", "Menu copied")
              : tx("ما قدرنا ننسخ، جرّب من جديد", "We couldn't copy it, try again"),
            {
              bad: !A.ok,
            },
          ),
            b());
        }}
      />
    </>
  );
}

export function AddBranchSheet({ onClose }) {
  let { db, tx, lang, toast } = useDash(),
    o = db.restaurant,
    [i, l] = useState({
      name: "",
      address: "",
      phone: o.phone,
    }),
    [u, c] = useState(null),
    [f, m] = useState(false),
    p = db.billing?.branches[0]?.brand ?? (o.name.ar || o.name.en),
    y = (w) => {
      (l((b) => ({
        ...b,
        ...w,
      })),
        c(null));
    },
    S = (...w) => (u && w.includes(u) ? accountErrors(tx, u) : null),
    v = async () => {
      m(true);
      let w = await account.addBranch(i);
      if ((m(false), !w.ok)) return c(w.error);
      (toast(tx("وصلنا طلب الفرع، ومنتواصل معك لنفعّله", "Branch request received. We'll contact you to activate it")),
        onClose());
    };
  return (
    <Card
      title={tx("فرع جديد", "New branch")}
      text={tx(
        "بيبلّش بنسخة من منيو محلّك كامل: الأصناف والأسعار والشكل والساعات والكوبونات. وبعدها أي تعديل على فرع ما بيغيّر التاني.",
        "It starts with a copy of your menu: items, prices, look, hours and coupons. After that, editing one never changes the other.",
      )}
    >
      <form
        noValidate
        className="space-y-5"
        onSubmit={(w) => {
          (w.preventDefault(), v());
        }}
      >
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("اسم الفرع", "Branch name")}</p>
          <BranchNameField
            tx={tx}
            brand={p}
            value={i.name}
            onChange={(w) =>
              y({
                name: w,
              })
            }
          />
          {S("name", "samename") ? (
            <p role="alert" className="mt-1 text-sm text-danger">
              {u === "name"
                ? tx("اكتب اسم الفرع، متل اسم الشارع أو الحي", "Enter a branch name, such as the street or area")
                : S("samename")}
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted">
              {tx(
                "اسم الشارع أو الحي، حتى الزبون يعرف فرعه فوراً",
                "The street or area, so customers know their branch at once",
              )}
            </p>
          )}
        </div>
        <Field label={tx("العنوان", "Address")}>
          <input
            value={i.address}
            maxLength={200}
            onChange={(w) =>
              y({
                address: w.target.value,
              })
            }
            placeholder={tx("مثلاً: طريق الملك فهد، جنب البنك", "e.g. King Fahd Road, next to the bank")}
            className={inputClass}
          />
        </Field>
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("مكانه على الخريطة", "Its place on the map")}</p>
          <BranchMap
            tx={tx}
            name={`${p} ${i.name}`}
            value={i.location ?? null}
            start={countryOf(o)}
            onChange={(w) =>
              y({
                location: w,
              })
            }
          />
          <p className="mt-1.5 text-xs text-muted">
            {tx("منه الزبون بيعرف أقرب فرع إله", "Customers use it to find their nearest branch")}
          </p>
        </div>
        <PhoneField
          label={tx("واتساب الفرع", "Branch WhatsApp")}
          value={i.phone}
          onChange={(w) =>
            y({
              phone: w,
            })
          }
          home={countryOf(o).id}
          lang={lang}
          wrong={lengthText(tx)}
          search={tx("دوّر على دولة", "Find a country")}
          bad={u === "phone"}
          hint={tx("فيك تتركه نفس رقمك", "You can keep the same number")}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-4">
          <div>
            <p className="font-semibold">{tx("اشتراك الفرع", "Branch subscription")}</p>
            <p className="text-sm text-muted">{tx("سنوي، فوق سعر باقتك", "Paid yearly, on top of your plan")}</p>
          </div>
          <p>
            <Money v={toMinor(EXTRA_BRANCH.extraBranch, "USD")} c="USD" lang={lang} className="text-xl font-bold" />{" "}
            <span className="text-sm text-muted">
              {"/ "}
              {tx("سنة", "year")}
            </span>
          </p>
        </div>
        {u && !S("name", "samename", "phone") && (
          <p role="alert" className="text-sm font-semibold text-danger">
            {u === "limit"
              ? tx(
                  "عندك 3 طلبات فروع ناطرة. انطر لنفعّلهم",
                  "You have 3 branch requests waiting. Please wait for us to activate them",
                )
              : accountErrors(tx, u)}
          </p>
        )}
        <div className="flex gap-2">
          <Button type="submit" busy={f}>
            {tx("ابعت الطلب", "Send request")}
          </Button>
          <Button variant="ghost" onClick={onClose}>
            {tx("إلغاء", "Cancel")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
