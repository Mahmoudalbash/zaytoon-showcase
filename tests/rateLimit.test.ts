import assert from "node:assert/strict";
import { test } from "node:test";
import { clientAddress, createRateLimiter } from "../src/lib/rateLimit.ts";

test("blocks after the limit and opens again in the next window", () => {
  const isAllowed = createRateLimiter({ limit: 2, windowMs: 1000 });
  assert.equal(isAllowed("a", 0), true);
  assert.equal(isAllowed("a", 10), true);
  assert.equal(isAllowed("a", 20), false);
  assert.equal(isAllowed("b", 20), true, "another visitor is not affected");
  assert.equal(isAllowed("a", 1000), true);
});

test("a visitor cannot choose their own address", () => {
  const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 9.9.9.9" });
  assert.equal(clientAddress(headers), "9.9.9.9");
});
