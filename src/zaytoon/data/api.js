// The only file that talks to the Laravel API (/api/v2).
// The screens ask with the names on the left; this file knows the addresses.
import { staffStore } from "./store";
import { API } from "./address";
import { EMPTY, drawAll, menuParts, payment } from "./menuDoc";

// ── Who is signed in ────────────────────────────────────────────────────────

const TOKEN = "zaytoon-token";
const PLACE = "zaytoon-place"; // the branch (or, for the team, the restaurant) that is open now

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {}
};

export const hasToken = () => !!read(TOKEN);
export const openPlace = () => read(PLACE);
export const setOpenPlace = (slug) => write(PLACE, slug);
export function forget() {
  for (const key of [TOKEN, PLACE, "token", "role", "name", "restaurant_id"]) write(key, null);
}

/** One request. Always answers {ok, value | error}; throws only when the server can't be reached. */
export async function call(method, path, body, { signal, team = false } = {}) {
  const token = read(TOKEN);
  const place = read(PLACE);
  const answer = await fetch(API + path, {
    method,
    signal,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(place && !team && { "X-Place": place }),
    },
    body: body && JSON.stringify(body),
  });
  if (answer.status >= 500) throw new Error(String(answer.status));
  const json = await answer.json().catch(() => null);
  if (answer.status === 401) return { ok: false, error: "auth" };
  if (answer.status === 429) return { ok: false, error: "limit" };
  if (json && typeof json.ok === "boolean") return json;
  // The API says "missing" itself. A bare 404 is an API that is older than this page: try again, keep the screen.
  if (answer.status === 404) throw new Error("404");
  return answer.ok ? { ok: true, value: json } : { ok: false, error: "bad" };
}

/** The same, for a button: no connection becomes an error the screen can show. */
export async function ask(path, body = {}, options) {
  try {
    return await call("POST", path, body, options);
  } catch {
    return { ok: false, error: "network" };
  }
}

// ── The data behind a screen ────────────────────────────────────────────────

function staffParts(value) {
  const { rev, now, full, orders, orderIds, visits, billing, restaurant, ...parts } = value;
  if (restaurant) {
    const connected = billing ? !!billing.gateway : !!restaurant.payment?.online;
    parts.restaurant = payment(restaurant, connected);
  }
  if (billing) {
    const own = billing.ownDomain;
    parts.billing = {
      ...billing,
      shared: billing.branches.length > 1,
      domain: own?.state === "live" ? own.domain : null,
      branchRequests: billing.branchRequests.map((q) => ({ ...q, branch: q.name, renew: q.kind === "renewal" })),
    };
  }
  if (parts.items) parts.items = drawAll(parts.items, parts.categories);
  if (visits) {
    parts.visits = visits.days.map((d) => ({ ...d, ad: d.ad ?? undefined }));
    parts.visitHours = visits.hours;
  }
  return parts;
}

let me = null; // who the staff store belongs to

/** Staff: only what changed since `since`. Answers like the store expects it. */
async function staffState({ since }, signal, wait) {
  if (!hasToken()) return { ok: false, body: { error: "auth" } };
  if (wait) {
    // Cheap question first; the whole answer only when something changed.
    const quick = await call("GET", "/rev", null, { signal });
    if (quick.ok && quick.value.rev === Number(since)) return { ok: true, body: { same: true } };
    if (!quick.ok) return { ok: false, body: { error: quick.error } };
  }
  if (!me || me.for !== openPlace()) {
    const who = await call("GET", "/me", null, { signal });
    if (!who.ok) return { ok: false, body: { error: who.error === "forbidden" ? "auth" : who.error } };
    me = { for: openPlace(), session: session(who.value) };
    if (me.session.role === "admin") return { ok: false, body: { error: "auth" } };
  }
  const got = await call("GET", `/state?since=${since || 0}`, null, { signal });
  if (!got.ok) return { ok: false, body: { error: got.error } };
  return { ok: true, body: staffBody(got.value) };
}

function staffBody(value) {
  const parts = staffParts(value);
  return {
    rev: value.rev,
    full: value.full,
    key: `staff:${me?.session.slug}`,
    parts: value.full ? { ...EMPTY, ...parts } : parts,
    orders: value.orders ?? [],
    orderIds: value.orderIds,
    me: me?.session,
  };
}

const menuRevs = new Map(); // slug -> {menuRev, menu}

async function menuState({ slug, since, ids, code }, signal) {
  const known = menuRevs.get(slug);
  const path = `/menu/${encodeURIComponent(slug)}`;
  const live = await call("GET", `${path}/live?${new URLSearchParams({ ids, code })}`, null, { signal });
  if (!live.ok) return { ok: false, body: { error: live.error } };
  const { rev, menuRev, suspended, orders, pending, coupons, members, ledger } = live.value;
  if (suspended) return { ok: false, body: { error: "suspended" } };
  let menu = known?.menuRev === menuRev && Number(since) ? null : known?.menuRev === menuRev ? known.menu : undefined;
  if (menu === undefined) {
    const got = await call("GET", path, null, { signal });
    if (!got.ok) return { ok: false, body: { error: got.error } };
    menu = menuParts(got.value);
    menuRevs.set(slug, { menuRev, menu });
  }
  return {
    ok: true,
    body: {
      rev,
      key: `menu:${slug}`,
      full: true,
      parts: { ...EMPTY, ...menuRevs.get(slug).menu, ...menu, pending, coupons, members, ledger },
      orders,
    },
  };
}

export const pullState = (query, signal, wait) =>
  query.as === "staff" ? staffState(query, signal, wait) : menuState(query, signal);

// ── What people do ──────────────────────────────────────────────────────────

/** The store's (name, [args]) => the API's {action, args: {...}} */
const ARGS = {
  placeOrder: (order) => order,
  joinLoyalty: (member) => member,
  sendOrder: (id) => ({ id }),
  cancelOwn: (id) => ({ id }),
  openCard: (phone, pin) => ({ phone, pin }),
  setOffers: (phone, pin, on) => ({ phone, pin, on }),
  setStatus: (id, status) => ({ id, status }),
  undoStatus: (id) => ({ id }),
  pauseType: (type, until) => ({ type, until }),
  setItemAvailable: (id, available) => ({ id, available }),
  updateRestaurant: (patch) => ({ patch }),
  saveItem: (item) => ({ item }),
  deleteItem: (id) => ({ id }),
  bulkPrice: (ids, change) => ({ ids, change }),
  saveCategory: (category) => ({ category }),
  deleteCategory: (id, target) => ({ id, target: target ?? undefined }),
  reorder: (what, items) => ({ what, items }),
  restoreMenu: (menu) => menu,
  translate: (path, lang, value) => ({ lang, entries: [{ path, value }] }),
  translateMany: (entries, lang) => ({ lang, entries: entries.map(({ path, value }) => ({ path, value })) }),
  saveCoupon: (coupon) => ({ coupon }),
  deleteCoupon: (id) => ({ id }),
  saveAdLink: (link) => ({ link }),
  deleteAdLink: (id) => ({ id }),
  deleteCashier: (id) => ({ id }),
  deleteOrder: (id) => ({ id }),
  restoreOrder: (id) => ({ id }),
  markRefunded: (id) => ({ id }),
  resetPin: (id, pin) => ({ id, pin }),
  stopOffers: (id) => ({ id }),
  dismissAlert: (id) => ({ id }),
  markQrDownloaded: () => ({}),
};
const SAME_ACTION = { translateMany: "translate" };

/** Answers {ok, body: {result, state?}}; throws when it's worth trying again. */
export async function sendAction(query, { name, args, oid }) {
  const staff = query.as === "staff";
  if (name === "track") {
    await call("POST", `/menu/${encodeURIComponent(query.slug)}/track`, args[0]).catch(() => {});
    return { ok: true, body: { result: { ok: true } } };
  }
  const input = {
    action: SAME_ACTION[name] ?? name,
    args: { ...ARGS[name](...args), ...(name === "placeOrder" && { key: oid }) },
    ...(staff && { since: Number(query.since) || 0 }),
  };
  const got = await call("POST", staff ? "/run" : `/menu/${encodeURIComponent(query.slug)}/run`, input);
  if (!got.ok) {
    if (got.error === "auth" || got.error === "suspended") return { ok: false, body: { error: got.error } };
    const { ok, error, ...more } = got;
    return { ok: true, body: { result: { ok: false, error: error === "limit" ? "busy" : error, ...more } } };
  }
  return { ok: true, body: { result: { ok: true, value: got.value }, state: got.state && staffBody(got.state) } };
}

// ── Accounts ────────────────────────────────────────────────────────────────

const session = (u) => ({
  role: u.acting ? "owner" : u.role, // the team, working in a restaurant's dashboard

  name: u.name,
  slug: u.slug,
  ...(u.role === "cashier" && { id: u.id }),
  ...(u.locked && { locked: true }),
  ...(u.pick && { pick: true }),
  ...(u.acting && { acting: true }),
});

/** The company's older pages under /admin/... keep their own sign-in: open it with the same one. */
async function openCompanyPages({ email, password }, { token, me: user }) {
  try {
    write("token", token);
    write("role", "ADMIN");
    write("name", user.name);
    const { signIn: old } = await import("next-auth/react");
    await old("credentials", { redirect: false, email, password });
  } catch {
    // Only those pages will ask again.
  }
}

async function signIn(path, input) {
  const got = await ask(path, input, { team: true });
  if (!got.ok) return got;
  forget();
  write(TOKEN, got.value.token);
  me = null;
  if (got.value.me.role === "admin") await openCompanyPages(input, got.value);
  return { ok: true, value: session(got.value.me) };
}

const ACCOUNT = {
  signin: ({ email, password }) => signIn("/login", { email, password }),
  signup: (input) => signIn("/signup", input),
  async signout() {
    if (hasToken()) await ask("/logout", {}, { team: true });
    forget();
    me = null;
    return { ok: true };
  },
  own: (input) => ask("/account", input),
  cashier: ({ cashierId, ...cashier }) =>
    ask("/run", {
      action: "saveCashier",
      args: { ...cashier, ...(staffStore.base?.cashiers.some((c) => c.id === cashierId) && { id: cashierId }) },
    }),
  removeCashier: ({ cashierId }) => ask("/run", { action: "deleteCashier", args: { id: cashierId } }),
  async openBranch({ slug }) {
    const before = openPlace();
    setOpenPlace(slug);
    me = null;
    const who = await call("GET", "/me").catch(() => ({ ok: false, error: "network" }));
    if (who.ok) return { ok: true, value: session(who.value) };
    setOpenPlace(before);
    return who;
  },
  async leave() {
    setOpenPlace(null);
    me = null;
    return { ok: true };
  },
};

export async function askAccount(action, input = {}) {
  const got = await (ACCOUNT[action] ? ACCOUNT[action](input) : ask(`/owner/${action}`, input));
  if (got.ok && !["signin", "signup", "signout", "branches", "openBranch"].includes(action)) staffStore.refresh();
  return got;
}

/** Who am I. Null when nobody is signed in, throws when the server can't be reached. */
export async function whoAmI() {
  if (!hasToken()) return { session: null };
  const who = await call("GET", "/me");
  if (!who.ok) {
    if (who.error === "auth") forget();
    return { session: null };
  }
  const emails = Object.fromEntries((staffStore.base?.cashiers ?? []).map((c) => [c.id, c.email]));
  return {
    session: session(who.value),
    email: who.value.email ?? "",
    emails: { owner: who.value.email ?? "", ...emails },
  };
}

// ── Payment, AI, map links ──────────────────────────────────────────────────

export async function askPayment({ action, ...input }) {
  if (action === "start" || action === "check") {
    const got = await ask(`/pay/${action}`, input);
    return got.ok ? got.value : { error: got.error };
  }
  const got = await ask(`/gateway/${action}`, input);
  if (got.ok) staffStore.refresh();
  return got;
}

export const askTool = async (action, input) => {
  const got = await ask(`/ai/${action}`, input);
  if (got.ok && action !== "waiting") staffStore.refresh();
  return got;
};

export const findPoint = async (url) => (await ask("/point", { url })).value ?? null;
