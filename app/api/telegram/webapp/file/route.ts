// "Save" from the Mini App: inside Telegram a web page cannot download files, so the Mini App uploads the file a tool
// made (PNG, PDF, CSV, …) here and the bot sends it to the user's own chat with the bot, where they can save or
// forward it. Only calls with valid Mini App init data are accepted, the file goes only to the person who made it,
// and nothing is stored: it is passed straight to Telegram.
import { callTelegram } from "@/lib/telegram/api";
import { escapeHtml as h } from "@/lib/telegram/core";
import { verifyInitData } from "@/lib/telegram/webapp";
import { BASE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Vercel functions accept request bodies up to about 4.5 MB; stay under it. */
const MAX_FILE_BYTES = 4 * 1024 * 1024;

/** Letters, digits, dot, dash, underscore and spaces only, so the name is safe everywhere. */
function safeName(name: string): string {
  const clean = name.normalize("NFC").replace(/[^\p{L}\p{N}._\- ]+/gu, "_").replace(/^[._]+/, "").slice(0, 120).trim();
  return clean || "123toolbox-file";
}

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const initData = form?.get("initData");
  const user = verifyInitData(typeof initData === "string" ? initData : "", process.env.TELEGRAM_BOT_TOKEN ?? "");
  if (!user) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const file = form?.get("file");
  if (!(file instanceof Blob) || file.size === 0) return Response.json({ ok: false, error: "empty" }, { status: 400 });
  if (file.size > MAX_FILE_BYTES) return Response.json({ ok: false, error: "too_large" }, { status: 413 });
  const rawName = form?.get("filename");
  const name = safeName(typeof rawName === "string" ? rawName : "file");
  const rawPath = form?.get("path");
  // Only links back to this site.
  const path = typeof rawPath === "string" && /^\/[\w\-/]*$/.test(rawPath) ? rawPath : "/";
  const rawTitle = form?.get("title");
  const title = typeof rawTitle === "string" && rawTitle.trim() ? rawTitle.trim().slice(0, 80) : "123 Toolbox";

  const out = new FormData();
  out.set("chat_id", String(user.id));
  // Sent as a document so images keep full quality (Telegram re-compresses photos).
  out.set("document", file, name);
  out.set("caption", `📎 <b>${h(name)}</b>\n<i>From ${h(title)} · 123 Toolbox</i>`);
  out.set("parse_mode", "HTML");
  out.set("reply_markup", JSON.stringify({ inline_keyboard: [[{ text: `🧰 Open ${title}`.slice(0, 60), web_app: { url: `${BASE_URL}${path}` } }]] }));
  try {
    await callTelegram("sendDocument", out);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("telegram webapp file:", error);
    return Response.json({ ok: false, error: "telegram" }, { status: 502 });
  }
}
