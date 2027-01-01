"use client";

import { useState } from "react";
import Image from "next/image";
import { ButtonLink } from "@/components/site/ButtonLink";
import { PageIntro } from "@/components/site/PageIntro";
import { useSite } from "@/hooks/useSite";
import type { Project } from "@/types/project";

const ALL = "All";

export default function WorkPageContent({ projects }: { projects: Project[] }) {
  const { t, dir, copy, language, href } = useSite();
  const [active, setActive] = useState(ALL);

  const list = t.services.list;
  const names: Record<string, string> = {
    "Web Development": list.web.title,
    "Digital Strategy & Marketing": list.strategy.title,
    "Ad Management": list.ads.title,
    "Social Media Management": list.social.title,
    "Creative Design & Video Production": list.design.title,
    "SEO & Performance Optimization": list.seo.title,
  };

  // Only offer filters that lead somewhere.
  const used = Object.keys(names).filter((c) => projects.some((p) => p.categories.includes(c)));
  const shown = active === ALL ? projects : projects.filter((p) => p.categories.includes(active));
  const arabic = language === "ar";

  return (
    <div dir={dir}>
      <PageIntro title={t.work.pageTitle} lead={t.work.pageSubtitle} />

      <section className="container py-16">
        {used.length > 1 && (
          <div className="mb-12 flex flex-wrap gap-2">
            {[ALL, ...used].map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={active === key}
                onClick={() => setActive(key)}
                className="min-h-11 rounded-lg border border-primary px-4 py-2 text-primary transition-colors hover:bg-muted aria-pressed:bg-primary aria-pressed:text-white"
              >
                {key === ALL ? copy.work.all : names[key]}
              </button>
            ))}
          </div>
        )}

        {shown.length === 0 && <p className="text-lg text-text-mid">{copy.work.empty}</p>}

        <ul className="grid gap-x-10 gap-y-16 md:grid-cols-2">
          {shown.map((project) => {
            const external = project.link.startsWith("http");
            const results = arabic ? project.resultsAr : project.results;
            return (
              <li key={project.id}>
                {project.imageUrl && (
                  <Image
                    src={project.imageUrl}
                    alt=""
                    width={800}
                    height={500}
                    sizes="(min-width: 768px) 560px, 100vw"
                    className="aspect-[8/5] w-full rounded-xl bg-muted object-cover"
                  />
                )}
                <p className="mt-5 text-sm text-text-mid">
                  {project.categories.map((c) => names[c] || c).join(", ")}
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{project.title}</h2>
                <p className="mt-3 leading-relaxed text-text-mid">
                  {arabic ? project.descriptionAr : project.descriptionEn}
                </p>
                {results.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 ps-5 marker:text-accent">
                    {results.map((result) => <li key={result}>{result}</li>)}
                  </ul>
                )}
                {project.link && (
                  <a
                    href={project.link}
                    {...(external && { target: "_blank", rel: "noreferrer" })}
                    className="mt-5 inline-block font-semibold text-primary underline decoration-secondary decoration-2 underline-offset-8"
                  >
                    {t.work.checkItOut.replace(/\s*!$/, "")}
                    <span className="sr-only">: {project.title}</span>
                  </a>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bg-muted">
        <div className="container py-16 md:py-20">
          <h2 className="mb-8 text-3xl font-semibold leading-tight">{t.work.wantResults}</h2>
          <ButtonLink href={href("/contact")}>{t.work.letsDiscuss}</ButtonLink>
        </div>
      </section>
    </div>
  );
}
