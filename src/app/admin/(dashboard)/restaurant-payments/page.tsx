import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { getAdminRestaurants } from "@/lib/api";
import { RestaurantPaymentsClient, type PaymentRestaurant } from "./RestaurantPaymentsClient";

export const dynamic = "force-dynamic";

export default async function RestaurantPaymentsPage() {
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.accessToken) {
    redirect("/login");
  }

  // All countries: the picker lists every restaurant.
  const restaurants = await getAdminRestaurants(session.user.accessToken);
  const options: PaymentRestaurant[] = (restaurants as unknown as Record<string, unknown>[]).map((r) => ({
    id: Number(r.id),
    name: String(r.name ?? ""),
    country: (r.country as string | null) ?? null,
    is_active: r.is_active !== false && r.is_active !== 0,
  }));

  return <RestaurantPaymentsClient token={session.user.accessToken} restaurants={options} />;
}
