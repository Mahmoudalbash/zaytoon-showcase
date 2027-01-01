"use client";

import { useState } from "react";
import { GitBranch, Plus, Pencil, Trash2, MapPin, Phone, X, Star, Loader2 } from "lucide-react";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { useLanguage } from "@/context/LanguageContext";
import { Branch, branchArea, branchName, branchT } from "@/lib/branches";

interface Props {
  restaurantId: number;
  restaurantName: string;
  token: string;
  branchesCount: number;
  /** The restaurant's menu languages (owner settings). Missing = show every field. */
  languages?: string[] | null;
  onCountChange?: (activeCount: number, totalCount: number) => void;
}

interface FormState {
  name: string;
  name_en: string;
  name_ur: string;
  area: string;
  area_en: string;
  area_ur: string;
  whatsapp_number: string;
}

const EMPTY_FORM: FormState = { name: "", name_en: "", name_ur: "", area: "", area_en: "", area_ur: "", whatsapp_number: "" };

type ApiError = { message?: string; errors?: Record<string, string[]> } | null;

const firstError = (json: ApiError, fallback: string): string =>
  (json?.errors ? Object.values(json.errors).flat()[0] : undefined) || json?.message || fallback;

const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message) || fallback;

export function ManageBranchesDialog({ restaurantId, restaurantName, token, branchesCount, languages, onCountChange }: Props) {
  const { dir, language } = useLanguage();
  const s = branchT(language);
  const API = getApiBaseUrl();

  // Only ask for the names the restaurant's menu is actually shown in. The base
  // `name` column is always required; other menu languages fall back to it.
  const langs = Array.isArray(languages) && languages.length > 0 ? languages : ["ar", "en", "ur"];
  const hasAr = langs.includes("ar");
  const showEn = hasAr && langs.includes("en");
  const showUr = langs.includes("ur");
  const baseName = hasAr ? s.nameAr : s.nameGeneric;
  const baseArea = s.area;
  const cols = 1 + (showEn ? 1 : 0) + (showUr ? 1 : 0);
  const gridCols = cols === 3 ? "sm:grid-cols-3" : cols === 2 ? "sm:grid-cols-2" : "";

  const [open, setOpen] = useState(false);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // null = list view; "new" = add form; number = editing that branch
  const [editing, setEditing] = useState<"new" | number | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  const publish = (list: Branch[]) => {
    setBranches(list);
    onCountChange?.(list.filter(b => b.is_active).length, list.length);
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/admin/restaurants/${restaurantId}/branches`, { headers });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.loadFailed));
      publish(json?.data ?? []);
    } catch (e) {
      setError(errorText(e, s.loadFailed));
    } finally {
      setLoading(false);
    }
  };

  const openDialog = () => {
    setOpen(true);
    setEditing(null);
    load();
  };

  const startAdd = () => {
    setForm(EMPTY_FORM);
    setError(null);
    setEditing("new");
  };

  const startEdit = (b: Branch) => {
    setForm({
      name: b.name ?? "",
      name_en: b.name_en ?? "",
      name_ur: b.name_ur ?? "",
      area: b.area ?? "",
      area_en: b.area_en ?? "",
      area_ur: b.area_ur ?? "",
      // The raw override, not the effective number (which falls back to the restaurant's).
      whatsapp_number: b.overrides?.whatsapp_number ?? "",
    });
    setError(null);
    setEditing(b.id);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    const body = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim() === "" ? null : v.trim()])
    );
    const isNew = editing === "new";
    try {
      const res = await fetch(
        isNew
          ? `${API}/admin/restaurants/${restaurantId}/branches`
          : `${API}/admin/restaurants/${restaurantId}/branches/${editing}`,
        { method: isNew ? "POST" : "PATCH", headers, body: JSON.stringify(body) }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.saveFailed));
      await load();
      setEditing(null);
    } catch (e) {
      setError(errorText(e, s.saveFailed));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (b: Branch) => {
    setBusyId(b.id);
    setError(null);
    try {
      const res = await fetch(`${API}/admin/restaurants/${restaurantId}/branches/${b.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ is_active: !b.is_active }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.saveFailed));
      publish(branches.map(x => (x.id === b.id ? { ...x, is_active: !b.is_active } : x)));
    } catch (e) {
      setError(errorText(e, s.saveFailed));
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (b: Branch) => {
    if (!window.confirm(s.deleteConfirm)) return;
    setBusyId(b.id);
    setError(null);
    try {
      const res = await fetch(`${API}/admin/restaurants/${restaurantId}/branches/${b.id}`, { method: "DELETE", headers });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(firstError(json, s.saveFailed));
      publish(branches.filter(x => x.id !== b.id));
    } catch (e) {
      setError(errorText(e, s.saveFailed));
    } finally {
      setBusyId(null);
    }
  };

  const trigger = (
    <button
      type="button"
      onClick={openDialog}
      className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200 hover:bg-indigo-100 shadow-sm transition-all active:scale-95 whitespace-nowrap"
      title={s.manageBranches}
    >
      <GitBranch size={12} />
      <span>{s.branches}</span>
      {branchesCount > 1 && (
        <span className="ms-0.5 rounded-full bg-indigo-600 text-white px-1.5 text-[10px] leading-4">{branchesCount}</span>
      )}
    </button>
  );

  if (!open) return trigger;

  const field = (key: keyof FormState, label: string, opts: { dir?: "ltr" | "rtl"; placeholder?: string; inputMode?: "numeric" } = {}) => (
    <div>
      <label className="block mb-1 text-xs font-semibold text-gray-600">{label}</label>
      <input
        type="text"
        dir={opts.dir}
        inputMode={opts.inputMode}
        placeholder={opts.placeholder}
        value={form[key]}
        onChange={(e) =>
          setForm(f => ({ ...f, [key]: key === "whatsapp_number" ? e.target.value.replace(/\D/g, "") : e.target.value }))
        }
        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4A5D23]"
      />
    </div>
  );

  return (
    <>
      {trigger}
      <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={() => !saving && setOpen(false)}>
        <div
          className="w-full sm:max-w-2xl max-h-[92vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-white shadow-xl text-start"
          dir={dir}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 p-5 border-b border-gray-100">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <GitBranch size={18} className="text-indigo-600" />
                {editing === null ? s.manageBranches : editing === "new" ? s.addBranch : s.editBranch}
              </h3>
              <p className="text-sm text-gray-500 truncate">{restaurantName}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={saving}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              aria-label={s.close}
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {error && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>
            )}

            {editing === null ? (
              <>
                {loading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-gray-400 text-sm">
                    <Loader2 size={16} className="animate-spin" /> {s.loading}
                  </div>
                ) : branches.length === 0 ? (
                  <p className="py-10 text-center text-sm text-gray-400">{s.noBranches}</p>
                ) : (
                  <ul className="space-y-2.5">
                    {branches.map((b) => {
                      const area = branchArea(b, language);
                      return (
                        <li
                          key={b.id}
                          className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center gap-3 ${b.is_active ? "border-gray-200 bg-white" : "border-gray-100 bg-gray-50 opacity-75"}`}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-1.5">
                              <span className="font-bold text-gray-900 text-sm">{branchName(b, language)}</span>
                              {b.is_main && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                                  <Star size={9} className="fill-amber-500 text-amber-500" /> {s.main}
                                </span>
                              )}
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${b.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-200 text-gray-500"}`}>
                                {b.is_active ? s.active : s.inactive}
                              </span>
                            </div>
                            {area && (
                              <p className="mt-1 text-xs text-gray-500 flex items-center gap-1"><MapPin size={11} className="shrink-0" /> {area}</p>
                            )}
                            {b.overrides?.whatsapp_number && (
                              <p className="mt-0.5 text-xs text-gray-500 flex items-center gap-1" dir="ltr"><Phone size={11} className="shrink-0" /> +{b.overrides.whatsapp_number}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {busyId === b.id ? (
                              <Loader2 size={16} className="animate-spin text-gray-400 mx-3" />
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEdit(b)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100"
                                >
                                  <Pencil size={11} /> {s.edit}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleActive(b)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ring-1 ${b.is_active ? "bg-white text-gray-600 ring-gray-200 hover:bg-gray-50" : "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"}`}
                                >
                                  {b.is_active ? s.deactivate : s.activate}
                                </button>
                                {!b.is_main && (
                                  <button
                                    type="button"
                                    onClick={() => remove(b)}
                                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                                    title={s.delete}
                                    aria-label={s.delete}
                                  >
                                    <Trash2 size={13} />
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <p className="text-[11px] text-gray-500 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">{s.sharedMenuNote}</p>
              </>
            ) : (
              <div className="space-y-3">
                <div className={`grid grid-cols-1 ${gridCols} gap-3`}>
                  {field("name", baseName + " *", { dir: hasAr ? "rtl" : undefined })}
                  {showEn && field("name_en", s.nameEn, { dir: "ltr" })}
                  {showUr && field("name_ur", s.nameUr, { dir: "ltr" })}
                </div>
                <div className={`grid grid-cols-1 ${gridCols} gap-3`}>
                  {field("area", baseArea, { dir: hasAr ? "rtl" : undefined })}
                  {showEn && field("area_en", s.areaEn, { dir: "ltr" })}
                  {showUr && field("area_ur", s.areaUr, { dir: "ltr" })}
                </div>
                <div>
                  {field("whatsapp_number", s.whatsapp, { dir: "ltr", inputMode: "numeric", placeholder: "9665xxxxxxxx" })}
                  <p className="mt-1 text-[11px] text-gray-400">{s.whatsappHint}</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2.5 p-4 border-t border-gray-100">
            {editing === null ? (
              <button
                type="button"
                onClick={startAdd}
                disabled={loading}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-[#4A5D23] text-white hover:bg-[#3a4a1c] disabled:opacity-50 shadow-sm"
              >
                <Plus size={16} /> {s.addBranch}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => { setEditing(null); setError(null); }}
                  disabled={saving}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                >
                  {s.cancel}
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving || !form.name.trim()}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-[#4A5D23] text-white hover:bg-[#3a4a1c] disabled:opacity-50"
                >
                  {saving ? s.saving : s.save}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
