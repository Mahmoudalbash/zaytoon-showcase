"use client";
import { useEffect, useState } from "react";
import { API, resized } from "@/zaytoon/data/address";

type Partner = { name: string; slug: string; logo_url: string | null };

/** The restaurants the team picked under Site settings. Without any, there is no section. */
export default function Partners({ title }: { title: string }) {
  const [list, setList] = useState<Partner[]>([]);
  useEffect(() => {
    fetch(`${API.replace(/\/v2$/, "")}/public/featured-restaurants`)
      .then((r) => r.json())
      .then((got) => setList(Array.isArray(got?.data) ? got.data : []))
      .catch(() => {});
  }, []);
  if (!list.length) return null;
  return (
    <section style={{ paddingBottom: "5rem" }}>
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <h2 className="text-balance text-3xl font-bold leading-[1.35] sm:text-4xl sm:leading-[1.35]">{title}</h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {list.map((r) => (
            <li key={r.slug}>
              <a
                href={`/menu/${r.slug}`}
                className="flex min-h-11 items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 font-semibold"
              >
                {r.logo_url && (
                  <img
                    src={resized(r.logo_url, 160)}
                    alt=""
                    loading="lazy"
                    width={48}
                    height={48}
                    style={{ width: 48, height: 48, objectFit: "contain", borderRadius: 999 }}
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                )}
                <bdi>{r.name}</bdi>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
