// The key that signs the login cookie.
// On the server it must come from NEXTAUTH_SECRET. On your own computer
// (npm run dev) there is no .env file, so a fixed development key is used:
// without any key next-auth only shows "Server error".
export const authSecret =
  process.env.NEXTAUTH_SECRET ||
  (process.env.NODE_ENV === "development" ? "zaytoon-local-development-only" : undefined);
