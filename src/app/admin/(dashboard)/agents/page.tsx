"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { getApiBaseUrl } from "@/lib/apiConfig";
import { UserCheck, Plus, Trash2, X, Loader2, Mail, Calendar } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface Agent {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

const EMPTY_FORM = { name: "", email: "", password: "" };

export default function AgentsPage() {
  const { data: session } = useSession();
  const { dir, language } = useLanguage();
  const tx = (ar: string, en: string, ur: string) => (language === "ur" ? ur : dir === "rtl" ? ar : en);
  const API = getApiBaseUrl();

  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.type === "success" ? 3000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const token = (session?.user as any)?.accessToken;

  const fetchAgents = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API}/admin/agents`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.ok) setAgents((await res.json()) || []);
    } finally {
      setLoading(false);
    }
  }, [token, API]);

  useEffect(() => { fetchAgents(); }, [fetchAgents]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(`${API}/admin/agents`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) { setFormError(json.message || tx("خطأ في الإنشاء", "Failed to create account", "Account banane mein nakaami")); return; }
      setAgents((prev) => [json.data, ...prev]);
      setModalOpen(false);
      setForm(EMPTY_FORM);
      setToast({ type: "success", msg: tx("تم إنشاء حساب الوكيل", "Agent account created", "Agent account ban gaya") });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(tx(`هل أنت متأكد من حذف الوكيل "${name}"؟`, `Delete the agent "${name}"?`, `Kya aap waqai agent "${name}" ko delete karna chahte hain?`))) return;
    if (!token) return;
    try {
      const res = await fetch(`${API}/admin/agents/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.ok) {
        setAgents((prev) => prev.filter((a) => a.id !== id));
        setToast({ type: "success", msg: tx("تم حذف الوكيل", "Agent deleted", "Agent delete ho gaya") });
      } else {
        let errMsg = tx(`فشل الحذف (${res.status})`, `Delete failed (${res.status})`, `Delete karna nakaam hua (${res.status})`);
        try { const j = await res.json(); if (j?.message) errMsg = j.message; } catch {}
        setToast({ type: "error", msg: errMsg });
      }
    } catch (err: any) {
      setToast({ type: "error", msg: err?.message || tx("فشل الحذف - خطأ في الشبكة", "Delete failed - network error", "Delete karna nakaam hua - network ki kharabi") });
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500" dir={dir}>

      {toast && (
        <div className={`fixed top-5 ${dir === "rtl" ? "left-5" : "right-5"} z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold animate-in fade-in ${
          toast.type === "success" ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
        }`}>
          {toast.msg}
          <button type="button" onClick={() => setToast(null)} aria-label={tx("إغلاق", "Close", "Band Karein")} title={tx("إغلاق", "Close", "Band Karein")} className="opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      )}

      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 flex items-center gap-2">
            <UserCheck className="h-8 w-8 text-[#556B2F]" />
            {language === "ur" ? "Sales Agents" : dir === "rtl" ? "وكلاء المبيعات" : "Sales Agents"}
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">
            {language === "ur" ? "Zaytoon ke sales agent accounts ka intezam karein" : dir === "rtl" ? "إدارة حسابات وكلاء مبيعات زيتون" : "Manage Zaytoon sales agent accounts"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-[#2D4A3E] hover:bg-[#1f332a] text-white px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm active:scale-95 text-sm"
        >
          <Plus size={16} />
          {language === "ur" ? "Sales Agent Shamil Karein" : dir === "rtl" ? "إضافة وكيل مبيعات" : "Add Sales Agent"}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={32} className="animate-spin text-[#2D4A3E]" />
        </div>
      ) : agents.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-20 text-center text-zinc-400 shadow-sm">
          <UserCheck size={48} className="mx-auto mb-4 opacity-20" />
          <p className="font-semibold">{language === "ur" ? "Abhi koi agent nahi" : dir === "rtl" ? "لا يوجد وكلاء بعد" : "No agents yet"}</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
          <div className="divide-y divide-zinc-50">
            {agents.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-6 py-4 hover:bg-zinc-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#556B2F]/10 flex items-center justify-center font-bold text-[#556B2F] text-base shrink-0">
                    {a.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-900">{a.name}</p>
                    <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                      <Mail size={10} /> {a.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-xs text-zinc-400 hidden sm:flex items-center gap-1">
                    <Calendar size={10} />
                    {new Date(a.created_at).toLocaleDateString()}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDelete(a.id, a.name)}
                    className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors"
                    title={language === "ur" ? "Delete Karein" : dir === "rtl" ? "حذف" : "Delete"}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200" dir={dir}>
            <div className="flex justify-between items-center p-5 border-b border-zinc-100 bg-zinc-50/50">
              <h2 className="text-lg font-bold text-zinc-800 flex items-center gap-2">
                <UserCheck size={18} className="text-[#556B2F]" />
                {language === "ur" ? "Sales Agent Shamil Karein" : dir === "rtl" ? "إضافة وكيل مبيعات" : "Add Sales Agent"}
              </h2>
              <button
                type="button"
                onClick={() => { setModalOpen(false); setFormError(""); setForm(EMPTY_FORM); }}
                aria-label="Close"
                className="text-zinc-400 hover:text-zinc-600 p-1.5 rounded-full hover:bg-zinc-100 transition-colors border border-zinc-200"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-5 space-y-4">
              {formError && (
                <p className="text-red-500 text-sm font-semibold bg-red-50 px-3 py-2 rounded-lg">{formError}</p>
              )}
              <div>
                <label htmlFor="agent-name" className="block text-sm font-semibold text-zinc-700 mb-1">
                  {language === "ur" ? "Naam" : dir === "rtl" ? "الاسم" : "Name"}
                </label>
                <input
                  id="agent-name"
                  type="text"
                  required
                  placeholder={language === "ur" ? "Poora naam" : dir === "rtl" ? "الاسم الكامل" : "Full name"}
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-[#556B2F]/20 focus:border-[#556B2F] outline-none transition-all text-sm"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="agent-email" className="block text-sm font-semibold text-zinc-700 mb-1">
                  {language === "ur" ? "Email" : dir === "rtl" ? "البريد الإلكتروني" : "Email"}
                </label>
                <input
                  id="agent-email"
                  type="email"
                  required
                  placeholder="agent@zaytoon.site"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-[#556B2F]/20 focus:border-[#556B2F] outline-none transition-all text-sm"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label htmlFor="agent-password" className="block text-sm font-semibold text-zinc-700 mb-1">
                  {language === "ur" ? "Password" : dir === "rtl" ? "كلمة المرور" : "Password"}
                </label>
                <input
                  id="agent-password"
                  type="text"
                  required
                  minLength={8}
                  placeholder="min. 8 chars"
                  className="w-full px-4 py-2.5 border border-zinc-300 rounded-xl focus:ring-2 focus:ring-[#556B2F]/20 focus:border-[#556B2F] outline-none transition-all text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setModalOpen(false); setFormError(""); setForm(EMPTY_FORM); }}
                  className="flex-1 py-2.5 border border-zinc-200 rounded-xl text-zinc-600 font-semibold hover:bg-zinc-50 transition-colors text-sm"
                >
                  {language === "ur" ? "Cancel" : dir === "rtl" ? "إلغاء" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 bg-[#556B2F] text-white rounded-xl font-bold hover:bg-[#3f5021] transition-all disabled:opacity-50 active:scale-95 text-sm flex items-center justify-center gap-2"
                >
                  {saving
                    ? <><Loader2 size={14} className="animate-spin" /> {language === "ur" ? "Banaya ja raha hai..." : dir === "rtl" ? "جاري..." : "Creating..."}</>
                    : language === "ur" ? "Account Banayein" : dir === "rtl" ? "إنشاء الحساب" : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
