import { getTransactions, getClients, getEmployees, getInvestments, getReserves } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OverviewClient } from "./OverviewClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";


const unwrapData = (response: any) => {
    if (Array.isArray(response)) return response;
    if (response && Array.isArray(response.data)) return response.data;
    return [];
};

export default async function AdminDashboardOverview() {

    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;


    const rawTransactions = await getTransactions(token);
    const rawInvestments = await getInvestments(token);
    const rawReserves = await getReserves(token);
    const rawClients = await getClients(token);
    const rawEmployees = await getEmployees(token);


    const allTransactions = unwrapData(rawTransactions);
    const investments = unwrapData(rawInvestments);
    const reserves = unwrapData(rawReserves);
    const clients = unwrapData(rawClients);
    const employees = unwrapData(rawEmployees);


    let totalRevenue = 0;
    let totalExpenses = 0;
    let totalInvestments = 0;
    let totalReserves = 0;


    reserves.forEach((r: any) => totalReserves += Number(r.amount));

    const monthlyData: Record<string, { name: string; Income: number; Expense: number }> = {};


    allTransactions.forEach((t: any) => {
        const amount = Number(t.amount);


        const type = t.type ? String(t.type).toLowerCase() : '';


        const isInvest = t.is_investment === 1 || t.is_investment === true || t.isInvestment === true;

        if (type === 'income') {
            totalRevenue += amount;
        }

        if (type === 'expense') {
            if (isInvest) {
                totalInvestments += amount;
            } else {
                totalExpenses += amount;
            }
        }


        const dateStr = t.date || t.created_at;
        const date = dateStr ? new Date(dateStr) : new Date();
        const monthName = date.toLocaleString('default', { month: 'short' });

        if (!monthlyData[monthName]) {
            monthlyData[monthName] = { name: monthName, Income: 0, Expense: 0 };
        }

        if (type === 'income') {
            monthlyData[monthName].Income += amount;
        } else if (type === 'expense' && !isInvest) {
            monthlyData[monthName].Expense += amount;
        }
    });


    const monthOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = Object.values(monthlyData).sort((a, b) => monthOrder.indexOf(a.name) - monthOrder.indexOf(b.name));


    const netProfit = totalRevenue - totalExpenses;
    const availableForInvestment = netProfit - totalInvestments - totalReserves;


    const recentTransactions = [...allTransactions]
        .sort((a, b) => {
            const dateA = new Date(a.date || a.created_at).getTime();
            const dateB = new Date(b.date || b.created_at).getTime();
            return dateB - dateA;
        })
        .slice(0, 10);


    return (
        <OverviewClient
            totalRevenue={totalRevenue}
            totalExpenses={totalExpenses}
            netProfit={netProfit}
            availableForInvestment={availableForInvestment}
            totalInvestments={totalInvestments}
            chartData={chartData}
            recentTransactions={recentTransactions}
            allTransactions={allTransactions}
            clients={clients}
            employees={employees}
            investments={investments}
            reserves={reserves}
            totalReserves={totalReserves}
            token={token as string}
        />
    );
}