export const longDate = (e, t, a = false) =>
  new Intl.DateTimeFormat(t === "ar" ? "ar-u-nu-latn-ca-gregory" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(a && {
      hour: "numeric",
      minute: "2-digit",
    }),
  }).format(e);

export const payMethodNames = (e) => ({
  transfer: e("تحويل بنكي", "Bank transfer"),
  cash: e("كاش", "Cash"),
  card: e("بطاقة", "Card"),
  wallet: e("محفظة إلكترونية", "E-wallet"),
  other: e("غير هيك", "Other"),
});

export const localDay = (e) => new Date(e - new Date(e).getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

export const dayToMs = (e) => (e ? Math.min(Date.now(), new Date(`${e}T12:00:00`).getTime()) : Date.now());

export const bareDomain = (e) => e.replace(/^https?:\/\//, "").replace(/\/$/, "");
