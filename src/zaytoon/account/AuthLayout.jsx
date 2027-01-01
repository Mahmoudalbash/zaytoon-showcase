"use client";
import { useState } from "react";
import { Button, cx, inputClass } from "../ui/basics";
import { EyeIcon, EyeOffIcon, GlobeIcon } from "../ui/icons";
import { useStaffLanguage } from "../ui/preferences";
import { Wordmark } from "../ui/Logo";

export function PasswordField({ value, onChange, autoComplete, tx }) {
  let [r, o] = useState(false);
  return (
    <span className="relative block" dir="ltr">
      <input
        type={r ? "text" : "password"}
        value={value}
        onChange={(i) => onChange(i.target.value)}
        autoComplete={autoComplete}
        className={cx(inputClass, "pr-12")}
      />
      <button
        type="button"
        onClick={() => o(!r)}
        aria-label={r ? tx("أخفي كلمة السر", "Hide password") : tx("أظهر كلمة السر", "Show password")}
        className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted hover:text-ink"
      >
        {r ? <EyeOffIcon size={19} /> : <EyeIcon size={19} />}
      </button>
    </span>
  );
}

export function AuthLayout({ children, title, text }) {
  let [n, r] = useStaffLanguage("staff");
  return (
    <div className="grid min-h-dvh grid-cols-[minmax(0,1fr)] lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative isolate hidden overflow-hidden bg-deep p-12 text-white lg:flex lg:flex-col">
        <img src="/zaytoon/img/site-olives.webp" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-deep via-deep/55 to-deep/25" />
        <a href="/menu">
          <Wordmark lang={n} onDark />
        </a>
        <div className="mt-auto max-w-md">
          <p className="text-balance text-4xl font-bold leading-[1.35]">{title}</p>
          <p className="mt-4 text-lg leading-8 text-white/85">{text}</p>
        </div>
      </aside>
      <main className="flex flex-col px-5 py-5 sm:px-10">
        <div className="flex items-center justify-between">
          <a href="/menu" className="lg:invisible">
            <Wordmark lang={n} />
          </a>
          <Button variant="ghost" onClick={() => r(n === "ar" ? "en" : "ar")}>
            <GlobeIcon size={18} /> {n === "ar" ? "English" : "عربي"}
          </Button>
        </div>
        <div className="mx-auto my-auto w-full max-w-md py-8">{children}</div>
      </main>
    </div>
  );
}
