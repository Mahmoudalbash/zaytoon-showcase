import { redirect } from "next/navigation";
import { COUNTRY_OPTIONS } from "@/lib/countries";

export default function AdminRestaurantsPage() {
  redirect(`/admin/restaurants/${COUNTRY_OPTIONS[0].value}`);
}
