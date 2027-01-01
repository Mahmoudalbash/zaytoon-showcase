"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { getApiBaseUrl, LARAVEL_API_URL } from "@/lib/apiConfig";
import { Search, Star, ExternalLink, Store, CheckCircle2, Plus, X, Loader2, Check } from "lucide-react";
import { Restaurant } from "@/types/menu";

const getImageUrl = (url: string | null | undefined) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const API_BASE_URL = LARAVEL_API_URL;
  const apiHost = API_BASE_URL.replace(/\/api\/?$/, "");
  const cleanUrl = url.startsWith("/storage/") || url.startsWith("storage/")
    ? (url.startsWith("/") ? url : `/${url}`)
    : `/storage/${url.startsWith("/") ? url.slice(1) : url}`;
  return `${apiHost}${cleanUrl}`;
};

export function MenuPageClient({ initialRestaurants, token, fetchError = false }: { initialRestaurants: Restaurant[]; token: string; fetchError?: boolean }) {
  const { dir, language } = useLanguage();
  const API_BASE_URL = getApiBaseUrl();

  const [restaurants, setRestaurants] = useState<Restaurant[]>(Array.isArray(initialRestaurants) ? initialRestaurants : []);
  const [searchTerm, setSearchTerm] = useState("");
  const [savingId, setSavingId] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkSaving, setBulkSaving] = useState(false);

  const filtered = (restaurants || []).filter(r =>
    (r?.name ?? "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r?.slug ?? "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const featuredCount = (restaurants || []).filter(r => r?.is_featured).length;

  const unfeatured = (restaurants || []).filter(r => !r?.is_featured);
  const unfeaturedFiltered = unfeatured.filter(r =>
    (r?.name ?? "").toLowerCase().includes(modalSearch.toLowerCase()) ||
    (r?.slug ?? "").toLowerCase().includes(modalSearch.toLowerCase())
  );

  const toggleSelected = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const openAddModal = () => {
    setSelectedIds(new Set());
    setModalSearch("");
    setIsAddModalOpen(true);
  };

  const handleBulkAdd = async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setBulkSaving(true);

    // Optimistic update
    setRestaurants(prev => prev.map(r => ids.includes(r.id) ? { ...r, is_featured: true } : r));

    const results = await Promise.all(ids.map(async (id) => {
      try {
        const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/featured`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({ is_featured: true }),
        });
        return { id, ok: res.ok };
      } catch {
        return { id, ok: false };
      }
    }));

    const failedIds = results.filter(r => !r.ok).map(r => r.id);
    if (failedIds.length > 0) {
      // Revert only the ones that failed
      setRestaurants(prev => prev.map(r => failedIds.includes(r.id) ? { ...r, is_featured: false } : r));
    }

    setBulkSaving(false);
    setIsAddModalOpen(false);

    const addedCount = ids.length - failedIds.length;
    if (failedIds.length === 0) {
      setToast(language === "ur" ? `${addedCount} restaurant(s) /menu page par shamil ho gaye` : dir === "rtl" ? `تمت إضافة ${addedCount} مطعم إلى صفحة القائمة` : `Added ${addedCount} restaurant(s) to the /menu page`);
    } else {
      setToast(language === "ur" ? `${addedCount} shamil hue, ${failedIds.length} nakaam` : dir === "rtl" ? `تمت إضافة ${addedCount}، وفشل ${failedIds.length}` : `Added ${addedCount}, ${failedIds.length} failed`);
    }
    setTimeout(() => setToast(null), 3000);
  };

  const handleToggleFeatured = async (id: number, currentFeatured: boolean) => {
    const next = !currentFeatured;
    setSavingId(id);
    // Optimistic update
    setRestaurants(prev => prev.map(r => r.id === id ? { ...r, is_featured: next } : r));

    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/featured`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ is_featured: next }),
      });

      if (!res.ok) throw new Error("Failed to update");

      setToast(
        next
          ? (language === "ur" ? "/menu page par shamil ho gaya" : dir === "rtl" ? "تمت الإضافة إلى صفحة القائمة" : "Added to the /menu page")
          : (language === "ur" ? "/menu page se hata diya gaya" : dir === "rtl" ? "تمت الإزالة من صفحة القائمة" : "Removed from the /menu page")
      );
      setTimeout(() => setToast(null), 2500);
    } catch {
      // Revert on failure
      setRestaurants(prev => prev.map(r => r.id === id ? { ...r, is_featured: currentFeatured } : r));
      setToast(language === "ur" ? "Update nakaam hua, dobara koshish karein" : dir === "rtl" ? "فشل التحديث، حاول مرة أخرى" : "Failed to update, please try again");
      setTimeout(() => setToast(null), 3000);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6" dir={dir}>
      {toast && (
        <div className="fixed top-5 right-5 rtl:left-5 rtl:right-auto z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold bg-[#14201B] text-white animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} className="text-[#C9A961]" />
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-2">
            <Store className="h-8 w-8 text-[#556B2F]" />
            {language === "ur" ? "/menu Page ka Intezam" : dir === "rtl" ? "إدارة صفحة القائمة العامة" : "Manage /menu Page"}
          </h1>
          <p className="text-zinc-500 mt-1">
            {language === "ur" ? "Muntakhib karein ke public zaytoon.site/menu page ke \"Hamara Kaam aur Qabil-e-Aitemad Partners\" hisse mein kaun se restaurants nazar aayein" : dir === "rtl"
              ? "اختر المطاعم التي تظهر في قسم \"أعمالنا وشركاء نجاحنا\" على الصفحة العامة zaytoon.site/menu"
              : "Choose which restaurants appear in the \"Our Work & Trusted Partners\" section on the public zaytoon.site/menu page"}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/menu"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 text-sm font-semibold shadow-sm transition-all"
          >
            <ExternalLink size={15} />
            {language === "ur" ? "Live Page Dekhein" : dir === "rtl" ? "معاينة الصفحة العامة" : "View Live Page"}
          </a>
          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#556B2F] text-white hover:bg-[#455a25] text-sm font-bold shadow-sm transition-all active:scale-95"
          >
            <Plus size={16} />
            {language === "ur" ? "Restaurants Shamil Karein" : dir === "rtl" ? "إضافة مطاعم" : "Add Restaurants"}
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
          <input
            type="text"
            placeholder={language === "ur" ? "Restaurants talash karein..." : dir === "rtl" ? "بحث عن مطعم..." : "Search restaurants..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 rtl:pr-9 rtl:pl-4 pr-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#556B2F]/20"
          />
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#556B2F]/10 text-[#556B2F] text-xs font-bold shrink-0 w-max">
          <Star size={12} className="fill-[#556B2F]" />
          {language === "ur" ? `${restaurants.length} mein se ${featuredCount} site par nazar aa rahe hain` : dir === "rtl"
            ? `${featuredCount} من ${restaurants.length} معروضة على الموقع`
            : `${featuredCount} of ${restaurants.length} shown on the site`}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-16 text-center text-zinc-400">
          <Store size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-semibold">
            {fetchError
              ? (language === "ur" ? "Restaurants load nahi ho sake, barah-e-karam page refresh karein" : dir === "rtl" ? "تعذر تحميل قائمة المطاعم، حاول تحديث الصفحة" : "Couldn't load restaurants, please refresh the page")
              : (language === "ur" ? "Koi restaurant nahi mila" : dir === "rtl" ? "لا يوجد مطاعم" : "No restaurants found")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(filtered || []).map((r, idx) => {
            const cover = getImageUrl(r?.cover_image_pc || r?.cover_image_mobile || r?.logo_url);
            const isFeatured = !!r?.is_featured;
            return (
              <div
                key={r?.id ?? idx}
                className={`rounded-2xl border bg-white shadow-sm overflow-hidden transition-all ${
                  isFeatured ? "border-[#556B2F]/40 ring-1 ring-[#556B2F]/20" : "border-zinc-200"
                }`}
              >
                <div className="h-32 w-full bg-zinc-100 relative">
                  {cover ? (
                    <img src={cover} alt={r?.name ?? ""} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-300">
                      <Store size={32} />
                    </div>
                  )}
                  {isFeatured && (
                    <span className="absolute top-2 right-2 rtl:left-2 rtl:right-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#556B2F] text-white text-[10px] font-bold shadow">
                      <Star size={10} className="fill-white" />
                      {language === "ur" ? "Live" : dir === "rtl" ? "معروض" : "Live"}
                    </span>
                  )}
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-zinc-900 truncate">{r?.name ?? "—"}</p>
                    <p className="text-xs text-zinc-400 truncate">/{r?.slug ?? ""}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => r?.id != null && handleToggleFeatured(r.id, isFeatured)}
                    disabled={savingId === r?.id}
                    title={language === "ur" ? "/menu page par dikhayein" : dir === "rtl" ? "عرض على صفحة القائمة" : "Show on /menu page"}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 transition-colors disabled:opacity-50 ${
                      isFeatured ? "bg-[#556B2F] border-[#556B2F]" : "bg-zinc-200 border-zinc-200"
                    }`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      isFeatured ? "translate-x-5" : "translate-x-0"
                    }`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200" dir={dir}>
            <div className="flex items-center justify-between p-5 border-b border-zinc-100 bg-zinc-50/50 shrink-0">
              <h2 className="text-lg font-bold text-zinc-900 flex items-center gap-2">
                <Plus size={18} className="text-[#556B2F]" />
                {language === "ur" ? "/menu Page par Restaurants Shamil Karein" : dir === "rtl" ? "إضافة مطاعم إلى صفحة القائمة" : "Add Restaurants to /menu Page"}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close"
                className="text-zinc-400 hover:text-zinc-600 p-1.5 rounded-full hover:bg-zinc-100 border border-zinc-200 transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 border-b border-zinc-100 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 rtl:right-3 rtl:left-auto top-1/2 -translate-y-1/2 text-zinc-400" size={15} />
                <input
                  type="text"
                  autoFocus
                  placeholder={language === "ur" ? "Restaurants talash karein..." : dir === "rtl" ? "بحث عن مطعم..." : "Search restaurants..."}
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  className="w-full pl-9 rtl:pr-9 rtl:pl-4 pr-4 py-2.5 rounded-xl border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#556B2F]/20"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-50">
              {fetchError ? (
                <div className="p-10 text-center text-zinc-400 text-sm">
                  {language === "ur" ? "Restaurants load nahi ho sake, barah-e-karam page refresh karein" : dir === "rtl" ? "تعذر تحميل قائمة المطاعم، حاول تحديث الصفحة" : "Couldn't load restaurants, please refresh the page"}
                </div>
              ) : unfeaturedFiltered.length === 0 ? (
                <div className="p-10 text-center text-zinc-400 text-sm">
                  {unfeatured.length === 0
                    ? (language === "ur" ? "Tamam restaurants pehle se site par nazar aa rahe hain" : dir === "rtl" ? "جميع المطاعم معروضة بالفعل على الموقع" : "All restaurants are already shown on the site")
                    : (language === "ur" ? "Koi nateeja nahi" : dir === "rtl" ? "لا توجد نتائج" : "No results")}
                </div>
              ) : (
                (unfeaturedFiltered || []).map((r, idx) => {
                  const cover = getImageUrl(r?.logo_url || r?.cover_image_pc || r?.cover_image_mobile);
                  const isSelected = r?.id != null && selectedIds.has(r.id);
                  return (
                    <label
                      key={r?.id ?? idx}
                      className={`flex items-center gap-3 px-5 py-3 cursor-pointer transition-colors ${isSelected ? "bg-[#556B2F]/5" : "hover:bg-zinc-50"}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => r?.id != null && toggleSelected(r.id)}
                        className="sr-only"
                      />
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected ? "bg-[#556B2F] border-[#556B2F]" : "border-zinc-300 bg-white"
                      }`}>
                        {isSelected && <Check size={12} className="text-white" />}
                      </div>
                      <div className="w-9 h-9 rounded-lg bg-zinc-100 overflow-hidden shrink-0 flex items-center justify-center">
                        {cover ? (
                          <img src={cover} alt={r?.name ?? ""} className="w-full h-full object-cover" />
                        ) : (
                          <Store size={14} className="text-zinc-300" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-zinc-900 text-sm truncate">{r?.name ?? "—"}</p>
                        <p className="text-xs text-zinc-400 truncate">/{r?.slug ?? ""}</p>
                      </div>
                    </label>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-zinc-100 flex items-center justify-between gap-3 shrink-0 bg-zinc-50/50">
              <span className="text-xs text-zinc-500 font-medium">
                {language === "ur" ? `${selectedIds.size} muntakhib` : dir === "rtl" ? `تم تحديد ${selectedIds.size}` : `${selectedIds.size} selected`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-zinc-200 text-zinc-600 text-sm font-semibold hover:bg-zinc-100 transition-colors"
                >
                  {language === "ur" ? "Cancel" : dir === "rtl" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="button"
                  onClick={handleBulkAdd}
                  disabled={selectedIds.size === 0 || bulkSaving}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-[#556B2F] text-white text-sm font-bold hover:bg-[#455a25] disabled:opacity-50 transition-all active:scale-95"
                >
                  {bulkSaving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  {bulkSaving
                    ? (language === "ur" ? "Shamil kiya ja raha hai..." : dir === "rtl" ? "جاري الإضافة..." : "Adding...")
                    : (language === "ur" ? `Shamil Karein (${selectedIds.size})` : dir === "rtl" ? `إضافة (${selectedIds.size})` : `Add (${selectedIds.size})`)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
