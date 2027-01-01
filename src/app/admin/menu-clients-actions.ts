"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createRestaurant } from "@/lib/api";
import { errorMessage, requireAdminToken } from "@/lib/requireAdmin";

const MenuClientSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may only contain a-z, 0-9 and dashes")
    .max(80),
  ownerEmail: z.string().trim().email("Invalid email"),
});

type Result = { success: true; password: string } | { success?: undefined; error: string };

/** Creates a restaurant with its owner. The generated password is shown to the admin once. */
export async function addMenuClient(formData: FormData): Promise<Result> {
  try {
    const token = await requireAdminToken();

    const parsed = MenuClientSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    const { name, slug, ownerEmail } = parsed.data;

    const password = randomBytes(12).toString("base64url");
    await createRestaurant(token, {
      restaurant_name: name,
      slug,
      owner_email: ownerEmail,
      owner_password: password,
      owner_name: `${name} Owner`,
      currency: "USD",
    });

    revalidatePath("/admin/menu-clients");
    return { success: true, password };
  } catch (error) {
    return { error: errorMessage(error, "Failed to add menu client") };
  }
}

/** The restaurant form of the admin. Runs on the server so the master secret never reaches the browser. */
export async function onboardRestaurant(form: Record<string, unknown>) {
  try {
    const token = await requireAdminToken();
    const json = await createRestaurant(token, form);
    return { success: true as const, restaurant: json.restaurant, owner: json.user };
  } catch (error) {
    return { success: false as const, error: errorMessage(error, "") };
  }
}
