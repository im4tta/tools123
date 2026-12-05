// Checks the init data a Telegram Mini App sends, so a server route can trust who is calling
// (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app). Telegram's Serverless endpoints
// get this check from the platform; the site's own routes on Vercel do it here. No path aliases, so tests can load it.
import { createHmac, timingSafeEqual } from "node:crypto";

export interface MiniAppUser {
  id: number;
  first_name?: string;
  language_code?: string;
}

/**
 * Returns the Mini App user when `initData` (Telegram.WebApp.initData, a query string) carries a valid hash for this
 * bot token and is no older than `maxAgeSeconds`; otherwise null. Nothing is stored.
 */
export function verifyInitData(initData: string, botToken: string, maxAgeSeconds = 24 * 3600, now = Date.now()): MiniAppUser | null {
  if (!initData || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash") ?? "";
  if (!/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete("hash");
  const checkString = [...params.entries()]
    .map(([key, value]) => `${key}=${value}`)
    .sort()
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(checkString).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex"))) return null;
  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || now / 1000 - authDate > maxAgeSeconds) return null;
  try {
    const user = JSON.parse(params.get("user") ?? "null") as MiniAppUser | null;
    return user && Number.isInteger(user.id) ? user : null;
  } catch {
    return null;
  }
}
