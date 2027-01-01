"use client";
import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { LandingHome, LandingLegal, setNavHandler, useLandingLang } from "./landing-app";

type Plan = "free" | "bronze" | "silver" | "gold";
const PLAN_NAMES: Record<string, [string, string]> = {
  free: ["المجانية", "Free"],
  bronze: ["البرونزية", "Bronze"],
  silver: ["الفضية", "Silver"],
  gold: ["الذهبية", "Gold"],
};

function Shell() {
  const [lang] = useLandingLang("staff");
  const [view, setView] = useState<"home" | "privacy" | "terms">("home");
  const [plan, setPlan] = useState<Plan | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const ar = lang === "ar";

  useEffect(() => {
    const asked = window.location.hash.slice(1);
    if (asked === "privacy" || asked === "terms") setView(asked);
    (window as unknown as { __zlRoot?: HTMLElement }).__zlRoot = rootRef.current ?? undefined;
    setNavHandler((href: string) => {
      const u = new URL(href, "https://zaytoon.site");
      if (u.pathname === "/signup") {
        // Owners open their own account now.
        window.location.href = `/signup?plan=${(u.searchParams.get("plan") as Plan) || "free"}`;
      } else if (u.pathname === "/privacy" || u.pathname === "/terms") {
        setView(u.pathname === "/privacy" ? "privacy" : "terms");
        window.scrollTo({ top: 0 });
      } else if (u.pathname === "/") {
        setView("home");
        window.scrollTo({ top: 0 });
      } else {
        window.location.href = href;
      }
    });
    const el = rootRef.current;
    const onClick = (e: MouseEvent) => {
      const a = (e.composedPath().find((n) => (n as HTMLElement).tagName === "A") as HTMLAnchorElement | undefined);
      const h = a?.getAttribute("href");
      if (a && h && h.startsWith("#") && h.length > 1) {
        const t = el?.getRootNode() instanceof ShadowRoot ? (el.getRootNode() as ShadowRoot).getElementById(h.slice(1)) : null;
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: "smooth", block: "start" }); }
      }
    };
    el?.addEventListener("click", onClick);
    return () => el?.removeEventListener("click", onClick);
  }, []);

  return (
    <div ref={rootRef} className="zl-root" dir={ar ? "rtl" : "ltr"} lang={ar ? "ar" : "en"}>
      {view === "home" ? <LandingHome /> : <LandingLegal page={view} />}
      {plan && <PlanModal plan={plan} ar={ar} onClose={() => setPlan(null)} />}
    </div>
  );
}

function PlanModal({ plan, ar, onClose }: { plan: Plan; ar: boolean; onClose: () => void }) {
  const t = (a: string, e: string) => (ar ? a : e);
  const [state, setState] = useState<"idle" | "sending" | "ok" | "err">("idle");
  const [f, setF] = useState({ name: "", restaurant: "", phone: "", email: "", message: "" });
  const [pl, setPl] = useState<Plan>(plan);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name,
          email: f.email,
          phone: f.phone,
          company: f.restaurant,
          service: `Menu landing – Plan: ${PLAN_NAMES[pl]?.[1] ?? pl}`,
          message:
            `${f.message || "-"}\n\n(Plan requested: ${PLAN_NAMES[pl]?.[1] ?? pl} / ${PLAN_NAMES[pl]?.[0] ?? pl} · restaurant: ${f.restaurant || "-"} · language: ${ar ? "ar" : "en"})`,
        }),
      });
      setState(r.ok ? "ok" : "err");
    } catch {
      setState("err");
    }
  }

  return (
    <div className="zl-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="zl-modal" onClick={(e) => e.stopPropagation()}>
        <button className="zl-x" onClick={onClose} aria-label={t("إغلاق", "Close")}>×</button>
        {state === "ok" ? (
          <div className="zl-done">
            <div className="zl-check">✓</div>
            <h3>{t("وصل طلبك", "Request received")}</h3>
            <p>{t("منتواصل معك قريباً على رقمك أو إيميلك.", "We'll get back to you shortly by phone or email.")}</p>
            <button className="zl-btn" onClick={onClose}>{t("تمام", "Done")}</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h3>{t("اطلب الباقة", "Request a plan")}</h3>
            <p className="zl-sub">{t("عبّي بياناتك ومنتواصل معك لتفعيل منيو مطعمك.", "Leave your details and we'll set up your restaurant menu.")}</p>
            <label>{t("الباقة", "Plan")}
              <select value={pl} onChange={(e) => setPl(e.target.value as Plan)}>
                {Object.keys(PLAN_NAMES).map((k) => <option key={k} value={k}>{PLAN_NAMES[k][ar ? 0 : 1]}</option>)}
              </select>
            </label>
            <label>{t("الاسم", "Your name")}
              <input required value={f.name} onChange={set("name")} autoComplete="name" />
            </label>
            <label>{t("اسم المطعم", "Restaurant name")}
              <input required value={f.restaurant} onChange={set("restaurant")} />
            </label>
            <div className="zl-row">
              <label>{t("الجوال / واتساب", "Phone / WhatsApp")}
                <input required dir="ltr" inputMode="tel" value={f.phone} onChange={set("phone")} autoComplete="tel" />
              </label>
              <label>{t("الإيميل", "Email")}
                <input required type="email" dir="ltr" value={f.email} onChange={set("email")} autoComplete="email" />
              </label>
            </div>
            <label>{t("ملاحظات (اختياري)", "Notes (optional)")}
              <textarea rows={3} value={f.message} onChange={set("message")} />
            </label>
            {state === "err" && <p className="zl-err">{t("ما انبعت الطلب، جرّب مرة تانية أو راسلنا واتساب.", "Couldn't send. Please try again or message us on WhatsApp.")}</p>}
            <button className="zl-btn" disabled={state === "sending"}>
              {state === "sending" ? t("جاري الإرسال…", "Sending…") : t("إرسال الطلب", "Send request")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LandingHost() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const sr = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    sr.innerHTML = "";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/menu-landing/landing.css?v=1";
    sr.appendChild(link);
    const mount = document.createElement("div");
    mount.style.visibility = "hidden";
    sr.appendChild(mount);
    link.addEventListener("load", () => { mount.style.visibility = "visible"; });
    link.addEventListener("error", () => { mount.style.visibility = "visible"; });
    const root: Root = createRoot(mount);
    root.render(<Shell />);
    return () => { setTimeout(() => root.unmount(), 0); };
  }, []);
  return <div ref={hostRef} style={{ display: "block", minHeight: "100vh" }} />;
}
