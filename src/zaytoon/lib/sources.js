export const SOURCES = ["tiktok", "instagram", "facebook", "snapchat", "google", "whatsapp"];

export function sourceName(e, t, a) {
  let n = {
      direct: a("مباشر", "Direct"),
      app: a("من التطبيق", "From the app"),
      qr: a("مسح رمز QR", "QR scan"),
      manual: a("طلب يدوي", "Manual order"),
      tiktok: a("تيك توك", "TikTok"),
      instagram: a("انستغرام (ميتا)", "Instagram (Meta)"),
      facebook: a("فيسبوك (ميتا)", "Facebook (Meta)"),
      snapchat: a("سناب شات", "Snapchat"),
      google: a("جوجل", "Google"),
      whatsapp: a("واتساب", "WhatsApp"),
    },
    r = e.coupons.find((o) => o.code === t);
  return n[t] ?? (r ? `${r.label} (${r.code})` : t);
}
