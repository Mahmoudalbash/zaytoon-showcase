"use client";

import { ButtonLink, TextLink } from "@/components/site/ButtonLink";
import { PageIntro } from "@/components/site/PageIntro";
import { useSite } from "@/hooks/useSite";

const SERVICES = [
  { id: "qr-menu", key: "qrMenu" },
  { id: "web", key: "web" },
  { id: "design", key: "design" },
  { id: "ads", key: "ads" },
  { id: "social", key: "social" },
  { id: "seo", key: "seo" },
  { id: "strategy", key: "strategy" },
  { id: "color-grading", key: "colorGrading" },
  { id: "ai-video", key: "aiVideo" },
] as const;

export default function Services() {
  const { t, dir, copy, href } = useSite();

  return (
    <div dir={dir}>
      <PageIntro title={t.services.pageTitle} lead={t.services.pageSubtitle} />

      <div className="container divide-y divide-black/15">
        {SERVICES.map(({ id, key }) => {
          const service = t.services.list[key];
          return (
            <section key={id} id={id} className="grid scroll-mt-24 gap-6 py-14 lg:grid-cols-[3fr_2fr] lg:gap-16">
              <div>
                <h2 className="text-2xl font-semibold leading-tight md:text-3xl">{service.title}</h2>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-mid">{service.description}</p>
                {id === "qr-menu" && (
                  <p className="mt-6"><TextLink href="/menu">{copy.menuPrices}</TextLink></p>
                )}
              </div>
              <ul className="list-disc space-y-2 ps-5 marker:text-accent">
                {service.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
              </ul>
            </section>
          );
        })}
      </div>

      <section className="bg-muted">
        <div className="container py-16 md:py-20">
          <h2 className="text-3xl font-semibold leading-tight">{t.services.notSure}</h2>
          <p className="mb-8 mt-4 max-w-2xl text-lg text-text-mid">{t.services.hopOnCall}</p>
          <ButtonLink href={href("/contact")}>{copy.hero.contact}</ButtonLink>
        </div>
      </section>
    </div>
  );
}
