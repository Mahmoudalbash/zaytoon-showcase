import { LARAVEL_API_URL } from "@/lib/apiConfig";
import { masterSecretHeaders } from "@/lib/env";
import { MenuPageClient } from "./MenuPageClient";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Restaurant } from "@/types/menu";

export const dynamic = "force-dynamic";

async function getRestaurants(token: string): Promise<{ restaurants: Restaurant[]; fetchError: boolean }> {
  try {
    const res = await fetch(`${LARAVEL_API_URL}/admin/restaurants`, {
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
        ...masterSecretHeaders(),
      },
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`Fetch error: ${res.status} - ${errorText}`);
      return { restaurants: [], fetchError: true };
    }

    const json = await res.json();
    // The /admin/restaurants endpoint returns a raw array, not { data: [...] }.
    const restaurants = Array.isArray(json) ? json : (json?.data ?? []);
    return { restaurants, fetchError: false };
  } catch (e) {
    console.error(e);
    return { restaurants: [], fetchError: true };
  }
}

export default async function AdminMenuPagePage() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN" || !session.user?.accessToken) {
    redirect("/login");
  }

  const { restaurants, fetchError } = await getRestaurants(session.user.accessToken);

  return (
    <MenuPageClient
      initialRestaurants={restaurants}
      fetchError={fetchError}
      token={session.user.accessToken}
    />
  );
}
