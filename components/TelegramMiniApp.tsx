"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { toast } from "@/lib/toast";

/**
 * Makes the site feel native when it is opened as the bot's Mini App ("📱 Open app" in Telegram), and does nothing in
 * a normal browser. Inside Telegram it:
 * - loads Telegram's Mini App script (https://core.telegram.org/bots/webapps) and tells Telegram the app is ready;
 * - matches Telegram's header, background and bottom bar to the site's theme;
 * - shows Telegram's own Back button on every page except Home;
 * - on a tool page, once the tool shows a result, shows Telegram's bottom button "Send result to chat", which shares
 *   the result as a message to any chat the user picks (server: app/api/telegram/webapp/route.ts, or the Telegram
 *   Serverless endpoint when NEXT_PUBLIC_TELEGRAM_SERVERLESS is "1");
 * - catches file downloads (a Telegram web view cannot save files) and has the bot send the file to the user's chat
 *   instead (server: app/api/telegram/webapp/file/route.ts). This covers every tool, because they all save through an
 *   <a download> link, whether made by lib/download.ts or by the tool itself.
 */

interface BottomButton {
  setParams(params: { text?: string; is_visible?: boolean; is_active?: boolean; has_shine_effect?: boolean }): void;
  onClick(cb: () => void): void;
  offClick(cb: () => void): void;
  showProgress(leaveActive?: boolean): void;
  hideProgress(): void;
}

interface TelegramWebApp {
  initData: string;
  version: string;
  ready(): void;
  expand(): void;
  isVersionAtLeast(version: string): boolean;
  setHeaderColor(color: string): void;
  setBackgroundColor(color: string): void;
  setBottomBarColor?(color: string): void;
  disableVerticalSwipes?(): void;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  MainButton: BottomButton;
  HapticFeedback?: { notificationOccurred(type: "error" | "success" | "warning"): void };
  shareMessage?(id: string, callback?: (sent: boolean) => void): void;
  Serverless?: { call(name: string, input: object, callback: (err: { type: string; message?: string } | null, result?: unknown) => void): void };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
    TelegramWebviewProxy?: unknown;
  }
}

const SCRIPT_SRC = "https://telegram.org/js/telegram-web-app.js";
/** Keep in step with app/api/telegram/webapp/file/route.ts (Vercel's request body limit is about 4.5 MB). */
const MAX_FILE_BYTES = 4 * 1024 * 1024;
const SESSION_KEY = "toolbox123:telegram-mini-app";

/** True when this page was opened by Telegram as a Mini App (Telegram adds tgWebApp* to the first URL's hash). */
function launchedInTelegram(): boolean {
  try {
    if (/tgWebApp(Data|Platform|Version)=/.test(window.location.hash)) {
      sessionStorage.setItem(SESSION_KEY, "1");
      return true;
    }
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return /tgWebApp(Data|Platform|Version)=/.test(window.location.hash);
  }
}

function loadScript(): Promise<TelegramWebApp | null> {
  if (window.Telegram?.WebApp) return Promise.resolve(window.Telegram.WebApp);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(window.Telegram?.WebApp ?? null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

/** The site's background colour as #rrggbb, for Telegram's header and bars. */
function groundColor(): string | null {
  const value = getComputedStyle(document.body).backgroundColor;
  const m = value.match(/\d+(\.\d+)?/g);
  if (!m || m.length < 3) return null;
  return `#${m.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, "0")).join("")}`;
}

/** The first filled tool result on the page (the shared Output panel marks itself with data-tool-output). */
function currentResult(): string {
  const panel = document.querySelector('#tool-workspace [data-tool-output="filled"] pre');
  return panel?.textContent?.trim() ?? "";
}

/** Asks the server for a prepared message, via Telegram Serverless or the site's own route. */
function prepareShare(app: TelegramWebApp, input: { title: string; text: string; path: string }): Promise<string> {
  if (process.env.NEXT_PUBLIC_TELEGRAM_SERVERLESS === "1" && app.Serverless) {
    const serverless = app.Serverless;
    return new Promise((resolve, reject) =>
      serverless.call("shareResult", input, (err, result) => {
        const id = (result as { id?: string } | undefined)?.id;
        if (err || !id) reject(new Error(err?.message ?? "no id"));
        else resolve(id);
      }),
    );
  }
  return fetch("/api/telegram/webapp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ initData: app.initData, ...input }),
  })
    .then((res) => res.json() as Promise<{ ok?: boolean; id?: string }>)
    .then((data) => {
      if (!data.ok || !data.id) throw new Error("share failed");
      return data.id;
    });
}

/** Uploads a file a tool made; the bot sends it to the user's chat. */
async function sendFileToChat(app: TelegramWebApp, blob: Blob, filename: string): Promise<"ok" | "too_large" | "failed"> {
  if (blob.size > MAX_FILE_BYTES) return "too_large";
  const form = new FormData();
  form.set("initData", app.initData);
  form.set("file", blob, filename);
  form.set("filename", filename);
  form.set("path", window.location.pathname);
  form.set("title", document.title.split(/\s[|·—–-]\s/)[0].trim() || "123 Toolbox");
  try {
    const res = await fetch("/api/telegram/webapp/file", { method: "POST", body: form });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (data.ok) return "ok";
    return data.error === "too_large" ? "too_large" : "failed";
  } catch {
    return "failed";
  }
}

export function TelegramMiniApp() {
  const { text: t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [app, setApp] = useState<TelegramWebApp | null>(null);
  const [hasResult, setHasResult] = useState(false);

  // Start-up: only inside Telegram.
  useEffect(() => {
    if (!launchedInTelegram()) return;
    let cancelled = false;
    loadScript().then((webApp) => {
      if (cancelled || !webApp?.initData) return;
      webApp.ready();
      webApp.expand();
      // Scrolling a long tool page should scroll it, not pull the Mini App closed.
      if (webApp.isVersionAtLeast("7.7")) webApp.disableVerticalSwipes?.();
      document.documentElement.dataset.telegram = "1";
      setApp(webApp);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Telegram's header and bars follow the site's theme (light, dark or accent changes).
  useEffect(() => {
    if (!app) return;
    const paint = () => {
      const color = groundColor();
      if (!color) return;
      app.setHeaderColor(color);
      app.setBackgroundColor(color);
      if (app.isVersionAtLeast("7.10")) app.setBottomBarColor?.(color);
    };
    paint();
    const observer = new MutationObserver(paint);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "data-accent", "style"] });
    return () => observer.disconnect();
  }, [app]);

  // Telegram's Back button: everywhere except Home.
  useEffect(() => {
    if (!app) return;
    const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
    if (pathname === "/") app.BackButton.hide();
    else app.BackButton.show();
    app.BackButton.onClick(back);
    return () => app.BackButton.offClick(back);
  }, [app, pathname, router]);

  // Watch the tool page for a result.
  useEffect(() => {
    if (!app) return;
    const check = () => setHasResult(Boolean(currentResult()));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["data-tool-output"] });
    return () => observer.disconnect();
  }, [app, pathname]);

  // Downloads: a Telegram web view cannot save files, so any <a download> a tool clicks (in the page or detached, as
  // most tools create them) is sent to the user's Telegram chat by the bot instead.
  useEffect(() => {
    if (!app) return;
    const handle = (anchor: HTMLAnchorElement): boolean => {
      const href = anchor.getAttribute("href") ?? "";
      if (!anchor.hasAttribute("download") || !/^(blob:|data:)/.test(href)) return false;
      const filename = anchor.getAttribute("download") || "123toolbox-file";
      toast(t("Sending the file to your Telegram chat…", "កំពុងផ្ញើឯកសារទៅការជជែក Telegram របស់អ្នក…"), "info");
      void fetch(href)
        .then((res) => res.blob())
        .then((blob) => sendFileToChat(app, blob, filename))
        .catch(() => "failed" as const)
        .then((outcome) => {
          if (outcome === "ok") {
            app.HapticFeedback?.notificationOccurred("success");
            toast(t("Sent! Open your chat with the bot to save it.", "បានផ្ញើ! បើកការជជែកជាមួយបូត ដើម្បីរក្សាទុក។"), "success");
          } else {
            app.HapticFeedback?.notificationOccurred("error");
            toast(
              outcome === "too_large"
                ? t("This file is over 4 MB, too big to send through the bot. Open the tool in your browser to save it.", "ឯកសារនេះធំជាង ៤ MB មិនអាចផ្ញើតាមបូតបានទេ។ សូមបើកឧបករណ៍ក្នុងកម្មវិធីរុករក ដើម្បីរក្សាទុក។")
                : t("Could not send the file. Please try again.", "មិនអាចផ្ញើឯកសារបានទេ។ សូមព្យាយាមម្តងទៀត។"),
              "error",
            );
          }
        });
      return true;
    };
    // Links in the page.
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (anchor && handle(anchor)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    document.addEventListener("click", onClick, true);
    // Links created in code and clicked without being added to the page.
    const originalClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function patchedClick(this: HTMLAnchorElement) {
      if (!this.isConnected && handle(this)) return;
      originalClick.call(this);
    };
    return () => {
      document.removeEventListener("click", onClick, true);
      HTMLAnchorElement.prototype.click = originalClick;
    };
  }, [app, t]);

  // Telegram's bottom button: "Send result to chat".
  useEffect(() => {
    if (!app) return;
    const canShare = hasResult && typeof app.shareMessage === "function" && app.isVersionAtLeast("8.0");
    const button = app.MainButton;
    if (!canShare) {
      button.setParams({ is_visible: false });
      return;
    }
    const onClick = async () => {
      const text = currentResult();
      if (!text) return;
      const title = document.title.split(/\s[|·—–-]\s/)[0].trim() || "123 Toolbox";
      button.showProgress();
      try {
        const id = await prepareShare(app, { title, text, path: window.location.pathname });
        app.shareMessage?.(id, (sent) => {
          if (sent) app.HapticFeedback?.notificationOccurred("success");
        });
      } catch {
        app.HapticFeedback?.notificationOccurred("error");
        toast(t("Could not prepare the message. Please try again.", "មិនអាចរៀបចំសារបានទេ។ សូមព្យាយាមម្តងទៀត។"), "error");
      } finally {
        button.hideProgress();
      }
    };
    button.setParams({ text: t("Send result to chat", "ផ្ញើលទ្ធផលទៅការជជែក"), is_visible: true, is_active: true });
    button.onClick(onClick);
    return () => {
      button.offClick(onClick);
      button.setParams({ is_visible: false });
    };
  }, [app, hasResult, t]);

  return null;
}
