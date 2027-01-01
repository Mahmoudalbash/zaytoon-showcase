"use client";
import { useMemo } from "react";
import { makeQr } from "../vendor/qrcode";
import { downloadBlob } from "../dashboard/kit";

export const QR_MARGIN = 4;

export function qrPath(e) {
  let t = makeQr(0, "M");
  (t.addData(e, "Byte"), t.make());
  let a = t.getModuleCount();
  return Array.from(
    {
      length: a,
    },
    (n, r) =>
      Array.from(
        {
          length: a,
        },
        (o, i) => t.isDark(r, i),
      ),
  );
}

export function QrCode({ text, className, label }) {
  let { d: n, size } = useMemo(() => {
    let o = qrPath(text);
    return {
      size: o.length + QR_MARGIN * 2,
      d: o.flatMap((i, l) => i.flatMap((u, c) => (u ? [`M${c + QR_MARGIN} ${l + QR_MARGIN}h1v1h-1z`] : []))).join(""),
    };
  }, [text]);
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role={label ? "img" : undefined}
      aria-hidden={!label}
      aria-label={label || undefined}
      className={className}
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      <path d={n} fill="#1b2214" />
    </svg>
  );
}

export async function drawQr(e, t, a, n) {
  let r = qrPath(t),
    o = Math.floor(900 / (r.length + QR_MARGIN * 2)),
    i = o * (r.length + QR_MARGIN * 2),
    l = document.createElement("canvas");
  ((l.width = 1e3), (l.height = 1280));
  let u = l.getContext("2d");
  ((u.fillStyle = "#fff"), u.fillRect(0, 0, 1e3, 1280), (u.fillStyle = "#1b2214"));
  let c = (1e3 - i) / 2;
  (r.forEach((m, p) => m.forEach((y, S) => y && u.fillRect(c + (S + QR_MARGIN) * o, 140 + (p + QR_MARGIN) * o, o, o))),
    await document.fonts.load('700 64px "Alexandria Variable"', a + n),
    (u.textAlign = "center"),
    (u.direction = "rtl"),
    (u.font = '700 64px "Alexandria Variable", sans-serif'),
    u.fillText(a, 500, 110, 900),
    (u.font = '700 72px "Alexandria Variable", sans-serif'),
    u.fillText(n, 500, 1160, 900));
  let f = await new Promise((m) => l.toBlob(m, "image/png"));
  f && downloadBlob(`${e}.png`, f);
}
