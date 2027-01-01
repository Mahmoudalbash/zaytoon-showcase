import { LARAVEL_API_URL } from "@/lib/apiConfig";
import { masterSecretHeaders } from "@/lib/env";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { RestaurantsTableClient } from "../RestaurantsTableClient";
import { COUNTRY_OPTIONS } from "@/lib/countries";

async function getRestaurants(token: string, country: string) {
  try {
    const res = await fetch(`${LARAVEL_API_URL}/admin/restaurants?country=${country}`, {
      cache: 'no-store',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Accept": "application/json",
        ...masterSecretHeaders(),
      }
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`Fetch error: ${res.status} - ${errorText}`);
      throw new Error("Failed to fetch restaurants");
    }
    const json = await res.json();
    return json;
  } catch (e) {
    console.error(e);
    return [];
  }
}

export default async function AdminRestaurantsByCountryPage({ params }: { params: Promise<{ country: string }> }) {
  const { country } = await params;

  if (!COUNTRY_OPTIONS.some((c) => c.value === country)) {
    notFound();
  }

  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN" || !session.user.accessToken) {
    redirect("/login");
  }

  const restaurants = await getRestaurants(session.user.accessToken as string, country);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <RestaurantsTableClient
        initialRestaurants={restaurants}
        token={session.user.accessToken as string}
        lockedCountry={country}
      />
    </div>
  );
}
