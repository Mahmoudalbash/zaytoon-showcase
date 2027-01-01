import "server-only";
import { cache } from "react";
import { API } from "./address";
import { menuEntry } from "./menuDoc";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Entry = { branches: { slug: string; main?: boolean }[]; seed: { slug: string; state: { parts: any } } | null };

/** The menu as the server sees it: for the first paint, the title and the share picture. */
export const serverMenu = cache(async (slug: string): Promise<Entry | null> => {
  if (!/^[\w-]{1,60}$/.test(slug)) return null;
  try {
    const res = await fetch(`${API}/menu/${slug}`, { cache: "no-store", headers: { Accept: "application/json" } });
    if (!res.ok) return null;
    const json = await res.json();
    return json.ok ? (menuEntry(slug, json.value) as Entry) : null;
  } catch {
    return null;
  }
});
