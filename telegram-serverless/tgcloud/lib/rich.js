// Small Rich Message helpers, mirroring lib/telegram/core.ts in the site (Serverless modules cannot import it).

/** Telegram HTML needs only these escaped in text. */
export function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Text for an HTML attribute value. */
export function attr(text) {
  return escapeHtml(text).replace(/"/g, "&quot;");
}

export function clip(text, n) {
  return text.length > n ? `${text.slice(0, n - 1)}…` : text;
}
