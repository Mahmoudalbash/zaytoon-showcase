import { getClients } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { ClientsClient } from "./ClientsClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;

    const clients = await getClients(token);

    return <ClientsClient clients={clients} />;
}
