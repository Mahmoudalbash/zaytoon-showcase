"use client";
import { Fragment, useState } from "react";
import { Card, ConfirmSheet, PlanGate, useDash } from "./kit";
import { useSession } from "../ui/preferences";
import { payments } from "../data/pay";
import { Button, Field, cx } from "../ui/basics";
import { CircleCheckIcon, ExternalLinkIcon } from "../ui/icons";
import { PasswordField } from "../account/AuthLayout";

export function AccountTab() {
  let { db, tx, toast } = useDash(),
    [n] = useSession(),
    r = db.billing?.gateway,
    [o, i] = useState(""),
    [l, u] = useState(null),
    [c, f] = useState(false),
    [m, p] = useState(false),
    [y, S] = useState(false),
    v = {
      publishable: tx(
        "هاد المفتاح العام (pk). بدنا المفتاح السري اللي بيبلّش بـ sk",
        "That's the publishable key (pk). We need the secret one starting with sk",
      ),
      format: tx("المفتاح لازم يبلّش بـ sk_live_ أو sk_test_", "The key should start with sk_live_ or sk_test_"),
      rejected: tx("ميسر رفضت المفتاح. تأكد إنك نسخته كامل", "Moyasar rejected the key. Check you copied all of it"),
      network: tx("ما قدرنا نوصل لميسر، جرّب بعد شوي", "We couldn't reach Moyasar, try again shortly"),
      limit: tx("محاولات كتير، انطر ربع ساعة", "Too many attempts, wait 15 minutes"),
    },
    w = async () => {
      (f(true), u(null));
      let x = await payments.connect(o);
      if ((f(false), !x.ok)) return u(v[x.error ?? ""] ?? v.network);
      (i(""), p(false), toast(tx("انربط حساب ميسر", "Moyasar connected")));
    },
    b = [
      tx(
        "اعمل حساب بميسر باسم مطعمك، وكمّل التوثيق عندهم.",
        "Create a Moyasar account in your restaurant's name and finish verification.",
      ),
      tx("من لوحة ميسر: الإعدادات، ثم مفاتيح API.", "In Moyasar's dashboard open Settings, then API keys."),
      tx(
        "انسخ المفتاح السري (Secret key) والصقه هون. للتجربة استعمل مفتاح sk_test.",
        "Copy the secret key and paste it here. Use an sk_test key to try it.",
      ),
    ];
  return (
    <Card
      title={tx("حساب ميسر", "Moyasar account")}
      text={tx(
        "المصاري بتروح لحسابك مباشرة، مش لزيتون. وبيانات البطاقات ما بتمرّ علينا.",
        "Money goes straight to your account, not to Zaytoon. Card details never pass through us.",
      )}
      action={
        r ? (
          <span
            className={cx(
              "rounded-lg px-2.5 py-1 text-xs font-semibold",
              r.live ? "bg-brand-soft text-brand-ink" : "bg-alert-soft text-alert",
            )}
          >
            {r.live ? tx("مربوط", "Connected") : tx("مفتاح تجريبي", "Test key")}
          </span>
        ) : (
          <span className="rounded-lg bg-surface-2 px-2.5 py-1 text-xs font-semibold text-muted">
            {tx("مش مربوط", "Not connected")}
          </span>
        )
      }
    >
      <PlanGate feature="onlinePayment">
        {n?.acting ? (
          <p className="leading-7 text-muted">
            {tx(
              "المفتاح بيحطه صاحب المطعم بنفسه من حسابه، حتى ما يمرّ على حدا.",
              "The restaurant's owner enters the key from their own account, so nobody else handles it.",
            )}
          </p>
        ) : (
          <>
            {r && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface-2 p-4">
                <CircleCheckIcon size={22} className="shrink-0 text-brand-ink" />
                <p className="min-w-0 flex-1 font-semibold">
                  {tx("المفتاح", "Key")}{" "}
                  <bdi dir="ltr" className="num">
                    {r.live ? "sk_live" : "sk_test"}_••••{r.hint}
                  </bdi>
                </p>
                {!m && (
                  <Button variant="outline" onClick={() => p(true)}>
                    {tx("غيّر المفتاح", "Change key")}
                  </Button>
                )}
                <Button variant="ghost" className="text-danger" onClick={() => S(true)}>
                  {tx("افصل", "Disconnect")}
                </Button>
              </div>
            )}
            {r && !r.live && (
              <p role="status" className="mt-3 rounded-xl bg-alert-soft p-3 text-sm leading-6 text-alert">
                {tx(
                  "بالمفتاح التجريبي ما بينسحب أي مبلغ حقيقي. وبالموقع المنشور الدفع بيضل مخفي لحد ما تحط مفتاح sk_live.",
                  "A test key never charges real money. On the live site, online payment stays hidden until you add an sk_live key.",
                )}
              </p>
            )}
            {(!r || m) && (
              <form
                className={cx(r && "mt-4")}
                onSubmit={(x) => {
                  (x.preventDefault(), w());
                }}
              >
                {!r && (
                  <ol className="mb-4 space-y-2.5">
                    {b.map((x, k) => (
                      <li key={x} className="flex gap-3 text-sm leading-7">
                        <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft font-bold text-brand-ink">
                          {k + 1}
                        </span>
                        {x}
                      </li>
                    ))}
                  </ol>
                )}
                <Field
                  label={tx("المفتاح السري", "Secret key")}
                  error={l}
                  hint={tx(
                    "بيتشفّر عنا وما بيظهر مرة تانية. لا تبعته لحدا، ولا حتى إلنا",
                    "Encrypted, and never shown again. Don't send it to anyone, not even us",
                  )}
                >
                  <PasswordField
                    tx={tx}
                    autoComplete="new-password"
                    value={o}
                    onChange={(x) => {
                      (i(x), u(null));
                    }}
                  />
                </Field>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button type="submit" busy={c} disabled={!o.trim()}>
                    {tx("افحصه واربط", "Check and connect")}
                  </Button>
                  <a
                    href="https://dashboard.moyasar.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-brand-ink hover:bg-surface-2"
                  >
                    <ExternalLinkIcon size={17} /> {tx("افتح ميسر", "Open Moyasar")}
                  </a>
                </div>
              </form>
            )}
          </>
        )}
      </PlanGate>
      <ConfirmSheet
        open={y}
        onClose={() => S(false)}
        title={tx("فصل ميسر", "Disconnect Moyasar")}
        action={tx("افصل", "Disconnect")}
        text={tx(
          "الدفع الإلكتروني بيختفي من عند الزبون فوراً. وإرجاع مبالغ الطلبات القديمة بيصير من لوحة ميسر.",
          "Online payment disappears for customers right away. Refunds for past orders are then done in Moyasar's dashboard.",
        )}
        onConfirm={async () => {
          S(false);
          let x = await payments.disconnect();
          toast(x.ok ? tx("انفصل حساب ميسر", "Moyasar disconnected") : v.network, {
            bad: !x.ok,
          });
        }}
      />
    </Card>
  );
}
