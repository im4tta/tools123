"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { hasToolBlurb, toolWhatItDoes } from "@/lib/seo";
import { shelfOfCategory } from "@/lib/shelves";
import { toolHref } from "@/lib/toolRoutes";
import type { TOOLS } from "@/lib/tools";

// Homepage category grids render this many full cards per category up front; the rest are
// plain links (one element each) until the section nears the viewport. Every tool link stays in
// the server HTML, but the page parses, lays out and hydrates ~70% fewer nodes on first load.
export const INITIAL_FULL_CARDS = 12;

// Card blurbs never change for a tool; compute each once instead of on every grid re-render.
const blurbCache = new Map<string, { en: string; km: string }>();
/** Link text for a credited project: its host's name, or a generic "Source". */
function creditHost(url: string): string | null {
  const host = (() => { try { return new URL(url).hostname; } catch { return ""; } })();
  if (host === "github.com") return "GitHub";
  if (host === "huggingface.co") return "Hugging Face";
  return null;
}

function cachedBlurb(tool: (typeof TOOLS)[number]) {
  let blurb = blurbCache.get(tool.id);
  if (!blurb) {
    blurb = toolWhatItDoes(tool);
    blurbCache.set(tool.id, blurb);
  }
  return blurb;
}

export function ToolGrid({
  tools,
  onSelect,
  favorites,
  onToggleFavorite,
  showNewBadge = false,
  showCredits = false,
  showBlurb = false,
  liteFrom,
  singleColumn = false,
}: {
  tools: typeof TOOLS;
  onSelect: (id: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  showNewBadge?: boolean;
  showCredits?: boolean;
  showBlurb?: boolean;
  /** Render tools from this index on as lightweight links (no blurb or favourite button). */
  liteFrom?: number;
  /** One card per row (for narrow side columns). */
  singleColumn?: boolean;
}) {
  const { text: t } = useLanguage();
  const openInPage = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    onSelect(id);
  };
  return (
    <div className={singleColumn ? "grid grid-cols-1 gap-2" : "grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"}>
      {tools.map((tool, index) => {
        if (liteFrom !== undefined && index >= liteFrom) {
          return (
            <a key={tool.id} href={toolHref(tool.id)} onClick={(event) => openInPage(event, tool.id)} className="tool-card tool-card-lite">
              {t(tool.title, tool.khmerTitle ?? tool.title)}
            </a>
          );
        }
        const isFav = favorites.includes(tool.id);
        // Only hand-written blurbs: the generic fallback ("X is a free … tool") tells the reader nothing.
        const blurb = showBlurb && hasToolBlurb(tool.id) ? cachedBlurb(tool) : null;
        return (
          // Card styles live in globals.css (.tool-card*) to keep ~940 cards' markup small.
          <div key={tool.id} className="tool-card" data-cat={tool.category} style={{ ["--shelf" as string]: shelfOfCategory(tool.category).tint }}>
            {/* Real crawlable link to the tool's canonical URL; left-click keeps the
                in-page SPA behaviour, while modified/middle clicks open a new tab. */}
            <a
              href={toolHref(tool.id)}
              onClick={(event) => openInPage(event, tool.id)}
              className="tool-card-link"
            >
              <span className="tool-card-icon" aria-hidden />
              <span className="tool-card-title">{t(tool.title, tool.khmerTitle ?? tool.title)}
              {showNewBadge && (
                <span className="new-tool-badge shrink-0 rounded bg-[var(--latch)] px-1 py-0.5 text-[9px] font-bold leading-none text-[var(--latch-ink)]">
                  {t("NEW", "ថ្មី")}
                </span>
              )}</span>
              {blurb && <span className="tool-card-blurb">{t(blurb.en, blurb.km)}</span>}
              {showCredits && tool.localProject && <span className="col-start-2 mt-0.5 block truncate text-[10px] text-[var(--ink-faint)]">{tool.localProject.author} · {tool.localProject.license}{tool.localProject.relationship === "inspired" ? " · Inspired / independent" : tool.localProject.relationship === "adapted" ? " · Adapted" : tool.localProject.relationship === "integrated" ? " · Integrated" : ""}</span>}
            </a>
            {showCredits && tool.localProject && <a href={tool.localProject.repository} target="_blank" rel="noopener noreferrer" onClick={(event) => event.stopPropagation()} className="shrink-0 rounded px-1.5 py-1 text-[10px] text-[var(--ink-faint)] underline hover:text-[var(--gold-text)]">{creditHost(tool.localProject.repository) ?? t("Source", "ប្រភព")}</a>}
            <button
              type="button"
              onClick={() => onToggleFavorite(tool.id)}
              aria-pressed={isFav}
              aria-label={isFav ? t("Remove from favorites", "ដកចេញពីចំណូលចិត្ត") : t("Add to favorites", "បន្ថែមទៅចំណូលចិត្ត")}
              className="tool-card-fav"
            />
          </div>
        );
      })}
    </div>
  );
}

