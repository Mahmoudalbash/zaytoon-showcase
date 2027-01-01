"use client";
import { askTool } from "./api";

export const askAi = (e, t = {}) => askTool(e, t);

export const ai = {
  photo: (e) => askAi("photo", e),
  waiting: async () => {
    let e = await askAi("waiting");
    return e.ok ? e.value : [];
  },
  settle: (e, t) =>
    askAi("settle", {
      id: e,
      used: t,
    }),
  describe: (e, t) =>
    askAi("describe", {
      item: {
        ...e,
        photo: undefined,
        photoOriginal: undefined,
        options: e.options?.map((a) => ({
          ...a,
          choices: a.choices.map(({ photo, ...r }) => r),
        })),
        extras: e.extras?.map(({ photo, ...n }) => n),
      },
      n: t,
    }),
  translate: (e) =>
    askAi("translate", {
      lang: e,
    }),
  ask: (e) =>
    askAi("ask", {
      qty: e,
    }),
  cancel: (e) =>
    askAi("cancel", {
      id: e,
    }),
};
