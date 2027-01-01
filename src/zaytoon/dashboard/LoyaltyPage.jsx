"use client";
import { Fragment, useState } from "react";
import {
  Card,
  NumberInput,
  PageHead,
  SaveBar,
  Segments,
  SwitchRow,
  UpgradeBox,
  saveErrors,
  useDash,
  useDraft,
} from "./kit";
import { planHas } from "../lib/plans";
import { staffActions } from "../data/hooks";
import { CURRENCIES } from "../lib/money";
import { latinDigits } from "../lib/phone";
import { balanceOf, rewardCost } from "../lib/loyalty";
import { Button, Field, IconButton, Sheet, cx, inputClass } from "../ui/basics";
import { CheckIcon, KeyRoundIcon, SearchIcon, SendIcon, UserPlusIcon } from "../ui/icons";
import { Figure } from "./HomePage";
import { ConsentBox, LoyaltyProgress, loyaltyBalanceText } from "../menu/Loyalty";
import { OpenCard } from "../staff/OpenCard";
import { useMenuUrl } from "./links";
import { usePref } from "../ui/preferences";
import { whatsappLink } from "../ui/WhatsApp";
import { staffError } from "../staff/errors";

export function LoyaltyPage() {
  let { db, lang, tx, toast } = useDash(),
    r = db.restaurant,
    o = useDraft({
      loyalty: r.loyalty,
    }),
    [i, l] = useState(null),
    [u, c] = useState(""),
    [f, m] = useState(null),
    [p, y] = useState(false),
    [S, v] = useState(false),
    w = db.members.filter((A) => A.offers);
  if (!planHas(r.plan, "loyalty"))
    return (
      <UpgradeBox
        feature="loyalty"
        title={tx("خلّي الزبون يرجع", "Bring customers back")}
        text={tx(
          "كل طلب بيعطي ختم أو نقاط، وبعد عدد بتحدده إنت بياخد مكافأة. بدون حساب ولا كلمة سر، بس رقمه ورمز من 4 أرقام.",
          "Every order earns a stamp or points toward a reward you choose. No account or password, just a phone number and a 4-digit PIN.",
        )}
      />
    );
  let b = o.value.loyalty,
    x = (A) => {
      (o.set({
        loyalty: {
          ...b,
          ...A,
        },
      }),
        l(null));
    },
    k = () => {
      let A = staffActions.updateRestaurant(o.value);
      if (!A.ok) return l(saveErrors(tx, A.error));
      (o.revert(), toast(tx("انحفظ برنامج الولاء", "Loyalty program saved")));
    },
    I = CURRENCIES[r.currency].symbol[lang],
    E = latinDigits(u.trim()),
    z = rewardCost(r.loyalty),
    C = db.members
      .map((A) => ({
        m: A,
        balance: balanceOf(db, A.id, r.loyalty.mode),
      }))
      .filter(({ m: A }) => !E || A.name.includes(E) || A.phone.includes(E))
      .sort((A, B) => B.balance - A.balance),
    O = db.ledger.filter((A) => A.reason === "redeem").reduce((A, B) => A - Math.sign(B.delta), 0),
    T = {
      ...db,
      restaurant: {
        ...r,
        loyalty: b,
      },
    };
  return (
    <>
      <PageHead
        title={tx("برنامج الولاء", "Loyalty")}
        text={tx(
          "الدفع الإلكتروني بيعطي الرصيد فوراً، والدفع عند الاستلام لما يكتمل الطلب.",
          "Online payments earn right away. Paying on receipt earns when the order is completed.",
        )}
        help="loyalty"
      >
        <Button variant="soft" onClick={() => y(true)} disabled={!r.loyalty.enabled}>
          <UserPlusIcon size={18} /> {tx("سجّل زبون", "Add a customer")}
        </Button>
      </PageHead>
      <div className="mb-5 grid grid-cols-3 gap-3">
        <Figure label={tx("أعضاء", "Members")} value={db.members.length} />
        <Figure label={tx("مكافأتهم جاهزة", "Reward ready")} value={C.filter((A) => A.balance >= z).length} />
        <Figure label={tx("مكافآت انستعملت", "Rewards used")} value={O} />
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card title={tx("طريقة البرنامج", "How it works")}>
          <SwitchRow
            checked={b.enabled}
            onChange={(A) =>
              x({
                enabled: A,
              })
            }
            label={tx("البرنامج شغّال", "Program is on")}
            hint={tx(
              "إذا طفيته بيختفي من عند الزبون، والأرصدة بتضل محفوظة",
              "Turning it off hides it from customers. Balances are kept",
            )}
          />
          {b.enabled && (
            <div className="mt-4 space-y-5">
              <div>
                <p className="mb-1.5 text-sm font-medium">{tx("شو بيجمع الزبون؟", "What do customers collect?")}</p>
                <Segments
                  label={tx("نوع البرنامج", "Program type")}
                  value={b.mode}
                  onChange={(A) =>
                    x({
                      mode: A,
                    })
                  }
                  options={[
                    {
                      id: "stamps",
                      label: tx("أختام، ختم لكل طلب", "Stamps, one per order"),
                    },
                    {
                      id: "points",
                      label: tx("نقاط، حسب المبلغ", "Points, by amount spent"),
                    },
                  ]}
                />
                {b.mode !== r.loyalty.mode && (
                  <p className="mt-2 text-sm leading-6 text-alert">
                    {tx(
                      "لكل طريقة رصيدها. الرصيد القديم بيضل محفوظ وبيرجع لو رجعت للطريقة الأولى.",
                      "Each type keeps its own balance. The old one is saved and returns if you switch back.",
                    )}
                  </p>
                )}
              </div>
              {b.mode === "stamps" ? (
                <div className="max-w-56">
                  <Field label={tx("كم طلب للمكافأة؟", "Orders needed for a reward")}>
                    <NumberInput
                      whole
                      value={b.stamps}
                      onChange={(A) =>
                        x({
                          stamps: A ?? 0,
                        })
                      }
                    />
                  </Field>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={`${tx("نقطة لكل", "One point per")} (${I})`}>
                    <NumberInput
                      whole
                      value={b.spendPerPoint}
                      onChange={(A) =>
                        x({
                          spendPerPoint: A ?? 0,
                        })
                      }
                    />
                  </Field>
                  <Field label={tx("كم نقطة للمكافأة؟", "Points needed for a reward")}>
                    <NumberInput
                      whole
                      value={b.points}
                      onChange={(A) =>
                        x({
                          points: A ?? 0,
                        })
                      }
                    />
                  </Field>
                </div>
              )}
              <div>
                <p className="mb-1.5 text-sm font-medium">{tx("شو المكافأة؟", "What's the reward?")}</p>
                <Segments
                  label={tx("المكافأة", "Reward")}
                  value={b.reward.kind}
                  onChange={(A) =>
                    x({
                      reward: {
                        ...b.reward,
                        kind: A,
                      },
                    })
                  }
                  options={[
                    {
                      id: "amount",
                      label: tx("خصم على الطلب", "Money off"),
                    },
                    {
                      id: "item",
                      label: tx("صنف مجاني", "A free item"),
                    },
                  ]}
                />
                <div className="mt-3 max-w-72">
                  {b.reward.kind === "amount" ? (
                    <Field label={`${tx("قيمة الخصم", "Amount off")} (${I})`}>
                      <NumberInput
                        whole
                        value={b.reward.value}
                        onChange={(A) =>
                          x({
                            reward: {
                              ...b.reward,
                              value: A ?? 0,
                            },
                          })
                        }
                      />
                    </Field>
                  ) : (
                    <Field label={tx("الصنف", "Item")}>
                      <select
                        value={b.reward.itemId}
                        onChange={(A) =>
                          x({
                            reward: {
                              ...b.reward,
                              itemId: A.target.value,
                            },
                          })
                        }
                        className={inputClass}
                      >
                        {db.items
                          .filter((A) => !A.combo)
                          .map((A) => (
                            <option key={A.id} value={A.id}>
                              {A.name[lang] || A.name.ar}
                            </option>
                          ))}
                      </select>
                    </Field>
                  )}
                </div>
              </div>
              <div className="rounded-2xl bg-surface-2 p-4">
                <p className="mb-3 text-center font-semibold">{loyaltyBalanceText(T, lang)}</p>
                <LoyaltyProgress db={T} balance={Math.floor(rewardCost(b) * 0.7)} lang={lang} />
              </div>
            </div>
          )}
        </Card>
        <Card title={tx("الأعضاء", "Members")}>
          <label className="relative mb-2 block">
            <SearchIcon size={17} className="absolute start-3 top-3.5 text-muted" />
            <input
              type="search"
              value={u}
              onChange={(A) => c(A.target.value)}
              placeholder={tx("اسم أو جوال", "Name or phone")}
              aria-label={tx("بحث بالأعضاء", "Search members")}
              className={cx(inputClass, "ps-9 text-sm")}
            />
          </label>
          <ul className="max-h-[30rem] divide-y divide-line overflow-y-auto">
            {C.map(({ m: A, balance }) => (
              <li key={A.id} className="flex min-h-14 items-center gap-3 py-1.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{A.name || tx("بلا اسم", "No name")}</span>
                  <bdi dir="ltr" className="num text-sm text-muted">
                    {A.phone}
                  </bdi>
                </span>
                <span
                  dir="ltr"
                  className={cx(
                    "num rounded-lg px-2.5 py-1 text-sm font-bold",
                    balance >= z ? "bg-brand text-on-brand" : "bg-surface-2",
                  )}
                >
                  {balance}
                  {" / "}
                  {z}
                </span>
                <IconButton label={`${tx("غيّر رمز", "Change PIN for")} ${A.name}`} onClick={() => m(A)}>
                  <KeyRoundIcon size={17} />
                </IconButton>
              </li>
            ))}
            {!C.length && (
              <li className="py-8 text-center text-sm text-muted">
                {E ? tx("ما لقينا حدا", "No one found") : tx("ما في أعضاء بعد", "No members yet")}
              </li>
            )}
          </ul>
        </Card>
      </div>
      {b.enabled && (
        <div className="mt-5">
          <Card
            title={tx("عروض على الواتساب", "WhatsApp offers")}
            text={tx(
              "الزبون بيوافق من بطاقة الولاء، وإنت بتبعتله عروضك. ما وافق أول مرة؟ فيه يشغّلها أو يطفيها أي وقت من بطاقته.",
              "Customers agree on their loyalty card and you send them your deals. Missed it at first? They can switch it on or off there any time.",
            )}
          >
            <SwitchRow
              checked={!!b.offers}
              onChange={(A) =>
                x({
                  offers: A,
                })
              }
              label={tx("اسأل الزباين إذا بدهم عروضي", "Ask customers if they want my offers")}
              hint={tx("بيطلع لهم مربع اختياري، مش معلّم من قبل", "They see an optional box, never ticked in advance")}
            />
            {r.loyalty.offers && (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl bg-surface-2 p-4">
                <p className="num min-w-0 flex-1 basis-48 font-semibold">
                  {w.length
                    ? tx(`${w.length} زبون بده عروضك`, `${w.length} customers want your offers`)
                    : tx("ما حدا وافق لسا. أول ما يوافقوا بيطلعوا هون", "Nobody has agreed yet. They'll appear here")}
                </p>
                <Button disabled={!w.length} onClick={() => v(true)}>
                  <SendIcon size={17} /> {tx("ابعت عرض", "Send an offer")}
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}
      {S && <FansSheet fans={w} onClose={() => v(false)} />}
      <SaveBar
        dirty={o.dirty}
        onSave={k}
        onRevert={() => {
          (o.revert(), l(null));
        }}
        error={i}
      />
      {f && <MemberRow member={f} onClose={() => m(null)} />}
      <Sheet
        open={p}
        onClose={() => y(false)}
        title={tx("سجّل زبون بالولاء", "Add a loyalty customer")}
        closeLabel={tx("إغلاق", "Close")}
      >
        <div className="p-5">
          <OpenCard
            tx={tx}
            onDone={(A) => {
              (y(false), toast(tx(`انضم ${A}`, `${A} joined`)));
            }}
          />
        </div>
      </Sheet>
    </>
  );
}

export function FansSheet({ fans, onClose }) {
  let { db, tx, lang, toast } = useDash(),
    i = db.restaurant,
    l = useMenuUrl(),
    u = db.coupons.filter((I) => I.active && I.kind !== "tracking" && (!I.endsAt || I.endsAt > Date.now())),
    [c, f] = useState(() =>
      tx(
        "عنا عرض جديد اليوم! شوف المنيو واطلب من جوالك.",
        "We have a new offer today! See the menu and order from your phone.",
      ),
    ),
    [m, p] = useState(""),
    [y, S] = usePref(`zaytoon-offer-${i.slug}`, {
      text: "",
      ids: [],
    }),
    v = (I) =>
      [
        `${tx("مرحباً", "Hi")}${I.name ? ` ${I.name}` : ""}،`,
        c.trim(),
        m && `${tx("كود الخصم", "Discount code")}: ${m}`,
        `${l}${m ? `?coupon=${m}` : ""}`,
        "",
        tx("ما بدك عروض؟ ردّ بكلمة «وقف».", "Don't want offers? Reply STOP."),
      ].filter((E, z) => E || z === 4).join(`
`),
    w = `${c.trim()}|${m}`,
    b = y.text === w ? y.ids : [],
    x = fans.find((I) => !b.includes(I.id)),
    k = (I) =>
      S({
        text: w,
        ids: [...b, I.id],
      });
  return (
    <Sheet
      open
      onClose={onClose}
      title={tx("ابعت عرض", "Send an offer")}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        x ? (
          <a
            href={whatsappLink(x.phone, v(x))}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!c.trim()}
            onClick={(I) => {
              if (!c.trim()) return I.preventDefault();
              k(x);
            }}
            className={cx(
              "num flex min-h-13 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-base font-semibold text-on-brand",
              !c.trim() && "opacity-50",
            )}
          >
            <SendIcon size={18} />{" "}
            {tx(
              `ابعت لـ${x.name || "الزبون"} (${b.length + 1} من ${fans.length})`,
              `Send to ${x.name || "customer"} (${b.length + 1} of ${fans.length})`,
            )}
          </a>
        ) : (
          <p role="status" className="flex min-h-13 items-center justify-center gap-2 font-semibold text-brand-ink">
            <CheckIcon size={20} /> {tx("وصل العرض للكل", "Everyone has it")}
          </p>
        )
      }
    >
      <div className="space-y-5 p-5">
        <p className="text-sm leading-6 text-muted">
          {tx(
            "كل كبسة بتفتح واتساب برسالة جاهزة لزبون، إنت بس اضغط إرسال وارجع لهون.",
            "Each tap opens WhatsApp with the message ready for one customer. Press send and come back here.",
          )}
        </p>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">{tx("شو العرض؟", "What's the offer?")}</span>
          <textarea rows={3} maxLength={400} value={c} onChange={(I) => f(I.target.value)} className={inputClass} />
        </label>
        {u.length > 0 && (
          <Field label={tx("مع كوبون؟ (اختياري)", "With a coupon? (optional)")}>
            <select value={m} onChange={(I) => p(I.target.value)} className={inputClass}>
              <option value="">{tx("بلا كوبون", "No coupon")}</option>
              {u.map((I) => (
                <option key={I.id} value={I.code}>
                  {I.code}
                  {" · "}
                  {I.label}
                </option>
              ))}
            </select>
          </Field>
        )}
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("هيك بتوصله", "What they get")}</p>
          <p dir="auto" className="whitespace-pre-line break-words rounded-2xl bg-brand-soft p-4 text-sm leading-6">
            {v(x ?? fans[0])}
          </p>
        </div>
        <ul className="divide-y divide-line">
          {fans.map((I) => (
            <li key={I.id} className="flex min-h-13 items-center gap-3">
              {b.includes(I.id) ? (
                <CheckIcon size={18} className="shrink-0 text-brand-ink" />
              ) : (
                <span className="size-[18px] shrink-0 rounded-full border-2 border-line" />
              )}
              <span className="min-w-0 flex-1 truncate font-semibold">
                {I.name || (
                  <bdi dir="ltr" className="num">
                    {I.phone}
                  </bdi>
                )}
              </span>
              <Button
                variant="ghost"
                className="px-3 text-sm"
                onClick={() => {
                  (staffActions.stopOffers(I.id), toast(tx("ما عاد توصله عروض", "They won't get offers any more")));
                }}
              >
                {tx("وقّفها عنه", "Stop")}
              </Button>
            </li>
          ))}
        </ul>
        <p className="text-xs leading-5 text-muted">
          {lang === "ar"
            ? "لا تبعت أكتر من عرض أو تنين بالأسبوع، حتى ما يحظرك الزبون أو يوقف واتساب رقمك."
            : "Send no more than one or two offers a week, so customers don't block you and WhatsApp doesn't restrict your number."}
        </p>
      </div>
    </Sheet>
  );
}

export function MemberRow({ member, onClose }) {
  let { tx, toast } = useDash(),
    [r, o] = useState(""),
    [i, l] = useState(null);
  return (
    <Sheet
      open
      onClose={onClose}
      title={`${tx("رمز جديد لـ", "New PIN for ")}${member.name || member.phone}`}
      closeLabel={tx("إغلاق", "Close")}
      footer={
        <Button
          className="w-full"
          onClick={() => {
            let u = staffActions.resetPin(member.id, r);
            if (!u.ok) return l(staffError(tx, u.error));
            (onClose(), toast(tx("تغيّر الرمز، وانفتح القفل إذا كان مقفول", "PIN changed, and any lock is cleared")));
          }}
        >
          {tx("حفظ", "Save")}
        </Button>
      }
    >
      <div className="space-y-3 p-5">
        <p className="text-sm leading-6 text-muted">
          {tx("تأكد إنه صاحب الرقم قبل ما تغيّره.", "Make sure they own this number first.")}
        </p>
        <ConsentBox
          label={tx("4 أرقام", "4 digits")}
          value={r}
          onChange={(u) => {
            (o(u), l(null));
          }}
        />
        {i && (
          <p role="alert" className="text-sm text-danger">
            {i}
          </p>
        )}
      </div>
    </Sheet>
  );
}
