"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Pencil } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { deleteOwnerExpense, addOwnerExpense, updateOwnerExpense } from "@/app/admin/actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function OwnersExpensesClient({ expenses }: { expenses: any[] }) {
    const { t, dir } = useLanguage();
    const [isAdding, setIsAdding] = useState(false);
    const [editingExpense, setEditingExpense] = useState<any>(null);

    async function handleDelete(id: string) {
        if (!confirm("Are you sure?")) return;
        const res = await deleteOwnerExpense(id);
        if (res.success) window.location.reload();
        else alert(res.error);
    }

    return (
        <div className="space-y-8" dir={dir}>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900">{t.admin.ownersExpenses}</h2>
                    <p className="text-zinc-500">{t.admin.manageOwnersExpenses}</p>
                </div>
                <Button onClick={() => setIsAdding(true)} className="gap-2 bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                    <Plus className="h-4 w-4" />
                    {t.admin.createTransaction}
                </Button>
            </div>

            {(isAdding || editingExpense) && (
                <ExpenseForm
                    expense={editingExpense}
                    onClose={() => { setIsAdding(false); setEditingExpense(null); }}
                />
            )}

            <Card>
                <CardHeader>
                    <CardTitle>{t.admin.ownersExpenses}</CardTitle>
                    <CardDescription>Internal transactions between owners only.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.admin.date}</TableHead>
                                <TableHead>{t.admin.description}</TableHead>
                                <TableHead>{t.admin.paidBy}</TableHead>
                                <TableHead>{t.admin.receivedBy}</TableHead>
                                <TableHead className="text-right">{t.admin.amount}</TableHead>
                                <TableHead className="w-[100px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {expenses.map((exp) => (
                                <TableRow key={exp.id}>
                                    <TableCell>{new Date(exp.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{exp.description}</TableCell>
                                    <TableCell>{exp.paidBy}</TableCell>
                                    <TableCell>{exp.receivedBy || "-"}</TableCell>
                                    <TableCell className="text-right font-medium text-zinc-900">
                                        ${Number(exp.amount).toFixed(2)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 justify-end">
                                            <button
                                                onClick={() => setEditingExpense(exp)}
                                                className="text-zinc-400 hover:text-[#556B2F]"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(exp.id)}
                                                className="text-zinc-400 hover:text-red-600"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {expenses.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-zinc-500 py-10">
                                        No internal expenses found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

function ExpenseForm({ expense, onClose }: { expense?: any, onClose: () => void }) {
    const { t, dir } = useLanguage();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        const formData = new FormData(e.currentTarget);
        const res = expense
            ? await updateOwnerExpense(expense.id, formData)
            : await addOwnerExpense(null, formData);

        setLoading(false);
        if (res.success) window.location.reload();
        else alert(res.error);
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" dir={dir}>
            <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg text-left">
                <h3 className="mb-4 text-xl font-bold">{expense ? t.admin.editTransaction : t.admin.createTransaction}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="description">{t.admin.description}*</Label>
                        <Input id="description" name="description" required defaultValue={expense?.description} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">{t.admin.amount} ($)*</Label>
                            <Input id="amount" name="amount" type="number" step="0.01" required defaultValue={expense?.amount} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="date">{t.admin.date}*</Label>
                            <Input id="date" name="date" type="date" required defaultValue={expense ? new Date(expense.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="paidBy">{t.admin.paidBy}*</Label>
                            <Input id="paidBy" name="paidBy" required defaultValue={expense?.paidBy} placeholder="e.g. Mahmoud" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="receivedBy">{t.admin.receivedBy}</Label>
                            <Input id="receivedBy" name="receivedBy" defaultValue={expense?.receivedBy} placeholder="Optional" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onClose}>
                            {t.admin.cancel}
                        </Button>
                        <Button type="submit" disabled={loading} className="bg-[#556B2F] hover:bg-[#3F4F22] text-white">
                            {loading ? "..." : (expense ? t.admin.update : t.admin.createTransaction)}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
