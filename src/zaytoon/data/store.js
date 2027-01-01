"use client";
import { pullState, sendAction } from "./api";
import { LOCAL_ACTIONS as localActions } from "./localActions";
import { setPref } from "../ui/preferences";
import { newId } from "../lib/menuApp";

export function storeOf(e) {
  let t = menuStores.get(e);
  return (t || menuStores.set(e, (t = new Store(e))), t);
}

export function watchTabs() {
  if (watching) return;
  watching = true;
  let e = () => {
    (menuStores.forEach((t) => t.refresh()), staffStore.refresh());
  };
  ("BroadcastChannel" in window && ((channel = new BroadcastChannel("zaytoon-db")), (channel.onmessage = e)),
    addEventListener("online", e),
    document.addEventListener("visibilitychange", () => !document.hidden && e()),
    addEventListener("beforeunload", (t) => staffStore.busy && t.preventDefault()));
}

export const SAMPLE_SLUG = "sidra";

export const SAVE_FAILED = "zaytoon-save-failed";

export const sleep = (e) => new Promise((t) => setTimeout(t, e));

export const reportFailure = (e) =>
  window.dispatchEvent(
    new CustomEvent(SAVE_FAILED, {
      detail: e,
    }),
  );

export let channel = null;

export const Store = class {
  slug;
  view = null;
  status = "loading";
  online = true;
  base = null;
  rev = 0;
  key = "";
  me = null;
  ids = "";
  code = "";
  queue = [];
  sending = false;
  listeners = new Set();
  life = null;
  poke = null;
  turn = 0;
  constructor(t) {
    this.slug = t;
  }
  get staff() {
    return this.slug === null;
  }
  subscribe = (t) => (
    this.listeners.add(t),
    this.life || this.start(),
    () => {
      (this.listeners.delete(t),
        setTimeout(() => {
          this.listeners.size || this.stop();
        }, 500));
    }
  );
  emit = () => this.listeners.forEach((t) => t());
  adopt(t) {
    this.base ||
      typeof window > "u" ||
      (Object.assign(this, {
        base: {
          ...t.parts,
          orders: t.orders,
        },
        rev: t.rev,
        key: t.key,
        status: "ok",
      }),
      (this.view = this.base));
  }
  start() {
    (watchTabs(), (this.life = new AbortController()), this.loop(this.life.signal));
  }
  stop() {
    (this.life?.abort(), (this.life = null));
  }
  reset() {
    (this.stop(),
      Object.assign(this, {
        base: null,
        view: null,
        rev: 0,
        key: "",
        me: null,
        queue: [],
        status: "loading",
      }),
      this.turn++,
      this.emit(),
      this.listeners.size && this.start());
  }
  want(t, a) {
    let n = [...new Set(t)].filter(Boolean).slice(0, 5).sort().join();
    (n === this.ids && a === this.code) || ((this.ids = n), (this.code = a), this.turn++, this.refresh());
  }
  refresh = () => this.poke?.();
  query() {
    return {
      as: this.staff ? "staff" : "menu",
      slug: this.slug ?? "",
      since: String(this.rev),
      key: this.key,
      ids: this.ids,
      code: this.code,
    };
  }
  pause(t) {
    // Waits t milliseconds, or less when something calls poke().
    return new Promise((done) => {
      const wake = () => {
        clearTimeout(timer);
        this.poke = null;
        done();
      };
      const timer = setTimeout(wake, t);
      this.poke = wake;
    });
  }
  async loop(t) {
    let a = 0;
    for (; !t.aborted;) {
      let n = Date.now(),
        r = this.turn,
        o = this.rev,
        i = await this.pull(t);
      if (t.aborted) return;
      if (i) a = 0;
      else {
        await this.pause(Math.min(5e3, 1e3 * 2 ** a++));
        continue;
      }
      if (r === this.turn)
        if (this.status === "auth") await this.pause(36e5);
        else if (this.status !== "ok") await this.pause(2e4);
        else if (this.staff) await this.pause(document.hidden ? 5e3 : 1500);
        else {
          let l =
            this.base.pending.length > 0 ||
            this.base.orders.some((u) => u.status !== "completed" && u.status !== "cancelled");
          await this.pause(document.hidden ? 36e5 : l ? 1500 : 2e4);
        }
    }
  }
  async pull(t) {
    let a = this.turn;
    try {
      let n = await pullState(this.query(), t, this.staff && this.base && this.online),
        r = n.body;
      return (
        a !== this.turn || t.aborted || (this.setOnline(true), n.ok ? r.same || this.apply(r) : this.refused(r.error)),
        true
      );
    } catch {
      return (t.aborted || this.setOnline(false), false);
    }
  }
  setOnline(t) {
    this.online !== t && ((this.online = t), this.emit());
  }
  refused(t) {
    (t !== "missing" && t !== "suspended" && t !== "auth") ||
      ((this.status = t),
      t === "auth" && ((this.view = this.base = null), (this.queue = []), setPref("zaytoon-session", null)),
      this.emit());
  }
  apply(t) {
    if (!(!t.full && (t.key !== this.key || t.rev < this.rev || !this.base))) {
      if (t.full)
        this.base = {
          ...t.parts,
          orders: t.orders,
        };
      else if (t.orders.length || Object.keys(t.parts).length) {
        let a = new Map(t.orders.map((r) => [r.id, r])),
          n = a.size
            ? this.base.orders
                .map((r) => {
                  let o = a.get(r.id);
                  return (a.delete(r.id), o ?? r);
                })
                .concat([...a.values()])
            : this.base.orders;
        this.base = {
          ...this.base,
          ...t.parts,
          orders: n,
        };
      }
      // A cashier sees today only: what left the server's list leaves the screen.
      if (t.orderIds) {
        let a = new Set(t.orderIds);
        this.base = { ...this.base, orders: this.base.orders.filter((n) => a.has(n.id)) };
      }
      if (((this.rev = t.rev), (this.key = t.key), (this.status = "ok"), t.me)) {
        let a = JSON.stringify(t.me);
        (a !== JSON.stringify(this.me) && setPref("zaytoon-session", a), (this.me = t.me));
      }
      this.replay();
    }
  }
  replay() {
    let t = this.queue.filter((a) => a.local);
    if (t.length && this.base) {
      let a = structuredClone(this.base);
      for (let n of t) this.runLocal(a, n);
      this.view = a;
    } else this.view = this.base;
    this.emit();
  }
  runLocal(t, a) {
    return localActions[a.name].run(
      t,
      {
        now: a.now,
        by: a.by,
      },
      ...structuredClone(a.args),
    );
  }
  act(t, a) {
    let n = {
        name: t,
        args: a,
        now: Date.now(),
        by: {
          kind: this.me?.role === "cashier" ? "cashier" : "owner",
          name: this.me?.name ?? "",
          id: this.me?.id,
        },
        oid: newId(),
        local: true,
      },
      r = structuredClone(this.view),
      o = this.runLocal(r, n);
    return (o?.ok === false || ((this.view = r), this.queue.push(n), this.emit(), this.flush()), o);
  }
  ask(t, a, n = newId()) {
    return new Promise((r) => {
      (this.queue.push({
        name: t,
        args: a,
        now: Date.now(),
        by: {
          kind: "customer",
          name: "",
        },
        oid: n,
        local: false,
        done: r,
      }),
        this.flush());
    });
  }
  get busy() {
    return this.queue.length > 0;
  }
  async flush() {
    if (!this.sending) {
      for (this.sending = true; this.queue.length;) {
        let t = this.queue[0],
          { result, state } = await this.send(t);
        this.queue[0] === t && this.queue.shift();
        let r = result;
        (state && this.apply(state),
          this.replay(),
          t.done ? t.done(result) : r?.ok === false && reportFailure(r.error ?? ""),
          channel?.postMessage("changed"));
      }
      this.sending = false;
    }
  }
  async send(t) {
    for (let a = 0; a < (t.local ? 5 : 3); a++) {
      a && (await sleep(1e3 * 2 ** (a - 1)));
      try {
        let n = await sendAction({ ...this.query(), since: this.rev }, t);
        let r = n.body;
        return n.ok
          ? r
          : (this.refused(r.error),
            {
              result: {
                ok: false,
                error: r.error === "limit" ? "busy" : (r.error ?? "network"),
              },
            });
      } catch {}
    }
    return (
      this.setOnline(false),
      {
        result: {
          ok: false,
          error: "network",
        },
      }
    );
  }
};

export const staffStore = new Store(null);

export const menuStores = new Map();

export let watching = false;
