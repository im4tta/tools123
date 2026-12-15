// stdio bridge to the 123 Toolbox MCP server.
//
// The tools live in one place: the Streamable HTTP endpoint at /api/mcp (app/api/mcp/route.ts, tools in
// lib/mcp/tools.ts). Clients that can connect to a URL should use that directly. This script is for clients that
// can only launch a local command: it forwards each JSON-RPC message from stdin to the endpoint and writes the
// reply to stdout. No dependencies; needs Node 18+ and a network connection.
//
// Usage:
//   node mcp/server.mjs                                   # uses https://123tool.app/api/mcp
//   TOOLBOX_MCP_URL=http://localhost:3000/api/mcp node mcp/server.mjs   # a local `npm run dev`

import { createInterface } from "node:readline";

const ENDPOINT = process.env.TOOLBOX_MCP_URL || "https://123tool.app/api/mcp";
const TIMEOUT_MS = 30_000;

let protocolVersion = null;

const write = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");

async function forward(line) {
  let msg;
  try {
    msg = JSON.parse(line);
  } catch {
    write({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }
  const expectsReply = Array.isArray(msg) || (msg && msg.id !== undefined && typeof msg.method === "string");
  try {
    const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
    if (protocolVersion) headers["MCP-Protocol-Version"] = protocolVersion;
    const res = await fetch(ENDPOINT, { method: "POST", headers, body: line, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.status === 202) return;
    const reply = await res.json();
    if (!Array.isArray(reply) && msg?.method === "initialize" && reply?.result?.protocolVersion) protocolVersion = reply.result.protocolVersion;
    write(reply);
  } catch (err) {
    process.stderr.write(`[123-toolbox] ${ENDPOINT}: ${err instanceof Error ? err.message : String(err)}\n`);
    if (!expectsReply) return;
    const ids = Array.isArray(msg) ? msg.filter((m) => m && m.id !== undefined).map((m) => m.id) : [msg.id];
    for (const id of ids) write({ jsonrpc: "2.0", id, error: { code: -32603, message: `Could not reach the 123 Toolbox MCP endpoint (${ENDPOINT}).` } });
  }
}

// Forward one message at a time so replies keep their order.
let queue = Promise.resolve();
const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (trimmed) queue = queue.then(() => forward(trimmed));
});
rl.on("close", () => queue.then(() => process.exit(0)));
