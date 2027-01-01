import { getTransactions, getClients, getEmployees, getReserves, getInvestments } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { FinancesClient } from "./FinancesClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function FinancesPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;

    const transactions = await getTransactions(token);
    const clients = await getClients(token);
    const employees = await getEmployees(token);
    const reserves = await getReserves(token);
    const investments = await getInvestments(token);

    return <FinancesClient transactions={transactions} clients={clients} employees={employees} reserves={reserves} investments={investments} />;
}
