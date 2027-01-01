import { getProjects } from "@/lib/api";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import WorkClient from "./WorkClient";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminWorkPage() {
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.accessToken) {
        redirect("/login");
    }

    const token = session.user.accessToken;

    const allProjects = await getProjects(token);

    const projects = allProjects.filter((p: any) => p.clientId === null || p.clientId === undefined || p.imageUrl);

    return <WorkClient initialProjects={projects} />;
}
