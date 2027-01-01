import { roundingSteps } from "./prices";
import { APP_MOMENTS, APP_NAME_MAX } from "./menuApp";

export const validChange = (e, t) =>
  (e?.mode === "percent" || e?.mode === "amount") &&
  Number.isFinite(e.value) &&
  e.value !== 0 &&
  (e.mode !== "percent" || (e.value >= -90 && e.value <= 500)) &&
  (e.round === 0 || roundingSteps(t).includes(e.round));

export function socialUrl(e, t) {
  let a = SOCIALS.find((l) => l.id === e),
    n = t.trim();
  if (!a || !n || n.length > 300) return null;
  if (/^@?[\w.-]{1,60}$/.test(n) && !a.hosts.some((l) => n.toLowerCase().endsWith(l)))
    return a.base + n.replace(/^@/, "");
  let r;
  try {
    r = new URL(/^https?:\/\//i.test(n) ? n : `https://${n}`);
  } catch {
    return null;
  }
  let o = r.hostname.toLowerCase();
  if (r.username || r.port || !a.hosts.some((l) => o === l || o.endsWith(`.${l}`)) || r.pathname.length < 2)
    return null;
  let i = e === "facebook" && r.searchParams.get("id");
  return `https://${o}${r.pathname}${i && /^\d+$/.test(i) ? `?id=${i}` : ""}`;
}

export function cleanSocial(e) {
  let t = {};
  for (let { id } of SOCIALS) {
    let n = e?.[id];
    if (typeof n != "string" || !n.trim()) continue;
    let r = socialUrl(id, n);
    if (!r)
      return {
        bad: id,
      };
    t[id] = r;
  }
  return {
    value: t,
  };
}

export const SOCIALS = [
  {
    id: "instagram",
    name: "Instagram",
    hosts: ["instagram.com"],
    base: "https://www.instagram.com/",
  },
  {
    id: "tiktok",
    name: "TikTok",
    hosts: ["tiktok.com"],
    base: "https://www.tiktok.com/@",
  },
  {
    id: "snapchat",
    name: "Snapchat",
    hosts: ["snapchat.com"],
    base: "https://www.snapchat.com/add/",
  },
  {
    id: "facebook",
    name: "Facebook",
    hosts: ["facebook.com", "fb.com"],
    base: "https://www.facebook.com/",
  },
  {
    id: "x",
    name: "X",
    hosts: ["x.com", "twitter.com"],
    base: "https://x.com/",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    hosts: ["linkedin.com"],
    base: "https://www.linkedin.com/company/",
  },
];

export function appNameProblem(e) {
  let t = String(e.name ?? "")
    .trim()
    .replace(/\s+/g, " ");
  return !t || [...t].length > APP_NAME_MAX
    ? {
        bad: "name",
      }
    : /^#[0-9a-f]{6}$/i.test(e.bg ?? "")
      ? e.icon
        ? !APP_MOMENTS.includes(e.when) || !(e.zoom >= 60 && e.zoom <= 180)
          ? {
              bad: "value",
            }
          : {
              value: {
                on: e.on === true,
                name: t,
                photo: e.photo || null,
                zoom: Math.round(e.zoom),
                bg: e.bg.toLowerCase(),
                when: e.when,
                icon: e.icon,
                from: String(e.from ?? ""),
              },
            }
        : {
            bad: "photo",
          }
      : {
          bad: "color",
        };
}
