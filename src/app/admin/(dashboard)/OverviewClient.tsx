"use client";
import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FinanceChart } from "./FinanceChart";
import { useLanguage } from "@/context/LanguageContext";
import { AddClientForm } from "./clients/AddClientForm";
import { AddTransactionForm } from "./finances/AddTransactionForm";
import { Select } from "@/components/ui/select";
import { InvestPanel } from "@/components/admin/InvestPanel";
import { ReservePanel } from "@/components/admin/ReservePanel";
import { MenuOrdersAnalytics } from "./MenuOrdersAnalytics";

type TimeFilter = '7d' | '30d' | '1y' | 'all';

export function OverviewClient({
    totalRevenue,
    totalExpenses,
    netProfit,
    availableForInvestment,
    totalInvestments,
    chartData: initialChartData,
    recentTransactions,
    allTransactions,
    clients,
    employees,
    investments,
    reserves,
    totalReserves,
    token
}: {
    totalRevenue: number,
    totalExpenses: number,
    netProfit: number,
    availableForInvestment: number,
    totalInvestments: number,
    chartData: any[],
    recentTransactions: any[],
    allTransactions: any[],
    clients: any[],
    employees: any[],
    investments: any[],
    reserves: any[],
    totalReserves: number,
    token: string
}) {
    const { t, dir } = useLanguage();
    const [timeFilter, setTimeFilter] = useState<TimeFilter>('30d');

    const filteredChartData = useMemo(() => {
        const now = new Date();
        let filtered = [...allTransactions];
        const cutoff = new Date();

        if (timeFilter === '7d') {
            cutoff.setDate(now.getDate() - 7);
            filtered = allTransactions.filter(t => new Date(t.date) >= cutoff);


            const dailyData: Record<string, { name: string, Income: number, Expense: number }> = {};
            for (let i = 0; i < 7; i++) {
                const day = new Date(cutoff);
                day.setDate(day.getDate() + i + 1);
                const label = day.toLocaleDateString('default', { weekday: 'short' });
                dailyData[day.toLocaleDateString()] = { name: label, Income: 0, Expense: 0 };
            }

            filtered.forEach(item => {
                const key = new Date(item.date).toLocaleDateString();
                if (dailyData[key]) {
                    if (item.type === 'Income') dailyData[key].Income += Number(item.amount);
                    else dailyData[key].Expense += Number(item.amount);
                }
            });
            return Object.values(dailyData);

        } else if (timeFilter === '30d') {
            cutoff.setDate(now.getDate() - 30);
            filtered = allTransactions.filter(t => new Date(t.date) >= cutoff);

            const dailyData: Record<string, { name: string, Income: number, Expense: number }> = {};
            for (let i = 0; i < 30; i++) {
                const day = new Date(cutoff);
                day.setDate(day.getDate() + i + 1);
                const label = day.toLocaleDateString('default', { day: 'numeric', month: 'short' });
                dailyData[day.toLocaleDateString()] = { name: label, Income: 0, Expense: 0 };
            }

            filtered.forEach(item => {
                const key = new Date(item.date).toLocaleDateString();
                if (dailyData[key]) {
                    if (item.type === 'Income') dailyData[key].Income += Number(item.amount);
                    else dailyData[key].Expense += Number(item.amount);
                }
            });
            return Object.values(dailyData).filter((_, i) => i % 3 === 0 || i === 29);

        } else if (timeFilter === '1y') {
            cutoff.setFullYear(now.getFullYear() - 1);
            filtered = allTransactions.filter(t => new Date(t.date) >= cutoff);

            const monthlyData: Record<string, { name: string, Income: number, Expense: number }> = {};
            for (let i = 0; i < 12; i++) {
                const month = new Date(cutoff);
                month.setMonth(month.getMonth() + i + 1);
                const label = month.toLocaleString('default', { month: 'short' });
                const key = `${month.getFullYear()}-${month.getMonth()}`;
                monthlyData[key] = { name: label, Income: 0, Expense: 0 };
            }

            filtered.forEach(item => {
                const d = new Date(item.date);
                const key = `${d.getFullYear()}-${d.getMonth()}`;
                if (monthlyData[key]) {
                    if (item.type === 'Income') monthlyData[key].Income += Number(item.amount);
                    else monthlyData[key].Expense += Number(item.amount);
                }
            });
            return Object.values(monthlyData);
        }

        return initialChartData;
    }, [timeFilter, allTransactions, initialChartData]);

    return (
        <div className="space-y-8" dir={dir}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">{t.admin.overview}</h2>
                    <p className="text-sm sm:text-base text-zinc-500">{t.admin.welcome}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                    <AddClientForm />
                    <AddTransactionForm clients={clients} employees={employees} />
                </div>
            </div>

            <MenuOrdersAnalytics token={token} />

            <div className="flex flex-col gap-4">
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 h-fit hover:cursor-default">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.admin.totalRevenue}</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#556B2F"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-zinc-900">${totalRevenue.toFixed(2)}</div>
                        <p className="text-xs text-zinc-500">{t.admin.moneyIn}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.admin.totalExpenses}</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#ef4444"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-zinc-900">${totalExpenses.toFixed(2)}</div>
                        <p className="text-xs text-zinc-500">{t.admin.moneyOut}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.admin.netProfit}</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#D4AF37"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-[#556B2F]' : 'text-red-600'}`}>
                            ${netProfit.toFixed(2)}
                        </div>
                        <p className="text-xs text-zinc-500">{t.admin.totalRevenue} - {t.admin.totalExpenses}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.admin.investPanel?.totalInvested || "Total Invested"}</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#C9A961"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-[#C9A961]">
                            ${totalInvestments.toFixed(2)}
                        </div>
                        <p className="text-xs text-zinc-500">Allocated to growth</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">{t.admin.reserves || "Reserves Amount"}</CardTitle>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#3b82f6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            className="h-4 w-4 text-muted-foreground"
                        >
                            <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a2 2 0 0 0 0 4h15a1 1 0 0 0 1-1v-4" />
                            <circle cx="16" cy="12" r="1" />
                        </svg>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-[#3b82f6]">${totalReserves.toFixed(2)}</div>
                        <p className="text-xs text-zinc-500">Allocated from {t.admin.netProfit}</p>
                    </CardContent>
                </Card>
                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <InvestPanel netProfit={availableForInvestment} investments={investments} />
                    <ReservePanel netProfit={netProfit} reserves={reserves} />
                </div>
            </div>

            <div className="grid gap-4 grid-cols-1 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <CardTitle>{t.admin.overview}</CardTitle>
                        <div className="flex items-center gap-2">
                            <Select
                                value={timeFilter}
                                onChange={(e: any) => setTimeFilter(e.target.value)}
                                className="w-[130px] h-8 text-xs py-1"
                            >
                                <option value="7d">{t.admin.lastWeek}</option>
                                <option value="30d">{t.admin.lastMonth}</option>
                                <option value="1y">{t.admin.lastYear}</option>
                                <option value="all">{t.admin.allTime}</option>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <FinanceChart chartData={filteredChartData} />
                    </CardContent>
                </Card>

                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>{t.admin.recentTransactions}</CardTitle>
                        <CardDescription>You made {recentTransactions.length} transactions recently.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4 sm:space-y-8">
                            {recentTransactions.length > 0 ? (
                                recentTransactions.map((t_item) => (
                                    <div key={t_item.id} className="flex items-center">
                                        <div className="ml-4 space-y-1">
                                            <p className="text-sm font-medium leading-none text-zinc-900">{t_item.description || t_item.category}</p>
                                            <p className="text-sm text-zinc-500">
                                                {(t_item.client?.name || t_item.type) === "Income" ? t.admin.income : (t_item.client?.name || t_item.type) === "Expense" ? t.admin.expense : (t_item.client?.name || t_item.type)} - {new Date(t_item.date).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div className={`ml-auto font-medium ${t_item.type === 'Income' ? 'text-[#556B2F]' : 'text-zinc-900'}`}>
                                            {t_item.type === 'Income' ? '+' : '-'}${Number(t_item.amount).toFixed(2)}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-sm text-zinc-500">{t.admin.noTransactions}</div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
