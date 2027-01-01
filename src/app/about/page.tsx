"use client";

import Image from "next/image";
import { ButtonLink } from "@/components/site/ButtonLink";
import { PageIntro } from "@/components/site/PageIntro";
import { useSite } from "@/hooks/useSite";

export default function About() {
  const { t, dir, copy, href } = useSite();

  return (
    <div dir={dir}>
      <PageIntro title={t.about.title} lead={t.about.subtitle} />

      <section className="container grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-semibold leading-tight">{copy.about.philosophy}</h2>
          <p className="mt-6 text-lg leading-relaxed text-text-mid">{t.about.oliveDesc1}</p>
          <p className="mt-4 text-lg leading-relaxed text-text-mid">{t.about.philosophy}</p>
        </div>
        <Image
          src="/about.jpg"
          alt=""
          width={1200}
          height={900}
          sizes="(min-width: 1024px) 560px, 100vw"
          className="aspect-[4/3] w-full rounded-xl object-cover"
        />
      </section>

      <section className="bg-muted">
        <div className="container py-20">
          <h2 className="text-3xl font-semibold leading-tight">{t.about.valuesTitle}</h2>
          <dl className="mt-10 grid gap-10 md:grid-cols-3">
            {t.about.values.map((value) => (
              <div key={value.title} className="border-t-2 border-primary pt-5">
                <dt className="font-heading text-xl font-semibold">{value.title}</dt>
                <dd className="mt-3 leading-relaxed text-text-mid">{value.description}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-12"><ButtonLink href={href("/contact")}>{t.about.workWithUs}</ButtonLink></div>
        </div>
      </section>
    </div>
  );
}
