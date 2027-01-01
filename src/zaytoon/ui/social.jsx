"use client";
import { SOCIALS, socialUrl } from "../lib/social";
import { cx } from "./basics";
import { planHas } from "../lib/plans";
import { useTheme } from "./preferences";
import { themeStyle } from "../lib/theme";

export const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const SOCIAL_ICONS = {
  instagram: (
    <g {...STROKE}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.3 6.7h.01" />
    </g>
  ),
  tiktok: <path {...STROKE} strokeWidth={2.4} d="M9.5 11.5a4 4 0 1 0 4 4V3.5a5 5 0 0 0 5 5" />,
  snapchat: (
    <path
      {...STROKE}
      strokeWidth={1.8}
      d="M12 3c-3 0-4.6 2.2-4.6 5v2.2c-.6.3-1.5-.2-2 .3s.2 1.3 2 2c-.6 2-2 3.2-3.9 3.6.2 1.2 1.7 1.2 2.6 1.5.3.5.2 1.1.8 1.3.8.2 1.7-.4 2.7.1.8.4 1.4 1.2 2.4 1.2s1.6-.8 2.4-1.2c1-.5 1.9.1 2.7-.1.6-.2.5-.8.8-1.3.9-.3 2.4-.3 2.6-1.5-1.9-.4-3.3-1.6-3.9-3.6 1.8-.7 2.5-1.5 2-2s-1.4 0-2-.3V8c0-2.8-1.6-5-4.6-5z"
    />
  ),
  facebook: <path fill="currentColor" d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  x: (
    <g {...STROKE} strokeWidth={1.9}>
      <path d="M4 3.5h4L20 20.5h-4z" />
      <path d="m19 3.5-6 6.9M10.6 13.4l-6.1 7.1" />
    </g>
  ),
  linkedin: (
    <g fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <path d="M2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </g>
  ),
};

export const SocialIcon = ({ id, className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    {SOCIAL_ICONS[id]}
  </svg>
);

export function SocialLinks({ social, name, className }) {
  let n = SOCIALS.flatMap((r) => {
    let o = social?.[r.id] && socialUrl(r.id, social[r.id]);
    return o
      ? [
          {
            ...r,
            url: o,
          },
        ]
      : [];
  });
  return n.length ? (
    <ul className={cx("flex flex-wrap gap-2", className)}>
      {n.map((r) => (
        <li key={r.id}>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${name} · ${r.name}`}
            title={r.name}
            className="grid size-11 place-items-center rounded-full bg-surface text-brand-ink ring-1 ring-inset ring-line transition hover:bg-brand-soft"
          >
            <SocialIcon id={r.id} className="size-5" />
          </a>
        </li>
      ))}
    </ul>
  ) : null;
}

export function themeOf(e) {
  return e.theme && planHas(e.plan, e.theme.preset ? "themePresets" : "themeCustom") ? e.theme : null;
}

export function Themed({ r, children }) {
  let [a] = useTheme(),
    n = themeOf(r);
  return (
    <div className="min-h-dvh bg-bg text-ink" style={n ? themeStyle(n, a === "dark") : undefined}>
      {children}
    </div>
  );
}
