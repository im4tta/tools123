import { BASE_URL, toolUrl } from "@/lib/site";
import { CATEGORY_META, TOOLS } from "@/lib/tools";
import { MCP_TOOLS } from "@/lib/mcp/tools";

// The content is derived only from the build-time tool registry, so serve it as
// a static file from the CDN rather than regenerating it on every request.
export const dynamic = "force-static";

export function GET() {
  const lines: string[] = [];
  lines.push("# 123 Toolbox");
  lines.push("");
  lines.push(
    "> Free browser-based tools for PDF, images, developers, designers, Khmer language, and everyday work. Everything runs locally in the browser."
  );
  lines.push("");
  lines.push(`Primary site: ${BASE_URL}`);
  lines.push("Languages: English (en), Khmer (km)");
  lines.push("");
  lines.push("## MCP server (machine-callable tools)");
  lines.push("");
  lines.push(`Model Context Protocol server over Streamable HTTP (stateless, no API key): ${BASE_URL}/api/mcp`);
  lines.push("For stdio-only clients, `node mcp/server.mjs` in the repository forwards to that endpoint. Tools:");
  for (const tool of MCP_TOOLS) {
    lines.push(`- ${tool.name} — ${tool.title}${tool.live ? " (live official data)" : ""}`);
  }
  lines.push("");
  lines.push("## Tools");
  lines.push("");
  for (const tool of TOOLS) {
    const cat = CATEGORY_META[tool.category];
    const keywords = tool.keywords.slice(0, 6).join(", ");
    lines.push(`- [${tool.title}](${toolUrl(tool.id)}): Free ${tool.title.toLowerCase()} tool (${cat.label})${tool.khmerTitle ? ` — ${tool.khmerTitle}` : ""}. Inputs/outputs: ${keywords || "text"}.`);
  }
  lines.push("");
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
