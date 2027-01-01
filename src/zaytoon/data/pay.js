"use client";
import { askPayment } from "./api";

export const askPay = (e) => askPayment(e);

export const payments = {
  start: async (e, t, a) =>
    (await askPay({
      action: "start",
      slug: e,
      id: t,
      table: a,
    })) ?? {
      error: "network",
    },
  check: async (e, t) =>
    (
      await askPay({
        action: "check",
        slug: e,
        id: t,
      })
    )?.status ?? "waiting",
  connect: async (e) =>
    (await askPay({
      action: "connect",
      key: e,
    })) ?? {
      ok: false,
      error: "network",
    },
  disconnect: async () =>
    (await askPay({
      action: "disconnect",
    })) ?? {
      ok: false,
      error: "network",
    },
  refund: async (e) =>
    (await askPay({
      action: "refund",
      id: e,
    })) ?? {
      ok: false,
      error: "network",
    },
};
