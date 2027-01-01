export function renewalState(e, t) {
  if (e === null) return "ok";
  let a = 864e5;
  return t > e + GRACE_DAYS * a ? "off" : t > e ? "grace" : e - t < 30 * a ? "soon" : "ok";
}

export function applyPlanPrices(e) {
  EXTRA_BRANCH.extraBranch = e.extraBranch;
  for (let t of Object.keys(PLANS)) {
    let { yearlyUsd, maxItems, maxLanguages, photos = PLANS[t].photos } = e.plans[t];
    Object.assign(PLANS[t], {
      yearlyUsd: yearlyUsd,
      maxItems: maxItems,
      maxLanguages: maxLanguages,
      photos: photos,
    });
  }
}

export const FEATURE_PLANS = {
  orders: ["bronze"],
  hideBranding: ["bronze"],
  visitStats: ["bronze"],
  fixedDelivery: ["bronze"],
  tax: ["bronze"],
  themePresets: ["bronze"],
  menuLayouts: ["bronze"],
  orderDashboard: ["silver"],
  ordersPage: ["silver"],
  distanceDelivery: ["silver"],
  cashiers: ["silver"],
  orderAlerts: ["silver"],
  replyButton: ["silver"],
  upsell: ["silver"],
  coupons: ["silver"],
  sourceStats: ["silver"],
  cashierStats: ["silver"],
  combos: ["silver"],
  bestSellers: ["silver"],
  tableQr: ["silver"],
  scheduledOrders: ["silver"],
  pixels: ["silver"],
  reports: ["silver"],
  googleReview: ["silver"],
  themeCustom: ["silver"],
  menuApp: ["silver"],
  onlinePayment: ["gold"],
  loyalty: ["gold"],
  customDomain: ["gold"],
  posApi: ["gold"],
  aiTools: ["bronze"],
};

export const PLANS = {
  free: {
    rank: 0,
    name: {
      ar: "المجانية",
      en: "Free",
    },
    yearlyUsd: 0,
    maxItems: null,
    maxLanguages: 1,
    photos: 3,
  },
  bronze: {
    rank: 1,
    name: {
      ar: "البرونزية",
      en: "Bronze",
    },
    yearlyUsd: 79.99,
    maxItems: null,
    maxLanguages: 3,
    photos: 10,
  },
  silver: {
    rank: 2,
    name: {
      ar: "الفضية",
      en: "Silver",
    },
    yearlyUsd: 159.99,
    maxItems: null,
    maxLanguages: 15,
    photos: 20,
  },
  gold: {
    rank: 3,
    name: {
      ar: "الذهبية",
      en: "Gold",
    },
    yearlyUsd: 259.99,
    maxItems: null,
    maxLanguages: 15,
    photos: 30,
  },
};

export const GRACE_DAYS = 7;

export const EXTRA_BRANCH = {
  extraBranch: 49.99,
};

/** Plans that can't be bought in a country yet. The server refuses them too. */
const PLANS_SOON = { sy: ["gold"] };

export const planSoon = (plan, country) => (PLANS_SOON[country] ?? []).includes(plan);

export const planFor = (e) => FEATURE_PLANS[e][0];

export const planHas = (e, t) => PLANS[e].rank >= PLANS[planFor(t)].rank;
