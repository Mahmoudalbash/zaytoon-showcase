"use client";

import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useLanguage } from "@/context/LanguageContext";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { COUNTRY_OPTIONS } from "@/lib/countries";
import { ClipboardList, Store, CalendarClock } from "lucide-react";

type Period = "today" | "7d" | "30d" | "all";

interface TopRestaurant {
  id: number;
  name: string | null;
  slug: string | null;
  country: string | null;
  orders_count: number;
  last_order_at: string | null;
}

interface AnalyticsResponse {
  total_orders: number;
  active_restaurants_count: number;
  total_restaurants_count: number;
  total_orders_today: number;
  top_restaurants: TopRestaurant[];
}

export function MenuOrdersAnalytics({ token }: { token: string }) {
  const { t, dir } = useLanguage();
  const m = t.admin.menuOrdersAnalytics;
  const API_BASE_URL = getApiBaseUrl();

  const [period, setPeriod] = useState<Period>("30d");
  const [country, setCountry] = useState<string>("");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const qs = new URLSearchParams({ period });
      if (country) qs.set("country", country);
      const res = await fetch(`${API_BASE_URL}/admin/analytics/menu-orders?${qs.toString()}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (!res.ok) throw new Error();
      setData(await res.json());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL, token, period, country]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const countryLabel = (value: string | null) => {
    if (!value) return "—";
    const opt = COUNTRY_OPTIONS.find((c) => c.value === value);
    if (!opt) return value;
    return dir === "rtl" ? opt.labelAr : opt.labelEn;
  };

  const PERIODS: { value: Period; label: string }[] = [
    { value: "today", label: m.periodToday },
    { value: "7d", label: m.period7d },
    { value: "30d", label: m.period30d },
    { value: "all", label: m.periodAll },
  ];

  return (
    <div className="space-y-4" dir={dir}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold tracking-tight text-zinc-900">{m.title}</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1.5">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPeriod(p.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  period === p.value
                    ? "bg-[#556B2F] text-white shadow-sm"
                    : "bg-zinc-100 text-zinc-500 hover:bg-zinc-200"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
          <Select
            value={country}
            onChange={(e: any) => setCountry(e.target.value)}
            className="w-[150px] h-8 text-xs py-1"
          >
            <option value="">{m.allCountries}</option>
            {COUNTRY_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>
                {dir === "rtl" ? c.labelAr : c.labelEn}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{m.totalOrders}</CardTitle>
            <ClipboardList className="h-4 w-4 text-[#556B2F]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{loading ? "…" : data?.total_orders ?? 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{m.activeRestaurants}</CardTitle>
            <Store className="h-4 w-4 text-[#D4AF37]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{loading ? "…" : data?.active_restaurants_count ?? 0}</div>
            {!loading && data && (
              <p className="text-xs text-zinc-500">
                {m.activeRestaurantsOutOf.replace("{total}", String(data.total_restaurants_count))}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{m.ordersToday}</CardTitle>
            <CalendarClock className="h-4 w-4 text-[#3b82f6]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-zinc-900">{loading ? "…" : data?.total_orders_today ?? 0}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{m.tableTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <p className="text-sm text-red-500">{m.loadFailed}</p>
          ) : !loading && (!data || data.top_restaurants.length === 0) ? (
            <p className="text-sm text-zinc-500">{m.noData}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-start text-xs text-zinc-500 border-b border-zinc-100">
                    <th className="py-2 px-2 text-start font-medium">{m.colRestaurant}</th>
                    <th className="py-2 px-2 text-start font-medium">{m.colCountry}</th>
                    <th className="py-2 px-2 text-start font-medium">{m.colOrders}</th>
                    <th className="py-2 px-2 text-start font-medium">{m.colLastOrder}</th>
                  </tr>
                </thead>
                <tbody>
                  {(data?.top_restaurants ?? []).map((r) => (
                    <tr key={r.id} className="border-b border-zinc-50 last:border-0">
                      <td className="py-2 px-2 font-medium text-zinc-900">{r.name || "—"}</td>
                      <td className="py-2 px-2 text-zinc-600">{countryLabel(r.country)}</td>
                      <td className="py-2 px-2 font-bold text-[#556B2F]">{r.orders_count}</td>
                      <td className="py-2 px-2 text-zinc-500 text-xs">
                        {r.last_order_at ? new Date(r.last_order_at).toLocaleString() : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
