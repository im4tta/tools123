// Mini App endpoint: turns a tool's result into a message the user can send to any chat. Same job as the site's
// app/api/telegram/webapp/route.ts; the platform has already checked the init data, so ctx.initData.user is real.
// The Mini App calls it with Telegram.WebApp.Serverless.call('shareResult', { title, text, path }, cb) and passes the
// returned id to Telegram.WebApp.shareMessage(id). Nothing is stored.
import { api, EndpointError } from "sdk";
import { attr, clip, escapeHtml as h } from "../lib/rich.js";

const SITE = "https://123tool.app";

function result(title, text, url, rich) {
  const body = clip(text, 3500);
  return {
    type: "article",
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`,
    title: clip(title, 64),
    description: clip(text.replace(/\s+/g, " "), 120),
    input_message_content: rich
      ? { rich_message: { html: `<h2>🧰 ${h(title)}</h2><pre>${h(body)}</pre><footer>Made with <a href="${attr(url)}">123 Toolbox</a> · ធ្វើដោយ 123 Toolbox</footer>` } }
      : { message_text: `🧰 <b>${h(title)}</b>\n<pre>${h(body)}</pre>\n<i>Made with 123 Toolbox · ធ្វើដោយ 123 Toolbox</i>`, parse_mode: "HTML", link_preview_options: { is_disabled: true } },
    reply_markup: { inline_keyboard: [[{ text: clip(`🧰 Open ${title}`, 60), url }]] },
  };
}

export default async function shareResult(input, ctx) {
  const text = typeof input?.text === "string" ? input.text.trim() : "";
  if (!text) throw new EndpointError("Nothing to share", { code: "EMPTY" });
  const title = typeof input?.title === "string" && input.title.trim() ? input.title.trim() : "123 Toolbox";
  // Only links back to the site.
  const path = typeof input?.path === "string" && /^\/[\w\-/]*$/.test(input.path) ? input.path : "/";
  const save = (rich) =>
    api.savePreparedInlineMessage({
      user_id: ctx.initData.user.id,
      result: result(title, text, `${SITE}${path}`, rich),
      allow_user_chats: true,
      allow_bot_chats: true,
      allow_group_chats: true,
      allow_channel_chats: true,
    });
  // Rich Message first; plain text if Telegram refuses it.
  const prepared = await save(true).catch(() => save(false));
  return { id: prepared.id };
}
