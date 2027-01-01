import assert from "node:assert/strict";
import { test } from "node:test";
import { localeFromPath, withoutLocale } from "../src/lib/locales.ts";

test("reads the language from the address", () => {
  assert.equal(localeFromPath("/nl/about"), "nl");
  assert.equal(localeFromPath("/about"), null);
  assert.equal(localeFromPath("/nlx"), null);
  assert.equal(localeFromPath(null), null);
});

test("removes the language from the address", () => {
  assert.equal(withoutLocale("/nl/about"), "/about");
  assert.equal(withoutLocale("/nl"), "/");
  assert.equal(withoutLocale("/menu/yasmin"), "/menu/yasmin");
});
