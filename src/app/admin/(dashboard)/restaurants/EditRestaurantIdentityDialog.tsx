"use client";
import { useState } from "react";
import { Pencil, AlertTriangle } from "lucide-react";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { useLanguage } from "@/context/LanguageContext";

interface Props {
  restaurantId: number;
  restaurantName: string;
  restaurantSlug: string;
  token: string;
  onSaved?: (name: string, slug: string) => void;
}

const sanitizeSlug = (raw: string) =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

export function EditRestaurantIdentityDialog({ restaurantId, restaurantName, restaurantSlug, token, onSaved }: Props) {
  const { dir, language } = useLanguage();
  const isRtl = dir === "rtl";

  const [open, setOpen] = useState(false);
  const [name, setName] = useState(restaurantName);
  const [slug, setSlug] = useState(restaurantSlug);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const openDialog = () => {
    setName(restaurantName);
    setSlug(restaurantSlug);
    setErrors({});
    setGeneralError(null);
    setOpen(true);
  };

  async function handleSave() {
    setGeneralError(null);
    setErrors({});
    setLoading(true);
    try {
      const API = getApiBaseUrl();
      const res = await fetch(`${API}/admin/restaurants/${restaurantId}/identity`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name: name.trim(), slug }),
      });
      const json = await res.json();

      if (!res.ok) {
        if (res.status === 422 && json.errors) {
          setErrors(json.errors);
        } else {
          setGeneralError(json.message || (language === "ur" ? "Tabdeeliyan save karna nakaam hua" : isRtl ? "فشل حفظ التعديلات" : "Failed to save changes"));
        }
        return;
      }

      onSaved?.(json.restaurant?.name ?? name.trim(), json.restaurant?.slug ?? slug);
      setOpen(false);
    } catch {
      setGeneralError(language === "ur" ? "Network ki kharabi" : isRtl ? "خطأ في الشبكة" : "Network error");
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={openDialog}
        className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-50 text-gray-600 ring-1 ring-gray-200 hover:bg-gray-100 shadow-sm transition-all active:scale-95"
        title={language === "ur" ? "Naam aur URL mein tarmeem" : isRtl ? "تعديل الاسم والرابط" : "Edit name & URL"}
      >
        <Pencil size={12} />
        <span>{language === "ur" ? "Tarmeem" : isRtl ? "تعديل" : "Edit"}</span>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl" dir={dir}>
        <h3 className="mb-1 text-lg font-bold text-gray-900">
          {language === "ur" ? "Restaurant ke Naam aur Menu URL mein Tarmeem" : isRtl ? "تعديل اسم المطعم ورابط المنيو" : "Edit Restaurant Name & Menu URL"}
        </h3>
        <p className="mb-4 text-sm text-gray-500">{restaurantName}</p>

        <div className="space-y-4">
          <div>
            <label className="block mb-1 text-xs font-semibold text-gray-600">
              {language === "ur" ? "Restaurant ka Naam" : isRtl ? "اسم المطعم" : "Restaurant Name"}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
            />
            {errors.name?.[0] && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.name[0]}</p>
            )}
          </div>

          <div>
            <label className="block mb-1 text-xs font-semibold text-gray-600">
              {language === "ur" ? "Menu URL" : isRtl ? "رابط المنيو" : "Menu URL"}
            </label>
            <div className="flex items-stretch rounded-lg border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-[#4A5D23]" dir="ltr">
              <span className="flex items-center px-3 bg-gray-50 text-gray-400 text-sm font-mono border-r border-gray-200 whitespace-nowrap">
                zaytoon.site/menu/
              </span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
                dir="ltr"
                className="w-full px-3 py-2 text-sm font-mono outline-none"
              />
            </div>
            {errors.slug?.[0] && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.slug[0]}</p>
            )}
            <p className="mt-2 flex items-start gap-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-2">
              <AlertTriangle size={13} className="shrink-0 mt-0.5" />
              <span>
                {language === "ur" ? "Yeh URL badalne se restaurant ka menu link badal jata hai — purane link wale print shuda QR codes kaam karna band kar denge." : isRtl
                  ? "تغيير هذا الرابط يغيّر رابط منيو المطعم — أي رموز QR مطبوعة تشير إلى الرابط القديم ستتوقف عن العمل."
                  : "Changing this URL changes the restaurant's menu link — any printed QR codes pointing at the old link will stop working."}
              </span>
            </p>
          </div>

          {generalError && <p className="text-xs text-red-600 font-medium">{generalError}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t mt-4">
          <button
            type="button"
            onClick={() => setOpen(false)}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            {language === "ur" ? "Cancel" : isRtl ? "إلغاء" : "Cancel"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !name.trim() || !slug}
            className="px-4 py-2 rounded-lg text-sm font-bold bg-[#4A5D23] text-white hover:bg-[#3a4a1c] disabled:opacity-50 transition-colors"
          >
            {loading ? (language === "ur" ? "Save ho raha hai..." : isRtl ? "جاري الحفظ..." : "Saving...") : (language === "ur" ? "Save Karein" : isRtl ? "حفظ" : "Save")}
          </button>
        </div>
      </div>
    </div>
  );
}
