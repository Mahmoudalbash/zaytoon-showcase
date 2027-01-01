export const APP_NAME_MAX = 30;

export const APP_SHORT_MAX = 12;

export const APP_MOMENTS = ["browse", "open", "order"];

export const APP_COLORS = ["#3b6b1f", "#1f3513", "#ffffff", "#161d0f", "#8c1c13", "#ef8a2c", "#f3e3c3", "#1b5e8c"];

export const APP_SOURCE = "app";

export const APP_ASK_AGAIN = 14 * 864e5;

export const APP_ASK_TIMES = 3;

export const mayAskApp = (e, t, a) => !e || (e.n < APP_ASK_TIMES && t >= e.until && (!e.got || a));

export function newId() {
  let e = crypto.getRandomValues(new Uint8Array(9));
  return Array.from(e, (t) => t.toString(36).padStart(2, "0")).join("");
}
