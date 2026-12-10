// Tests for lib/social-links.ts: profile links from handles or pasted URLs, and short printed labels.
// Run with: node --test tests/social-links.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { SOCIAL_NETWORKS, displayLink, profileUrl } from "../lib/social-links.ts";

test("handles become profile links", () => {
  assert.equal(profileUrl("linkedin", "sokdara"), "https://www.linkedin.com/in/sokdara");
  assert.equal(profileUrl("telegram", "@sokdara"), "https://t.me/sokdara");
  assert.equal(profileUrl("youtube", "channel"), "https://www.youtube.com/@channel");
  assert.equal(profileUrl("whatsapp", "+855 12 345 678"), "https://wa.me/85512345678");
});

test("pasted links are kept", () => {
  assert.equal(profileUrl("linkedin", "https://www.linkedin.com/in/x/"), "https://www.linkedin.com/in/x/");
  assert.equal(profileUrl("github", "github.com/someone"), "https://github.com/someone");
  assert.equal(profileUrl("github", "  "), "");
});

test("printed labels drop the scheme, www and trailing slash", () => {
  assert.equal(displayLink("https://www.linkedin.com/in/x/"), "linkedin.com/in/x");
  assert.equal(displayLink("https://t.me/sokdara"), "t.me/sokdara");
});

test("every network has an icon path and brand colour", () => {
  for (const n of SOCIAL_NETWORKS) {
    assert.match(n.path, /^M/);
    assert.match(n.color, /^#[0-9A-F]{6}$/i);
  }
});
