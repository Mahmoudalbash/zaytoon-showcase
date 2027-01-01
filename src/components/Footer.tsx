"use client";

import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { useSite } from "@/hooks/useSite";

const SOCIALS = [
  { name: "Instagram", href: "https://www.instagram.com/zaytoon.site", icon: <Instagram size={20} aria-hidden="true" /> },
  { name: "Facebook", href: "https://www.facebook.com/share/17ijKPJVG9/", icon: <Facebook size={20} aria-hidden="true" /> },
  { name: "WhatsApp", href: "https://wa.me/963940829908", icon: <WhatsAppIcon /> },
];

export default function Footer() {
  const { t, dir, copy, href } = useSite();

  const links = [
    { name: t.nav.home, href: href("/") },
    { name: t.nav.services, href: href("/services") },
    { name: t.nav.work, href: href("/work") },
    { name: t.nav.about, href: href("/about") },
    { name: copy.contact.menu, href: href("/contact") },
  ];

  return (
    <footer dir={dir} className="bg-primary-dark text-white">
      <div className="container grid gap-10 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-heading text-xl font-semibold">Zaytoon</p>
          <p className="mt-3 max-w-sm leading-relaxed text-muted">{copy.footer.about}</p>
          <p className="mt-4"><a href="mailto:info@zaytoon.site" className="underline underline-offset-4">info@zaytoon.site</a></p>
        </div>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="inline-block py-1.5 hover:underline">{link.name}</Link>
            </li>
          ))}
        </ul>
        <div>
          <p className="font-semibold">{copy.footer.follow}</p>
          <ul className="-ms-3 mt-2 flex">
            {SOCIALS.map((social) => (
              <li key={social.name}>
                <a href={social.href} target="_blank" rel="noreferrer" aria-label={social.name} className="block p-3 hover:text-secondary">
                  {social.icon}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="container border-t border-white/15 py-6 text-sm text-muted">© {new Date().getFullYear()} Zaytoon</p>
    </footer>
  );
}
