"use client";
import { Fragment } from "react";
import { cx } from "./basics";
import { sizedPhoto } from "../lib/photoUrl";
import { mixColors } from "../lib/theme";

export const LEAF_BOX = "0 0 162 222";

export const LEAF_BACK =
  "M140.76 194.2C167.92 163.72 170.05 120.04 137.71 76.33C220.78 225.29 -0.05 228.34 6.39 141.22C9.93 93.89 74.68 99.96 86.56 62.84C83.13 105.53 4.07 98.37 18.39 156.1C58.3 161.15 174.51 113.52 89.99 9.63C91.51 70.41 16.14 65.21 3.65 115.78C-19.4 208.79 88.05 253.25 140.76 194.2Z";

export const LEAF_FRONT =
  "M36.06 182.29C42.76 186.59 50.83 189.83 60.24 191.75L60.24 156.78C53.69 159.61 42.72 161.34 36.06 162.06ZM81 193.75L81.04 193.75C84.58 193.75 88.47 193.67 91.13 193.33L91.13 141.45C83.06 146.83 75.02 151.24 66.95 154.67L66.95 192.73C70.98 193.45 76.05 193.75 81 193.75ZM122.06 105.53C122.06 112.54 102.67 132.89 96.5 137.3L96.5 192.58C105.91 191.04 115.32 188.21 122.06 184.22Z";

export const LEAF_LINES = [
  "M150.44 175.55C155.8 165.15 158.62 153.95 158.81 142.31C157.94 153.31 154.62 161.91 150.74 168.43C149.71 170.16 148.61 171.82 147.39 173.4C148.41 174.15 149.4 174.83 150.44 175.55Z",
  "M76.13 75.09C84.47 66.34 87.51 57.87 89.34 46.41C92.5 90.61 64.81 76.59 96.77 123.85C103.09 117.97 108.43 111.3 112.04 103.76C124 79.12 118.21 54.77 93.26 21.92C90.94 50.29 63.4 54.1 76.13 75.09Z",
  "M41.92 194.35C21.39 185.61 5.97 167.97 4.25 147.1C3.95 143.22 4.1 139.22 4.79 135.11C5.93 128.26 7.38 129.84 4.86 123.06C-4.81 171.37 24.48 213.53 74.26 217.9C59.06 204.45 60.66 202.38 41.92 194.35Z",
];

export const LEAF_SHADES = [
  "M38.72 170.76L38.72 180.82C44.25 184.14 50.53 186.7 57.54 188.44L57.54 168.09C51.33 169.44 45.05 170.23 38.72 170.76Z",
  "M69.65 165.62L69.65 191.47C75.33 192.19 82.6 192.3 88.47 191.88L88.47 158.2C82.26 160.87 75.97 163.44 69.65 165.62Z",
  "M99.21 152.37L99.21 189.38C107.09 187.87 114.1 185.53 119.35 182.71L119.35 135.64C113.64 142.31 105.3 148.76 99.21 152.37Z",
];

export const LEAF_GRADIENTS = [
  [139.08, 184.84, 160.24, 149.57],
  [71.17, 105.34, 133.33, 23.35],
  [46.94, 165.21, 14.54, 188.35],
  [49.06, 164.51, 47.89, 183.57],
  [75.78, 152.27, 81.73, 193.27],
  [106.99, 146.74, 112.94, 187.74],
];

export function LeafMark({ className }) {
  return (
    <svg viewBox={LEAF_BOX} className={className} aria-hidden>
      <path d={LEAF_BACK + LEAF_FRONT} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function LeafColor({ className }) {
  return (
    <svg viewBox={LEAF_BOX} className={className} aria-hidden>
      <defs>
        {LEAF_GRADIENTS.map(([t, a, n, r], o) => (
          <linearGradient key={o} id={`zt${o}`} gradientUnits="userSpaceOnUse" x1={t} y1={a} x2={n} y2={r}>
            <stop stopColor={o < 3 ? "#8dbb3f" : "#000"} />
            <stop offset="1" stopColor={o < 3 ? "#4f7226" : "#435c2b"} />
          </linearGradient>
        ))}
      </defs>
      <path d={LEAF_BACK} fill="#405b20" fillRule="evenodd" />
      {LEAF_LINES.map((t, a) => (
        <path key={a} d={t} fill={`url(#zt${a})`} />
      ))}
      <path d={LEAF_FRONT} />
      {LEAF_SHADES.map((t, a) => (
        <path key={a} d={t} fill={`url(#zt${a + 3})`} />
      ))}
    </svg>
  );
}

export function Wordmark({ lang = "ar", onDark, className }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5 font-bold", onDark ? "text-white" : "text-ink", className)}>
      {onDark ? (
        <LeafMark className="h-10 w-auto" />
      ) : (
        <>
          <LeafColor className="h-10 w-auto dark:hidden" />
          <LeafMark className="hidden h-10 w-auto text-brand dark:block" />
        </>
      )}
      <span className="text-xl">{lang === "ar" ? "زيتون" : "Zaytoon"}</span>
    </span>
  );
}

export const LeafGhost = ({ className }) => (
  <LeafMark className={cx("pointer-events-none absolute text-white/[.06]", className)} />
);

export function Avatar({ className, photo, color = "#3b6b1f" }) {
  return photo ? (
    <img
      src={sizedPhoto(photo, 640)}
      srcSet={sizedPhoto(photo, 640) === photo ? undefined : `${sizedPhoto(photo, 640)} 640w, ${photo} 1600w`}
      sizes="100vw"
      alt=""
      fetchPriority="high"
      className={`object-cover ${className ?? ""}`}
    />
  ) : (
    <div
      aria-hidden
      className={cx("relative overflow-hidden", className)}
      style={{
        background: `linear-gradient(120deg, ${mixColors(color, "#ffffff", 0.1)}, ${mixColors(color, "#000000", 0.35)})`,
      }}
    >
      <LeafGhost className="-top-1/2 start-[8%] h-[220%] w-auto rotate-12" />
    </div>
  );
}

export function PlaceLogo({ className, photo, name = "", color = "#3b6b1f" }) {
  if (photo)
    return <img src={sizedPhoto(photo, 200)} alt="" className={`bg-surface object-cover ${className ?? ""}`} />;
  let r = [...name.trim()][0];
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <rect width="80" height="80" fill={color} />
      {r ? (
        <text x="40" y="42" textAnchor="middle" dominantBaseline="central" fontSize="38" fontWeight="700" fill="#fff">
          {r}
        </text>
      ) : (
        <svg x="22" y="14" width="36" height="50" viewBox={LEAF_BOX}>
          <path d={LEAF_BACK + LEAF_FRONT} fill="#fff" fillRule="evenodd" />
        </svg>
      )}
    </svg>
  );
}
