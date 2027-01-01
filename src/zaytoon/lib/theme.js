export const font = (e, t, a, n, r) => ({
  family: e,
  name: {
    ar: t,
    en: a,
  },
  mood: {
    ar: n,
    en: r,
  },
});

export const FONTS = {
  alexandria: font("Alexandria Variable", "الإسكندرية", "Alexandria", "عصري وواضح", "Modern and clear"),
  cairo: font("Cairo Variable", "القاهرة", "Cairo", "أنيق ومألوف", "Smart and familiar"),
  tajawal: font("Tajawal", "تجوّل", "Tajawal", "خفيف ومرتب", "Light and tidy"),
  almarai: font("Almarai", "المراعي", "Almarai", "بسيط ومريح", "Simple and easy"),
  plex: font("IBM Plex Sans Arabic", "بلكس", "IBM Plex", "رسمي ودقيق", "Formal and precise"),
  readex: font("Readex Pro Variable", "ريدكس", "Readex Pro", "هندسي وناعم", "Geometric and smooth"),
  rubik: font("Rubik Variable", "روبيك", "Rubik", "ودود بزوايا ناعمة", "Friendly, soft corners"),
  kufi: font("Noto Kufi Arabic Variable", "نوتو كوفي", "Noto Kufi", "كوفي حديث", "Modern Kufi"),
  reem: font("Reem Kufi Variable", "ريم كوفي", "Reem Kufi", "كوفي فني للمقاهي", "Artful Kufi, for cafés"),
  messiri: font("El Messiri Variable", "المسيري", "El Messiri", "شرقي أنيق", "Elegant oriental"),
  amiri: font("Amiri", "أميري", "Amiri", "نسخ كلاسيكي فاخر", "Classic, upscale Naskh"),
  changa: font("Changa Variable", "تشانغا", "Changa", "عريض وجريء", "Wide and bold"),
  baloo: font("Baloo Bhaijaan 2 Variable", "بالو", "Baloo", "مرح للحلويات والأطفال", "Playful, for sweets and kids"),
  marhey: font("Marhey Variable", "مرحي", "Marhey", "خفيف الدم", "Fun and casual"),
};

export const fontStack = (e) =>
  `"${(FONTS[e] ?? FONTS.alexandria).family}", "Alexandria Variable", ui-sans-serif, system-ui, sans-serif`;

export function mixColors(e, t, a) {
  let [n, r] = [rgb(e), rgb(t)];
  return hex(n.map((o, i) => o + (r[i] - o) * a));
}

export function luminance(e) {
  let [t, a, n] = rgb(e).map((r) => {
    let o = r / 255;
    return o <= 0.04045 ? o / 12.92 : ((o + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * t + 0.7152 * a + 0.0722 * n;
}

export function contrast(e, t) {
  let [a, n] = [luminance(e), luminance(t)].sort((r, o) => o - r);
  return (a + 0.05) / (n + 0.05);
}

export function readableOn(e, t, a, n = 4.5) {
  for (let r = 0; r <= 20; r++) {
    let o = mixColors(e, a, r / 20);
    if (contrast(o, t) >= n) return o;
  }
  return a;
}

export function toHsl(e) {
  let [t, a, n] = rgb(e).map((u) => u / 255),
    r = Math.max(t, a, n),
    o = r - Math.min(t, a, n),
    i = r - o / 2;
  return [
    (o ? (r === t ? ((a - n) / o + 6) % 6 : r === a ? (n - t) / o + 2 : (t - a) / o + 4) : 0) * 60,
    o ? o / (1 - Math.abs(2 * i - 1)) : 0,
    i,
  ];
}

export function fromHsl(e, t, a) {
  let n = (r) => {
    let o = (r + e / 30) % 12;
    return (a - t * Math.min(a, 1 - a) * Math.max(-1, Math.min(o - 3, 9 - o, 1))) * 255;
  };
  return hex([n(0), n(8), n(4)]);
}

export function saturated(e, t) {
  let [a, n] = toHsl(e);
  return fromHsl(a, n ? Math.min(0.75, Math.max(0.35, n)) : 0, t);
}

export function fitLightness(e, t) {
  let [a, n, r] = toHsl(e);
  for (let o = r; o > 0; o -= 0.015) {
    let i = o === r ? e : fromHsl(a, n, o);
    if (t.every(([l, u]) => contrast(i, l) >= u)) return i;
  }
  return "#000000";
}

export function themeProblems(e) {
  let t = [];
  return (
    luminance(e.background) < 0.7 && t.push("background"),
    (contrast(e.text, e.background) < 4.5 || contrast(e.text, "#ffffff") < 4.5) && t.push("text"),
    contrast(e.primary, e.background) < 3 && t.push("primary"),
    e.button && contrast(e.button, e.background) < 3 && t.push("button"),
    t
  );
}

export function darkVersion(e) {
  let [t, a] = toHsl(e.primary),
    [n, r] = toHsl(e.background),
    o = luminance(e.background) >= 0.86 ? e.background : fromHsl(r > 0.05 ? n : t, Math.min(0.5, r || a * 0.5), 0.965),
    i = fitLightness(e.primary, [
      [o, 4.5],
      ["#ffffff", 4.5],
    ]),
    l =
      e.button &&
      fitLightness(e.button, [
        [o, 3.2],
        ["#ffffff", 3.2],
      ]),
    [u, c, f] = toHsl(e.text),
    m = fitLightness(f > 0.35 ? fromHsl(c > 0.05 ? u : t, Math.min(0.4, Math.max(c, a * 0.4)), 0.2) : e.text, [
      [o, 9],
      ["#ffffff", 9],
    ]),
    p = {
      ...e,
      background: o,
      primary: i,
      text: m,
      button: l,
    };
  return (
    (!l || l === i) && delete p.button,
    p.background === e.background && p.primary === e.primary && p.text === e.text && p.button === e.button
      ? e
      : {
          ...p,
          preset: undefined,
        }
  );
}

export function colorsFromPixels(e) {
  let t = Array.from(
      {
        length: 24,
      },
      () => ({
        w: 0,
        r: 0,
        g: 0,
        b: 0,
      }),
    ),
    a = 0;
  for (let w = 0; w + 3 < e.length; w += 4) {
    if (e[w + 3] < 180) continue;
    a++;
    let [b, x, k] = toHsl(hex([e[w], e[w + 1], e[w + 2]]));
    if (x < 0.18 || k < 0.1 || k > 0.93) continue;
    let I = x * (1 - Math.abs(2 * k - 1) * 0.5),
      E = t[Math.floor(b / 15) % 24];
    ((E.w += I), (E.r += e[w] * I), (E.g += e[w + 1] * I), (E.b += e[w + 2] * I));
  }
  let n = t
      .filter((w) => w.w > a * 0.015)
      .sort((w, b) => b.w - w.w)
      .map((w) => ({
        w: w.w,
        hex: hex([w.r / w.w, w.g / w.w, w.b / w.w]),
      })),
    r = (w, b) => {
      let x = Math.abs(toHsl(w)[0] - toHsl(b)[0]);
      return Math.min(x, 360 - x);
    },
    o = (w) => contrast(w, "#ffffff") < 2.6,
    i = n.filter((w) => !o(w.hex)),
    l = i[0] && i[0].w >= n[0].w * 0.04 ? i[0].hex : n[0]?.hex;
  if (!l) {
    let w = {
        corner: "round",
        font: "alexandria",
      },
      b = (x, k, I, E, z) => ({
        name: x,
        ...themeColors(
          darkVersion({
            ...w,
            primary: k,
            background: I,
            text: E,
            button: z,
          }),
        ),
      });
    return [
      b(pair("أسود أنيق", "Sharp black"), "#262626", "#fafafa", "#1a1a1a"),
      b(pair("أسود ودافي", "Warm black"), "#2a2620", "#faf7f0", "#1f1b15", "#86600f"),
    ];
  }
  let u = i.find((w) => r(w.hex, l) >= 40)?.hex,
    c = n.find((w) => o(w.hex))?.hex,
    [f, m] = toHsl(l),
    p = (w, b, x = 0.968) => fromHsl(w, b, x),
    y = (w, b, x, k) => {
      let [I, E] = toHsl(b);
      return {
        name: w,
        ...themeColors(
          darkVersion({
            primary: b,
            button: x,
            background: k,
            text: fromHsl(I, Math.min(0.45, E * 0.6), 0.13),
            corner: "round",
            font: "alexandria",
          }),
        ),
      };
    },
    S = c ? toHsl(c)[0] : f,
    v = [
      y(pair("متل الشعار", "Like the logo"), l, u, p(S, c ? 0.8 : Math.min(0.55, m * 0.7))),
      y(pair("هادي", "Calm"), fromHsl(f, Math.min(0.3, m), 0.22), l, p(f, 0.14, 0.975)),
    ];
  return (u && v.splice(1, 0, y(pair("معكوس", "Swapped"), u, l, p(toHsl(u)[0], 0.45))), v);
}

export function themeStyle(e, t) {
  let a = {
      "--radius-xl": CORNERS[e.corner],
      fontFamily: fontStack(e.font),
    },
    n = e.button ?? e.primary;
  if (t) {
    let r = (i) => (e.preset === "zaytoon" ? "#a4d165" : readableOn(saturated(i, 0.68), "#0f140b", "#ffffff", 7)),
      o = r(n);
    return {
      ...a,
      "--brand": o,
      "--brand-hover": mixColors(o, "#ffffff", 0.18),
      "--on-brand": "#0f140b",
      "--brand-ink": r(e.primary),
      "--brand-soft": mixColors("#181e12", e.primary, 0.32),
    };
  }
  return {
    ...a,
    "--brand": n,
    "--brand-hover": mixColors(n, "#000000", 0.18),
    "--on-brand": textOn(n),
    "--brand-ink": readableOn(e.primary, mixColors("#ffffff", e.primary, 0.12), "#000000"),
    "--brand-soft": mixColors("#ffffff", e.primary, 0.1),
    "--bg": e.background,
    "--ink": e.text,
    "--muted": readableOn(mixColors(e.text, "#ffffff", 0.32), e.background, e.text),
    "--surface-2": mixColors(e.background, e.text, 0.05),
    "--line": mixColors(e.background, e.text, 0.12),
  };
}

export const isHex = (e) => /^#[0-9a-f]{6}$/i.test(e);

export const rgb = (e) => [1, 3, 5].map((t) => parseInt(e.slice(t, t + 2), 16));

export const hex = (e) =>
  `#${e
    .map((t) =>
      Math.round(Math.min(255, Math.max(0, t)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;

export const INK = "#14180f";

export const textOn = (e) =>
  contrast(e, "#ffffff") >= 4.5 || contrast(e, "#ffffff") > contrast(e, INK) ? "#ffffff" : INK;

export const DEFAULT_THEME = {
  preset: "zaytoon",
  primary: "#3b6b1f",
  background: "#f6f8f3",
  text: "#161d0f",
  corner: "round",
  font: "alexandria",
};

export const pair = (e, t) => ({
  ar: e,
  en: t,
});

export const preset = (e, t, a, n, r, o, i) => ({
  id: e,
  name: pair(t, a),
  primary: n,
  background: r,
  text: o,
  ...(i && {
    button: i,
  }),
});

export const PRESETS = [
  {
    id: "grill",
    name: pair("مطاعم ومشاوي", "Restaurants & grills"),
    presets: [
      preset("zaytoon", "زيتون", "Olive", "#3b6b1f", "#f6f8f3", "#161d0f"),
      preset("sumac", "سمّاق", "Sumac", "#a81e3a", "#fff6f4", "#33121a"),
      preset("saffron", "زعفران", "Saffron", "#b45309", "#fffaf0", "#33200a"),
      preset("charcoal", "فحم وجمر", "Charcoal & ember", "#2b2927", "#f8f7f5", "#1d1b19", "#c93f0e"),
    ],
  },
  {
    id: "cafe",
    name: pair("مقاهي", "Cafés"),
    presets: [
      preset("coffee", "قهوة", "Coffee", "#6f4226", "#fbf7f2", "#2b1a0f"),
      preset("latte", "لاتيه", "Latte", "#9a5b33", "#fdf7ef", "#33211a", "#6b3f22"),
      preset("espresso", "إسبريسو", "Espresso", "#33211a", "#f9f5f0", "#231711", "#a8581c"),
      preset("matcha", "ماتشا", "Matcha", "#4a7324", "#f6f9ec", "#202d15"),
    ],
  },
  {
    id: "sweets",
    name: pair("حلويات ومخابز", "Sweets & bakeries"),
    presets: [
      preset("rose", "ورد", "Rose", "#b8325c", "#fff5f7", "#3a1421"),
      preset("pistachio", "فستق", "Pistachio", "#4f7a2e", "#f8fbf0", "#24321a", "#bb3f60"),
      preset("caramel", "كراميل", "Caramel", "#a35a0a", "#fff9ee", "#3a230e"),
      preset("berry", "توت", "Berry", "#8a2a68", "#fdf5fa", "#31112a"),
    ],
  },
  {
    id: "fast",
    name: pair("برغر ووجبات سريعة", "Burgers & fast food"),
    presets: [
      preset("ketchup", "كاتشب وخردل", "Ketchup & mustard", "#c51d1d", "#fff8e3", "#330f0f"),
      preset("burger", "برغر", "Burger", "#85400f", "#fff8ef", "#331808", "#c93f0e"),
      preset("chili", "شطة", "Chili", "#c4350a", "#fff6f1", "#361408"),
      preset("street", "ستريت فود", "Street food", "#1c2738", "#f5f7fa", "#141b26", "#cc2f58"),
    ],
  },
  {
    id: "fresh",
    name: pair("بحري وصحي وعصاير", "Seafood, healthy & juice"),
    presets: [
      preset("sea", "بحر", "Sea", "#0e6485", "#f1f9fc", "#0d2a36"),
      preset("mint", "نعنع", "Mint", "#0f7355", "#f1fbf6", "#0f3025"),
      preset("citrus", "حمضيات", "Citrus", "#3f7a17", "#fbfceb", "#22330d", "#c2540a"),
      preset("tropical", "استوائي", "Tropical", "#0b746b", "#effbf8", "#0c2f2b", "#c73467"),
    ],
  },
  {
    id: "fine",
    name: pair("فاخر ومناسبات", "Fine dining & events"),
    presets: [
      preset("night", "كحلي", "Navy", "#27468a", "#f5f7fd", "#131f3c"),
      preset("gold", "أسود وذهبي", "Black & gold", "#26221c", "#fbf8f1", "#1d1914", "#8c630c"),
      preset("fig", "تين", "Fig", "#6f3682", "#fbf6fd", "#2a1533"),
      preset("maroon", "عنّابي", "Maroon", "#7a1a35", "#fbf5f4", "#2d0e17"),
    ],
  },
];

export const themeColors = ({ primary, button, background, text }) => ({
  primary: primary,
  background: background,
  text: text,
  ...(button && {
    button: button,
  }),
});

export const CORNERS = {
  sharp: "0.3rem",
  round: "0.75rem",
  pill: "1.4rem",
};
