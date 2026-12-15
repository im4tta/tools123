// MCP (Model Context Protocol) server over Streamable HTTP, stateless: every POST carries one JSON-RPC message (or a
// batch) and gets a plain JSON reply, so no session or event stream is kept. Connect a client to `${BASE_URL}/api/mcp`.
// Spec: https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http
// The tools are read-only and stateless (lib/mcp/tools.ts); nothing a client sends is stored.
import { handlePayload, SUPPORTED_PROTOCOL_VERSIONS, type ServerOptions } from "@/lib/mcp/protocol";
import { MCP_SERVER_INFO, MCP_TOOLS } from "@/lib/mcp/tools";
import { toolUrl } from "@/lib/site";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 1_000_000;

const SERVER: ServerOptions = { ...MCP_SERVER_INFO, tools: MCP_TOOLS, toolUrl };

// Any origin may call it: there are no credentials or cookies, and every tool is read-only.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
  "Access-Control-Max-Age": "86400",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

const rpcError = (status: number, code: number, message: string) => json({ jsonrpc: "2.0", id: null, error: { code, message } }, status);

export async function POST(request: Request) {
  const version = request.headers.get("mcp-protocol-version");
  if (version && !(SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(version)) {
    return rpcError(400, -32600, `Unsupported MCP-Protocol-Version: ${version}. Supported: ${SUPPORTED_PROTOCOL_VERSIONS.join(", ")}`);
  }
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BODY_BYTES) return rpcError(413, -32600, "Request too large");
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return rpcError(413, -32600, "Request too large");
  let payload: unknown;
  try {
    payload = JSON.parse(text);
  } catch {
    return rpcError(400, -32700, "Parse error");
  }
  const reply = await handlePayload(payload, SERVER);
  // Only notifications or responses were sent: acknowledge with 202 and no body.
  if (reply === undefined) return new Response(null, { status: 202, headers: CORS });
  return json(reply);
}

/** No server-to-client event stream is offered (stateless server). */
export function GET() {
  return new Response("This MCP endpoint takes JSON-RPC over POST (Streamable HTTP, stateless). No event stream is offered.", {
    status: 405,
    headers: { ...CORS, Allow: "POST, OPTIONS", "Content-Type": "text/plain; charset=utf-8" },
  });
}

/** There are no sessions to end. */
export function DELETE() {
  return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}
