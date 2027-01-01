"use client";

import { useState } from "react";
import { addInvestment, deleteInvestment, updateInvestment } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { Pencil, Trash2, X } from "lucide-react";

export function InvestPanel({ netProfit, investments }: { netProfit: number, investments: any[] }) {
    const { t, dir } = useLanguage();
    const p = t.admin.investPanel;

    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);

    const totalInvested = investments.reduce((sum, inv) => sum + Number(inv.amount), 0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        const numAmount = Number(amount);
        if (!amount || numAmount <= 0) {
            setError(p.invalidAmount);
            return;
        }

        const originalInv = investments.find(inv => inv.id === editingId);
        const originalAmount = originalInv ? originalInv.amount : 0;
        if (numAmount > (netProfit + originalAmount)) {
            setError(p.exceedsProfit);
            return;
        }

        const fd = new FormData();
        fd.append("amount", amount);
        fd.append("category", category || "General");
        fd.append("description", description);

        setLoading(true);
        try {
            if (editingId) {
                await updateInvestment(editingId, fd);
                setEditingId(null);
            } else {
                await addInvestment(fd);
            }
            setAmount("");
            setDescription("");
            setCategory("");
        } catch (err: any) {
            setError(err.message || p.failed);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (editingId === id) {
            setEditingId(null);
            setAmount("");
            setDescription("");
            setCategory("");
        }
        setDeletingId(id);
        try {
            await deleteInvestment(id);
        } catch (err: any) {
            setError(err.message || p.failed);
        } finally {
            setDeletingId(null);
        }
    };

    const handleEdit = (inv: any) => {
        if (editingId === inv.id) {
            setEditingId(null);
            setAmount("");
            setDescription("");
            setCategory("");
        } else {
            setEditingId(inv.id);
            setAmount(String(inv.amount));
            setDescription(inv.description || "");
            setCategory(inv.category || "");
        }
    };

    return (
        <Card className="bg-[#FFFFFF] border-[#2D4A3E] border-2 shadow-sm rounded-xl h-full flex flex-col" dir={dir}>
            <CardHeader className="pb-2">
                <CardTitle className="text-xl font-bold text-[#2D4A3E]">{p.title}</CardTitle>
                <CardDescription className="text-zinc-500">{p.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
                <div className="mb-4 flex flex-row items-center justify-between border-b pb-4">
                    <div className={dir === 'rtl' ? 'text-right' : 'text-left'}>
                        <p className="text-xs font-medium text-zinc-500">{p.available}</p>
                        <p className="text-xl font-bold text-[#556B2F]">${netProfit.toFixed(2)}</p>
                    </div>
                    <div className={dir === 'rtl' ? 'text-left' : 'text-right'}>
                        <p className="text-xs font-medium text-zinc-500">{p.totalInvested}</p>
                        <p className="text-xl font-bold text-[#C9A961]">${totalInvested.toFixed(2)}</p>
                    </div>
                </div>

                {error && <p className="text-sm font-medium text-red-500 mb-2">{error}</p>}

                <form onSubmit={handleSubmit} className={`space-y-4 mb-6 p-3 rounded-lg border transition-colors ${editingId ? 'bg-[#556B2F]/5 border-[#556B2F]' : 'bg-zinc-50/50 border-zinc-100'}`}>
                    <div className="flex flex-row items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#2D4A3E]">
                            {editingId ? t.admin.editTransaction : 'New Investment'}
                        </span>
                        {editingId && (
                            <button type="button" onClick={() => { setEditingId(null); setAmount(""); setDescription(""); setCategory(""); }} className="text-zinc-400 hover:text-zinc-600">
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-medium text-zinc-700">{p.amount}</label>
                            <Input
                                type="number"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder={p.enterAmount}
                                className="w-full text-sm h-9 bg-white"
                                disabled={loading}
                            />
                        </div>
                        <div className="flex-1 space-y-1">
                            <label className="text-xs font-medium text-zinc-700">{t.admin.category}</label>
                            <Input
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                placeholder="Marketing, Dev..."
                                className="w-full text-sm h-9 bg-white"
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-zinc-700">{p.descOptional}</label>
                        <Input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder={p.briefDesc}
                            className="h-9 text-sm bg-white"
                            disabled={loading}
                        />
                    </div>

                    <Button
                        type="submit"
                        className={`w-full text-white font-bold h-9 ${editingId ? 'bg-[#556B2F] hover:bg-[#3D4D22]' : 'bg-[#C9A961] hover:bg-[#b0934e]'}`}
                        disabled={loading}
                    >
                        {loading ? p.processing : (editingId ? t.admin.save : p.confirm)}
                    </Button>
                </form>

                <div className="border-t pt-4 flex-1">
                    <p className="text-sm font-bold text-[#2D4A3E] mb-3">{p.recentInvestments}</p>
                    {investments.length > 0 ? (
                        <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                            {investments.map((inv: any) => (
                                <div key={inv.id} className={`flex justify-between items-center p-2 rounded border transition-colors ${editingId === inv.id ? 'border-[#556B2F] bg-[#556B2F]/5' : 'border-zinc-100 bg-zinc-50'}`}>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-zinc-900 truncate max-w-[120px]">{inv.description || inv.category}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-600 font-medium">{inv.category}</span>
                                        </div>
                                        <span className="text-[10px] text-zinc-500">{new Date(inv.date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-sm font-bold mr-2 ${editingId === inv.id ? 'text-[#556B2F]' : 'text-[#C9A961]'}`}>${Number(inv.amount).toFixed(2)}</span>
                                        <button
                                            onClick={(e) => { e.preventDefault(); handleEdit(inv); }}
                                            className={`p-1.5 rounded-md transition-colors ${editingId === inv.id ? 'bg-[#556B2F] text-white' : 'text-zinc-400 hover:text-[#556B2F] hover:bg-[#556B2F]/10'}`}
                                            title="Edit"
                                            type="button"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.preventDefault(); handleDelete(inv.id); }}
                                            disabled={deletingId === inv.id}
                                            className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md disabled:opacity-50 transition-colors"
                                            title={p.delete}
                                            type="button"
                                        >
                                            {deletingId === inv.id ? (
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
                        <p className="text-xs text-zinc-500 text-center py-4">{p.noInvestments}</p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
