"use client";
import { useEffect, useState } from "react";
import { useDash } from "./kit";
import { menuUrl } from "../data/setup";

export function useMenuUrl() {
  let { db } = useDash(),
    [t, a] = useState(false);
  return (useEffect(() => a(true), []), t ? menuUrl(db.billing?.main ?? db.restaurant.slug, db.billing?.domain) : "");
}

export function useBranchParam() {
  let { db } = useDash();
  return db.billing?.shared ? `branch=${db.restaurant.slug}&` : "";
}
