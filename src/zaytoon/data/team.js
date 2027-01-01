// The team's own page: everything about every restaurant.
import { call, setOpenPlace } from "./api";

const both = (ar, en) => ({ ar, en });
const STEP_TITLES = {
  items: both("أضف 5 أصناف على الأقل", "Add at least 5 items"),
  place: both("حدّد موقع محلّك على الخريطة", "Set your place on the map"),
  hours: both("راجع ساعات عملك", "Review your opening hours"),
  whatsapp: both("أضف رقم الواتساب", "Add your WhatsApp number"),
  types: both("حدّد كيف بتستقبل الطلب", "Choose how you take orders"),
  brand: both("ارفع شعارك وغلافك", "Add your logo and cover"),
  photos: both("حط صورة لكل صنف", "Add a photo to every item"),
  qr: both("نزّل رمز QR وحطّه بالمحل", "Download your QR code"),
  reviews: both("اربط تقييمات جوجل", "Connect Google reviews"),
  translation: both("كمّل ترجمة لغاتك", "Finish your translations"),
  coupon: both("اعمل أول كوبون", "Create your first coupon"),
};

function teamView(value) {
  const { requests, ai, ...rest } = value;
  const slugOf = new Map(value.restaurants.map((r) => [r.slug, r]));
  const mainOf = (q) => q.main ?? q.slug;
  return {
    backup: { count: 0, at: null },
    deleted: [],
    work: [],
    gone: {},
    ...rest,
    // A main row also knows its branches: how many places, and the last order at any of them.
    restaurants: value.restaurants.map((r) => {
      if (r.parent) return { ...r, branches: 1 };
      const all = [r, ...value.restaurants.filter((b) => b.parent === r.slug)];
      return { ...r, branches: all.length, lastAny: Math.max(0, ...all.map((b) => b.lastOrder ?? 0)) || null };
    }),
    branchRequests: requests
      .filter((q) => q.kind === "branch" || q.kind === "renewal")
      .map((q) => ({
        ...q,
        slug: q.kind === "renewal" ? (slugOf.get(q.slug)?.parent ?? mainOf(q)) : mainOf(q),
        branch: q.kind === "renewal" ? q.slug : "",
        renew: q.kind === "renewal",
        phone: q.phone ?? "",
        address: q.address ?? "",
      })),
    ai: {
      on: ai.texts,
      photos: ai.photos ? (ai.router ? "router" : "google") : null,
      google: !!ai.google,
      hint: ai.google?.hint ?? "",
      at: ai.google?.at ?? 0,
      router: ai.router,
      packs: ai.packs,
      lastError: ai.lastError,
      month: ai.month,
      credit: Object.fromEntries(ai.credits.filter((c) => c.used > 0 || c.extra > 0).map((c) => [c.slug, c])),
      requests: requests.filter((q) => q.kind === "photos").map((q) => ({ ...q, slug: mainOf(q) })),
    },
  };
}

export async function teamData() {
  const got = await call("GET", "/admin", null, { team: true });
  if (!got.ok) return { error: got.error };
  return teamView(got.value);
}

export async function teamAction(action, input = {}) {
  const got = await call("POST", `/admin/${action}`, input, { team: true });
  if (got.ok && action === "enter") setOpenPlace(got.value);
  return { ok: got.ok, error: got.error, value: got.value, data: got.data && teamView(got.data) };
}

export async function teamRestaurant(slug) {
  const got = await call("GET", `/admin/restaurant/${encodeURIComponent(slug)}`, null, { team: true });
  if (!got.ok) return null;
  return {
    ...got.value,
    steps: got.value.steps.map((s) => ({ ...s, title: STEP_TITLES[s.id] ?? both(s.id, s.id) })),
  };
}
