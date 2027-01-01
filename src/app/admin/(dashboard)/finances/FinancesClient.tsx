"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AddTransactionForm } from "./AddTransactionForm";
import { useLanguage } from "@/context/LanguageContext";
import { deleteTransaction } from "@/app/admin/actions";
import { deleteReserve, deleteInvestment } from "@/app/actions";
import { Trash2 } from "lucide-react";
import { EditTransactionDialog } from "./EditTransactionDialog";

export function FinancesClient({ transactions, clients, employees, reserves, investments }: { transactions: any[], clients: any[], employees: any[], reserves: any[], investments: any[] }) {
    const { t } = useLanguage();

    async function handleDelete(id: string) {
        if (!confirm("Are you sure?")) return;
        const res = await deleteTransaction(id);
        if (res.success) {
            window.location.reload();
        } else {
            alert(res.error);
        }
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight text-zinc-900">{t.admin.finances}</h2>
                    <p className="text-zinc-500">{t.admin.manageFinances}</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle>{t.admin.transactions}</CardTitle>
                            <CardDescription>{t.admin.allFinancialRecords}</CardDescription>
                        </div>
                        <div className="w-full sm:w-auto">
                            <AddTransactionForm clients={clients} employees={employees} />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.admin.date}</TableHead>
                                <TableHead>{t.admin.description}</TableHead>
                                <TableHead>{t.admin.clientEntity}</TableHead>
                                <TableHead>{t.admin.category}</TableHead>
                                <TableHead>{t.admin.type}</TableHead>
                                <TableHead className="text-right">{t.admin.amount}</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map((t_item) => (
                                <TableRow key={t_item.id}>
                                    <TableCell>{new Date(t_item.date).toLocaleDateString()}</TableCell>
                                    <TableCell className="font-medium">{t_item.description || "-"}</TableCell>
                                    <TableCell>{t_item.client?.name || "-"}</TableCell>
                                    <TableCell>{t_item.category}</TableCell>
                                    <TableCell>
                                        <span
                                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${t_item.type === "Income" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                }`}
                                        >
                                            {t_item.type === "Income" ? t.admin.income : t.admin.expense}
                                        </span>
                                    </TableCell>
                                    <TableCell className={`text-right font-medium ${t_item.type === "Income" ? "text-green-600" : "text-zinc-900"}`}>
                                        {t_item.type === "Income" ? "+" : "-"}${Number(t_item.amount).toFixed(2)}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <EditTransactionDialog transaction={t_item} clients={clients} employees={employees} />
                                            <button
                                                onClick={() => handleDelete(t_item.id)}
                                                className="text-zinc-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {transactions.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center text-zinc-500 py-6">
                                        {t.admin.noTransactions}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>


            <Card>
                <CardHeader>
                    <div>
                        <CardTitle>Reserves</CardTitle>
                        <CardDescription>Manage company reserves</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {reserves.map((r) => (
                                <TableRow key={r.id}>
                                    <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{r.description || "-"}</TableCell>
                                    <TableCell className="text-right font-medium">${Number(r.amount).toFixed(2)}</TableCell>
                                    <TableCell>
                                        <button
                                            onClick={async () => {
                                                if (confirm("Are you sure?")) {
                                                    await deleteReserve(r.id);
                                                    window.location.reload();
                                                }
                                            }}
                                            className="text-zinc-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {reserves.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-zinc-500 py-6">
                                        No reserves found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>


            <Card>
                <CardHeader>
                    <div>
                        <CardTitle>Investments</CardTitle>
                        <CardDescription>Manage company investments</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {investments.map((i) => (
                                <TableRow key={i.id}>
                                    <TableCell>{new Date(i.date).toLocaleDateString()}</TableCell>
                                    <TableCell>{i.description || "-"}</TableCell>
                                    <TableCell>{i.category || "-"}</TableCell>
                                    <TableCell className="text-right font-medium">${Number(i.amount).toFixed(2)}</TableCell>
                                    <TableCell>
                                        <button
                                            onClick={async () => {
                                                if (confirm("Are you sure?")) {
                                                    await deleteInvestment(i.id);
                                                    window.location.reload();
                                                }
                                            }}
                                            className="text-zinc-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {investments.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center text-zinc-500 py-6">
                                        No investments found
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
