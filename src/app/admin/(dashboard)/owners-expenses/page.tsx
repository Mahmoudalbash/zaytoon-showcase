import { getOwnerExpenses } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { OwnersExpensesClient } from "./OwnersExpensesClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function OwnersExpensesPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;

    const expenses = await getOwnerExpenses(token);

    return <OwnersExpensesClient expenses={expenses} />;
}
