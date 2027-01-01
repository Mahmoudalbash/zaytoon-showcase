export const PHOTO_STYLES = {
  color: {
    name: {
      ar: "لون موحّد",
      en: "One colour",
    },
    bg: null,
    prompt:
      "Background: a seamless studio backdrop in one flat colour, exactly {color}, edge to edge, with only a soft natural shadow under the dish. No texture, no gradient, no horizon line.",
  },
  clean: {
    name: {
      ar: "فاتح ونظيف",
      en: "Bright & clean",
    },
    bg: "clean",
    prompt: "Background: a plain warm off-white surface with a soft natural shadow under the plate.",
  },
  wood: {
    name: {
      ar: "طاولة خشب",
      en: "Wood table",
    },
    bg: "wood",
    prompt: "Background: a clean natural oak table made of horizontal planks.",
  },
  marble: {
    name: {
      ar: "رخام أبيض",
      en: "White marble",
    },
    bg: "marble",
    prompt: "Background: a clean white marble surface with subtle grey veins.",
  },
  dark: {
    name: {
      ar: "غامق وفخم",
      en: "Dark & premium",
    },
    bg: "dark",
    prompt: "Background: a dark charcoal stone surface. The food itself stays bright and well lit.",
  },
  same: {
    name: {
      ar: "نفس المكان",
      en: "Same place",
    },
    bg: null,
    prompt: "Keep the original table and background, only tidied, cleaned and better lit.",
  },
};

export const styleId = (e) => (typeof e == "string" && Object.hasOwn(PHOTO_STYLES, e) ? e : "clean");

export const PHOTO_WARNINGS = {
  food: {
    name: {
      ar: "الأكل تغيّر",
      en: "The food changed",
    },
    prompt:
      "In an earlier attempt the food changed. Compare every piece with the first image: the same number of pieces, in the same places, with the same toppings, sauces and colours.",
  },
  fake: {
    name: {
      ar: "مبيّنة مش حقيقية",
      en: "Looks fake",
    },
    prompt:
      "In an earlier attempt the result looked artificial. Keep the real texture, grain and small natural imperfections of the food. No plastic shine, no smoothing, no painted look.",
  },
  dark: {
    name: {
      ar: "غامقة",
      en: "Too dark",
    },
    prompt:
      "In an earlier attempt the photo was too dark. Make the food clearly brighter while keeping detail in the shadows.",
  },
  bright: {
    name: {
      ar: "فاتحة زيادة",
      en: "Too bright",
    },
    prompt:
      "In an earlier attempt the photo was overexposed. Lower the exposure and keep detail in white areas such as rice, yoghurt and the plate.",
  },
  frame: {
    name: {
      ar: "مقصوصة أو بعيدة",
      en: "Cropped or too far",
    },
    prompt:
      "In an earlier attempt the framing was wrong. Show the complete dish, centred, filling three quarters of the frame width, with nothing cut off.",
  },
  surface: {
    name: {
      ar: "الخلفية غلط",
      en: "Wrong background",
    },
    prompt:
      "In an earlier attempt the background was wrong. Use only the requested surface, edge to edge, with no other objects, cloths, cutlery or patterns.",
  },
};

export const BACKDROPS = [
  {
    hex: "#f3e9d8",
    name: {
      ar: "كريمي",
      en: "Cream",
    },
  },
  {
    hex: "#c9d3b4",
    name: {
      ar: "زيتوني فاتح",
      en: "Sage",
    },
  },
  {
    hex: "#e8c4b8",
    name: {
      ar: "وردي ترابي",
      en: "Blush",
    },
  },
  {
    hex: "#bfd6e0",
    name: {
      ar: "سماوي",
      en: "Sky",
    },
  },
  {
    hex: "#cfc4e0",
    name: {
      ar: "خزامى",
      en: "Lavender",
    },
  },
  {
    hex: "#d8d3cb",
    name: {
      ar: "رمادي دافي",
      en: "Warm grey",
    },
  },
  {
    hex: "#e9b949",
    name: {
      ar: "خردلي",
      en: "Mustard",
    },
  },
  {
    hex: "#f0a868",
    name: {
      ar: "مشمشي",
      en: "Apricot",
    },
  },
  {
    hex: "#d98b5f",
    name: {
      ar: "تراكوتا",
      en: "Terracotta",
    },
  },
  {
    hex: "#55692f",
    name: {
      ar: "زيتوني",
      en: "Olive",
    },
  },
  {
    hex: "#25364a",
    name: {
      ar: "كحلي",
      en: "Navy",
    },
  },
  {
    hex: "#2f2c29",
    name: {
      ar: "فحمي",
      en: "Charcoal",
    },
  },
];
