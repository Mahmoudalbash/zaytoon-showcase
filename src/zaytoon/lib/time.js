export function formatterFor(e) {
  let t = formatters.get(e);
  return (
    t ||
      ((t = new Intl.DateTimeFormat("en-CA", {
        timeZone: e,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })),
      formatters.set(e, t)),
    t
  );
}

export function zonedParts(e, t) {
  let a = Object.fromEntries(
      formatterFor(t)
        .formatToParts(e)
        .map((r) => [r.type, r.value]),
    ),
    n = Date.UTC(+a.year, +a.month - 1, +a.day, +a.hour, +a.minute, +a.second);
  return {
    date: `${a.year}-${a.month}-${a.day}`,
    time: `${a.hour}:${a.minute}`,
    asUtc: n,
  };
}

export function addDays(e, t) {
  return new Date(Date.parse(`${e}T00:00:00Z`) + t * 864e5).toISOString().slice(0, 10);
}

export function weekdayOf(e) {
  return new Date(`${e}T00:00:00Z`).getUTCDay();
}

export function minutesOf(e) {
  let [t, a] = e.split(":").map(Number);
  return t * 60 + a;
}

export function zonedToMs(e, t, a) {
  let n = Date.parse(`${e}T00:00:00Z`) + t * 6e4,
    r = n;
  for (let o = 0; o < 2; o++) r = n - (zonedParts(r, a).asUtc - Math.floor(r / 1e3) * 1e3);
  return r;
}

export function shiftsOn(e, t) {
  return (e.hours[weekdayOf(t)] ?? [])
    .map((n) => {
      let r = minutesOf(n.from),
        o = minutesOf(n.to);
      return (
        o <= r && (o += 1440),
        {
          start: zonedToMs(t, r, e.timezone),
          end: zonedToMs(t, o, e.timezone),
        }
      );
    })
    .sort((n, r) => n.start - r.start);
}

export function hasHours(e) {
  return Object.values(e).some((t) => t.length > 0);
}

export function dayWindow(e, t) {
  let a = shiftsOn(e, t);
  return a.length
    ? {
        start: a[0].start,
        end: Math.max(...a.map((n) => n.end)),
      }
    : null;
}

export function businessDate(e, t) {
  let a = zonedParts(t, e.timezone).date;
  if (!hasHours(e.hours)) return a;
  for (let n = 0; n <= 7; n++) {
    let r = addDays(a, -n),
      o = dayWindow(e, r);
    if (o && o.start <= t) return r;
  }
  return a;
}

export function currentShift(e, t) {
  let a = zonedParts(t, e.timezone).date;
  for (let n of [a, addDays(a, -1)]) {
    let r = shiftsOn(e, n).find((o) => t >= o.start && t < o.end);
    if (r) return r;
  }
  return null;
}

export function nextOpening(e, t) {
  let a = zonedParts(t, e.timezone).date;
  for (let n = 0; n <= 8; n++) {
    let r = shiftsOn(e, addDays(a, n)).find((o) => o.start > t);
    if (r) return r.start;
  }
  return null;
}

export function openState(e, t, a = "hours") {
  if (e.paused)
    return {
      open: false,
      closesAt: null,
      opensAt: null,
    };
  if (a === "open")
    return {
      open: true,
      closesAt: null,
      opensAt: null,
    };
  let n = a === "closed" ? null : currentShift(e, t);
  return n
    ? {
        open: true,
        closesAt: n.end,
        opensAt: null,
      }
    : {
        open: false,
        closesAt: null,
        opensAt: nextOpening(e, t),
      };
}

export function openReason(e, t, a = "hours") {
  if (openState(e, t, a).open) return "open";
  if (a !== "hours") return "break";
  let n = dayWindow(e, businessDate(e, t));
  return n ? (t < n.end ? "break" : t < n.end + e.graceMinutes * 6e4 ? "grace" : "closed") : "closed";
}

export const formatters = new Map();
