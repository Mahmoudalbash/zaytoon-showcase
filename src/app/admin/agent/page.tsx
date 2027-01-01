"use client";
import "@/app/globals.css";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Building2, Search, Plus, ExternalLink, Mail,
  Calendar, FileText, QrCode, Loader2, Store,
} from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { jsPDF } from "jspdf";
import RestaurantModal from "@/components/admin/RestaurantModal";
import { getApiBaseUrl } from "@/lib/apiConfig";

interface Restaurant {
  id: number;
  name: string;
  slug: string;
  currency: string;
  is_active: boolean;
  subscription_type: string;
  created_at: string;
  owner?: { name: string; email: string } | null;
}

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

const addCanvasTextToPdf = async (
  doc: jsPDF, text: string, fontSize: number, bold: boolean,
  color: string, yPos: number, pdfMaxHeightMm: number
) => {
  return new Promise<void>((resolve) => {
    const dataUrl = renderTextToImage(text, fontSize, bold, color);
    if (!dataUrl) { resolve(); return; }
    const img = new Image();
    img.src = dataUrl;
    img.onload = () => {
      const ratio = img.width / img.height;
      let heightMm = pdfMaxHeightMm;
      let widthMm = heightMm * ratio;
      if (widthMm > 170) { widthMm = 170; heightMm = widthMm / ratio; }
      doc.addImage(dataUrl, "PNG", 105 - widthMm / 2, yPos - heightMm / 2, widthMm, heightMm);
      resolve();
    };
    img.onerror = () => resolve();
  });
};

export default function AgentDashboard() {
  const router = useRouter();
  const API = getApiBaseUrl();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [token, setToken] = useState<string | null>(null);
  const [agentName, setAgentName] = useState<string>("");

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    const storedToken = localStorage.getItem("token");
    const storedName = localStorage.getItem("name");

    if (!storedToken || storedRole !== "agent") {
      window.location.href = "/login";
      return;
    }
    setToken(storedToken);
    if (storedName) setAgentName(storedName);
  }, []);

  const fetchRestaurants = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    try {
      const res = await fetch(`${API}/agent/restaurants`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.ok) setRestaurants((await res.json()) || []);
    } finally {
      setLoading(false);
    }
  }, [token, API]);

  useEffect(() => { fetchRestaurants(); }, [fetchRestaurants]);

  const handleOnboard = async (formData: any) => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API}/agent/restaurants`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok) { alert(json.message || "خطأ في الإنشاء"); return; }
      setModalOpen(false);
      fetchRestaurants();
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  const downloadQrPdf = async (restaurantName: string, slug: string, templateType: "flyer" | "clean" = "flyer") => {
    const canvas = document.getElementById(`qr-canvas-${slug}`) as HTMLCanvasElement;
    if (!canvas) { alert("QR Code not found. Try again."); return; }
    const qrCodeDataUrl = canvas.toDataURL("image/png");
    const name = restaurantName || slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    if (templateType === "clean") {
      const size = 140;
      doc.addImage(qrCodeDataUrl, "PNG", (210 - size) / 2, (297 - size) / 2, size, size);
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

  if (loading || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <Loader2 className="h-8 w-8 animate-spin text-[#2D4A3E]" />
      </div>
    );
  }

  const filtered = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.slug.includes(search.toLowerCase()) ||
      r.owner?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen" style={{ background: "radial-gradient(1200px 700px at 10% 10%, rgba(85,107,47,0.18) 0%, rgba(255,255,255,0) 60%), radial-gradient(900px 600px at 90% 20%, rgba(212,175,55,0.16) 0%, rgba(255,255,255,0) 55%), linear-gradient(180deg, #fafafa 0%, #ffffff 70%)" }}>

      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-zinc-200/60 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#2D4A3E] flex items-center justify-center">
            <Store size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm text-zinc-900 leading-tight">مطاعمي</p>
            <p className="text-[11px] text-zinc-400 leading-tight">بوابة وكيل المبيعات {agentName ? `- أهلاً بك ${agentName}` : ""}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="text-sm font-semibold text-zinc-500 hover:text-red-600 transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-red-50"
        >
          خروج
        </button>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">

        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Building2 size={28} className="text-[#4A5D23]" />
            إدارة المطاعم
          </h1>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white/50 backdrop-blur-sm p-4 rounded-2xl border border-white/20 shadow-sm">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="ابحث باسم المطعم أو البريد..."
              className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-12 pr-4 focus:ring-2 focus:ring-[#4A5D23]/20 focus:border-[#4A5D23] outline-none transition-all text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-[#4A5D23] hover:bg-[#3a4a1c] text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-[#4A5D23]/20 active:scale-95 text-sm"
          >
            <Plus size={18} />
            إضافة مطعم جديد
          </button>
        </div>

        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/50 border-b border-gray-100 text-gray-500 uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-4 text-right">المطعم</th>
                  <th className="px-6 py-4 text-right">الرابط</th>
                  <th className="px-6 py-4 text-right">صاحب المطعم</th>
                  <th className="px-6 py-4 text-right">الباقة</th>
                  <th className="px-6 py-4 text-right">تاريخ الانضمام</th>
                  <th className="px-6 py-4 text-center">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="flex flex-col items-center text-gray-400">
                        <Building2 size={56} className="mb-4 opacity-10" />
                        <p className="text-lg font-semibold">لا توجد مطاعم بعد</p>
                        <p className="text-xs mt-1">اضغط «إضافة مطعم جديد» لإنشاء أول مطعم</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => (
                    <tr key={r.id} className="hover:bg-white/50 transition-colors">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#4A5D23] to-[#2D4A3E] flex items-center justify-center text-white font-bold text-lg shadow-md shadow-[#4A5D23]/20 shrink-0">
                            {r.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{r.name}</p>
                            <a
                              href={`/menu/${r.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-[#4A5D23] hover:underline flex items-center gap-1 mt-0.5"
                            >
                              عرض القائمة <ExternalLink size={10} />
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <code className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-mono">
                          /{r.slug}
                        </code>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-800">{r.owner?.name || "—"}</span>
                          <span className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                            <Mail size={11} />
                            {r.owner?.email || "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${r.subscription_type === "silver"
                            ? "bg-slate-100 text-slate-700"
                            : "bg-amber-100 text-amber-700"
                          }`}>
                          {r.subscription_type === "silver" ? "🥈 فضي" : "🥉 برونزي"}
                        </span>
                      </td>
                      <td className="px-6 py-5 text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={13} />
                          {new Date(r.created_at).toLocaleDateString("ar-SA")}
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex justify-center items-center gap-2">
                          <div className="hidden">
                            <QRCodeCanvas
                              id={`qr-canvas-${r.slug}`}
                              value={`https://zaytoon.site/menu/${r.slug}`}
                              size={512}
                              level="H"
                              includeMargin
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => downloadQrPdf(r.name, r.slug, "flyer")}
                              title="تحميل منشور كامل"
                              className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-[#2D4A3E] text-white hover:bg-[#1f332a] shadow-sm transition-all active:scale-95 whitespace-nowrap"
                            >
                              <FileText size={11} />
                              منشور كامل
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadQrPdf(r.name, r.slug, "clean")}
                              title="تحميل رمز QR فقط"
                              className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold bg-gray-50 text-gray-700 ring-1 ring-gray-200 hover:bg-gray-100 shadow-sm transition-all active:scale-95 whitespace-nowrap"
                            >
                              <QrCode size={11} />
                              رمز نظيف
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <RestaurantModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleOnboard}
        loading={saving}
      />
    </div>
  );
}
