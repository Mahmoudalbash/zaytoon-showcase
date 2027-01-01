import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

/**
 * Server actions are public endpoints: anyone can call them without opening the page.
 * So every admin action starts here, on top of the check in proxy.ts.
 */
export async function requireAdminToken(): Promise<string> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN" || !session.user.accessToken) {
    throw new Error("Unauthorized");
  }
  return session.user.accessToken;
}

export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;
