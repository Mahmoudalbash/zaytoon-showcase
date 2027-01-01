"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";
import { addTransaction } from "@/app/admin/actions";
import { useLanguage } from "@/context/LanguageContext";

export function AddTransactionForm({ clients, employees }: { clients: any[]; employees: any[] }) {
    const { t, dir } = useLanguage();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const res = await addTransaction(null, formData);

        setLoading(false);
        if (res.success) {
            setOpen(false);
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    return (
        <div className="w-full" dir={dir}>
            {!open ? (
                <Button
                    onClick={() => setOpen(true)}
                    size="sm"
                    className="gap-2 bg-[#556B2F] hover:bg-[#3F4F22] text-white"
                >
                    <Plus className="h-4 w-4" />
                    {t.admin.createTransaction}
                </Button>
            ) : (
                <div className="w-full rounded-xl bg-white p-4 shadow-sm border">
                    <div className="mb-4 flex items-center justify-between gap-4">
                        <h3 className="text-xl font-bold">{t.admin.createTransaction}</h3>
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            {t.admin.cancel}
                        </Button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">{t.admin.type}*</Label>
                                <select
                                    id="type"
                                    name="type"
                                    required
                                    defaultValue="Income"
                                    className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="Income">{t.admin.income} ({t.admin.moneyIn})</option>
                                    <option value="Expense">{t.admin.expense} ({t.admin.moneyOut})</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">{t.admin.amount} ($)*</Label>
                                <Input id="amount" name="amount" type="number" step="0.01" min="0.01" required placeholder="0.00" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="date">{t.admin.date}*</Label>
                            <Input id="date" name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="category">{t.admin.category}*</Label>
                            <Input id="category" name="category" required placeholder="Service, Hosting, Setup..." />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="clientId">{t.admin.clientEntity} (Optional)</Label>
                            <select
                                id="clientId"
                                name="clientId"
                                defaultValue=""
                                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="">-- No Client Linked --</option>
                                {clients.map(c => (
                                    <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ""}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="employeeId">{t.admin.employees} (Optional)</Label>
                            <select
                                id="employeeId"
                                name="employeeId"
                                defaultValue=""
                                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="">-- No Employee Linked --</option>
                                {employees.map((e) => (
                                    <option key={e.id} value={e.id}>
                                        {e.name}{e.role ? ` (${e.role})` : ""}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">{t.admin.description} (Optional)</Label>
                            <Input id="description" name="description" placeholder="Project milestone 1" />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button type="submit" disabled={loading} className="bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                                {loading ? "..." : t.admin.createTransaction}
                            </Button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
