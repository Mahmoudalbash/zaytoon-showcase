"use client";
import "@/app/globals.css";

import { ButtonLink } from "@/components/site/ButtonLink";
import { PageIntro } from "@/components/site/PageIntro";
import { useSite } from "@/hooks/useSite";

export default function AdvertisingService() {
  const { dir, copy, href } = useSite();

  return (
    <div dir={dir}>
      <PageIntro title={copy.ads.title} lead={copy.ads.lead} />
      <section className="container py-20">
        <div className="grid gap-10 md:grid-cols-3">
          {copy.ads.points.map((point) => (
            <div key={point.title} className="border-t-2 border-primary pt-5">
              <h2 className="text-xl font-semibold">{point.title}</h2>
              <p className="mt-3 leading-relaxed text-text-mid">{point.text}</p>
            </div>
          ))}
        </div>
        <h2 className="mb-6 mt-20 text-3xl font-semibold">{copy.ads.cta}</h2>
        <ButtonLink href={href("/contact")}>{copy.ads.contact}</ButtonLink>
      </section>
    </div>
  );
}
