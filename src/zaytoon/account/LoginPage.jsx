"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession, useStaffLanguage } from "../ui/preferences";
import { staffText } from "../ui/orderStatus";
import { account, accountErrors, homeOf } from "../data/account";
import { AuthLayout, PasswordField } from "./AuthLayout";
import { Button, Field, cx, inputClass } from "../ui/basics";
import { ZAYTOON, whatsappLink } from "../ui/WhatsApp";

export function LoginPage() {
  let e = useRouter(),
    [t] = useStaffLanguage("staff"),
    a = staffText(t),
    [n] = useSession(),
    [r, o] = useState(""),
    [i, l] = useState(""),
    [u, c] = useState(null),
    [f, m] = useState(false);
  (useEffect(() => {
    account.sync();
  }, []),
    useEffect(() => {
      n && e.replace(homeOf(n));
    }, [n, e]));
  let p = async (y) => {
    (y.preventDefault(), m(true), c(null));
    let S = await account.signIn(r, i);
    if (!S.ok) return (m(false), c(S.error));
    e.replace(homeOf(S.value));
  };
  return (
    <AuthLayout
      title={a("كل طلبات محلّك بمكان واحد", "All your orders in one place")}
      text={a(
        "ادخل كصاحب مطعم أو كاشير، ومنفتحلك شاشتك مباشرة.",
        "Sign in as an owner or a cashier and go straight to your screen.",
      )}
    >
      <h1 className="text-3xl font-bold">{a("تسجيل الدخول", "Sign in")}</h1>
      <p className="mt-2 leading-7 text-muted">
        {a("نفس الصفحة لأصحاب المطاعم وللكاشير.", "One page for restaurant owners and cashiers.")}
      </p>
      <form onSubmit={p} noValidate className="mt-8 space-y-5">
        <Field label={a("الإيميل", "Email")} error={u === "email" ? accountErrors(a, u) : null}>
          <input
            type="email"
            dir="ltr"
            autoComplete="username"
            value={r}
            onChange={(y) => {
              (o(y.target.value), c(null));
            }}
            placeholder="name@example.com"
            className={cx(inputClass, "rtl:text-right")}
          />
        </Field>
        <Field label={a("كلمة السر", "Password")}>
          <PasswordField
            tx={a}
            autoComplete="current-password"
            value={i}
            onChange={(y) => {
              (l(y), c(null));
            }}
          />
        </Field>
        {u && u !== "email" && (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">
            {accountErrors(a, u)}
          </p>
        )}
        <Button type="submit" busy={f} className="min-h-13 w-full text-base">
          {a("دخول", "Sign in")}
        </Button>
      </form>
      <details className="mt-5 text-sm">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand-ink">
          {a("نسيت كلمة السر؟", "Forgot your password?")}
        </summary>
        <div className="rounded-xl bg-surface-2 p-4 leading-7">
          <p>
            <b>{a("كاشير:", "Cashier:")}</b>{" "}
            {a(
              "صاحب المطعم بيعطيك كلمة سر جديدة من صفحة حسابات الكاشير.",
              "Your restaurant owner can set a new one in Cashiers.",
            )}
          </p>
          <p className="mt-1">
            <b>{a("صاحب مطعم:", "Owner:")}</b>{" "}
            <a
              href={whatsappLink(
                ZAYTOON.phone,
                a("مرحباً، نسيت كلمة سر حسابي بزيتون", "Hi, I forgot my Zaytoon password"),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-ink underline"
            >
              {a("راسلنا على واتساب", "Message us on WhatsApp")}
            </a>
          </p>
        </div>
      </details>
      <p className="mt-6 border-t border-line pt-6 text-center">
        {a("ما عندك حساب؟", "No account yet?")}{" "}
        <Link href="/signup" className="font-bold text-brand-ink">
          {a("ابدأ مجاناً", "Start free")}
        </Link>
      </p>
    </AuthLayout>
  );
}
