"use client";

export const FINANCE_KINDS = {
  out: ["ads", "people", "server", "shoot", "partners", "repay", "other"],
  in: ["social", "campaigns", "video", "design", "web", "service", "menu", "capital", "other"],
};

/** Two names on one entry share it equally. */
export const peopleOf = (text) =>
  (text ?? "")
    .split(/[،,+]/)
    .map((name) => name.trim())
    .filter(Boolean);
