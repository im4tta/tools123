"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUp, Bookmark, FileText, Image as ImageIcon, Languages, Music, Plus, Shuffle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { routeIntent } from "@/lib/domain-router";
import { intentLabel, parseIntent } from "@/lib/intent-parser";
import { TOOLS } from "@/lib/tools";
import { exploreHref } from "@/lib/shelves";
import { toolHref } from "@/lib/toolRoutes";

/**
 * The app's one way in: a floating rounded input with a "+" menu and a round go button.
 * - "live" (Home): it is the page's search box; typing filters the tools below and a detected calculation shows as a
 *   card above the box. On phones it floats at the bottom, above the tab bar; on larger screens it sits in the page.
 * - "launcher" (other pages): tapping it opens the command palette; the "+" menu goes to Home with ?q=.
 */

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
  const { text: t } = useLanguage();
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [plusOpen, setPlusOpen] = useState(false);
  const value = props.mode === "live" ? props.value : "";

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

  /** The round button: go to the detected tool, or show the matching tools. */
  function submit() {
    if (props.mode === "launcher") return props.onOpen();
    if (!value.trim()) return inputRef.current?.focus();
    if (route) router.push(route.href);
    else props.onSubmit();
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
            placeholder={placeholder}
            enterKeyHint="go"
            className="composer-input"
            aria-label={t("Search tools or calculate", "ស្វែងរកឧបករណ៍ ឬគណនា")}
          />
        ) : (
          <button type="button" onClick={props.onOpen} className="composer-input text-left text-[var(--ink-faint)]" aria-label={t("Search tools or calculate", "ស្វែងរកឧបករណ៍ ឬគណនា")}>
            <span className="block truncate">{placeholder}</span>
          </button>
        )}

        <button
          type="button"
          className="composer-go"
          aria-label={hasText ? t("Go", "ទៅ") : t("Search", "ស្វែងរក")}
          onClick={submit}
        >
          <ArrowUp size={19} aria-hidden strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}
