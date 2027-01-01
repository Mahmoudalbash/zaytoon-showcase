"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePref } from "../ui/preferences";

export const SOUNDS = {
  bells: {
    name: {
      ar: "أجراس",
      en: "Bells",
    },
    mood: {
      ar: "ناعم ورنّان",
      en: "Soft and ringing",
    },
    wave: "sine",
    attack: 0.008,
    decay: 1.7,
    notes: [
      [523.25, 0],
      [659.25, 0.24],
      [783.99, 0.48],
      [1046.5, 0.72],
      [783.99, 1.2],
      [1046.5, 1.44],
    ],
    partials: [
      [1, 1],
      [2, 0.42],
      [3.01, 0.16],
      [4.2, 0.07],
    ],
  },
  marimba: {
    name: {
      ar: "ماريمبا",
      en: "Marimba",
    },
    mood: {
      ar: "دافي وخفيف",
      en: "Warm and light",
    },
    wave: "sine",
    attack: 0.004,
    decay: 0.6,
    notes: [
      [392, 0],
      [523.25, 0.17],
      [659.25, 0.34],
      [783.99, 0.51],
      [659.25, 0.85],
      [783.99, 1.02],
      [1046.5, 1.19],
    ],
    partials: [
      [1, 1],
      [3.93, 0.28],
      [9.2, 0.05],
    ],
  },
  breeze: {
    name: {
      ar: "نسمة",
      en: "Breeze",
    },
    mood: {
      ar: "هادي للمقاهي",
      en: "Calm, for cafés",
    },
    wave: "sine",
    attack: 0.09,
    decay: 1.9,
    notes: [
      [440, 0],
      [554.37, 0.35],
      [659.25, 0.7],
      [880, 1.05],
    ],
    partials: [
      [1, 1],
      [1.003, 0.6],
      [2, 0.25],
    ],
  },
  bright: {
    name: {
      ar: "واضح",
      en: "Bright",
    },
    mood: {
      ar: "لمطبخ فيه ضجة",
      en: "For noisy kitchens",
    },
    wave: "triangle",
    attack: 0.005,
    decay: 0.5,
    notes: [
      [783.99, 0],
      [987.77, 0.15],
      [1174.66, 0.3],
      [1567.98, 0.45],
      [1174.66, 0.9],
      [1567.98, 1.05],
    ],
    partials: [
      [1, 1],
      [2, 0.5],
      [3, 0.2],
    ],
  },
};

export const VOLUME_STEPS = [0.35, 0.5, 0.68, 0.85, 1];

export const REPEAT_EVERY = 4e3;

export let audio = null;

export let gain = null;

export async function wakeAudio() {
  try {
    if (!audio) {
      ((audio = new AudioContext()), (gain = audio.createGain()));
      let e = audio.createDynamicsCompressor(),
        t = audio.createDelay(1),
        a = audio.createGain();
      ((t.delayTime.value = 0.21),
        (a.gain.value = 0.22),
        gain.connect(e),
        gain.connect(t).connect(a).connect(e),
        a.connect(t),
        e.connect(audio.destination));
    }
    return (audio.state !== "running" && (await audio.resume()), audio.state === "running");
  } catch {
    return false;
  }
}

export const audioReady = () => audio?.state === "running";

export function strike(e, t, a, n) {
  for (let [r, o] of n.partials) {
    let i = audio.createOscillator(),
      l = audio.createGain(),
      u = t + n.attack + n.decay / Math.sqrt(r);
    ((i.type = n.wave),
      (i.frequency.value = e * r),
      l.gain.setValueAtTime(1e-4, t),
      l.gain.exponentialRampToValueAtTime(Math.max(2e-4, a * o), t + n.attack),
      l.gain.exponentialRampToValueAtTime(1e-4, u),
      i.connect(l).connect(gain),
      i.start(t),
      i.stop(u + 0.02));
  }
}

export function playSound(e, t, a = 1) {
  if (!audioReady()) return false;
  let n = SOUNDS[e] ?? SOUNDS.bells,
    r = 0.42 * (t / 100) * a,
    o = audio.currentTime + 0.02;
  return (n.notes.forEach(([i, l], u) => strike(i, o + l, r * (0.55 + (0.45 * (u + 1)) / n.notes.length), n)), true);
}

export function tick(e) {
  if (!audioReady()) return;
  let t = {
    partials: SOUNDS.breeze.partials,
    attack: 0.02,
    decay: 0.7,
    wave: "sine",
  };
  (strike(440, audio.currentTime + 0.02, 0.4 * (e / 100), t),
    strike(329.63, audio.currentTime + 0.32, 0.4 * (e / 100), t));
}

export function useOrderSound(e, t = "zaytoon-sound") {
  let [a, n] = usePref(t, true),
    [r, o] = useState(false),
    i = useRef(0),
    l = useCallback((m) => {
      (m && (i.current = Date.now()), o(m));
    }, []),
    u = useRef({
      alerts: e,
      on: a,
    });
  ((u.current = {
    alerts: e,
    on: a,
  }),
    useEffect(() => {
      if (!a || r) return;
      let m = () => {
        wakeAudio().then(l);
      };
      return (
        navigator.userActivation?.hasBeenActive && m(),
        addEventListener("pointerdown", m),
        addEventListener("keydown", m),
        () => {
          (removeEventListener("pointerdown", m), removeEventListener("keydown", m));
        }
      );
    }, [a, r, l]),
    useEffect(() => {
      if (!a || !r || !("wakeLock" in navigator)) return;
      let m = null,
        p = () => {
          document.hidden ||
            navigator.wakeLock
              .request("screen")
              .then((y) => (m = y))
              .catch(() => {});
        };
      return (
        p(),
        document.addEventListener("visibilitychange", p),
        () => {
          (document.removeEventListener("visibilitychange", p), m?.release());
        }
      );
    }, [a, r]));
  let c = useCallback(
    (m, p = 1) => {
      let { on, alerts } = u.current;
      if (!on) return;
      let v = () => {
        (audioReady() || wakeAudio().then(l),
          m === "offline" ? tick(alerts.volume) : playSound(alerts.tone, alerts.volume, p));
      };
      navigator.locks
        ? navigator.locks.request(
            "zaytoon-ring",
            {
              ifAvailable: true,
            },
            async (w) => {
              w && (v(), await new Promise((b) => setTimeout(b, 2500)));
            },
          )
        : v();
    },
    [l],
  );
  return {
    on: a && r,
    waiting: a && !r,
    toggle: async () => {
      if (a && r && Date.now() - i.current > 700) return n(false);
      "Notification" in window &&
        Notification.permission === "default" &&
        Notification.requestPermission().catch(() => {});
      let m = await wakeAudio();
      (l(m), n(true), m && playSound(e.tone, e.volume, 0.7));
    },
    play: c,
  };
}

export function useUnseenOrders(e, t, a, n = "zaytoon-cashier-seen") {
  let [r, o] = usePref(n, null);
  useEffect(() => {
    !r && e && o(e);
  }, [e, r, o]);
  let i = new Set(r && e ? e.filter((m) => !r.includes(m)) : []),
    l = i.size,
    u = useRef(0),
    c = useRef(0);
  useEffect(() => {
    let m = l > u.current;
    if (((u.current = l), !l)) {
      c.current = 0;
      return;
    }
    let p = () => {
      (t("order", VOLUME_STEPS[Math.min(c.current, VOLUME_STEPS.length - 1)]), audioReady() && c.current++);
    };
    if ((m && (p(), document.hidden && notify(l)), !a)) return;
    let y = setInterval(p, REPEAT_EVERY);
    return () => clearInterval(y);
  }, [l, t, a]);
  let f = useCallback(
    (...m) => {
      let p = m.filter((y) => !r?.includes(y));
      p.length && o([...(r ?? []), ...p].slice(-300));
    },
    [r, o],
  );
  return {
    unseen: i,
    markSeen: f,
  };
}

export function notify(e) {
  try {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    let t = new Notification(e > 1 ? `${e} طلبات جديدة` : "طلب جديد", {
      tag: "zaytoon-order",
      icon: "/zaytoon-logo.svg",
      body: "افتح الشاشة لتأكيده",
    });
    t.onclick = () => {
      (window.focus(), t.close());
    };
  } catch {}
}
