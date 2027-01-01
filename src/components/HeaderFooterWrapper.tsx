"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { withoutLocale } from "@/lib/locales";

/** Parts of the site that bring their own header and footer. */
const OWN_FRAME = /^\/(admin|auth|login|signup|choose|team|menu|dashboard|cashier|delivery)(\/|$)/;

export function HeaderFooterWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (OWN_FRAME.test(withoutLocale(pathname))) return <>{children}</>;

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
