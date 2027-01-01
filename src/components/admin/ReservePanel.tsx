"use client";

import { useState } from "react";
import { addReserve, deleteReserve, updateReserve } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { Pencil, Trash2, X } from "lucide-react";

export function ReservePanel({ netProfit, reserves }: { netProfit: number, reserves: any[] }) {
    const { t, dir } = useLanguage();
    const p = t.admin.reservePanel;

    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    const totalReserves = reserves.reduce((sum, res) => sum + Number(res.amount), 0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        const numAmount = Number(amount);
        if (!amount || numAmount <= 0) {
            setError(t.admin.investPanel.invalidAmount);
            return;
        }

        const fd = new FormData();
        fd.append("amount", amount);
        fd.append("description", description || "General Reserve");

        setLoading(true);
        try {
            if (editingId) {
                await updateReserve(editingId, fd);
                setEditingId(null);
            } else {
                await addReserve(fd);
            }
            setAmount("");
            setDescription("");
        } catch (err: any) {
            setError(err.message || "Failed to save reserve");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (editingId === id) setEditingId(null);
        setDeletingId(id);
        try {
            await deleteReserve(id);
        } catch (err: any) {
            setError(err.message || "Failed to delete");
        } finally {
            setDeletingId(null);
        }
    };

    const handleEdit = (res: any) => {
        if (editingId === res.id) {
            setEditingId(null);
            setAmount("");
            setDescription("");
        } else {
            setEditingId(res.id);
            setAmount(String(res.amount));
            setDescription(res.description);
        }
    };

    return (
        <Card className="bg-[#FFFFFF] border-zinc-100 border-2 shadow-sm rounded-xl h-full flex flex-col" dir={dir}>
            <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-[#2D4A3E]">{p.title}</CardTitle>
                <CardDescription className="text-zinc-500">{p.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
                <div className="mb-4 flex flex-row items-center justify-between border-b pb-4">
                    <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
                        <p className="text-xs font-medium text-zinc-500">{p.totalReserves}</p>
                        <p className="text-xl font-bold text-[#3b82f6]">${totalReserves.toFixed(2)}</p>
                    </div>
                    {editingId && (
                        <Button variant="ghost" size="sm" onClick={() => { setEditingId(null); setAmount(""); setDescription(""); }} className="text-zinc-500 h-8 gap-1">
                            <X size={14} /> {t.admin.cancel}
                        </Button>
                    )}
                </div>

                {error && <p className="text-sm font-medium text-red-500 mb-2">{error}</p>}
                <form onSubmit={handleSubmit} className="space-y-4 mb-6 p-3 bg-zinc-50/50 rounded-lg border border-zinc-100">
                    <div className="space-y-1">
                        <label className="text-xs font-medium text-zinc-700">{p.amount}</label>
                        <Input
                            type="number"
                            step="0.01"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            className="w-full text-sm h-9 bg-white"
                            disabled={loading}
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-zinc-700">{t.admin.description}</label>
                        <Input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Emergency funds, taxes, etc."
                            className="h-9 text-sm bg-white"
                            disabled={loading}
                        />
                    </div>

                    <Button
                        type="submit"
                        className={`w-full text-white font-bold h-9 transition-colors ${editingId ? 'bg-[#556B2F] hover:bg-[#3D4D22]' : 'bg-[#3b82f6] hover:bg-blue-600'}`}
                        disabled={loading}
                    >
                        {loading ? t.admin.investPanel.processing : (editingId ? t.admin.save : p.allocate)}
                    </Button>
                </form>

                <div className="border-t pt-4 flex-1">
                    <p className="text-sm font-bold text-[#2D4A3E] mb-3">{p.title}</p>
                    {reserves.length > 0 ? (
                        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                            {reserves.map((res: any) => (
                                <div key={res.id} className={`flex justify-between items-center p-2 rounded border transition-colors ${editingId === res.id ? 'border-[#556B2F] bg-[#556B2F]/5' : 'border-zinc-100 bg-zinc-50'}`}>
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-zinc-900 truncate max-w-[140px]">{res.description}</span>
                                        <span className="text-[10px] text-zinc-500">{new Date(res.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-sm font-bold mr-2 ${editingId === res.id ? 'text-[#556B2F]' : 'text-[#3b82f6]'}`}>${Number(res.amount).toFixed(2)}</span>
                                        <button
                                            onClick={(e) => { e.preventDefault(); handleEdit(res); }}
                                            className={`p-1.5 rounded-md transition-colors ${editingId === res.id ? 'bg-[#556B2F] text-white' : 'text-zinc-400 hover:text-[#556B2F] hover:bg-[#556B2F]/10'}`}
                                            title="Edit"
                                            type="button"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.preventDefault(); handleDelete(res.id); }}
                                            disabled={deletingId === res.id}
                                            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-md disabled:opacity-50 transition-colors"
                                            title="Delete"
                                            type="button"
                                        >
                                            {deletingId === res.id ? (
                                                <div className="h-3.5 w-3.5 rounded-full border-2 border-red-500 border-t-transparent animate-spin"/>
                                            ) : (
                                                <Trash2 size={14} />
                                            )}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-zinc-500 text-center py-4">No reserves yet.</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
