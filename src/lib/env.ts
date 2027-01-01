/** Reads a required server setting. Fails loudly instead of falling back to a default secret. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

/**
 * The extra admin key for the Laravel API. Only sent when it is set, and never with a default value;
 * the login token stays what gives access.
 */
export function masterSecretHeaders(): Record<string, string> {
  const secret = process.env.MASTER_ADMIN_SECRET;
  return secret ? { "MASTER-ADMIN-SECRET": secret, "X-Master-Admin-Secret": secret } : {};
}
