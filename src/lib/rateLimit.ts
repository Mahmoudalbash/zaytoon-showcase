type Window = { count: number; resetAt: number };

/**
 * A small fixed-window limiter, kept in memory.
 * Enough for one server process; with several processes each one counts for itself.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, Window>();

  return function isAllowed(key: string, now = Date.now()): boolean {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);

    const current = windows.get(key);
    if (!current) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    current.count += 1;
    return current.count <= limit;
  };
}

/**
 * The visitor's address as our own nginx reports it.
 * The last entry of x-forwarded-for is the one nginx added; earlier ones can be made up by the visitor.
 */
export function clientAddress(headers: Headers): string {
  return (
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",").pop()?.trim() ||
    "unknown"
  );
}
