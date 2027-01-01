"use client";

export const WAIT_STEPS = [
  {
    upTo: 0.7,
    text: "text-brand-ink",
    bar: "bg-brand",
  },
  {
    upTo: 1.5,
    text: "text-alert",
    bar: "bg-alert-solid",
  },
  {
    upTo: 1 / 0,
    text: "text-danger",
    bar: "bg-danger",
  },
];

export function waitLevel(e, a) {
  return {
    ...WAIT_STEPS.find((t) => e < t.upTo * a),
    fill: Math.min(100, Math.max(6, (e / (a * 2)) * 100)),
  };
}

export function waitText(e, a) {
  return e < 1
    ? a("هلق", "now")
    : e < 60
      ? a(`${e} د`, `${e}m`)
      : a(`${Math.floor(e / 60)} س ${e % 60} د`, `${Math.floor(e / 60)}h ${e % 60}m`);
}
