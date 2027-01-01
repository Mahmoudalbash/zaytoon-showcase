"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Banknote, CalendarDays, Loader2, MapPin, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { COUNTRY_OPTIONS } from "@/lib/countries";

export interface PaymentRestaurant {
  id: number;
  name: string;
  country: string | null;
  is_active: boolean;
}

interface Payment {
  id: number;
  restaurant_id: number | null;
  restaurant_name: string;
  restaurant_country: string | null;
  restaurant_deleted: boolean;
  year: number;
  amount: number;
  currency: string;
  paid_at: string | null;
  note: string | null;
}

interface YearSummary {
  year: number;
  totals: Record<string, number>;
  payments_count: number;
  restaurants_count: number;
}

interface FormState {
  restaurant_id: string;
  year: string;
  amount: string;
  currency: string;
  paid_at: string;
  note: string;
}

type ApiError = { message?: string; errors?: Record<string, string[]> } | null;

const DEFAULT_CURRENCIES = ["USD", "EUR", "SAR", "SYP"];

const STR = {
  ar: {
    title: "مدفوعات المطاعم",
    subtitle: "سجّل ما دفعه كل مطعم في كل سنة، وشاهد المجموع السنوي.",
    add: "إضافة دفعة",
    edit: "تعديل الدفعة",
    allYears: "كل السنوات",
    restaurantsCount: (n: number) => (n === 0 ? "لا يوجد مطاعم" : n === 1 ? "مطعم واحد" : n === 2 ? "مطعمان" : n <= 10 ? `${n} مطاعم` : `${n} مطعماً`),
    paymentsCount: (n: number) => (n === 0 ? "لا توجد دفعات" : n === 1 ? "دفعة واحدة" : n === 2 ? "دفعتان" : n <= 10 ? `${n} دفعات` : `${n} دفعة`),
    noPayments: "لا توجد دفعات بعد",
    noPaymentsHint: "اضغط «إضافة دفعة» لتسجيل أول دفعة.",
    search: "ابحث باسم المطعم...",
    notPaid: (y: number) => `لم يدفعوا في ${y}`,
    notPaidHint: "اضغط على مطعم لتسجيل دفعته.",
    allPaid: (y: number) => `كل المطاعم النشطة دفعت في ${y} 🎉`,
    restaurant: "المطعم",
    chooseRestaurant: "اختر المطعم",
    filterRestaurants: "ابحث عن مطعم...",
    year: "السنة",
    amount: "المبلغ",
    currency: "العملة",
    paidAt: "تاريخ الدفع",
    note: "ملاحظة",
    notePlaceholder: "مثلاً: اشتراك سنوي، فرع إضافي...",
    save: "حفظ",
    saving: "جاري الحفظ...",
    cancel: "إلغاء",
    deleteConfirm: "هل تريد حذف هذه الدفعة؟",
    loadFailed: "تعذّر تحميل المدفوعات",
    saveFailed: "تعذّر حفظ الدفعة",
    deleted: "محذوف",
    total: "المجموع",
    retry: "إعادة المحاولة",
  },
  en: {
    title: "Restaurant Payments",
    subtitle: "Record what each restaurant paid per year and see the yearly totals.",
    add: "Add payment",
    edit: "Edit payment",
    allYears: "All years",
    restaurantsCount: (n: number) => `${n} restaurant${n === 1 ? "" : "s"}`,
    paymentsCount: (n: number) => (n === 0 ? "No payments" : `${n} payment${n === 1 ? "" : "s"}`),
    noPayments: "No payments yet",
    noPaymentsHint: "Click “Add payment” to record the first one.",
    search: "Search by restaurant...",
    notPaid: (y: number) => `Not paid in ${y}`,
    notPaidHint: "Click a restaurant to record its payment.",
    allPaid: (y: number) => `Every active restaurant paid in ${y} 🎉`,
    restaurant: "Restaurant",
    chooseRestaurant: "Choose restaurant",
    filterRestaurants: "Find a restaurant...",
    year: "Year",
    amount: "Amount",
    currency: "Currency",
    paidAt: "Payment date",
    note: "Note",
    notePlaceholder: "e.g. yearly subscription, extra branch...",
    save: "Save",
    saving: "Saving...",
    cancel: "Cancel",
    deleteConfirm: "Delete this payment?",
    loadFailed: "Couldn't load payments",
    saveFailed: "Couldn't save the payment",
    deleted: "deleted",
    total: "Total",
    retry: "Retry",
  },
  ur: {
    title: "Restaurants ki Payments",
    subtitle: "Har restaurant ne har saal kitni payment ki, darj karein aur salana total dekhein.",
    add: "Payment Shamil Karein",
    edit: "Payment mein Tarmeem",
    allYears: "Tamam Saal",
    restaurantsCount: (n: number) => `${n} restaurant${n === 1 ? "" : "s"}`,
    paymentsCount: (n: number) => (n === 0 ? "Koi payment nahi" : `${n} payment${n === 1 ? "" : "s"}`),
    noPayments: "Abhi koi payment nahi",
    noPaymentsHint: "Pehli payment darj karne ke liye “Payment Shamil Karein” par click karein.",
    search: "Restaurant ke naam se talash karein...",
    notPaid: (y: number) => `${y} mein payment nahi ki`,
    notPaidHint: "Payment darj karne ke liye restaurant par click karein.",
    allPaid: (y: number) => `Tamam active restaurants ne ${y} mein payment kar di 🎉`,
    restaurant: "Restaurant",
    chooseRestaurant: "Restaurant muntakhib karein",
    filterRestaurants: "Restaurant talash karein...",
    year: "Saal",
    amount: "Raqam",
    currency: "Currency",
    paidAt: "Payment ki tareekh",
    note: "Note",
    notePlaceholder: "Misaal: salana subscription, izafi branch...",
    save: "Save Karein",
    saving: "Save ho raha hai...",
    cancel: "Cancel",
    deleteConfirm: "Yeh payment delete karein?",
    loadFailed: "Payments load nahi ho sakin",
    saveFailed: "Payment save nahi ho saki",
    deleted: "delete shuda",
    total: "Kul",
    retry: "Dobara koshish karein",
  },
};

const fmt = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });

const firstError = (json: ApiError, fallback: string): string =>
  (json?.errors ? Object.values(json.errors).flat()[0] : undefined) || json?.message || fallback;

export function RestaurantPaymentsClient({ token, restaurants }: { token: string; restaurants: PaymentRestaurant[] }) {
  const { dir, language } = useLanguage();
  const s = language === "ar" ? STR.ar : language === "ur" ? STR.ur : STR.en;
  const API = getApiBaseUrl();
  const currentYear = new Date().getFullYear();

  const [payments, setPayments] = useState<Payment[]>([]);
  const [years, setYears] = useState<YearSummary[]>([]);
  const [currencies, setCurrencies] = useState<string[]>(DEFAULT_CURRENCIES);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | "all">(currentYear);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<FormState>({ restaurant_id: "", year: String(currentYear), amount: "", currency: "USD", paid_at: "", note: "" });
  const [restaurantFilter, setRestaurantFilter] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const headers = useMemo(() => ({
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  }), [token]);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`${API}/admin/restaurant-payments`, { headers, cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.loadFailed));
      setPayments(json?.data ?? []);
      setYears(json?.years ?? []);
      if (Array.isArray(json?.currencies) && json.currencies.length) setCurrencies(json.currencies);
    } catch (e) {
      setLoadError(e instanceof Error && e.message ? e.message : s.loadFailed);
    } finally {
      setLoading(false);
    }
  }, [API, headers, s.loadFailed]);

  useEffect(() => { load(); }, [load]);

  // The current year always has a card, even before its first payment.
  const yearCards = useMemo(() => {
    const list = [...years];
    if (!list.some((y) => y.year === currentYear)) {
      list.push({ year: currentYear, totals: {}, payments_count: 0, restaurants_count: 0 });
    }
    return list.sort((a, b) => b.year - a.year);
  }, [years, currentYear]);

  const grandTotals = useMemo(() => {
    const t: Record<string, number> = {};
    for (const y of years) for (const [c, v] of Object.entries(y.totals)) t[c] = (t[c] ?? 0) + v;
    return t;
  }, [years]);

  const visiblePayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) =>
      (selectedYear === "all" || p.year === selectedYear) &&
      (!q || p.restaurant_name.toLowerCase().includes(q) || (p.note ?? "").toLowerCase().includes(q))
    );
  }, [payments, selectedYear, search]);

  const unpaid = useMemo(() => {
    if (selectedYear === "all") return [];
    const paid = new Set(payments.filter((p) => p.year === selectedYear).map((p) => p.restaurant_id));
    return restaurants.filter((r) => r.is_active && !paid.has(r.id)).sort((a, b) => a.name.localeCompare(b.name));
  }, [payments, restaurants, selectedYear]);

  const countryLabel = (value: string | null) => {
    const c = COUNTRY_OPTIONS.find((o) => o.value === value);
    return c ? (language === "ar" ? c.labelAr : c.labelEn) : null;
  };

  const openAdd = (preset: Partial<FormState> = {}) => {
    setEditingId(null);
    setForm({
      restaurant_id: "",
      year: String(selectedYear === "all" ? currentYear : selectedYear),
      amount: "",
      currency: "USD",
      paid_at: new Date().toISOString().slice(0, 10),
      note: "",
      ...preset,
    });
    setRestaurantFilter("");
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (p: Payment) => {
    setEditingId(p.id);
    setForm({
      restaurant_id: p.restaurant_id ? String(p.restaurant_id) : "",
      year: String(p.year),
      amount: String(p.amount),
      currency: p.currency,
      paid_at: p.paid_at ?? "",
      note: p.note ?? "",
    });
    setRestaurantFilter("");
    setFormError(null);
    setFormOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setFormError(null);
    try {
      const body = {
        restaurant_id: Number(form.restaurant_id),
        year: Number(form.year),
        amount: Number(form.amount),
        currency: form.currency,
        paid_at: form.paid_at || null,
        note: form.note.trim() || null,
      };
      const res = await fetch(
        editingId ? `${API}/admin/restaurant-payments/${editingId}` : `${API}/admin/restaurant-payments`,
        { method: editingId ? "PATCH" : "POST", headers, body: JSON.stringify(body) }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.saveFailed));
      setFormOpen(false);
      setSelectedYear(body.year);
      await load();
    } catch (e) {
      setFormError(e instanceof Error && e.message ? e.message : s.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (p: Payment) => {
    if (!window.confirm(s.deleteConfirm)) return;
    setBusyId(p.id);
    try {
      const res = await fetch(`${API}/admin/restaurant-payments/${p.id}`, { method: "DELETE", headers });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      alert(s.saveFailed);
    } finally {
      setBusyId(null);
    }
  };

  const totalsText = (totals: Record<string, number>) => {
    const entries = Object.entries(totals);
    if (entries.length === 0) return <span className="text-gray-400">0</span>;
    return entries.map(([c, v]) => (
      <span key={c} className="block whitespace-nowrap">
        {fmt(v)} <span className="text-xs font-semibold opacity-70">{c}</span>
      </span>
    ));
  };

  const pickerRestaurants = useMemo(() => {
    const q = restaurantFilter.trim().toLowerCase();
    return restaurants
      .filter((r) => !q || r.name.toLowerCase().includes(q) || String(r.id) === form.restaurant_id)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [restaurants, restaurantFilter, form.restaurant_id]);

  const canSave = !!form.restaurant_id && form.amount !== "" && Number(form.amount) >= 0 && /^\d{4}$/.test(form.year);

  return (
    <div className="space-y-6" dir={dir}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Banknote className="text-[#4A5D23]" size={28} /> {s.title}
          </h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">{s.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openAdd()}
          className="flex items-center justify-center gap-2 bg-[#4A5D23] hover:bg-[#3a4a1c] text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-[#4A5D23]/20 active:scale-95 transition-all"
        >
          <Plus size={18} /> {s.add}
        </button>
      </div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{loadError}</span>
          <button type="button" onClick={load} className="font-bold underline">{s.retry}</button>
        </div>
      )}

      {/* Year totals */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setSelectedYear("all")}
          className={`text-start rounded-2xl p-4 border-2 transition-all ${
            selectedYear === "all" ? "border-[#4A5D23] bg-[#14201B] text-white shadow-lg" : "border-gray-100 bg-white hover:border-gray-200"
          }`}
        >
          <p className={`text-xs font-bold uppercase tracking-wider ${selectedYear === "all" ? "text-[#C9A961]" : "text-gray-400"}`}>{s.allYears}</p>
          <div className="mt-1.5 text-lg sm:text-xl font-bold">{totalsText(grandTotals)}</div>
          <p className={`mt-1 text-xs ${selectedYear === "all" ? "text-white/70" : "text-gray-500"}`}>{s.paymentsCount(payments.length)}</p>
        </button>
        {yearCards.map((y) => {
          const active = selectedYear === y.year;
          return (
            <button
              key={y.year}
              type="button"
              onClick={() => setSelectedYear(y.year)}
              className={`text-start rounded-2xl p-4 border-2 transition-all ${
                active ? "border-[#4A5D23] bg-[#4A5D23]/5 shadow-md" : "border-gray-100 bg-white hover:border-gray-200"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                <CalendarDays size={12} /> {y.year}
              </p>
              <div className="mt-1.5 text-lg sm:text-xl font-bold text-gray-900">{totalsText(y.totals)}</div>
              <p className="mt-1 text-xs text-gray-500">{s.restaurantsCount(y.restaurants_count)}</p>
            </button>
          );
        })}
      </div>

      {/* Payments of the selected year */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900 flex flex-wrap items-center gap-2">
            <span dir="ltr">{selectedYear === "all" ? s.allYears : selectedYear}</span>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-500">
              {s.paymentsCount(visiblePayments.length)}
            </span>
          </h2>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={s.search}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 ps-9 pe-3 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23]"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-gray-400 text-sm">
            <Loader2 size={16} className="animate-spin" />
          </div>
        ) : visiblePayments.length === 0 ? (
          <div className="py-14 text-center text-gray-400">
            <Banknote size={44} className="mx-auto mb-3 opacity-20" />
            <p className="font-semibold">{s.noPayments}</p>
            <p className="text-sm">{s.noPaymentsHint}</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50">
            {visiblePayments.map((p) => (
              <li key={p.id} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 break-words flex flex-wrap items-center gap-2">
                    {p.restaurant_name}
                    {p.restaurant_deleted && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-500">{s.deleted}</span>}
                    {selectedYear === "all" && (
                      <span className="rounded-full bg-[#4A5D23]/10 px-2 py-0.5 text-[10px] font-bold text-[#4A5D23]">{p.year}</span>
                    )}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
                    {countryLabel(p.restaurant_country) && (
                      <span className="inline-flex items-center gap-1"><MapPin size={11} /> {countryLabel(p.restaurant_country)}</span>
                    )}
                    {p.paid_at && <span className="inline-flex items-center gap-1"><CalendarDays size={11} /> {p.paid_at}</span>}
                    {p.note && <span className="break-words">{p.note}</span>}
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-lg font-bold text-emerald-700 whitespace-nowrap">
                    {fmt(p.amount)} <span className="text-xs font-semibold opacity-70">{p.currency}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {busyId === p.id ? (
                      <Loader2 size={16} className="animate-spin text-gray-400 mx-2" />
                    ) : (
                      <>
                        <button type="button" onClick={() => openEdit(p)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50" title={s.edit} aria-label={s.edit}>
                          <Pencil size={16} />
                        </button>
                        <button type="button" onClick={() => remove(p)} className="p-2 rounded-lg text-red-500 hover:bg-red-50" aria-label="delete">
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Active restaurants with no payment in the selected year */}
      {selectedYear !== "all" && !loading && !loadError && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          {unpaid.length === 0 ? (
            <p className="text-sm font-semibold text-emerald-700">{s.allPaid(selectedYear)}</p>
          ) : (
            <>
              <h3 className="font-bold text-gray-900">
                {s.notPaid(selectedYear)}{" "}
                <span className="ms-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">{unpaid.length}</span>
              </h3>
              <p className="text-xs text-gray-500 mb-3">{s.notPaidHint}</p>
              <div className="flex flex-wrap gap-2">
                {unpaid.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => openAdd({ restaurant_id: String(r.id), year: String(selectedYear) })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <Plus size={12} /> {r.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Add / edit form */}
      {formOpen && (
        <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={() => !saving && setFormOpen(false)}>
          <div
            className="w-full sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl"
            dir={dir}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{editingId ? s.edit : s.add}</h3>
              <button type="button" onClick={() => setFormOpen(false)} disabled={saving} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100" aria-label={s.cancel}>
                <X size={18} />
              </button>
            </div>

            {formError && (
              <p className="mb-3 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{formError}</p>
            )}

            <div className="space-y-3">
              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-600">{s.restaurant} *</label>
                <input
                  type="text"
                  value={restaurantFilter}
                  onChange={(e) => setRestaurantFilter(e.target.value)}
                  placeholder={s.filterRestaurants}
                  className="mb-1.5 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
                <select
                  value={form.restaurant_id}
                  onChange={(e) => setForm((f) => ({ ...f, restaurant_id: e.target.value }))}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                >
                  <option value="" disabled>{s.chooseRestaurant}</option>
                  {pickerRestaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}{countryLabel(r.country) ? ` — ${countryLabel(r.country)}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-xs font-semibold text-gray-600">{s.year} *</label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={2020}
                    max={2100}
                    value={form.year}
                    onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs font-semibold text-gray-600">{s.paidAt}</label>
                  <input
                    type="date"
                    value={form.paid_at}
                    onChange={(e) => setForm((f) => ({ ...f, paid_at: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs font-semibold text-gray-600">{s.amount} *</label>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="0.01"
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-xs font-semibold text-gray-600">{s.currency}</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                    className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                  >
                    {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1 text-xs font-semibold text-gray-600">{s.note}</label>
                <input
                  type="text"
                  maxLength={500}
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder={s.notePlaceholder}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#4A5D23]"
                />
              </div>
            </div>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={save}
                disabled={saving || !canSave}
                className="flex-1 rounded-xl bg-[#4A5D23] py-2.5 text-sm font-bold text-white hover:bg-[#3a4a1c] disabled:opacity-50"
              >
                {saving ? s.saving : s.save}
              </button>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                disabled={saving}
                className="rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
              >
                {s.cancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
