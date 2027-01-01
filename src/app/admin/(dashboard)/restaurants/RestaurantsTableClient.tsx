"use client";

import { useState } from "react";
import { onboardRestaurant } from "@/app/admin/menu-clients-actions";
import RestaurantModal from "@/components/admin/RestaurantModal";
import { COUNTRY_OPTIONS } from "@/lib/countries";
import { ResetPasswordDialog } from "./ResetPasswordDialog";
import { MembershipDatesDialog } from "./MembershipDatesDialog";
import { EditRestaurantIdentityDialog } from "./EditRestaurantIdentityDialog";
import { ManageBranchesDialog } from "./ManageBranchesDialog";
import { branchT } from "@/lib/branches";
import { Building2, Search, Plus, ExternalLink, Mail, Calendar, ShieldCheck, QrCode, FileText, Star, MapPin, CheckCircle2, GitBranch } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { QRCodeCanvas } from "qrcode.react";
import { jsPDF } from "jspdf";

const renderTextToImage = (text: string, fontSize: number, bold: boolean, color: string): string => {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  ctx.font = `${bold ? "bold" : ""} ${fontSize * 2}px Arial, sans-serif`;

  const metrics = ctx.measureText(text);
  const textWidth = Math.ceil(metrics.width);
  const textHeight = fontSize * 2.5;

  canvas.width = textWidth + 20;
  canvas.height = textHeight;

  ctx.font = `${bold ? "bold" : ""} ${fontSize * 2}px Arial, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;

  ctx.fillText(text, 10, textHeight / 2);

  return canvas.toDataURL("image/png");
};

const addCanvasTextToPdf = async (doc: jsPDF, text: string, fontSize: number, bold: boolean, color: string, yPos: number, pdfMaxHeightMm: number) => {
  return new Promise<void>((resolve) => {
    const dataUrl = renderTextToImage(text, fontSize, bold, color);
    if (!dataUrl) {
      resolve();
      return;
    }
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const ratio = img.width / img.height;
      let heightMm = pdfMaxHeightMm;
      let widthMm = heightMm * ratio;

      if (widthMm > 170) {
        widthMm = 170;
        heightMm = widthMm / ratio;
      }

      const xPos = 105 - (widthMm / 2);
      doc.addImage(dataUrl, "PNG", xPos, yPos - (heightMm / 2), widthMm, heightMm);
      resolve();
    };
    img.onerror = () => resolve();
  });
};

export function RestaurantsTableClient({ initialRestaurants = [], token, lockedCountry }: { initialRestaurants: any[], token: string, lockedCountry: string }) {
  const [restaurants, setRestaurants] = useState(initialRestaurants || []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [planLoading, setPlanLoading] = useState<number | null>(null);
  const [countryLoading, setCountryLoading] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const { t, dir, language } = useLanguage();
  const bt = branchT(language);

  // Active branches when the list includes them, otherwise the total count.
  const activeBranchCount = (r: { active_branches_count?: number; branches_count?: number; branches?: { is_active: boolean }[] }): number =>
    typeof r.active_branches_count === "number" ? r.active_branches_count
    : Array.isArray(r.branches) ? r.branches.filter((b) => b.is_active).length : (r.branches_count ?? 1);

  const API_BASE_URL = getApiBaseUrl();

  const downloadQrPdf = async (restaurantName: string, slug: string, templateType: "flyer" | "clean" = "flyer") => {
    const canvas = document.getElementById(`qr-canvas-${slug}`) as HTMLCanvasElement;
    if (!canvas) {
      alert("QR Code canvas not found. Please try again.");
      return;
    }

    const qrCodeDataUrl = canvas.toDataURL("image/png");
    const name = restaurantName || slug.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    if (templateType === "clean") {
      const size = 140;
      const x = (210 - size) / 2;
      const y = (297 - size) / 2;
      doc.addImage(qrCodeDataUrl, "PNG", x, y, size, size);
      doc.save(`zaytoon_menu_qr_clean_${slug}.pdf`);
      return;
    }

    doc.setFillColor(252, 251, 247);
    doc.rect(0, 0, 210, 297, "F");

    doc.setDrawColor(74, 93, 35);
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 190, 277);

    doc.setLineWidth(0.5);
    doc.rect(12, 12, 186, 273);

    await addCanvasTextToPdf(doc, name, 28, true, "#2D4A3E", 40, 12);

    await addCanvasTextToPdf(doc, "قائمة الطعام الرقمية", 14, false, "#787878", 52, 6);

    doc.setDrawColor(74, 93, 35);
    doc.setLineWidth(0.5);
    doc.line(40, 60, 170, 60);

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(230, 230, 220);
    doc.setLineWidth(0.5);
    doc.rect(50, 85, 110, 110, "FD");
    doc.addImage(qrCodeDataUrl, "PNG", 55, 90, 100, 100);

    await addCanvasTextToPdf(doc, "امسح الرمز لعرض قائمة الطعام", 20, true, "#4A5D23", 220, 10);

    doc.setTextColor(45, 74, 62);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Powered by Zaytoon", 105, 260, { align: "center" });

    doc.setTextColor(120, 120, 120);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("zaytoon.site", 105, 266, { align: "center" });

    doc.save(`zaytoon_menu_flyer_${slug}.pdf`);
  };

  const handleOnboard = async (formData: Record<string, unknown>) => {
    setLoading(true);
    try {
      const result = await onboardRestaurant(formData);

      if (!result.success) {
        alert(result.error || t.admin.restaurantManagement.errors.onboardFailed);
      } else {
        const newRestaurant = {
          ...result.restaurant,
          owner: result.owner
        };
        setRestaurants([newRestaurant, ...restaurants]);
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error(error);
      alert(t.admin.restaurantManagement.errors.unexpected);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: !currentStatus }),
      });

      if (!res.ok) throw new Error("Failed to update status");

      setRestaurants(restaurants.map(r => r.id === id ? { ...r, is_active: !currentStatus } : r));
    } catch (error) {
      console.error(error);
      alert(t.admin.restaurantManagement.errors.statusUpdateFailed);
    }
  };

  const handleToggleFeatured = async (id: number, currentFeatured: boolean) => {
    const next = !currentFeatured;
    // Optimistic update
    setRestaurants(restaurants.map(r => r.id === id ? { ...r, is_featured: next } : r));

    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/featured`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ is_featured: next }),
      });

      if (!res.ok) throw new Error("Failed to update featured status");
    } catch (error) {
      console.error(error);
      // Revert on failure
      setRestaurants(restaurants.map(r => r.id === id ? { ...r, is_featured: currentFeatured } : r));
      alert(language === "ur" ? "Website par dikhane ki setting update nahi ho saki" : dir === "rtl" ? "فشل تحديث حالة العرض على الموقع" : "Failed to update website visibility");
    }
  };

  const deleteRestaurant = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this restaurant? This action cannot be undone.")) return;

    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`
        },
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to delete restaurant");
      }

      setRestaurants(restaurants.filter((r) => r.id !== id));
      alert("Restaurant deleted successfully");
    } catch (error: any) {
      console.error(error);
      alert(error.message || "An error occurred while deleting");
    }
  };

  const handlePlanChange = async (id: number, newPlan: "bronze" | "silver") => {
    setPlanLoading(id);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/subscription`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ subscription_type: newPlan }),
      });
      if (!res.ok) throw new Error("Failed to update plan");
      setRestaurants(restaurants.map(r => r.id === id ? { ...r, subscription_type: newPlan } : r));
    } catch {
      alert(language === "ur" ? "Plan update nahi ho saka" : dir === "rtl" ? "فشل تحديث الباقة" : "Failed to update plan");
    } finally {
      setPlanLoading(null);
    }
  };

  const handleCountryChange = async (id: number, newCountry: string) => {
    const previous = restaurants.find(r => r.id === id)?.country;
    setCountryLoading(id);
    setRestaurants(restaurants.map(r => r.id === id ? { ...r, country: newCountry } : r));

    try {
      const res = await fetch(`${API_BASE_URL}/admin/restaurants/${id}/country`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({ country: newCountry }),
      });
      if (!res.ok) throw new Error("Failed to update country");

      // Moved to a different country's panel — it no longer belongs in this list.
      if (newCountry !== lockedCountry) {
        setRestaurants(prev => prev.filter(r => r.id !== id));
      }
    } catch {
      setRestaurants(restaurants.map(r => r.id === id ? { ...r, country: previous } : r));
      alert(language === "ur" ? "Mulk update nahi ho saka" : dir === "rtl" ? "فشل تحديث الدولة" : "Failed to update country");
    } finally {
      setCountryLoading(null);
    }
  };

  const handleIdentitySaved = (id: number, name: string, slug: string) => {
    setRestaurants(prev => prev.map(r => r.id === id ? { ...r, name, slug } : r));
    setToast(language === "ur" ? "Restaurant kamyabi se update ho gaya" : dir === "rtl" ? "تم تحديث المطعم بنجاح" : "Restaurant updated successfully");
    setTimeout(() => setToast(null), 3000);
  };

  const countryLabel = (value: string | null | undefined) => {
    const match = COUNTRY_OPTIONS.find(c => c.value === value);
    if (!match) return language === "ur" ? "Muqarrar nahi" : dir === "rtl" ? "غير محدد" : "Not set";
    return dir === "rtl" ? match.labelAr : match.labelEn;
  };

  const filteredRestaurants = restaurants.filter(r =>
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.owner?.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed top-5 right-5 rtl:left-5 rtl:right-auto z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold bg-[#14201B] text-white animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} className="text-[#C9A961]" />
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight flex flex-wrap items-center gap-2 sm:gap-3">
          {t.admin.restaurantManagement.title}
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold bg-teal-50 text-teal-700">
            <MapPin size={14} />
            {countryLabel(lockedCountry)}
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-600">
            {filteredRestaurants.length}
          </span>
        </h1>
        <p className="text-gray-500 mt-2 text-sm sm:text-lg">{t.admin.restaurantManagement.subtitle}</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 bg-white/50 backdrop-blur-sm p-3 sm:p-4 rounded-2xl border border-white/20 shadow-sm">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder={t.admin.restaurantManagement.searchPlaceholder}
            className="w-full bg-white border border-gray-200 rounded-xl py-2.5 ps-11 pe-4 focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-[#4A5D23] hover:bg-[#3a4a1c] text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-[#4A5D23]/20 active:scale-95"
        >
          <Plus size={20} />
          <span>{t.admin.restaurantManagement.onboardBtn}</span>
        </button>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="bg-white/80 rounded-2xl shadow-sm border border-gray-100 px-6 py-20 flex flex-col items-center text-center text-gray-400">
          <Building2 size={64} className="mb-4 opacity-10" />
          <p className="text-xl font-semibold">{t.admin.restaurantManagement.table.noData}</p>
          <p className="text-sm">{t.admin.restaurantManagement.table.noDataSub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filteredRestaurants.map((r) => {
            const tbl = t.admin.restaurantManagement.table;
            return (
              <div
                key={r.id}
                className={`min-w-0 bg-white rounded-2xl shadow-sm border transition-shadow hover:shadow-md ${r.is_active ? "border-gray-100" : "border-gray-200 bg-gray-50/60"}`}
              >
                {/* Header: identity + status */}
                <div className="flex items-start gap-3 p-4 sm:p-5 border-b border-gray-100">
                  <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-gradient-to-br from-[#4A5D23] to-[#2D4A3E] flex items-center justify-center text-white shadow-lg shadow-[#4A5D23]/20 font-bold text-lg">
                    {r.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-base flex items-center gap-2 flex-wrap break-words">
                      <span className="min-w-0 break-words">{r.name}</span>
                      {activeBranchCount(r) > 1 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100">
                          <GitBranch size={10} /> {bt.branchesCount(activeBranchCount(r))}
                        </span>
                      )}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <code className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-[11px] font-mono break-all" dir="ltr">
                        /{r.slug}
                      </code>
                      <a
                        href={`/menu/${r.slug}`}
                        target="_blank"
                        className="text-xs text-[#4A5D23] hover:underline inline-flex items-center gap-1"
                      >
                        {tbl.viewLive} <ExternalLink size={10} />
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(r.id, r.is_active)}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ring-1 shadow-sm transition-all active:scale-95 ${
                      r.is_active
                        ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                        : "bg-gray-50 text-gray-500 ring-gray-400/20"
                    }`}
                  >
                    <ShieldCheck size={14} className={r.is_active ? "text-emerald-600" : "text-gray-400"} />
                    {r.is_active ? tbl.active : tbl.inactive}
                  </button>
                </div>

                {/* Details */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-4 p-4 sm:p-5 text-sm">
                  <div className="col-span-2 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">{tbl.owner}</p>
                    <p className="font-medium text-gray-800 break-words">{r.owner?.name || "N/A"}</p>
                    {r.owner?.email && (
                      <p className="text-xs text-gray-500 flex items-center gap-1 min-w-0">
                        <Mail size={12} className="shrink-0" /> <span className="break-all" dir="ltr">{r.owner.email}</span>
                      </p>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">{tbl.plan}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        r.subscription_type === "silver" ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
                      }`}>
                        {r.subscription_type === "silver" ? t.restaurant.silverBadge : t.restaurant.bronzeBadge}
                      </span>
                      {planLoading === r.id ? (
                        <span className="text-[11px] text-gray-400">{language === "ur" ? "Save ho raha hai..." : dir === "rtl" ? "جاري..." : "Saving..."}</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePlanChange(r.id, r.subscription_type === "silver" ? "bronze" : "silver")}
                          className="text-[11px] text-[#4A5D23] underline hover:no-underline font-medium"
                        >
                          {r.subscription_type === "silver"
                            ? (language === "ur" ? "↓ Bronze" : dir === "rtl" ? "↓ برونزي" : "↓ Bronze")
                            : (language === "ur" ? "↑ Silver" : dir === "rtl" ? "↑ فضي" : "↑ Silver")}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">{language === "ur" ? "Mulk" : dir === "rtl" ? "الدولة" : "Country"}</p>
                    <select
                      aria-label={language === "ur" ? "Mulk tabdeel karein" : dir === "rtl" ? "تغيير الدولة" : "Change country"}
                      disabled={countryLoading === r.id}
                      className="w-full max-w-[11rem] text-xs text-gray-700 border border-gray-200 rounded-lg px-2 py-1 bg-white outline-none disabled:opacity-50"
                      value={r.country || ""}
                      onChange={(e) => handleCountryChange(r.id, e.target.value)}
                    >
                      <option value="" disabled>
                        {language === "ur" ? "Mulk muntakhib karein" : dir === "rtl" ? "اختر الدولة" : "Select country"}
                      </option>
                      {COUNTRY_OPTIONS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {dir === "rtl" ? c.labelAr : c.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">{tbl.joined}</p>
                    <p className="text-gray-600 flex items-center gap-1.5 text-xs">
                      <Calendar size={13} className="shrink-0" />
                      {new Date(r.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1">{language === "ur" ? "Website par Dikhayein" : dir === "rtl" ? "عرض على الموقع" : "Show on Website"}</p>
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(r.id, !!r.is_featured)}
                      title={language === "ur" ? "Website par Dikhayein" : dir === "rtl" ? "عرض على الموقع" : "Show on Website"}
                      dir="ltr"
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 transition-colors ${
                        r.is_featured ? "bg-[#4A5D23] border-[#4A5D23]" : "bg-gray-200 border-gray-200"
                      }`}
                    >
                      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        r.is_featured ? "translate-x-5" : "translate-x-0"
                      }`} />
                      {r.is_featured && (
                        <Star size={10} className="absolute left-1 text-white fill-white" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="hidden">
                  <QRCodeCanvas
                    id={`qr-canvas-${r.slug}`}
                    value={`https://zaytoon.site/menu/${r.slug}`}
                    size={512}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 px-4 sm:px-5 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
                  <button
                    type="button"
                    onClick={() => downloadQrPdf(r.name, r.slug, "flyer")}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-[#2D4A3E] text-white hover:bg-[#1f332a] shadow-sm transition-all active:scale-95 whitespace-nowrap"
                    title="Download Full Flyer"
                  >
                    <FileText size={12} />
                    <span>{language === "ur" ? "Mukammal Flyer" : dir === 'rtl' ? "منشور كامل" : "Full Flyer"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadQrPdf(r.name, r.slug, "clean")}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 shadow-sm transition-all active:scale-95 whitespace-nowrap"
                    title="Download Clean QR Only"
                  >
                    <QrCode size={12} />
                    <span>{language === "ur" ? "Saaf QR" : dir === 'rtl' ? "رمز نظيف" : "Clean QR"}</span>
                  </button>
                  <MembershipDatesDialog
                    restaurantId={r.id}
                    restaurantName={r.name}
                    token={token}
                    initialStart={r.subscription_starts_at}
                    initialEnd={r.subscription_ends_at}
                    onSaved={(starts, ends) =>
                      setRestaurants(prev => prev.map(x => x.id === r.id
                        ? { ...x, subscription_starts_at: starts, subscription_ends_at: ends }
                        : x
                      ))
                    }
                  />
                  <EditRestaurantIdentityDialog
                    restaurantId={r.id}
                    restaurantName={r.name}
                    restaurantSlug={r.slug}
                    token={token}
                    onSaved={(name, slug) => handleIdentitySaved(r.id, name, slug)}
                  />
                  <ManageBranchesDialog
                    restaurantId={r.id}
                    restaurantName={r.name}
                    token={token}
                    branchesCount={activeBranchCount(r)}
                    languages={r.supported_languages}
                    onCountChange={(active, total) =>
                      setRestaurants(prev => prev.map(x => x.id === r.id
                        ? { ...x, branches_count: total, active_branches_count: active }
                        : x
                      ))
                    }
                  />
                  <ResetPasswordDialog restaurantId={r.id} restaurantName={r.name} />
                  <button
                    type="button"
                    onClick={() => deleteRestaurant(r.id)}
                    className="ms-auto text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1 rounded-full text-xs font-bold transition-colors"
                  >
                    {language === "ur" ? "Delete Karein" : dir === "rtl" ? "حذف" : "Delete"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RestaurantModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleOnboard}
        loading={loading}
        lockedCountry={lockedCountry}
      />
    </div>
  );
}
