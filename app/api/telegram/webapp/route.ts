// Server side of the Mini App ("📱 Open app" inside Telegram). Today it has one job: turn a tool's result into a
// message the user can send to any chat (Bot API savePreparedInlineMessage; the Mini App then calls
// Telegram.WebApp.shareMessage with the returned id). Only calls with valid Mini App init data are answered, and
// nothing is stored: the prepared message lives on Telegram's side for the user who asked for it.
// The same endpoint exists for Telegram Serverless in telegram-serverless/tgcloud/endpoints/shareResult.js.
import { randomBytes } from "node:crypto";
import { callTelegram } from "@/lib/telegram/api";
import { attr, escapeHtml as h, footer, heading, rich } from "@/lib/telegram/core";
import { verifyInitData } from "@/lib/telegram/webapp";
import { BASE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function result(title: string, text: string, url: string, richMode: boolean) {
  const body = clip(text, 3500);
  return {
    type: "article",
    id: randomBytes(12).toString("hex"),
    title: clip(title, 64),
    description: clip(text.replace(/\s+/g, " "), 120),
    input_message_content: richMode
      ? { rich_message: { html: rich(heading(`🧰 ${h(title)}`), `<pre>${h(body)}</pre>`, footer(`Made with <a href="${attr(url)}">123 Toolbox</a> · ធ្វើដោយ 123 Toolbox`)) } }
      : { message_text: `🧰 <b>${h(title)}</b>\n<pre>${h(body)}</pre>\n<i>Made with 123 Toolbox · ធ្វើដោយ 123 Toolbox</i>`, parse_mode: "HTML", link_preview_options: { is_disabled: true } },
    reply_markup: { inline_keyboard: [[{ text: clip(`🧰 Open ${title}`, 60), url }]] },
  };
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { initData?: unknown; title?: unknown; text?: unknown; path?: unknown } | null;
  const user = verifyInitData(typeof body?.initData === "string" ? body.initData : "", process.env.TELEGRAM_BOT_TOKEN ?? "");
  if (!user) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const title = typeof body?.title === "string" && body.title.trim() ? body.title.trim() : "123 Toolbox";
  // Only links back to this site: the button under the shared message must not point anywhere else.
  const path = typeof body?.path === "string" && /^\/[\w\-/]*$/.test(body.path) ? body.path : "/";
  if (!text) return Response.json({ ok: false, error: "empty" }, { status: 400 });
  const url = `${BASE_URL}${path}`;
  const save = (richMode: boolean) =>
    callTelegram<{ id: string }>("savePreparedInlineMessage", {
      user_id: user.id,
      result: result(title, text, url, richMode),
      allow_user_chats: true,
      allow_bot_chats: true,
      allow_group_chats: true,
      allow_channel_chats: true,
    });
  try {
    const prepared = await save(process.env.TELEGRAM_RICH_MESSAGES !== "off").catch((error: Error) => {
      console.warn("telegram savePreparedInlineMessage: rich message refused, sent plain text instead:", error.message);
      return save(false);
    });
    return Response.json({ ok: true, id: prepared.id });
  } catch (error) {
    console.error("telegram webapp share:", error);
    return Response.json({ ok: false, error: "telegram" }, { status: 502 });
  }
}
