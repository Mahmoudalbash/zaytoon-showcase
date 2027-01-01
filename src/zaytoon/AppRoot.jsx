"use client";
import { useEffect, useState } from "react";
import { Setup } from "./data/setup";
import { ThemeKeeper } from "./ui/basics";
import { call } from "./data/api";

/** Around every screen of the platform: theme and plan prices. */
export function AppRoot({ children }) {
  // The team sets the prices; the ones in the code are only the first paint.
  const [plans, setPlans] = useState(null);
  useEffect(() => {
    call("GET", "/plans")
      .then((got) => got.ok && setPlans(got.value))
      .catch(() => {});
  }, []);
  return (
    <Setup plans={plans} gateway={false} site="">
      <ThemeKeeper />
      {children}
    </Setup>
  );
}
