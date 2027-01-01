import { addDays, businessDate, dayWindow, shiftsOn } from "./time";
import { planHas } from "./plans";

export function deliverySlots(e, t, a = "hours") {
  if (!schedulingOn(e)) return [];
  let n = e.schedule.slotMinutes * MINUTE,
    r = t + e.schedule.minPrepMinutes * MINUTE,
    o = businessDate(e, t),
    i = [];
  for (let l = 0; l <= e.schedule.daysAhead; l++) {
    let u = addDays(o, l),
      c = shiftsOn(e, u);
    if (l === 0 && a === "open") {
      let m = Array.from(
        {
          length: 8,
        },
        (p, y) => dayWindow(e, addDays(o, y + 1))?.start,
      ).find((p) => p !== undefined && p > t);
      c = [
        {
          start: Math.floor(t / n) * n,
          end: Math.min(m ?? 1 / 0, t + 1440 * MINUTE),
        },
      ];
    }
    let f = c.flatMap((m) => {
      let p = [];
      for (let y = m.start; y < m.end; y += n) y >= r && p.push(y);
      return p;
    });
    f.length &&
      i.push({
        date: u,
        times: f,
      });
  }
  return i;
}

export function startsAt(e, t) {
  return e.scheduledFor ? Math.max(e.createdAt, e.scheduledFor - t.schedule.leadMinutes * MINUTE) : e.createdAt;
}

export function isReviewLink(e) {
  let t;
  try {
    t = new URL(e);
  } catch {
    return false;
  }
  if (t.protocol !== "https:" || t.username || t.port) return false;
  let a = t.hostname;
  return a === "g.page" || a === "maps.app.goo.gl"
    ? t.pathname.length > 1
    : a === "goo.gl"
      ? t.pathname.startsWith("/maps/")
      : a === "search.google.com"
        ? t.pathname.startsWith("/local/writereview")
        : /^(www\.|maps\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/.test(a) &&
          (a.startsWith("maps.") || t.pathname.startsWith("/maps"));
}

export const MINUTE = 6e4;

export const schedulingOn = (e) => e.schedule.enabled && planHas(e.plan, "scheduledOrders");

export const slotAvailable = (e, t, a, n) => deliverySlots(e, a, n).some((r) => r.times.includes(t));

export const isWaiting = (e, t, a) => !!e.scheduledFor && e.status === "new" && !e.deleted && a < startsAt(e, t);
