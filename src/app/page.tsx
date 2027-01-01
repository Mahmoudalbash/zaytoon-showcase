"use client";
import "@/app/globals.css";

import { ButtonLink, TextLink } from "@/components/site/ButtonLink";
import { ContactSection } from "@/components/site/ContactSection";
import { MenuPreview } from "@/components/site/MenuPreview";
import { useSite } from "@/hooks/useSite";

const HOME_SERVICES = ["web", "design", "ads", "social", "seo", "strategy"] as const;

export default function Home() {
  const { t, dir, copy, href } = useSite();
  const clientSites = t.work.projects.slice(0, 3);

  return (
    <div dir={dir}>
      <section className="bg-primary text-white">
        <div className="container grid items-center gap-12 pt-12 lg:grid-cols-[3fr_2fr] lg:pt-16">
          <div className="lg:pb-16">
            <h1 className="max-w-2xl text-balance text-4xl font-semibold leading-tight md:text-5xl lg:text-6xl lg:leading-[1.12]">
              {copy.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{copy.hero.lead}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink href="/menu" variant="gold">{copy.hero.platform}</ButtonLink>
              <ButtonLink href={href("/contact")} variant="outline">{copy.hero.contact}</ButtonLink>
            </div>
          </div>
          <div className="-mb-16">
            <MenuPreview />
          </div>
        </div>
      </section>

      <section className="container pb-20 pt-32 md:pb-28">
        <h2 className="max-w-2xl text-balance text-3xl font-semibold leading-tight md:text-4xl">{copy.platform.title}</h2>
        <p className="mt-4 max-w-2xl text-lg text-text-mid">{copy.platform.lead}</p>
        <div className="mt-12 grid gap-10 md:grid-cols-3">
          {copy.platform.features.map((feature) => (
            <div key={feature.title} className="border-t-2 border-primary pt-5">
              <h3 className="text-xl font-semibold">{feature.title}</h3>
              <p className="mt-3 leading-relaxed text-text-mid">{feature.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-12"><TextLink href="/menu">{copy.platform.link}</TextLink></p>
      </section>

      <section className="bg-muted">
        <div className="container grid gap-10 py-20 md:py-28 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-balance text-3xl font-semibold leading-tight md:text-4xl">{copy.work.title}</h2>
            <p className="mt-4 text-lg text-text-mid">{copy.work.lead}</p>
            <p className="mt-8"><TextLink href={href("/work")}>{copy.work.all}</TextLink></p>
          </div>
          <ul className="divide-y divide-black/15 border-y border-black/15">
            {clientSites.map((site) => {
              const domain = site.results[0];
              return (
                <li key={domain}>
                  <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="group block py-6">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <span className="font-heading text-xl font-semibold">{site.title}</span>
                      <span dir="ltr" className="text-primary underline-offset-4 group-hover:underline">{domain}</span>
                    </span>
                    <span className="mt-2 block text-text-mid">{site.description}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="container py-20 md:py-28">
        <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{copy.services.title}</h2>
        <dl className="mt-12 grid gap-x-16 gap-y-10 md:grid-cols-2">
          {HOME_SERVICES.map((key) => (
            <div key={key}>
              <dt className="font-heading text-xl font-semibold">{t.services.list[key].title}</dt>
              <dd className="mt-2 leading-relaxed text-text-mid">{t.services.list[key].description}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12"><TextLink href={href("/services")}>{copy.services.all}</TextLink></p>
      </section>

      <section className="bg-secondary-light">
        <div className="container grid gap-6 py-16 md:py-20 lg:grid-cols-2 lg:items-center">
          <h2 className="text-3xl font-semibold leading-tight md:text-4xl">{copy.about.title}</h2>
          <div>
            <p className="text-lg leading-relaxed">{copy.about.text}</p>
            <p className="mt-6"><TextLink href={href("/about")}>{copy.about.link}</TextLink></p>
          </div>
        </div>
      </section>

      <ContactSection />
    </div>
  );
}
