"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useSite } from "@/hooks/useSite";
import { LOCALES, withoutLocale, type Locale } from "@/lib/locales";

const LOCALE_NAMES: Record<Locale, string> = { ar: "العربية", nl: "Nederlands", en: "English" };

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { t, dir, copy, locale, href } = useSite();
  const [isOpen, setIsOpen] = useState(false);

  const path = withoutLocale(pathname);
  const links = [
    { name: t.nav.services, path: "/services" },
    { name: t.nav.work, path: "/work" },
    { name: t.nav.about, path: "/about" },
    { name: copy.contact.menu, path: "/contact" },
  ];

  function switchLocale(next: Locale) {
    setIsOpen(false);
    router.push(path === "/" ? `/${next}` : `/${next}${path}`);
  }

  const language = (
    <select
      value={locale}
      onChange={(event) => switchLocale(event.target.value as Locale)}
      aria-label={copy.menu.language}
      className="min-h-11 cursor-pointer rounded-lg border border-white/40 bg-primary px-3 text-white"
    >
      {LOCALES.map((code) => (
        <option key={code} value={code} lang={code}>{LOCALE_NAMES[code]}</option>
      ))}
    </select>
  );

  const nav = links.map((link) => (
    <Link
      key={link.path}
      href={href(link.path)}
      onClick={() => setIsOpen(false)}
      aria-current={path === link.path ? "page" : undefined}
      className="py-3 decoration-secondary decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
    >
      {link.name}
    </Link>
  ));

  return (
    <header dir={dir} className="sticky top-0 z-50 border-b border-white/15 bg-primary text-white">
      <div className="container flex h-20 items-center justify-between gap-6">
        <Link href={href("/")} onClick={() => setIsOpen(false)} className="shrink-0">
          <Image src="/logo-white.svg" alt="Zaytoon" width={377} height={382} className="h-12 w-auto brightness-0 invert" priority />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav}
          {language}
        </nav>

        <button
          type="button"
          className="-me-3 p-3 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? copy.menu.close : copy.menu.open}
        >
          {isOpen ? <X size={24} aria-hidden="true" /> : <Menu size={24} aria-hidden="true" />}
        </button>
      </div>

      {isOpen && (
        <nav id="mobile-menu" className="container flex flex-col border-t border-white/15 pb-6 pt-3 text-lg md:hidden">
          {nav}
          <div className="mt-3">{language}</div>
        </nav>
      )}
    </header>
  );
}
