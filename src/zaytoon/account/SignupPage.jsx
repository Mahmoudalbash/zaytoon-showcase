"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { call } from "../data/api";
import { account, accountErrors, homeOf } from "../data/account";
import { COUNTRIES } from "../lib/countries";
import { guessCountry } from "../lib/phone";
import { PLANS, planSoon } from "../lib/plans";
import { slugFrom } from "../lib/slug";
import { Button, Field, Sheet, cx, inputClass } from "../ui/basics";
import { ArrowLeftIcon, ArrowRightIcon, PencilIcon, RotateCcwIcon } from "../ui/icons";
import { PhoneField, lengthText } from "../ui/PhoneField";
import { PLAN_IDS, PlanTable } from "../ui/PlanCards";
import { staffText } from "../ui/orderStatus";
import { useStaffLanguage } from "../ui/preferences";
import { AuthLayout, PasswordField } from "./AuthLayout";

const EMPTY = { restaurant: "", slug: "", name: "", phone: "", email: "", password: "" };
const SLUG = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;

/** An owner opens an account and lands in the dashboard at once. */
export function SignupPage() {
  const router = useRouter();
  const asked = useSearchParams().get("plan");
  const [lang] = useStaffLanguage("staff");
  const tx = staffText(lang);
  const [wanted, setPlan] = useState(PLANS[asked] ? asked : "free");
  const [form, setForm] = useState(EMPTY);
  const [ownSlug, setOwnSlug] = useState(false); // typed by hand, no longer follows the name
  const [country, setCountry] = useState("sa");
  const plan = planSoon(wanted, country) ? "silver" : wanted;
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [compare, setCompare] = useState(false);
  const Arrow = lang === "ar" ? ArrowLeftIcon : ArrowRightIcon;

  useEffect(() => {
    const guess = guessCountry()?.toLowerCase();
    if (COUNTRIES.some((c) => c.id === guess)) setCountry(guess);
  }, []);

  const set = (change) => {
    setForm((f) => ({ ...f, ...change }));
    setError(null);
  };

  // Say it while they type, not after the whole form.
  useEffect(() => {
    if (!SLUG.test(form.slug)) return;
    const wait = setTimeout(async () => {
      const got = await call("GET", `/slug/${form.slug}`).catch(() => null);
      if (got?.ok && got.value === false) setError("slugtaken");
    }, 500);
    return () => clearTimeout(wait);
  }, [form.slug]);

  const submit = async (event) => {
    event.preventDefault();
    if (!form.restaurant.trim() || !form.name.trim()) return setError("name");
    if (!SLUG.test(form.slug)) {
      setOwnSlug(true);
      return setError("slug");
    }
    setBusy(true);
    const got = await account.signUp({ ...form, plan, country });
    setBusy(false);
    if (!got.ok) return setError(got.error);
    router.push(homeOf(got.value));
  };

  const problem = (...codes) => (codes.includes(error) ? accountErrors(tx, error) : null);
  const text = (key, label, codes, extra) => (
    <Field label={label} error={problem(...codes)}>
      <input
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
        className={cx(inputClass, extra?.dir && "rtl:text-right")}
        {...extra}
      />
    </Field>
  );

  return (
    <AuthLayout
      title={tx("المنيو تبعك جاهز بدقايق", "Your menu, ready in minutes")}
      text={tx(
        "ضيف أصنافك، نزّل رمز QR، وابدأ استقبل طلبات من نفس اليوم.",
        "Add your items, download the QR code and start taking orders the same day.",
      )}
    >
      <h1 className="text-3xl font-bold">{tx("اعمل حساب لمطعمك", "Create your restaurant's account")}</h1>
      <form onSubmit={submit} noValidate className="mt-7 space-y-5">
        <div>
          <p className="mb-1.5 text-sm font-medium">{tx("الباقة", "Plan")}</p>
          <div role="radiogroup" aria-label={tx("الباقة", "Plan")} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {PLAN_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={plan === id}
                disabled={planSoon(id, country)}
                onClick={() => setPlan(id)}
                className={cx(
                  "min-h-11 rounded-xl border-2 px-2 text-sm font-semibold transition",
                  plan === id
                    ? "border-brand bg-brand-soft text-brand-ink"
                    : "border-line bg-surface hover:bg-surface-2",
                  planSoon(id, country) && "opacity-55",
                )}
              >
                {PLANS[id].name[lang]}
                {planSoon(id, country) && <span className="block text-xs font-normal">{tx("قريباً", "Soon")}</span>}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setCompare(true)}
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-ink"
          >
            {tx("شو الفرق بينهم؟", "What's the difference?")}
          </button>
          {plan !== "free" && (
            <p className="rounded-xl bg-brand-soft p-3.5 text-sm leading-6 text-brand-ink">
              {tx(
                `حسابك بيبلّش مجاني فوراً، ومنتواصل معك للدفع وتفعيل الباقة ${PLANS[plan].name.ar}.`,
                `Your account starts free right away. We'll contact you to pay and switch on ${PLANS[plan].name.en}.`,
              )}
            </p>
          )}
        </div>
        <Field label={tx("اسم المطعم", "Restaurant name")} error={form.restaurant.trim() ? null : problem("name")}>
          <input
            value={form.restaurant}
            autoComplete="organization"
            onChange={(e) =>
              set({ restaurant: e.target.value, ...(!ownSlug && { slug: slugFrom(e.target.value) }) })
            }
            className={inputClass}
          />
        </Field>
        {ownSlug ? (
          <div>
            <Field label={tx("رابط المنيو", "Menu link")} error={problem("slug", "slugtaken")}>
              <span
                dir="ltr"
                className="flex min-h-11 items-stretch overflow-hidden rounded-xl border border-line bg-surface focus-within:border-brand"
              >
                <span className="flex items-center bg-surface-2 px-3 text-sm text-muted">zaytoon.site/menu/</span>
                <input
                  autoFocus
                  value={form.slug}
                  maxLength={30}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  onChange={(e) => set({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })}
                  className="min-w-0 flex-1 bg-surface px-3.5 text-base font-semibold focus:outline-none"
                />
              </span>
            </Field>
            <button
              type="button"
              onClick={() => {
                setOwnSlug(false);
                set({ slug: slugFrom(form.restaurant) });
              }}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-ink"
            >
              <RotateCcwIcon size={16} /> {tx("رجّعه يتبع الاسم", "Follow the name again")}
            </button>
          </div>
        ) : (
          form.slug && (
            <div>
              <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3.5">
                <span className="min-w-0">
                  <span className="block text-sm text-muted">{tx("رابط المنيو", "Menu link")}</span>
                  <bdi dir="ltr" className="block break-all text-sm font-semibold">
                    zaytoon.site/menu/{form.slug}
                  </bdi>
                </span>
                <button
                  type="button"
                  onClick={() => setOwnSlug(true)}
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold text-brand-ink"
                >
                  <PencilIcon size={16} /> {tx("غيّر الرابط", "Change link")}
                </button>
              </div>
              {problem("slug", "slugtaken") && (
                <p role="alert" className="mt-1 text-sm text-danger">
                  {problem("slug", "slugtaken")}
                </p>
              )}
            </div>
          )
        )}
        <Field
          label={tx("وين مطعمك؟", "Where is your restaurant?")}
          hint={tx(
            "بتتحدد العملة والتوقيت لحالها، وفيك تغيّرها بعدين",
            "Sets the currency and time zone. You can change them later",
          )}
        >
          <select value={country} onChange={(e) => setCountry(e.target.value)} className={inputClass}>
            {COUNTRIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[lang]}
              </option>
            ))}
          </select>
        </Field>
        {text("name", tx("اسمك", "Your name"), form.name.trim() ? [] : ["name"], { autoComplete: "name" })}
        <PhoneField
          key={country}
          label={tx("واتساب المطعم", "Restaurant WhatsApp")}
          value={form.phone}
          onChange={(phone) => set({ phone })}
          home={country}
          lang={lang}
          wrong={lengthText(tx)}
          search={tx("دوّر على دولة", "Find a country")}
          bad={error === "phone"}
        />
        {text("email", tx("الإيميل", "Email"), ["email", "taken"], {
          dir: "ltr",
          type: "email",
          inputMode: "email",
          autoComplete: "email",
        })}
        <Field
          label={tx("كلمة السر", "Password")}
          hint={tx("8 أحرف على الأقل", "At least 8 characters")}
          error={problem("password")}
        >
          <PasswordField
            tx={tx}
            autoComplete="new-password"
            value={form.password}
            onChange={(password) => set({ password })}
          />
        </Field>
        {["network", "limit", "forbidden", "bad"].includes(error) && (
          <p role="alert" className="rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">
            {accountErrors(tx, error) ?? accountErrors(tx, "network")}
          </p>
        )}
        <Button type="submit" busy={busy} className="min-h-13 w-full text-base">
          {plan === "free" ? tx("ابدأ مجاناً", "Start free") : tx("اعمل الحساب", "Create account")} <Arrow size={18} />
        </Button>
        <p className="text-center text-sm leading-6 text-muted">
          {tx("بإنشاء الحساب إنت موافق على", "By creating an account you agree to the")}{" "}
          <a href="/menu#terms" target="_blank" className="font-semibold underline">
            {tx("شروط الاستخدام", "Terms of use")}
          </a>{" "}
          {tx("و", "and ")}
          <a href="/menu#privacy" target="_blank" className="font-semibold underline">
            {tx("سياسة الخصوصية", "Privacy policy")}
          </a>
        </p>
      </form>
      <p className="mt-6 text-center">
        {tx("عندك حساب؟", "Have an account?")}{" "}
        <Link href="/login" className="font-bold text-brand-ink">
          {tx("ادخل", "Sign in")}
        </Link>
      </p>
      <Sheet
        open={compare}
        variant="wide"
        onClose={() => setCompare(false)}
        title={tx("شو الفرق بين الباقات؟", "What's the difference?")}
        closeLabel={tx("إغلاق", "Close")}
      >
        <div className="p-5">
          <PlanTable lang={lang} tx={tx} />
        </div>
      </Sheet>
    </AuthLayout>
  );
}
