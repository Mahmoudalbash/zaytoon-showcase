import { BACKDROPS, styleId } from "./photoStyles";

export function parseLook(e) {
  let t = typeof e == "string" ? /^color:(#[0-9a-f]{6})$/i.exec(e) : null;
  if (t)
    return {
      style: "color",
      color: t[1].toLowerCase(),
      key: `color:${t[1].toLowerCase()}`,
    };
  let a = styleId(e);
  return a === "color"
    ? {
        style: a,
        color: BACKDROPS[1].hex,
        key: `color:${BACKDROPS[1].hex}`,
      }
    : {
        style: a,
        color: "",
        key: a,
      };
}

export function sharpness(e) {
  let t = new Array(256).fill(0);
  for (let c = 0; c < e.length; c += 4) t[Math.round(0.299 * e[c] + 0.587 * e[c + 1] + 0.114 * e[c + 2])]++;
  let a = e.length / 4,
    n = (c) => {
      let f = 0;
      for (let m = 0; m < 256; m++) if ((f += t[m]) >= a * c) return m;
      return 255;
    },
    r = Math.min(20, n(0.01)),
    o = Math.max(195, n(0.99)),
    i = Math.min(0.9, Math.max(0.1, (n(0.5) - r) / (o - r))),
    l = Math.min(1.25, Math.max(0.65, Math.log(0.5) / Math.log(i))),
    u = Array.from(
      {
        length: 256,
      },
      (c, f) => 255 * Math.min(1, Math.max(0, (f - r) / (o - r))) ** l,
    );
  for (let c = 0; c < e.length; c += 4) {
    let [f, m, p] = [u[e[c]], u[e[c + 1]], u[e[c + 2]]],
      y = 0.299 * f + 0.587 * m + 0.114 * p;
    [f, m, p].forEach((S, v) => {
      e[c + v] = 0.25 * e[c + v] + 0.75 * (y + (S - y) * 1.06);
    });
  }
}
