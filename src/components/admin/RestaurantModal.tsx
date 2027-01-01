"use client";

import { useState } from "react";
import { X, Building2, Globe, Mail, Lock, Crown, MessageCircle, MapPin } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSelector from "@/app/admin/components/LanguageSelector";
import { COUNTRY_OPTIONS } from "@/lib/countries";

interface RestaurantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any) => void;
  loading?: boolean;
  agentMode?: boolean;
  /** Country this modal was opened from (one of the 3 country panels). The
   *  created restaurant is always assigned this country — not user-editable,
   *  so an admin can never create a restaurant in the wrong panel by mistake. */
  lockedCountry?: string;
}

const randomPassword = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => n.toString(16).padStart(2, "0")).join("");

/** The form only exists while it is open, so every new restaurant starts empty with a fresh password. */
export default function RestaurantModal({ isOpen, ...props }: RestaurantModalProps) {
  return isOpen ? <RestaurantForm {...props} /> : null;
}

function RestaurantForm({ onClose, onSubmit, loading, agentMode = false, lockedCountry }: Omit<RestaurantModalProps, "isOpen">) {
  const [formData, setFormData] = useState(() => ({
    name: "",
    slug: "",
    owner_name: "",
    email: "",
    password: randomPassword(),
    subscription_type: "bronze",
    whatsapp_number: "",
  }));
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["ar", "en"]);
  const [plan, setPlan] = useState<"bronze" | "silver">("bronze");
  const { t, dir, language } = useLanguage();
  const tx = (ar: string, en: string, ur: string) => (language === "ur" ? ur : dir === "rtl" ? ar : en);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name: formData.name,
      slug: formData.slug,
      owner_name: formData.owner_name,
      email: formData.email,
      password: formData.password,
      currency: "SYP",
      subscription_type: formData.subscription_type,
      supported_languages: selectedLangs,
      whatsapp_number: formData.whatsapp_number,
      ...(lockedCountry ? { country: lockedCountry } : {}),
    });
  };

  const generateSlug = (name: string) =>
    name.toLowerCase().trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const handleNameChange = (name: string) => {
    setFormData({ ...formData, name, slug: generateSlug(name) });
  };

  const handlePlanChange = (newPlan: "bronze" | "silver") => {
    setFormData({ ...formData, subscription_type: newPlan });
    setPlan(newPlan);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Building2 size={24} className="text-[#4A5D23]" />
            {t.admin.restaurantManagement.modal.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            title="Close"
            className="text-gray-400 hover:text-gray-600 transition-colors bg-white hover:bg-gray-100 p-1.5 rounded-full border border-gray-200"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto">

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {t.admin.restaurantManagement.modal.restaurantName}
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all"
                placeholder={t.admin.restaurantManagement.modal.restaurantNamePlaceholder}
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {t.admin.restaurantManagement.modal.urlSlug}
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                readOnly
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 bg-gray-50 text-gray-500 rounded-xl cursor-not-allowed outline-none font-mono text-sm"
                placeholder={t.admin.restaurantManagement.modal.urlSlugPlaceholder}
                value={formData.slug}
              />
            </div>
            <p className="text-[10px] text-[#4A5D23] mt-1.5 ml-1 font-medium bg-[#4A5D23]/5 py-1 px-2 rounded-md inline-block">
              {t.admin.restaurantManagement.modal.publicUrl}{" "}
              <span className="font-bold underline">zaytoon.site/menu/{formData.slug || "..."}</span>
            </p>
          </div>

          <div>
            <label htmlFor="modal-whatsapp" className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1.5">
              <MessageCircle size={15} className="text-green-600" />
              {tx("رقم الواتساب", "WhatsApp number", "WhatsApp Number")}
              <span className="text-red-500 text-xs">*</span>
            </label>
            <div className="relative">
              <MessageCircle className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500" size={18} />
              <input
                id="modal-whatsapp"
                type="tel"
                required
                pattern="\d{7,15}"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                placeholder="963912345678"
                value={formData.whatsapp_number}
                onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value.replace(/\D/g, "") })}
              />
            </div>
            <p className="text-[10px] text-gray-400 mt-1.5 ml-1">
              {tx("أدخل الرقم بالكامل مع رمز الدولة بدون + أو مسافات — مثال:", "Enter the full number with country code, without + or spaces — e.g.", "Poora number country code ke saath darj karein, + ya space ke baghair — misaal:")}{" "}<span className="font-mono font-bold">963912345678</span>
            </p>
          </div>

          {lockedCountry && (
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1.5">
                <MapPin size={15} className="text-[#4A5D23]" />
                {language === "ur" ? "Mulk" : dir === "rtl" ? "الدولة" : "Country"}
              </label>
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-100 text-teal-800 font-semibold">
                <MapPin size={16} />
                {dir === "rtl"
                  ? COUNTRY_OPTIONS.find(c => c.value === lockedCountry)?.labelAr
                  : COUNTRY_OPTIONS.find(c => c.value === lockedCountry)?.labelEn}
              </div>
              <p className="text-[10px] text-gray-400 mt-1.5 ml-1">
                {language === "ur" ? "Maujooda panel ke mutabiq khud-ba-khud muqarrar" : dir === "rtl"
                  ? "محدد تلقائياً بحسب اللوحة الحالية"
                  : "Set automatically based on the current panel"}
              </p>
            </div>
          )}

          {agentMode ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200">
              <Crown size={14} className="text-amber-600 shrink-0" />
              <span className="text-xs font-semibold text-amber-700">
                {t.admin.restaurantManagement.modal.bronze} — {tx("الباقة الافتراضية للوكلاء", "default plan for agents", "agents ka default plan")}
              </span>
            </div>
          ) : (
            <div>
              <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-1.5">
                <Crown size={14} className="text-amber-500" />
                {t.admin.restaurantManagement.modal.subscription}
              </label>
              <div className="flex gap-2">
                {(["bronze", "silver"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePlanChange(p)}
                    className={`flex-1 py-2 rounded-xl border font-semibold text-sm transition-all ${
                      plan === p
                        ? p === "silver"
                          ? "bg-slate-700 border-slate-700 text-white shadow-md"
                          : "bg-amber-500 border-amber-500 text-white shadow-md"
                        : "bg-white border-gray-200 text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    {p === "bronze"
                      ? t.admin.restaurantManagement.modal.bronze
                      : t.admin.restaurantManagement.modal.silver}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-sm font-semibold text-gray-700 text-right">
              {t.admin.restaurantManagement.modal.languages}
            </label>
            <LanguageSelector
              plan={agentMode ? "bronze" : plan}
              value={selectedLangs}
              onChange={setSelectedLangs}
            />
          </div>

          <div className="pt-2 border-t border-gray-50">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
              {t.admin.restaurantManagement.modal.ownerAccount}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {t.admin.restaurantManagement.modal.ownerName}
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all"
                    placeholder={t.admin.restaurantManagement.modal.ownerNamePlaceholder}
                    value={formData.owner_name}
                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {t.admin.restaurantManagement.modal.ownerEmail}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="email"
                    required
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all"
                    placeholder={t.admin.restaurantManagement.modal.ownerEmailPlaceholder}
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="modal-temp-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  {t.admin.restaurantManagement.modal.tempPassword}
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    id="modal-temp-password"
                    type="text"
                    required
                    minLength={10}
                    autoComplete="off"
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors font-semibold disabled:opacity-50"
            >
              {t.admin.restaurantManagement.modal.cancel}
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-2.5 bg-[#4A5D23] text-white rounded-xl hover:bg-[#3a4a1c] transition-all font-semibold shadow-lg shadow-[#4A5D23]/20 disabled:opacity-50 active:scale-95"
            >
              {loading
                ? t.admin.restaurantManagement.modal.loadingBtn
                : t.admin.restaurantManagement.modal.createBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
