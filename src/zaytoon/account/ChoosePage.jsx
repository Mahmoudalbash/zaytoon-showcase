"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { account, fetchSession, homeOf, keepSession } from "../data/account";
import { branchName } from "../lib/branches";
import { Button, Money, cx } from "../ui/basics";
import { ChevronLeftIcon, ChevronRightIcon, LogOutIcon, StoreIcon } from "../ui/icons";
import { staffText } from "../ui/orderStatus";
import { useStaffLanguage } from "../ui/preferences";
import { AuthLayout } from "./AuthLayout";

/** After signing in, an owner with several branches says which one to work on. */
export function ChoosePage() {
  const router = useRouter();
  const [lang] = useStaffLanguage("staff");
  const tx = staffText(lang);
  const [branches, setBranches] = useState(null);
  const [opening, setOpening] = useState(null);
  const [failed, setFailed] = useState(false);
  const Arrow = lang === "ar" ? ChevronLeftIcon : ChevronRightIcon;

  useEffect(() => {
    fetchSession().then(async (who) => {
      if (!who) return setFailed(true);
      if (!who.session) return router.replace("/login");
      keepSession(who.session);
      if (who.session.role !== "owner") return router.replace(homeOf(who.session));
      const list = await account.branches();
      if (!list) return setFailed(true);
      if (list.length < 2) return router.replace("/dashboard");
      setBranches(list);
    });
  }, [router]);

  const open = async (slug) => {
    setOpening(slug);
    setFailed(false);
    if (await account.switchBranch(slug)) return router.push("/dashboard");
    setOpening(null);
    setFailed(true);
  };

  return (
    <AuthLayout
      title={tx("كل فروعك بمكان واحد", "All your branches in one place")}
      text={tx("كل فرع إله طلباته وأصنافه وكاشريه.", "Each branch has its own orders, items and cashiers.")}
    >
      <h1 className="text-3xl font-bold">{tx("أي فرع بدك تفتح؟", "Which branch do you want to open?")}</h1>
      <p className="mt-2 text-muted">{tx("بتقدر تبدّل من اللوحة أي وقت", "You can switch from the dashboard any time")}</p>
      {failed && (
        <p role="alert" className="mt-5 rounded-xl bg-danger-soft p-3 text-sm font-semibold text-danger">
          {tx("ما قدرنا نفتح الفرع، جرّب من جديد", "We couldn't open the branch, try again")}
        </p>
      )}
      <ul className="mt-7 space-y-3" aria-busy={!branches}>
        {!branches && !failed && [1, 2, 3].map((n) => <li key={n} className="skeleton h-20 rounded-2xl" />)}
        {branches?.map((b) => (
          <li key={b.slug}>
            <button
              type="button"
              disabled={(b.stopped && !b.off) || opening !== null}
              onClick={() => open(b.slug)}
              className={cx(
                "flex min-h-20 w-full items-center gap-4 rounded-2xl border border-line bg-surface p-4 text-start transition",
                "enabled:hover:bg-surface-2 disabled:opacity-60",
              )}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-ink">
                <StoreIcon size={22} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-lg font-bold">{branchName(b, lang)}</span>
                <span className="num block text-sm text-muted">
                  {b.stopped ? (
                    tx("موقوف", "Stopped")
                  ) : (
                    <>
                      {tx("اليوم", "Today")}: {b.count} {tx("طلب", "orders")} · <Money v={b.total} c={b.currency} lang={lang} />
                    </>
                  )}
                </span>
              </span>
              {opening === b.slug ? (
                <span className="size-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
              ) : (
                <Arrow size={20} className="shrink-0 text-muted" />
              )}
            </button>
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        className="mt-6"
        onClick={async () => {
          await account.signOut();
          router.replace("/login");
        }}
      >
        <LogOutIcon size={18} /> {tx("تسجيل الخروج", "Sign out")}
      </Button>
    </AuthLayout>
  );
}
