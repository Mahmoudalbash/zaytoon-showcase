"use client";

import { use } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ButtonLink, TextLink } from "@/components/site/ButtonLink";
import { PageIntro } from "@/components/site/PageIntro";
import { useSite } from "@/hooks/useSite";

/** Slug → its place in the translated project list, plus its picture. */
const CASES: Record<string, { index: number; image: string }> = {
  "e-commerce-rebrand": { index: 3, image: "photo-1441986300917-64674bd600d8" },
  "local-service-lead-gen": { index: 4, image: "photo-1504328345606-18bbc8c9d7d1" },
  "saas-product-launch": { index: 5, image: "photo-1460925895917-afdab827c52f" },
  "restaurant-digital-presence": { index: 6, image: "photo-1517248135467-4c7edcad34c4" },
  "real-estate-platform": { index: 7, image: "photo-1560518883-ce09059eeffa" },
};

export default function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { t, dir, copy, href } = useSite();

  const entry = CASES[slug];
  const project = entry && t.work.projects[entry.index];
  if (!project) notFound();

  return (
    <article dir={dir}>
      <PageIntro title={project.title} lead={project.description} />
      <div className="container py-16">
        <Image
          src={`https://images.unsplash.com/${entry.image}?q=75&w=1200&auto=format&fit=crop`}
          alt=""
          width={1200}
          height={600}
          sizes="(min-width: 1200px) 1136px, 100vw"
          className="aspect-[2/1] w-full rounded-xl object-cover"
        />
        <h2 className="mt-12 text-2xl font-semibold">{t.work.keyResults}</h2>
        <ul className="mt-4 list-disc space-y-2 ps-5 text-lg marker:text-accent">
          {project.results.map((result) => <li key={result}>{result}</li>)}
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-8">
          <ButtonLink href={href("/contact")}>{t.work.letsDiscuss}</ButtonLink>
          <TextLink href={href("/work")}>{copy.work.back}</TextLink>
        </div>
      </div>
    </article>
  );
}
