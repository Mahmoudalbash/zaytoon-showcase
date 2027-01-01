"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AdminHead } from "./kit";
import { Button, cx } from "../ui/basics";
import { DownloadIcon } from "../ui/icons";
import { CompanyMoney } from "./MenuMoney";
import { MenuMoney } from "./MenuOverview";
import { FundsMoney } from "./FundsMoney";
import { MoneySheet } from "./financeForms";
import { exportBooks } from "./financeExport";

export const FINANCE_TABS = ["company", "menu", "funds"];

/** On a phone the row of tabs is wider than the screen. */
const showTab = (tab) => tab?.scrollIntoView({ block: "nearest", inline: "center" });

export function FinancePage(e) {
  let { data, tx } = e,
    asked = useSearchParams().get("view"),
    view = FINANCE_TABS.find((id) => id === asked) ?? "company",
    names = {
      company: tx("زيتون كلها", "All of Zaytoon"),
      menu: tx("المنيو الإلكتروني", "Digital menu"),
      funds: tx("استثمار واحتياط", "Investments & reserve"),
    },
    [adding, setAdding] = useState(null);
  return (
    <>
      <AdminHead
        title={tx("المالية", "Finance")}
        text={tx("كل اللي دخل وكل اللي انصرف، بالدولار.", "Everything in and everything out, in US dollars.")}
      >
        <Button variant="outline" onClick={() => exportBooks(data, tx)}>
          <DownloadIcon size={18} /> {tx("نزّل إكسل", "Export")}
        </Button>
        <Button variant="outline" onClick={() => setAdding("in")}>
          {tx("سجّل دخل", "Record income")}
        </Button>
        <Button onClick={() => setAdding("out")}>{tx("سجّل مصروف", "Record an expense")}</Button>
      </AdminHead>
      <nav className="no-scrollbar -mx-4 mb-5 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {FINANCE_TABS.map((id) => (
          <Link
            key={id}
            href={`/admin?tab=money&view=${id}`}
            scroll={false}
            aria-current={view === id ? "page" : undefined}
            ref={view === id ? showTab : undefined}
            className={cx(
              "flex min-h-12 shrink-0 items-center gap-2 border-b-[3px] px-3.5 font-semibold",
              view === id ? "border-brand text-brand-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {names[id]}
          </Link>
        ))}
      </nav>
      {view === "company" ? <CompanyMoney {...e} /> : view === "menu" ? <MenuMoney {...e} /> : <FundsMoney {...e} />}
      {adding && <MoneySheet {...e} type={adding} onClose={() => setAdding(null)} />}
    </>
  );
}
