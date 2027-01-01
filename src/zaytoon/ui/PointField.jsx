"use client";
import { findPoint } from "../data/api";
import { useState } from "react";
import { isMapLink, pointFromText } from "../lib/mapLinks";
import { cx, inputClass } from "./basics";
import { LinkHorizontalIcon } from "./icons";

export async function resolvePoint(e) {
  let t = pointFromText(e);
  if (t || !isMapLink(e)) return t;
  return findPoint(e);
}

export function PointField({ label, placeholder, bad, onPoint }) {
  let [r, o] = useState(false),
    [i, l] = useState(""),
    [u, c] = useState("idle"),
    f = async (m) => {
      if ((l(m), c("idle"), !pointFromText(m) && !isMapLink(m))) return;
      c("busy");
      let p = await resolvePoint(m);
      if (!p) return c("bad");
      (c("idle"), l(""), o(false), onPoint(p));
    };
  return r ? (
    <div>
      <input
        autoFocus
        dir="ltr"
        inputMode="url"
        aria-label={label}
        placeholder={placeholder}
        value={i}
        aria-busy={u === "busy"}
        onChange={(m) => f(m.target.value)}
        onBlur={() => {
          i.trim() && u === "idle" && c("bad");
        }}
        className={cx(inputClass, "rtl:text-right", u === "busy" && "animate-pulse")}
      />
      {u === "bad" && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {bad}
        </p>
      )}
    </div>
  ) : (
    <button
      type="button"
      onClick={() => o(true)}
      className="inline-flex min-h-11 items-center gap-2 text-start text-sm font-semibold text-brand-ink underline underline-offset-4"
    >
      <LinkHorizontalIcon size={17} className="shrink-0" /> {label}
    </button>
  );
}
