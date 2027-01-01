import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeHtml, oneLine } from "../src/lib/html.ts";

test("visitor input cannot add HTML to a mail", () => {
  assert.equal(
    escapeHtml(`<img src=x onerror="alert('hi')">&`),
    "&lt;img src=x onerror=&quot;alert(&#39;hi&#39;)&quot;&gt;&amp;",
  );
});

test("a subject stays on one line", () => {
  assert.equal(oneLine("Hello\r\nBcc: someone@example.com"), "Hello Bcc: someone@example.com");
});
