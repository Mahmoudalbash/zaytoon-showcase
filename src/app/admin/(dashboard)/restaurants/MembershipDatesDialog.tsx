"use client";
import { useState } from "react";
import { CalendarRange } from "lucide-react";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { useLanguage } from "@/context/LanguageContext";

interface Props {
  restaurantId: number;
  restaurantName: string;
  token: string;
  initialStart?: string | null;
  initialEnd?: string | null;
  onSaved?: (starts: string | null, ends: string | null) => void;
}

export function MembershipDatesDialog({ restaurantId, restaurantName, token, initialStart, initialEnd, onSaved }: Props) {
  const { dir, language } = useLanguage();
  const isRtl = dir === "rtl";

  const [open, setOpen] = useState(false);
  const [startDate, setStartDate] = useState(initialStart ? initialStart.slice(0, 10) : "");
  const [endDate, setEndDate] = useState(initialEnd ? initialEnd.slice(0, 10) : "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setError(null);
    setLoading(true);
    try {
      const API = getApiBaseUrl();
      const res = await fetch(`${API}/admin/restaurants/${restaurantId}/membership`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          subscription_starts_at: startDate || null,
          subscription_ends_at:   endDate   || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) { setError(json.message || (language === "ur" ? "Save karna nakaam hua" : isRtl ? "فشل الحفظ" : "Failed to save")); return; }
      onSaved?.(startDate || null, endDate || null);
      setOpen(false);
    } catch {
      setError(language === "ur" ? "Network ki kharabi" : isRtl ? "خطأ في الشبكة" : "Network error");
    } finally {
      setLoading(false);
    }
  }

  const isExpired = endDate && new Date(endDate) < new Date();

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ring-1 shadow-sm transition-all active:scale-95 ${
          isExpired
            ? "bg-red-50 text-red-600 ring-red-200 hover:bg-red-100"
            : endDate
            ? "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
            : "bg-gray-50 text-gray-500 ring-gray-200 hover:bg-gray-100"
        }`}
        title={language === "ur" ? "Membership ki tareekhein muqarrar karein" : isRtl ? "تحديد فترة العضوية" : "Set membership dates"}
      >
        <CalendarRange size={12} />
        <span>{endDate ? endDate.slice(0, 10) : (language === "ur" ? "Tareekhein muqarrar karein" : isRtl ? "تحديد التواريخ" : "Set dates")}</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl" dir={dir}>
        <h3 className="mb-1 text-lg font-bold text-gray-900">
          {language === "ur" ? "Membership ki Muddat" : isRtl ? "فترة العضوية" : "Membership Period"}
        </h3>
        <p className="mb-4 text-sm text-gray-500">{restaurantName}</p>

        <div className="space-y-3">
          <div>
            <label className="block mb-1 text-xs font-semibold text-gray-600">
              {language === "ur" ? "Shuru hone ki Tareekh" : isRtl ? "تاريخ البداية" : "Start Date"}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            />
          </div>
          <div>
            <label className="block mb-1 text-xs font-semibold text-gray-600">
              {language === "ur" ? "Khatam hone ki Tareekh" : isRtl ? "تاريخ الانتهاء" : "End Date"}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={e => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            />
          </div>
          {endDate && (
            <p className={`text-xs font-medium ${isExpired ? "text-red-500" : "text-emerald-600"}`}>
              {isExpired
                ? (language === "ur" ? "⚠ Membership khatam ho chuki hai" : isRtl ? "⚠ انتهت صلاحية العضوية" : "⚠ Membership has expired")
                : (language === "ur" ? `✓ ${endDate} tak active` : isRtl ? `✓ نشط حتى ${endDate}` : `✓ Active until ${endDate}`)}
            </p>
          )}
          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t mt-4">
          <button
            type="button"
            onClick={() => { setOpen(false); setError(null); }}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
          >
            {language === "ur" ? "Cancel" : isRtl ? "إلغاء" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-bold bg-[#4A5D23] text-white hover:bg-[#3a4a1c] disabled:opacity-50 transition-colors"
          >
            {loading ? (language === "ur" ? "Save ho raha hai..." : isRtl ? "جاري الحفظ..." : "Saving...") : (language === "ur" ? "Save Karein" : isRtl ? "حفظ" : "Save")}
          </button>
        </div>
      </div>
    </div>
  );
}
