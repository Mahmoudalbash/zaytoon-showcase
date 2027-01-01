import { MenuClientsClient } from "./MenuClientsClient";
import { getAdminRestaurants } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MenuClientsPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const restaurants = await getAdminRestaurants(session.user.accessToken);

    return <MenuClientsClient initialRestaurants={restaurants as any} />;
}
