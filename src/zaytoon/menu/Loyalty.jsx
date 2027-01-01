"use client";
import { Fragment, useState } from "react";
import { fill, loyaltyMessage } from "../lib/orderTexts";
import { customerText, errorKey } from "../texts/customer";
import { memberByPhone, rewardCost } from "../lib/loyalty";
import { Button, cx, inputClass } from "../ui/basics";
import { GiftIcon, StarIcon } from "../ui/icons";
import { latinDigits } from "../lib/phone";
import { menuActions } from "../data/hooks";

export function loyaltyBalanceText(e, t) {
  let a = e.restaurant.loyalty;
  return fill(customerText(t)(a.mode === "stamps" ? "loy_stamps" : "loy_points"), {
    n: rewardCost(a),
    r: loyaltyMessage(e, t),
  });
}

export function LoyaltyProgress({ db, balance, lang }) {
  let n = customerText(lang),
    r = db.restaurant.loyalty,
    o = rewardCost(r),
    i = o - balance;
  return (
    <div>
      {r.mode === "stamps" && o <= 12 ? (
        <ul className="grid grid-cols-5 gap-2" aria-label={`${Math.min(balance, o)} / ${o}`}>
          {Array.from(
            {
              length: o,
            },
            (l, u) => (
              <li
                key={u}
                className={cx(
                  "mx-auto grid size-10 place-items-center rounded-full border-2 text-sm font-bold",
                  u < balance ? "border-brand bg-brand text-on-brand" : "border-dashed border-line text-muted",
                )}
              >
                {u < balance ? (
                  <StarIcon size={18} fill="currentColor" />
                ) : u === o - 1 ? (
                  <GiftIcon size={18} />
                ) : (
                  <span className="num">{u + 1}</span>
                )}
              </li>
            ),
          )}
        </ul>
      ) : (
        <div className="h-3 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-brand"
            style={{
              width: `${Math.min(100, (balance / o) * 100)}%`,
            }}
          />
        </div>
      )}
      <p className="num mt-3 text-center text-sm font-semibold">
        <span dir="ltr">
          {balance}
          {" / "}
          {o}
        </span>
        {" · "}
        {i > 0
          ? fill(n("loy_left"), {
              n: i,
            })
          : n("loy_ready")}
      </p>
    </div>
  );
}

export function ConsentBox({ value, onChange, label }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input
        type="password"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        maxLength={4}
        value={value}
        onChange={(n) => onChange(latinDigits(n.target.value).replace(/\D/g, ""))}
        className={cx(inputClass, "num max-w-36 text-center text-xl font-bold tracking-[.4em]")}
      />
    </label>
  );
}

export function LoyaltyEarned({ db, order, lang }) {
  let n = customerText(lang),
    r = memberByPhone(db, order.customer.phone);
  if (!r) return null;
  let o = db.ledger.reduce(
    (i, l) => (l.orderId === order.id && l.memberId === r.id && l.reason === "order" ? i + l.delta : i),
    0,
  );
  return !o && order.status === "completed" ? null : (
    <p
      role="status"
      className={cx(
        "mt-5 flex items-center gap-3 rounded-2xl p-4 font-semibold",
        o ? "bg-brand-soft text-brand-ink" : "bg-surface-2 text-sm text-muted",
      )}
    >
      <GiftIcon size={20} className="shrink-0" />{" "}
      <span className="num">
        {o
          ? fill(n("loy_earned"), {
              n: o,
            })
          : n("loy_soon")}
      </span>
    </p>
  );
}

export function LoyaltyCard({ db, lang, phone, name, using, rewardValue, onReward }) {
  let l = customerText(lang),
    u = db.restaurant,
    [c, f] = useState(null),
    [m, p] = useState(""),
    [y, S] = useState(false),
    [v, w] = useState(false),
    [b, x] = useState(null),
    [k, I] = useState(false),
    [E, z] = useState(null),
    [C, O] = useState(false),
    T = db.items.find((M) => M.id === u.loyalty.reward.itemId),
    A = (M) => {
      (f(M), z(null), p(""));
    },
    B = async () => {
      I(true);
      let M =
          c === "join"
            ? await menuActions(u.slug).joinLoyalty({
                phone: phone,
                pin: m,
                name: name,
                consent: y,
                offers: v,
              })
            : null,
        R = M && !M.ok ? M : await menuActions(u.slug).openCard(phone, m);
      if ((I(false), !R.ok)) return z(R.error);
      (x(R.value.balance), w(R.value.offers), O(!!M), z(null));
    };
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="flex items-center gap-2 font-bold">
        <GiftIcon size={19} className="text-brand-ink" /> {l("loy_title")}
      </h3>
      <p className="mt-0.5 text-sm leading-6 text-muted">{loyaltyBalanceText(db, lang)}</p>
      {b !== null ? (
        <div className="mt-4 space-y-3">
          <LoyaltyProgress db={db} balance={b} lang={lang} />
          {C && (
            <p role="status" className="rounded-xl bg-brand-soft p-3 text-sm font-semibold text-brand-ink">
              {l("loy_joined")}
            </p>
          )}
          {u.loyalty.offers && (
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line px-3.5 text-sm font-semibold">
              <input
                type="checkbox"
                checked={v}
                onChange={async (M) => {
                  let R = M.target.checked;
                  w(R);
                  let V = await menuActions(u.slug).setOffers(phone, m, R);
                  V.ok || (w(!R), z(V.error));
                }}
                className="size-5 shrink-0 accent-[var(--brand)]"
              />{" "}
              {l("loy_offers")}
            </label>
          )}
          {E && (
            <p role="alert" className="text-sm text-danger">
              {l(errorKey(E))}
            </p>
          )}
          {onReward &&
            b >= rewardCost(u.loyalty) &&
            (rewardValue ? (
              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-brand-soft px-3.5 font-semibold text-brand-ink">
                <input
                  type="checkbox"
                  checked={!!using}
                  onChange={(M) => onReward(M.target.checked ? m : null)}
                  className="size-5 accent-[var(--brand)]"
                />{" "}
                {l("loy_use")}
              </label>
            ) : (
              <p className="text-sm text-alert">
                {fill(l("loy_needitem"), {
                  v: T ? (T.name[lang] ?? T.name.en) : "",
                })}
              </p>
            ))}
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant={c === "have" ? "primary" : "soft"} aria-pressed={c === "have"} onClick={() => A("have")}>
              {l("loy_have")}
            </Button>
            <Button variant={c === "join" ? "primary" : "soft"} aria-pressed={c === "join"} onClick={() => A("join")}>
              {l("loy_join")}
            </Button>
          </div>
          {c && (
            <div className="mt-4 space-y-3">
              <ConsentBox
                label={l(c === "join" ? "loy_newpin" : "loy_pin")}
                value={m}
                onChange={(M) => {
                  (p(M), z(null));
                }}
              />
              {c === "join" && (
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm leading-6">
                  <input
                    type="checkbox"
                    checked={y}
                    onChange={(M) => {
                      (S(M.target.checked), z(null));
                    }}
                    className="size-5 shrink-0 accent-[var(--brand)]"
                  />{" "}
                  {l("loy_consent")}
                </label>
              )}
              {c === "join" && u.loyalty.offers && (
                <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm leading-6">
                  <input
                    type="checkbox"
                    checked={v}
                    onChange={(M) => w(M.target.checked)}
                    className="size-5 shrink-0 accent-[var(--brand)]"
                  />{" "}
                  {l("loy_offers")}
                </label>
              )}
              {E && (
                <p role="alert" className="text-sm text-danger">
                  {l(errorKey(E))}
                </p>
              )}
              <Button busy={k} onClick={B}>
                {l(c === "join" ? "loy_join" : "loy_open")}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
