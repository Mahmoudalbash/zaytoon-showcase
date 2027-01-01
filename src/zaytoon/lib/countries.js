export const country = (e, t, a, n, r, o, i, l, u, c) => ({
  id: e,
  name: {
    ar: t,
    en: a,
  },
  dial: n,
  sample: r,
  currency: o,
  tz: i,
  lat: l,
  lng: u,
  tax: c,
});

export const COUNTRIES = [
  country("sa", "السعودية", "Saudi Arabia", "966", "05xxxxxxxx", "SAR", "Asia/Riyadh", 24.7136, 46.6753, 15),
  country("sy", "سوريا", "Syria", "963", "09xxxxxxxx", "SYP", "Asia/Damascus", 33.5138, 36.2765),
  country("ae", "الإمارات", "UAE", "971", "05xxxxxxxx", "AED", "Asia/Dubai", 25.2048, 55.2708, 5),
  country("kw", "الكويت", "Kuwait", "965", "5xxxxxxx", "KWD", "Asia/Kuwait", 29.3759, 47.9774),
  country("qa", "قطر", "Qatar", "974", "3xxxxxxx", "QAR", "Asia/Qatar", 25.2854, 51.531),
  country("bh", "البحرين", "Bahrain", "973", "3xxxxxxx", "BHD", "Asia/Bahrain", 26.2285, 50.586),
  country("om", "عُمان", "Oman", "968", "9xxxxxxx", "OMR", "Asia/Muscat", 23.588, 58.3829),
  country("jo", "الأردن", "Jordan", "962", "07xxxxxxxx", "JOD", "Asia/Amman", 31.9539, 35.9106),
  country("tr", "تركيا", "Türkiye", "90", "05xxxxxxxxx", "TRY", "Europe/Istanbul", 41.0082, 28.9784),
  country("eg", "مصر", "Egypt", "20", "01xxxxxxxxx", "EGP", "Africa/Cairo", 30.0444, 31.2357),
];

export const hasRealLocation = (e) => !COUNTRIES.some((t) => t.lat === e.lat && t.lng === e.lng);

/** Where the restaurant really is. The server knows; older answers don't say it yet. */
export const homeCountry = (e) => COUNTRIES.find((t) => t.id === e.country) ?? countryOf(e);

export const countryOf = (e) =>
  COUNTRIES.find((t) => t.tz === e.timezone) ?? COUNTRIES.find((t) => t.currency === e.currency) ?? COUNTRIES[0];
