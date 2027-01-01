export function toMinor(e, t) {
  let a = 10 ** CURRENCIES[t].decimals;
  return Math.round(Number((e * a).toFixed(4)));
}

export function moneyParts(e, t, a) {
  let n = CURRENCIES[t],
    r = e / 10 ** n.decimals;
  return {
    digits: new Intl.NumberFormat("en-US", {
      minimumFractionDigits: Number.isInteger(r) ? 0 : n.decimals,
      maximumFractionDigits: n.decimals,
    }).format(r),
    symbol: n.symbol[a === "ar" ? "ar" : "en"],
  };
}

export function formatMoney(e, t, a) {
  let { digits, symbol } = moneyParts(e, t, a);
  return a === "ar" ? `${digits} ${symbol}` : `${symbol} ${digits}`;
}

export const CURRENCIES = {
  SAR: {
    decimals: 2,
    symbol: {
      ar: "ر.س",
      en: "SAR",
    },
    name: {
      ar: "ريال سعودي",
      en: "Saudi riyal",
    },
  },
  SYP: {
    decimals: 0,
    symbol: {
      ar: "ل.س",
      en: "SYP",
    },
    name: {
      ar: "ليرة سورية",
      en: "Syrian pound",
    },
  },
  USD: {
    decimals: 2,
    symbol: {
      ar: "$",
      en: "$",
    },
    name: {
      ar: "دولار أمريكي",
      en: "US dollar",
    },
  },
  EUR: {
    decimals: 2,
    symbol: {
      ar: "€",
      en: "€",
    },
    name: {
      ar: "يورو",
      en: "Euro",
    },
  },
  AED: {
    decimals: 2,
    symbol: {
      ar: "د.إ",
      en: "AED",
    },
    name: {
      ar: "درهم إماراتي",
      en: "UAE dirham",
    },
  },
  TRY: {
    decimals: 2,
    symbol: {
      ar: "₺",
      en: "₺",
    },
    name: {
      ar: "ليرة تركية",
      en: "Turkish lira",
    },
  },
  GBP: {
    decimals: 2,
    symbol: {
      ar: "£",
      en: "£",
    },
    name: {
      ar: "جنيه إسترليني",
      en: "Pound sterling",
    },
  },
  JPY: {
    decimals: 0,
    symbol: {
      ar: "¥",
      en: "¥",
    },
    name: {
      ar: "ين ياباني",
      en: "Japanese yen",
    },
  },
  QAR: {
    decimals: 2,
    symbol: {
      ar: "ر.ق",
      en: "QAR",
    },
    name: {
      ar: "ريال قطري",
      en: "Qatari riyal",
    },
  },
  KWD: {
    decimals: 3,
    symbol: {
      ar: "د.ك",
      en: "KWD",
    },
    name: {
      ar: "دينار كويتي",
      en: "Kuwaiti dinar",
    },
  },
  JOD: {
    decimals: 3,
    symbol: {
      ar: "د.أ",
      en: "JOD",
    },
    name: {
      ar: "دينار أردني",
      en: "Jordanian dinar",
    },
  },
  OMR: {
    decimals: 3,
    symbol: {
      ar: "ر.ع",
      en: "OMR",
    },
    name: {
      ar: "ريال عماني",
      en: "Omani rial",
    },
  },
  BHD: {
    decimals: 3,
    symbol: {
      ar: "د.ب",
      en: "BHD",
    },
    name: {
      ar: "دينار بحريني",
      en: "Bahraini dinar",
    },
  },
  EGP: {
    decimals: 2,
    symbol: {
      ar: "ج.م",
      en: "EGP",
    },
    name: {
      ar: "جنيه مصري",
      en: "Egyptian pound",
    },
  },
};

export const fromMinor = (e, t) => e / 10 ** CURRENCIES[t].decimals;

export const MAIN_CURRENCIES = ["SAR", "AED", "KWD", "BHD", "QAR", "USD"];
