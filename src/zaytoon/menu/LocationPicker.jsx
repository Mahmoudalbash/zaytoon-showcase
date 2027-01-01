"use client";
import { useState } from "react";
import { customerText } from "../texts/customer";
import { countryOf, hasRealLocation } from "../lib/countries";
import { Button, Money } from "../ui/basics";
import { LocateFixedIcon, MapPinIcon } from "../ui/icons";
import { onApple } from "../lib/mapLinks";
import { MapView } from "../ui/MapView";
import { pickText } from "../lib/languages";
import { pricedByDistance } from "../lib/distance";
import { toMinor } from "../lib/money";
import { PointField } from "../ui/PointField";

export function LocationPicker({ r: e, value, onChange, quote, lang, error }) {
  let i = customerText(lang),
    l = e.currency,
    [u, c] = useState("idle"),
    f = hasRealLocation(e.delivery.location) ? e.delivery.location : null,
    { maxKm } = e.delivery,
    p = (S) => {
      (c("idle"), onChange(S));
    },
    y = () => {
      if (!navigator.geolocation) return c("denied");
      (c("busy"),
        navigator.geolocation.getCurrentPosition(
          (S) =>
            p({
              lat: S.coords.latitude,
              lng: S.coords.longitude,
            }),
          () => c("denied"),
          {
            enableHighAccuracy: true,
            timeout: 1e4,
          },
        ));
    };
  return (
    <section aria-label={i("loc_title")}>
      <p className="mb-2 text-sm font-medium">{i("loc_title")}</p>
      <Button variant={value ? "soft" : "primary"} className="min-h-12 w-full" busy={u === "busy"} onClick={y}>
        <LocateFixedIcon size={19} className="shrink-0" /> {i("loc_me")}
      </Button>
      {u === "denied" && (
        <p
          role="alert"
          className="mt-2 rounded-xl bg-alert-soft px-3.5 py-2.5 text-sm font-semibold leading-6 text-alert"
        >
          {i("br_denied")}
          {onApple() && <span className="mt-1 block font-medium">{i("loc_ios")}</span>}
        </p>
      )}
      <p className="mb-2 mt-2 text-xs text-muted">{i("br_hint")}</p>
      <MapView
        close
        className="h-64"
        label={i("br_hint")}
        start={countryOf(e)}
        marks={
          f
            ? [
                {
                  id: "shop",
                  point: f,
                  label: pickText(e.name, lang),
                },
              ]
            : []
        }
        circles={
          f && pricedByDistance(e) && maxKm
            ? [
                {
                  center: f,
                  km: maxKm,
                },
              ]
            : []
        }
        pin={value}
        onPick={p}
      />
      <div aria-live="polite" className="mt-2 space-y-1">
        {value && quote.ok ? (
          <p className="flex items-center gap-2 rounded-xl bg-brand-soft px-3.5 py-2.5 text-sm font-semibold text-brand-ink">
            <MapPinIcon size={17} className="shrink-0" />
            <span className="num flex-1">
              {quote.km !== undefined ? `${quote.km} ${i("loc_km")}` : i("deliveryFee")}
            </span>
            {quote.km !== undefined && i("deliveryFee")} <Money v={toMinor(quote.fee, l)} c={l} lang={lang} />
          </p>
        ) : !quote.ok && quote.error === "far" ? (
          <p role="alert" className="num rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger">
            {i("loc_far")}
            {" ("}
            {quote.km} {i("loc_km")})
          </p>
        ) : (
          error && (
            <p role="alert" className="rounded-xl bg-danger-soft px-3.5 py-2.5 text-sm font-semibold text-danger">
              {error}
            </p>
          )
        )}
      </div>
      <PointField label={i("loc_paste")} placeholder="https://maps…" bad={i("loc_bad")} onPoint={p} />
    </section>
  );
}
