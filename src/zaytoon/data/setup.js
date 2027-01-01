"use client";
import { useEffect } from "react";
import { applyPlanPrices } from "../lib/plans";
import { gatewayState } from "../lib/payment";

export const siteState = {
  url: "",
};

export const siteUrl = () => siteState.url || window.location.origin;

export const menuUrl = (e, t) => (t ? `https://${t}/` : `${siteUrl()}/menu/${e}`);

export function Setup({ plans, gateway, site, children }) {
  return (
    plans && applyPlanPrices(plans),
    (gatewayState.on = gateway),
    (siteState.url = site),
    useEffect(() => {}, []),
    children
  );
}
