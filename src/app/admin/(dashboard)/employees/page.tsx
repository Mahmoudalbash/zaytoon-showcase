import { getEmployees } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { EmployeesClient } from "./EmployeesClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;

    const employees = await getEmployees(token);

    return <EmployeesClient employees={employees} />;
}
