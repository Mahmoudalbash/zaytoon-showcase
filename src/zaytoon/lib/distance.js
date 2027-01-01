import { planHas } from "./plans";

export function distanceKm(e, t) {
  let a =
    Math.sin(radians(t.lat - e.lat) / 2) ** 2 +
    Math.cos(radians(e.lat)) * Math.cos(radians(t.lat)) * Math.sin(radians(t.lng - e.lng) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a))) * 10) / 10;
}

export function tieredFee(e, t) {
  let a = Math.max(0, Math.ceil(Math.round((t - e.baseKm) * 10) / 10));
  return e.baseFee + a * e.perKm;
}

export function deliveryQuote(e, t) {
  if (!pricedByDistance(e))
    return {
      ok: true,
      fee: e.deliveryFee,
    };
  let a = e.delivery,
    n = t.km;
  if (n === undefined) {
    if (!isPoint(t.location))
      return {
        ok: false,
        error: "location",
      };
    n = distanceKm(a.location, t.location);
  }
  return !Number.isFinite(n) || n < 0
    ? {
        ok: false,
        error: "location",
      }
    : a.maxKm !== null && n > a.maxKm
      ? {
          ok: false,
          error: "far",
          km: n,
        }
      : {
          ok: true,
          fee: tieredFee(a, n),
          km: n,
        };
}

export const KM_PER_DEGREE = 111.32;

export const radians = (e) => (e * Math.PI) / 180;

export const isPoint = (e) => {
  let t = e;
  return !!t && Number.isFinite(t.lat) && Number.isFinite(t.lng) && Math.abs(t.lat) <= 85 && Math.abs(t.lng) <= 180;
};

export const offsetPoint = (e, t, a) => ({
  lat: e.lat + a / KM_PER_DEGREE,
  lng: e.lng + t / (KM_PER_DEGREE * Math.cos(radians(e.lat))),
});

export const pricedByDistance = (e) => e.delivery.mode === "distance" && planHas(e.plan, "distanceDelivery");
