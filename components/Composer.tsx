"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUp, AudioLines, Bookmark, FileText, Image as ImageIcon, Languages, Mic, Music, Plus, Shuffle, Square } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { routeIntent } from "@/lib/domain-router";
import { intentLabel, parseIntent } from "@/lib/intent-parser";
import { toast } from "@/lib/toast";
import { TOOLS } from "@/lib/tools";
import { exploreHref } from "@/lib/shelves";
import { toolHref } from "@/lib/toolRoutes";

/**
 * The app's one way in: a floating rounded input with a "+" menu, a mic for dictation and a round go button.
 * - "live" (Home): it is the page's search box; typing filters the tools below and a detected calculation shows as a
 *   card above the box. On phones it floats at the bottom, above the tab bar; on larger screens it sits in the page.
 * - "launcher" (other pages): tapping it opens the command palette; dictation and the "+" menu go to Home with ?q=.
 * Speech input uses the browser's own speech recognition where it exists (Chrome, Edge, Safari) and is hidden
 * elsewhere. Nothing is recorded or sent by this site.
 */

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
    TelegramWebviewProxy?: unknown;
  };
  // In-app browsers (Telegram, Android WebViews) expose the API but have no speech service behind it.
  if (w.TelegramWebviewProxy || /; wv\)/.test(navigator.userAgent)) return null;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/** Quick starts in the "+" menu: a search, or a place in the app. */
const PLUS_ITEMS = [
  { icon: FileText, en: "PDF and documents", km: "PDF និងឯកសារ", q: "pdf" },
  { icon: ImageIcon, en: "Photos and images", km: "រូបថត និងរូបភាព", q: "image" },
  { icon: Music, en: "Audio and video", km: "សំឡេង និងវីដេអូ", q: "audio" },
  { icon: Languages, en: "Khmer text", km: "អត្ថបទខ្មែរ", href: exploreHref({ shelf: "khmer" }) },
  { icon: Bookmark, en: "Your shelf", km: "ធ្នើរបស់អ្នក", href: "/shelf" },
  { icon: Shuffle, en: "Surprise me", km: "សាកឧបករណ៍ចៃដន្យ", surprise: true },
] as const;

type ComposerProps =
  | { mode: "live"; value: string; onChange: (value: string) => void; onSubmit: () => void; className?: string }
  | { mode: "launcher"; onOpen: () => void; className?: string };

export function Composer(props: ComposerProps) {
  const { mode: lang, text: t } = useLanguage();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const recRef = useRef<RecognitionLike | null>(null);
  const [plusOpen, setPlusOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const value = props.mode === "live" ? props.value : "";

  // Speech support is only known in the browser; checking after mount keeps server and client markup equal.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setCanListen(Boolean(recognitionCtor())), []);
  useEffect(() => () => recRef.current?.stop(), []);
  // Close the "+" menu on a tap outside it or on Escape.
  useEffect(() => {
    if (!plusOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setPlusOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setPlusOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [plusOpen]);

  const intent = useMemo(() => parseIntent(value), [value]);
  const route = useMemo(() => (value.trim() ? routeIntent(intent, value) : null), [intent, value]);
  const routeTool = route ? TOOLS.find((tool) => tool.id === route.toolId) : undefined;

  function setQuery(q: string) {
    if (props.mode === "live") {
      props.onChange(q);
      inputRef.current?.focus();
    } else router.push(`/?q=${encodeURIComponent(q)}`);
  }

  /** The round button: go when there is text; with an empty box it listens (or, without speech input, opens search). */
  function submit() {
    if (!value.trim() && canListen) return listen(true);
    if (props.mode === "launcher") return props.onOpen();
    if (!value.trim()) return inputRef.current?.focus();
    if (route) router.push(route.href);
    else props.onSubmit();
  }

  /** Dictation (mic) fills the box; asking by voice (round button) also opens the best match when one is found. */
  function listen(ask = false) {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang === "km" ? "km-KH" : "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let heard = "";
    rec.onresult = (event) => {
      heard = Array.from(event.results).map((r) => r[0]?.transcript ?? "").join(" ").trim();
      if (props.mode === "live") props.onChange(heard);
    };
    // Some browsers accept start() but never begin; give up after a few seconds and say so.
    let started = false;
    const watchdog = window.setTimeout(() => {
      if (started || recRef.current !== rec) return;
      rec.onend = null;
      rec.abort();
      recRef.current = null;
      setListening(false);
      toast(speechError(""), "error");
    }, 6000);
    rec.onstart = () => {
      started = true;
    };
    rec.onend = () => {
      window.clearTimeout(watchdog);
      setListening(false);
      recRef.current = null;
      if (!heard) return;
      const match = ask ? routeIntent(parseIntent(heard), heard) : null;
      if (match) router.push(match.href);
      else if (props.mode === "launcher") router.push(`/?q=${encodeURIComponent(heard)}`);
    };
    rec.onerror = (event) => {
      window.clearTimeout(watchdog);
      setListening(false);
      if (event.error !== "aborted") toast(speechError(event.error), "error");
    };
    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      window.clearTimeout(watchdog);
      setListening(false);
      recRef.current = null;
      toast(speechError(""), "error");
    }
  }

  /** Says why voice input stopped, using the browser's SpeechRecognition error codes. */
  function speechError(code: string): string {
    switch (code) {
      case "not-allowed":
      case "service-not-allowed":
        return t(
          "Microphone access is blocked. Allow it for this site in your browser settings, then try again.",
          "ការចូលប្រើមីក្រូហ្វូនត្រូវបានរារាំង។ សូមអនុញ្ញាតសម្រាប់គេហទំព័រនេះក្នុងការកំណត់កម្មវិធីរុករក រួចព្យាយាមម្តងទៀត។",
        );
      case "no-speech":
        return t("Didn't hear anything. Tap the mic and speak.", "មិនបានឮអ្វីទេ។ ចុចមីក្រូហ្វូន ហើយនិយាយ។");
      case "audio-capture":
        return t("No microphone was found on this device.", "រកមិនឃើញមីក្រូហ្វូននៅលើឧបករណ៍នេះទេ។");
      case "network":
        return t(
          "Voice input needs your browser's online speech service, which couldn't be reached.",
          "ការបញ្ចូលដោយសំឡេងត្រូវការសេវានិយាយតាមអ៊ីនធឺណិតរបស់កម្មវិធីរុករក ដែលមិនអាចភ្ជាប់បាន។",
        );
      case "language-not-supported":
        return lang === "km"
          ? t(
              "This browser can't recognise Khmer speech. Try Chrome, or switch the app to English.",
              "កម្មវិធីរុករកនេះមិនអាចស្គាល់ការនិយាយភាសាខ្មែរបានទេ។ សូមសាក Chrome ឬប្តូរកម្មវិធីទៅភាសាអង់គ្លេស។",
            )
          : t("This browser can't recognise speech in this language.", "កម្មវិធីរុករកនេះមិនអាចស្គាល់ការនិយាយជាភាសានេះបានទេ។");
      default:
        return t("Voice input isn't working in this browser. Try Chrome or Safari.", "ការបញ្ចូលដោយសំឡេងមិនដំណើរការក្នុងកម្មវិធីរុករកនេះទេ។ សូមសាក Chrome ឬ Safari។");
    }
  }

  const placeholder = t("Search or calculate…", "ស្វែងរក ឬគណនា…");
  const hasText = value.trim() !== "";

  return (
    <div ref={rootRef} className={`composer ${props.className ?? ""}`} data-mode={props.mode}>
      {props.mode === "live" && route && routeTool && (
        <button type="button" onClick={() => router.push(route.href)} className="composer-card" aria-label={t(`Open ${routeTool.title}`, `បើក ${routeTool.khmerTitle ?? routeTool.title}`)}>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-[var(--ink)]">{intentLabel(intent)}</span>
            <span className="block truncate text-xs text-[var(--ink-dim)]">{t(routeTool.title, routeTool.khmerTitle ?? routeTool.title)}</span>
          </span>
          <ArrowRight size={16} aria-hidden className="shrink-0 text-[var(--ink-dim)]" />
        </button>
      )}

      {plusOpen && (
        <div className="composer-menu" role="menu" aria-label={t("Start with", "ចាប់ផ្តើមជាមួយ")}>
          {PLUS_ITEMS.map((item) => (
            <button
              key={item.en}
              type="button"
              role="menuitem"
              className="composer-menu-item"
              onClick={() => {
                setPlusOpen(false);
                if ("href" in item) router.push(item.href);
                else if ("surprise" in item) {
                  // Loaded on demand: the featured-tool list pulls in every tool description.
                  void import("@/lib/discovery").then(({ surpriseTool }) => router.push(toolHref(surpriseTool().id)));
                } else setQuery(item.q);
              }}
            >
              <item.icon size={17} aria-hidden />
              {t(item.en, item.km)}
            </button>
          ))}
        </div>
      )}

      <div className="composer-pill" data-focus-ring="within">
        <button type="button" className="composer-btn" aria-label={t("Start with…", "ចាប់ផ្តើមជាមួយ…")} aria-expanded={plusOpen} aria-haspopup="menu" onClick={() => setPlusOpen((open) => !open)}>
          <Plus size={20} aria-hidden className={`transition-transform ${plusOpen ? "rotate-45" : ""}`} />
        </button>

        {props.mode === "live" ? (
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => props.onChange(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && submit()}
            onFocus={() => setPlusOpen(false)}
            placeholder={listening ? t("Listening…", "កំពុងស្តាប់…") : placeholder}
            enterKeyHint="go"
            className="composer-input"
            aria-label={t("Search tools or calculate", "ស្វែងរកឧបករណ៍ ឬគណនា")}
          />
        ) : (
          <button type="button" onClick={props.onOpen} className="composer-input text-left text-[var(--ink-faint)]" aria-label={t("Search tools or calculate", "ស្វែងរកឧបករណ៍ ឬគណនា")}>
            <span className="block truncate">{listening ? t("Listening…", "កំពុងស្តាប់…") : placeholder}</span>
          </button>
        )}

        {canListen && (
          <button type="button" className="composer-btn" aria-pressed={listening} aria-label={listening ? t("Stop listening", "ឈប់ស្តាប់") : t("Speak", "និយាយ")} onClick={() => listen()}>
            {listening ? <Square size={16} aria-hidden fill="currentColor" /> : <Mic size={19} aria-hidden />}
          </button>
        )}

        <button
          type="button"
          className="composer-go"
          aria-label={hasText ? t("Go", "ទៅ") : canListen ? t("Ask by voice", "សួរដោយសំឡេង") : t("Search", "ស្វែងរក")}
          aria-pressed={!hasText && canListen ? listening : undefined}
          onClick={submit}
        >
          {hasText || !canListen ? <ArrowUp size={19} aria-hidden strokeWidth={2.4} /> : <AudioLines size={19} aria-hidden strokeWidth={2.2} />}
        </button>
      </div>
    </div>
  );
}
