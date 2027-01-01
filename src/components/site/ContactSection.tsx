"use client";

import { Mail, Phone } from "lucide-react";
import { useSite } from "@/hooks/useSite";
import { ContactForm } from "./ContactForm";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function ContactSection({ asPage = false }: { asPage?: boolean }) {
  const { copy, t } = useSite();
  const Heading = asPage ? "h1" : "h2";

  const channels = [
    { icon: <Mail size={20} aria-hidden="true" />, label: t.contact.emailUs, value: "info@zaytoon.site", href: "mailto:info@zaytoon.site" },
    { icon: <Phone size={20} aria-hidden="true" />, label: t.contact.callUs, value: "+963 940 829 908", href: "tel:+963940829908" },
    { icon: <WhatsAppIcon />, label: t.contact.whatsappUs, value: "+963 940 829 908", href: "https://wa.me/963940829908" },
  ];

  return (
    <section className="bg-primary text-white">
      <div className="container grid gap-12 py-16 md:py-24 lg:grid-cols-[2fr_3fr]">
        <div>
          <Heading className="text-balance text-3xl font-semibold leading-tight md:text-4xl">{copy.contact.title}</Heading>
          <p className="mt-4 text-lg leading-relaxed text-muted">{copy.contact.lead}</p>
          <ul className="mt-8 space-y-5">
            {channels.map((channel) => (
              <li key={channel.href}>
                <a href={channel.href} className="group flex items-center gap-4">
                  <span className="text-secondary">{channel.icon}</span>
                  <span>
                    <span className="block text-sm text-muted">{channel.label}</span>
                    <span dir="ltr" className="font-semibold group-hover:underline">{channel.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
