// Turns the API's menu into the shape the screens read. No browser code here:
// the server uses it too, for the first paint of a menu.

export const EMPTY = {
  version: 9,
  demo: { open: "hours", offline: false },
  coupons: [],
  cashiers: [],
  pending: [],
  members: [],
  ledger: [],
  ai: { month: "", used: 0 },
  adLinks: [],
  visits: [],
  visitHours: {},
  events: [],
  dismissed: {},
  qrDownloaded: false,
};

// A colour picked on the old site has no font or button shape with it.
const wholeTheme = (theme) => theme && { font: "alexandria", corner: "round", ...theme, button: theme.button ?? theme.primary };

export const payment = (r, live) => ({
  ...r,
  theme: wholeTheme(r.theme) ?? null,
  payment: { ...r.payment, provider: live ? "live" : null },
});

// ── Items without a photo get a drawing. Older items never chose one: read it from the name. ──

const DRAWINGS = [
  ["fries", /بطاطا|بطاطس|fries|potato/],
  ["juice", /عصير|ليمون|كوكتيل|سموذي|موهيتو|ميلك ?شيك|juice|lemon|cocktail|smoothie|mojito|shake/],
  ["soda", /كولا|بيبسي|غازي|سبرايت|مياه|ماء|مشروب طاقة|cola|pepsi|soda|sprite|water|red ?bull/],
  ["tea", /شاي|قهوة|نسكافيه|كابتشينو|لاتيه|اسبريسو|إسبريسو|موكا|زهورات|سحلب|متة|tea|coffee|cappuccino|latte|espresso|mocha/],
  ["knafeh", /كنافة|قطايف|هريسة|بسبوسة|بقلاوة|مدلوقة|knafeh|baklava/],
  ["cake", /كيك|كعك|تشيز|حلو|حلاوة|بوظة|آيس|ايس كريم|كريب|وافل|براوني|سوفليه|cake|ice cream|crepe|waffle|brownie|dessert/],
  ["burger", /برغر|برجر|همبر|burger/],
  ["flatbread", /مناقيش|منقوش|بيتزا|فطاير|فطائر|صفيحة|لحم بعجين|برك|معجنات|خبز|pizza|manakish|pie|bread/],
  ["wrap", /شاورما|ساندويش|ساندويتش|سندويش|سندوي|راب|صاج|توست|زنجر|تورتيلا|shawarma|sandwich|wrap|toast/],
  ["falafel", /فلافل|كبة|كبب|سمبوسك|سمبوسة|falafel|kibbeh|samosa/],
  ["soup", /شوربة|حساء|فتة|فول|ملوخية|soup/],
  ["salad", /سلطة|تبولة|فتوش|خضار|جرجير|كبيس|مخلل|زيتون|salad|tabbouleh|olive/],
  ["hummus", /حمص|متبل|محمرة|بابا غنوج|لبنة|لبن|جبنة|hummus|mutabbal|labneh|cheese/],
  ["sauce", /صوص|ثومية|توم|ثوم|دقوس|كاتشب|مايونيز|sauce|garlic|ketchup|mayo/],
  ["rice", /رز|أرز|كبسة|مندي|اوزي|أوزي|فريكة|برياني|مقلوبة|مجبوس|rice|kabsa|mandi|biryani/],
  ["skewers", /كباب|شيش|شقف|مشاوي|مشوي|سجق|كفتة|ريش|جوانح|دجاج|فروج|لحم|سودة|سمك|kebab|kabab|grill|chicken|meat|beef|fish/],
];
const DRAWN = new Set([...DRAWINGS.map(([kind]) => kind), "combo"]);
const BY_ROLE = { drink: "juice", side: "hummus", sauce: "sauce", dessert: "cake" };

export function withDrawing(item, role) {
  if (DRAWN.has(item.art)) return item;
  const name = `${item.name?.ar ?? ""} ${item.name?.en ?? ""}`.toLowerCase();
  return { ...item, art: DRAWINGS.find(([, words]) => words.test(name))?.[0] ?? BY_ROLE[role] ?? "hummus" };
}

export function drawAll(items, categories = []) {
  const roles = new Map(categories.map((c) => [c.id, c.role]));
  return items.map((item) => withDrawing(item, roles.get(item.categoryId)));
}

export function menuParts(value) {
  const { restaurant, categories, items, popular = [], pairs = {} } = value;
  const online = restaurant.payment?.online;
  // The menu only says which items sell best, not how many: enough for "best sellers" and suggestions.
  const rank = new Map(popular.map((id, n) => [String(id), popular.length - n + 5]));
  const best = new Set(value.best ?? []);
  return {
    restaurant: {
      ...payment(restaurant, online),
      app: restaurant.app ? { photo: null, from: "", main: value.main ?? restaurant.slug, ...restaurant.app } : undefined,
    },
    categories,
    items: drawAll(items, categories).map((i) => ({ ...i, with: pairs[i.id], sold30: best.has(i.id) || rank.has(i.id) ? (rank.get(i.id) ?? 5) : 0 })),
  };
}

/** What /menu/{slug} needs to open: the branches to choose from, and the first menu itself. */
export function menuEntry(slug, value) {
  const { restaurant } = value;
  const branches = (value.branches ?? []).map(({ status, ...b }, n) => ({
    ...b,
    ...status,
    no: b.no ?? n + 1,
    brand: restaurant.brand ?? undefined,
  }));
  return {
    branches,
    seed: value.suspended
      ? null
      : {
          slug: restaurant.slug ?? slug,
          state: { rev: 0, key: `menu:${restaurant.slug ?? slug}`, parts: { ...EMPTY, ...menuParts(value) }, orders: [] },
        },
  };
}
