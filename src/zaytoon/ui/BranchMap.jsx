"use client";
import { useState } from "react";
import { MapView } from "./MapView";
import { Button } from "./basics";
import { LocateFixedIcon } from "./icons";
import { onApple } from "../lib/mapLinks";
import { PointField } from "./PointField";

export function BranchMap({ value, start, onChange, name, tx, circles }) {
  let [i, l] = useState("idle"),
    u = () => {
      if (!navigator.geolocation) return l("denied");
      (l("busy"),
        navigator.geolocation.getCurrentPosition(
          (c) => {
            (l("idle"),
              onChange({
                lat: Number(c.coords.latitude.toFixed(6)),
                lng: Number(c.coords.longitude.toFixed(6)),
              }));
          },
          () => l("denied"),
          {
            enableHighAccuracy: true,
            timeout: 1e4,
          },
        ));
    };
  return (
    <div>
      <MapView
        className="h-64"
        circles={circles}
        label={tx("اضغط على مكان المطعم بالخريطة", "Tap the restaurant's place on the map")}
        start={start}
        marks={
          value
            ? [
                {
                  id: "me",
                  point: value,
                  label: name || tx("هون", "Here"),
                  on: true,
                },
              ]
            : []
        }
        onPick={(c) => {
          (l("idle"), onChange(c));
        }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Button variant="soft" busy={i === "busy"} onClick={u}>
          <LocateFixedIcon size={17} /> {tx("أنا بالمحل، خود موقعي", "I'm here, use my location")}
        </Button>
        <p className="min-w-0 flex-1 basis-40 text-sm text-muted">
          {i === "denied"
            ? tx(
                "ما قدرنا نعرف موقعك. اضغط على المكان بالخريطة",
                "We couldn't get your location. Tap the place on the map",
              )
            : tx("أو كبّر الخريطة واضغط على مكان المحل", "Or zoom in and tap the place")}
        </p>
      </div>
      {i === "denied" && onApple() && (
        <p className="mt-1 text-sm leading-6 text-alert">
          {tx(
            "على الآيفون: الإعدادات، الخصوصية، خدمات الموقع، Safari، واختر «أثناء استخدام التطبيق».",
            "On iPhone: Settings, Privacy, Location Services, Safari, then While Using the App.",
          )}
        </p>
      )}
      <PointField
        label={tx("أو الصق رابط الموقع من خرائط آيفون أو جوجل", "Or paste a link from Apple or Google Maps")}
        placeholder="https://maps…"
        bad={tx(
          "ما قدرنا نقرأ الرابط. افتح الخرائط، ثبّت دبوس على المكان، وانسخ رابط المشاركة",
          "We couldn't read that link. Drop a pin in your maps app and copy its share link",
        )}
        onPoint={(c) => {
          (l("idle"), onChange(c));
        }}
      />
    </div>
  );
}
