"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil } from "lucide-react";
import { updateTransaction } from "@/app/admin/actions";
import { useLanguage } from "@/context/LanguageContext";

export function EditTransactionDialog({ transaction, clients, employees }: { transaction: any, clients: any[], employees: any[] }) {
    const { t, dir } = useLanguage();
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData(e.currentTarget);
        const res = await updateTransaction(transaction.id, formData);

        setLoading(false);
        if (res.success) {
            setOpen(false);
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    if (!open) {
        return (
            <button
                onClick={() => setOpen(true)}
                className="text-zinc-400 hover:text-[#556B2F] transition-colors"
                title={t.admin.editTransaction}
            >
                <Pencil className="h-4 w-4" />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 text-left" dir={dir}>
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                <h3 className="mb-4 text-xl font-bold">{t.admin.editTransaction}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="type">{t.admin.type}*</Label>
                            <select
                                id="type"
                                name="type"
                                required
                                defaultValue={transaction.type}
                                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="Income">{t.admin.income}</option>
                                <option value="Expense">{t.admin.expense}</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="amount">{t.admin.amount} ($)*</Label>
                            <Input id="amount" name="amount" type="number" step="0.01" min="0.01" required defaultValue={transaction.amount} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="date">{t.admin.date}*</Label>
                        <Input id="date" name="date" type="date" required defaultValue={new Date(transaction.date).toISOString().split('T')[0]} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="category">{t.admin.category}*</Label>
                        <Input id="category" name="category" required defaultValue={transaction.category} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="clientId">{t.admin.clientEntity} (Optional)</Label>
                        <select
                            id="clientId"
                            name="clientId"
                            defaultValue={transaction.clientId || ""}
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
                            defaultValue={transaction.employeeId || ""}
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
                        <Input id="description" name="description" defaultValue={transaction.description || ""} />
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                            {t.admin.cancel}
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-[#607c30] hover:bg-[#3F4F22] text-white">
                            {loading ? "..." : t.admin.update}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
