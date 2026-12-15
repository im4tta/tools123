// MCP (Model Context Protocol) JSON-RPC core for the 123 Toolbox tool server: argument checks and the request
// dispatcher shared by the Streamable HTTP endpoint (app/api/mcp/route.ts). Transport-free and alias-free, so
// tests/mcp-protocol.test.mjs can load it with plain Node. Spec: https://modelcontextprotocol.io/specification

export const SUPPORTED_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"] as const;
export const LATEST_PROTOCOL_VERSION = SUPPORTED_PROTOCOL_VERSIONS[0];

export type JsonSchema = Record<string, unknown>;
export type ToolArgs = Record<string, unknown>;

export interface McpToolDef {
  /** snake_case name the client calls. */
  name: string;
  /** Short human title (English); `titleKm` is the Khmer one. */
  title: string;
  titleKm: string;
  description: string;
  inputSchema: JsonSchema;
  /** Id of the matching full tool on the site (lib/tools.tsx), when there is one. */
  siteTool?: string;
  /** Data source or third-party credit, shown in the description so assistants can cite it. */
  credits?: string;
  /** Calls a network service (official MEF open data) instead of computing locally. */
  live?: boolean;
  run: (args: ToolArgs) => unknown;
}

/** An error the caller can fix: returned to the model as an `isError` tool result, never as a protocol error. */
export class ToolInputError extends Error {
  constructor(en: string, km: string) {
    super(`${en} · ${km}`);
    this.name = "ToolInputError";
  }
}

/* ------------------------------------------------------------------ argument readers */

const missing = (key: string) => new ToolInputError(`"${key}" is required.`, `ត្រូវការ "${key}"។`);

export function str(args: ToolArgs, key: string, opts: { required?: boolean; fallback?: string; max?: number } = {}): string {
  const v = args[key];
  if (v === undefined || v === null || v === "") {
    if (opts.required) throw missing(key);
    return opts.fallback ?? "";
  }
  if (typeof v !== "string") throw new ToolInputError(`"${key}" must be text.`, `"${key}" ត្រូវតែជាអត្ថបទ។`);
  const max = opts.max ?? 200_000;
  if (v.length > max) throw new ToolInputError(`"${key}" is too long (max ${max} characters).`, `"${key}" វែងពេក (អតិបរមា ${max} តួអក្សរ)។`);
  return v;
}

export function num(args: ToolArgs, key: string, opts: { required?: boolean; fallback?: number; min?: number; max?: number; integer?: boolean } = {}): number {
  const v = args[key];
  if (v === undefined || v === null || v === "") {
    if (opts.required || opts.fallback === undefined) {
      if (opts.required) throw missing(key);
      return NaN;
    }
    return opts.fallback;
  }
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v.replace(/,/g, "")) : NaN;
  if (!Number.isFinite(n)) throw new ToolInputError(`"${key}" must be a number.`, `"${key}" ត្រូវតែជាលេខ។`);
  if (opts.integer && !Number.isInteger(n)) throw new ToolInputError(`"${key}" must be a whole number.`, `"${key}" ត្រូវតែជាចំនួនគត់។`);
  if (opts.min !== undefined && n < opts.min) throw new ToolInputError(`"${key}" must be at least ${opts.min}.`, `"${key}" ត្រូវតែយ៉ាងតិច ${opts.min}។`);
  if (opts.max !== undefined && n > opts.max) throw new ToolInputError(`"${key}" must be at most ${opts.max}.`, `"${key}" ត្រូវតែមិនលើស ${opts.max}។`);
  return n;
}

export function optNum(args: ToolArgs, key: string, opts: { min?: number; max?: number; integer?: boolean } = {}): number | undefined {
  const v = args[key];
  return v === undefined || v === null || v === "" ? undefined : num(args, key, opts);
}

export function bool(args: ToolArgs, key: string, fallback = false): boolean {
  const v = args[key];
  if (v === undefined || v === null) return fallback;
  if (typeof v === "boolean") return v;
  if (v === "true" || v === "false") return v === "true";
  throw new ToolInputError(`"${key}" must be true or false.`, `"${key}" ត្រូវតែជា true ឬ false។`);
}

export function oneOf<T extends string>(args: ToolArgs, key: string, values: readonly T[], fallback?: T): T {
  const v = args[key];
  if (v === undefined || v === null || v === "") {
    if (fallback === undefined) throw missing(key);
    return fallback;
  }
  if (typeof v !== "string" || !(values as readonly string[]).includes(v)) {
    throw new ToolInputError(`"${key}" must be one of: ${values.join(", ")}.`, `"${key}" ត្រូវតែជាមួយក្នុងចំណោម: ${values.join(", ")}។`);
  }
  return v as T;
}

export function list(args: ToolArgs, key: string, opts: { required?: boolean; max?: number } = {}): string[] {
  const v = args[key];
  if (v === undefined || v === null || v === "") {
    if (opts.required) throw missing(key);
    return [];
  }
  const items = Array.isArray(v) ? v.map((x) => String(x)) : typeof v === "string" ? v.split(/[\n,]+/) : null;
  if (!items) throw new ToolInputError(`"${key}" must be a list.`, `"${key}" ត្រូវតែជាបញ្ជី។`);
  const clean = items.map((s) => s.trim()).filter(Boolean);
  if (opts.max !== undefined && clean.length > opts.max) throw new ToolInputError(`"${key}" has too many items (max ${opts.max}).`, `"${key}" មានធាតុច្រើនពេក (អតិបរមា ${opts.max})។`);
  return clean;
}

export function numList(args: ToolArgs, key: string, opts: { required?: boolean; max?: number } = {}): number[] {
  const v = args[key];
  const raw = Array.isArray(v) ? v : list(args, key, opts);
  if (opts.required && raw.length === 0) throw missing(key);
  if (opts.max !== undefined && raw.length > opts.max) throw new ToolInputError(`"${key}" has too many items (max ${opts.max}).`, `"${key}" មានធាតុច្រើនពេក (អតិបរមា ${opts.max})។`);
  return raw.map((x) => {
    const n = typeof x === "number" ? x : Number(String(x).replace(/,/g, ""));
    if (!Number.isFinite(n)) throw new ToolInputError(`"${key}" must contain only numbers.`, `"${key}" ត្រូវតែមានតែលេខ។`);
    return n;
  });
}

/* ------------------------------------------------------------------ JSON-RPC dispatch */

export interface JsonRpcMessage {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
}

export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string };
}

export interface ServerOptions {
  name: string;
  version: string;
  title: string;
  instructions: string;
  tools: readonly McpToolDef[];
  /** Full-tool URL for a site tool id, appended to each description. */
  toolUrl?: (id: string) => string;
}

export function negotiateVersion(requested: unknown): string {
  return typeof requested === "string" && (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested) ? requested : LATEST_PROTOCOL_VERSION;
}

export function describeTool(tool: McpToolDef, toolUrl?: (id: string) => string): string {
  const parts = [tool.description];
  if (tool.credits) parts.push(`Source & credits: ${tool.credits}`);
  if (tool.siteTool && toolUrl) parts.push(`Full tool: ${toolUrl(tool.siteTool)}`);
  return parts.join("\n");
}

export function listTools(opts: ServerOptions) {
  return opts.tools.map((t) => ({
    name: t.name,
    title: `${t.title} · ${t.titleKm}`,
    description: describeTool(t, opts.toolUrl),
    inputSchema: t.inputSchema,
    annotations: { title: t.title, readOnlyHint: true, destructiveHint: false, idempotentHint: !t.live, openWorldHint: Boolean(t.live) },
  }));
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Handles one JSON-RPC message. Returns null for notifications (no response is sent). */
export async function handleMessage(msg: unknown, opts: ServerOptions): Promise<JsonRpcResponse | null> {
  if (!isObject(msg) || msg.jsonrpc !== "2.0" || (typeof msg.method !== "string" && !("result" in msg) && !("error" in msg))) {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method } = msg as JsonRpcMessage;
  const params = isObject(msg.params) ? msg.params : {};
  const isNotification = id === undefined;
  // Responses from the client (we never send requests) and notifications need no answer.
  if (typeof method !== "string" || isNotification) return null;
  const ok = (result: unknown): JsonRpcResponse => ({ jsonrpc: "2.0", id: id ?? null, result });
  const fail = (code: number, message: string): JsonRpcResponse => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

  switch (method) {
    case "initialize":
      return ok({
        protocolVersion: negotiateVersion(params.protocolVersion),
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: opts.name, title: opts.title, version: opts.version },
        instructions: opts.instructions,
      });
    case "ping":
      return ok({});
    case "tools/list":
      return ok({ tools: listTools(opts) });
    case "tools/call": {
      const tool = opts.tools.find((t) => t.name === params.name);
      if (!tool) return fail(-32602, `Unknown tool: ${String(params.name)}`);
      const args = isObject(params.arguments) ? params.arguments : {};
      try {
        const output = await tool.run(args);
        const text = typeof output === "string" ? output : JSON.stringify(output, null, 2);
        return ok({ content: [{ type: "text", text }], ...(isObject(output) ? { structuredContent: output } : {}), isError: false });
      } catch (err) {
        // Input mistakes are shown as they are; anything else gets a generic message (no stack traces or internals).
        const text = err instanceof ToolInputError ? err.message : "The tool could not finish this request. Please check the input and try again. · ឧបករណ៍មិនអាចបញ្ចប់សំណើនេះបានទេ។ សូមពិនិត្យទិន្នន័យ ហើយព្យាយាមម្តងទៀត។";
        return ok({ content: [{ type: "text", text }], isError: true });
      }
    }
    case "resources/list":
      return ok({ resources: [] });
    case "prompts/list":
      return ok({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
}

/** Handles a single message or a batch; returns undefined when nothing needs to be sent back. */
export async function handlePayload(payload: unknown, opts: ServerOptions): Promise<JsonRpcResponse | JsonRpcResponse[] | undefined> {
  if (Array.isArray(payload)) {
    if (payload.length === 0) return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
    const out = (await Promise.all(payload.map((m) => handleMessage(m, opts)))).filter((r): r is JsonRpcResponse => r !== null);
    return out.length ? out : undefined;
  }
  return (await handleMessage(payload, opts)) ?? undefined;
}
