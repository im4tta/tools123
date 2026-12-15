import { test } from "node:test";
import assert from "node:assert/strict";
import { ToolInputError, handleMessage, handlePayload, negotiateVersion, num, list, oneOf, str, LATEST_PROTOCOL_VERSION } from "../lib/mcp/protocol.ts";

const echo = {
  name: "echo",
  title: "Echo",
  titleKm: "បន្ទរ",
  siteTool: "echo-tool",
  credits: "Test source",
  description: "Echo the input.",
  inputSchema: { type: "object", properties: { text: { type: "string" } }, required: ["text"] },
  run: (a) => ({ text: str(a, "text", { required: true }) }),
};
const boom = { ...echo, name: "boom", run: () => { throw new Error("secret internal detail"); } };
const opts = { name: "t", title: "T", version: "1", instructions: "hi", tools: [echo, boom], toolUrl: (id) => `https://x.test/${id}` };

test("initialize negotiates the protocol version", async () => {
  const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } }, opts);
  assert.equal(r.result.protocolVersion, "2025-03-26");
  assert.deepEqual(r.result.capabilities, { tools: { listChanged: false } });
  assert.equal(negotiateVersion("1999-01-01"), LATEST_PROTOCOL_VERSION);
});

test("tools/list includes credits and the full-tool link", async () => {
  const r = await handleMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" }, opts);
  const t = r.result.tools[0];
  assert.equal(t.name, "echo");
  assert.match(t.description, /Source & credits: Test source/);
  assert.match(t.description, /Full tool: https:\/\/x\.test\/echo-tool/);
  assert.equal(t.annotations.readOnlyHint, true);
});

test("tools/call returns text and structured content; errors stay generic", async () => {
  const ok = await handleMessage({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "echo", arguments: { text: "សួស្តី" } } }, opts);
  assert.equal(ok.result.isError, false);
  assert.deepEqual(ok.result.structuredContent, { text: "សួស្តី" });
  const missing = await handleMessage({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "echo", arguments: {} } }, opts);
  assert.equal(missing.result.isError, true);
  assert.match(missing.result.content[0].text, /"text" is required/);
  const crash = await handleMessage({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "boom", arguments: { text: "x" } } }, opts);
  assert.equal(crash.result.isError, true);
  assert.doesNotMatch(crash.result.content[0].text, /secret internal detail/);
  const unknown = await handleMessage({ jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "nope" } }, opts);
  assert.equal(unknown.error.code, -32602);
});

test("notifications get no reply; bad messages and unknown methods get errors", async () => {
  assert.equal(await handleMessage({ jsonrpc: "2.0", method: "notifications/initialized" }, opts), null);
  assert.equal(await handlePayload([{ jsonrpc: "2.0", method: "notifications/initialized" }], opts), undefined);
  assert.equal((await handleMessage({ id: 1, method: "ping" }, opts)).error.code, -32600);
  assert.equal((await handleMessage({ jsonrpc: "2.0", id: 1, method: "nope" }, opts)).error.code, -32601);
  const batch = await handlePayload([{ jsonrpc: "2.0", id: 1, method: "ping" }, { jsonrpc: "2.0", method: "notifications/x" }], opts);
  assert.deepEqual(batch, [{ jsonrpc: "2.0", id: 1, result: {} }]);
});

test("argument readers validate types, ranges and enums", () => {
  assert.equal(num({ a: "1,250" }, "a"), 1250);
  assert.equal(num({}, "a", { fallback: 3 }), 3);
  assert.throws(() => num({ a: "x" }, "a"), ToolInputError);
  assert.throws(() => num({ a: 0 }, "a", { min: 1 }), /at least 1/);
  assert.throws(() => num({ a: 1.5 }, "a", { integer: true }), /whole number/);
  assert.throws(() => num({}, "a", { required: true }), /required/);
  assert.equal(oneOf({}, "m", ["x", "y"], "y"), "y");
  assert.throws(() => oneOf({ m: "z" }, "m", ["x", "y"]), /one of: x, y/);
  assert.deepEqual(list({ l: "a, b\nc" }, "l"), ["a", "b", "c"]);
  assert.throws(() => str({ s: 5 }, "s"), /must be text/);
});
