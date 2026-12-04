// Thin client for the Telegram Bot API (https://core.telegram.org/bots/api). Server only: the bot token is read from
// TELEGRAM_BOT_TOKEN and never leaves the server.

export type InlineButton =
  | { text: string; callback_data: string }
  | { text: string; url: string }
  /** Opens the page inside Telegram as a Mini App. Private chats only; elsewhere use asUrlButtons(). */
  | { text: string; web_app: { url: string } }
  | { text: string; switch_inline_query: string }
  | { text: string; switch_inline_query_current_chat: string };

export type Keyboard = InlineButton[][];

/** Mini App buttons only work in private chats: turn them into ordinary links for groups, channels and inline mode. */
export function asUrlButtons(keyboard: Keyboard): Keyboard {
  return keyboard.map((row) => row.map((btn) => ("web_app" in btn ? { text: btn.text, url: btn.web_app.url } : btn)));
}

export interface OutMessage {
  /** Classic HTML text: the fallback, and what inline mode and older clients get. */
  text: string;
  /**
   * The same answer as a Rich Message (tables, headings, collapsible sections), sent with sendRichMessage. Optional;
   * if Telegram refuses it, `text` is sent instead, so a reply never fails because of rich formatting.
   */
  rich?: string;
  keyboard?: Keyboard;
  /** Ask the reader to type an answer; the placeholder shows in their input box. */
  forceReply?: string;
  /** Show Telegram's "share location" button with this label (private chats, phones). */
  requestLocation?: string;
}

function token(): string {
  const value = process.env.TELEGRAM_BOT_TOKEN;
  if (!value) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  return value;
}

export async function callTelegram<T = unknown>(method: string, body: Record<string, unknown> | FormData): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`https://api.telegram.org/bot${token()}/${method}`, {
    method: "POST",
    headers: isForm ? undefined : { "content-type": "application/json" },
    body: isForm ? body : JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  if (!data.ok) throw new Error(`Telegram ${method} failed: ${data.description ?? res.status}`);
  return data.result as T;
}

function markup(msg: OutMessage) {
  if (msg.requestLocation) {
    return { keyboard: [[{ text: msg.requestLocation, request_location: true }]], resize_keyboard: true, one_time_keyboard: true, input_field_placeholder: "📍" };
  }
  if (msg.forceReply) return { force_reply: true, input_field_placeholder: msg.forceReply.slice(0, 64) };
  return msg.keyboard ? { inline_keyboard: msg.keyboard } : undefined;
}

/** Questions (force reply, location request) stay plain: they are one line and must be answered in the input box. */
const wantsRich = (msg: OutMessage) => Boolean(msg.rich) && !msg.forceReply && !msg.requestLocation && process.env.TELEGRAM_RICH_MESSAGES !== "off";

function richFailed(method: string, error: Error) {
  // The plain-text version is sent instead; log why, so a formatting mistake shows up in the function logs.
  console.warn(`telegram ${method}: rich message refused, sent plain text instead:`, error.message);
}

export async function sendMessage(chatId: number | string, msg: OutMessage, replyTo?: number) {
  const reply = replyTo ? { reply_parameters: { message_id: replyTo, allow_sending_without_reply: true } } : {};
  if (wantsRich(msg)) {
    try {
      return await callTelegram("sendRichMessage", { chat_id: chatId, rich_message: { html: msg.rich }, reply_markup: markup(msg), ...reply });
    } catch (error) {
      richFailed("sendRichMessage", error as Error);
    }
  }
  return callTelegram("sendMessage", {
    chat_id: chatId,
    text: msg.text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: markup(msg),
    ...reply,
  });
}

const notModified = (error: Error) => /message is not modified/i.test(error.message);

export async function editMessage(chatId: number | string, messageId: number, msg: OutMessage) {
  const reply_markup = msg.keyboard ? { inline_keyboard: msg.keyboard } : undefined;
  if (wantsRich(msg)) {
    try {
      await callTelegram("editMessageText", { chat_id: chatId, message_id: messageId, rich_message: { html: msg.rich }, reply_markup });
      return;
    } catch (error) {
      if (notModified(error as Error)) return;
      richFailed("editMessageText", error as Error);
    }
  }
  return callTelegram("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text: msg.text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup,
  }).then(() => undefined, (error: Error) => {
    // Pressing the same button twice edits to identical text; Telegram reports that as an error. Ignore it.
    if (!notModified(error)) throw error;
  });
}

export function answerCallback(callbackId: string, text?: string) {
  return callTelegram("answerCallbackQuery", { callback_query_id: callbackId, ...(text ? { text } : {}) });
}

export function sendPhoto(chatId: number | string, png: Buffer, caption: string, keyboard?: Keyboard) {
  const form = new FormData();
  form.set("chat_id", String(chatId));
  form.set("caption", caption);
  form.set("parse_mode", "HTML");
  if (keyboard) form.set("reply_markup", JSON.stringify({ inline_keyboard: keyboard }));
  form.set("photo", new Blob([new Uint8Array(png)], { type: "image/png" }), "qr.png");
  return callTelegram("sendPhoto", form);
}
