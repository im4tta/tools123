"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { ArrowLeft, ChevronRight, MoreHorizontal, ShieldCheck } from "lucide-react";
import { Star } from "jiggicons-react";
import { MotionIcon } from "@/components/ui/MotionIcon";
import { CollectionsPicker } from "@/components/CollectionsPicker";
import { CommandPalette } from "@/components/CommandPalette";
import { ToolHeaderSearch } from "@/components/ToolHeaderSearch";
import { ToolFaq, type ToolFaqText } from "@/components/ToolFaq";
import { ToolShellPlaceholder } from "@/components/ui/Shell";
import { LanguageToggle } from "@/components/LanguageToggle";
import { useLanguage } from "@/components/LanguageProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SettingsSheet } from "@/components/SettingsSheet";
import { STORAGE_KEYS, useLocalStorage, type ToolCollection } from "@/lib/storage";
import { LazyTool, preloadTool } from "@/lib/tool-components";
import { modeNeedsKhmerDescriptions, useDescriptionsKm } from "@/lib/i18n-descriptions-loader";
import { ToolErrorBoundary } from "@/components/ToolErrorBoundary";
import { toolHref } from "@/lib/toolRoutes";
import { recordToolUse } from "@/lib/export";
import { DEFAULT_WORKSPACE_PROFILES, type WorkspaceProfile } from "@/lib/workspaces";
import type { RelatedTool, ToolRouteTool } from "@/lib/tool-route-data";
import { ToolPageContext } from "@/components/ui/ToolPageContext";
import { ShareToolButton } from "@/components/ShareToolButton";
import { ResultDock } from "@/components/ResultDock";
import { exploreHref, shelfOfCategory } from "@/lib/shelves";

/**
 * Client half of a tool page. The server passes the tool's registry entry, its related tools and
 * the catalogue size (see lib/tool-route-data), so the full registry is not part of this bundle.
 */
export function ToolRouteClient({ tool, related, toolCount, faq }: { tool: ToolRouteTool; related: RelatedTool[]; toolCount: number; faq: ToolFaqText }) {
  const toolId = tool.id;
  const { mode, text: t, hydrated } = useLanguage();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  // Phones show only back, search, favorite and a ⋯ button; the other header controls live in a
  // tray below the header that this toggles. On larger screens they are always inline.
  const [moreOpen, setMoreOpen] = useState(false);
  // Render the interactive tool only on the client. This lets every tool page
  // be pre-rendered to static HTML at build time (served from the CDN, no
  // per-request origin render) even though some tool components use browser-only
  // APIs like document/canvas during render. The SEO chrome — title, description,
  // FAQ, related tools and JSON-LD — still server-renders.
  const isClient = useSyncExternalStore(() => () => {}, () => true, () => false);
  // In Khmer/bilingual mode the tool's description comes from a code-split dictionary. Fetch it in
  // parallel with the tool's own chunk and keep the placeholder (which already shows the Khmer
  // summary) until both are here, so the description never flashes from English to Khmer.
  const needsKhmerDescriptions = hydrated && modeNeedsKhmerDescriptions(mode);
  const descriptionsKm = useDescriptionsKm(needsKhmerDescriptions);
  const toolReady = isClient && hydrated && (!needsKhmerDescriptions || descriptionsKm !== null);
  const { value: favorites, setValue: setFavorites } = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const { value: collections, setValue: setCollections } = useLocalStorage<ToolCollection[]>(STORAGE_KEYS.collections, []);
  const { setValue: setRecents } = useLocalStorage<string[]>(STORAGE_KEYS.recents, []);
  const { value: workspaceId } = useLocalStorage(STORAGE_KEYS.workspace, "all");
  const { setValue: setWorkspaceProfiles } = useLocalStorage<WorkspaceProfile[]>("workspace-profiles", DEFAULT_WORKSPACE_PROFILES);

  useEffect(() => {
    setRecents((previous) => [toolId, ...previous.filter((id) => id !== toolId)].slice(0, 8));
    if (workspaceId !== "all") {
      setWorkspaceProfiles((profiles) => profiles.map((profile) => profile.id === workspaceId
        ? { ...profile, recentCalculations: [toolId, ...profile.recentCalculations.filter((id) => id !== toolId)].slice(0, 8) }
        : profile));
    }
    recordToolUse(toolId);
  }, [setRecents, setWorkspaceProfiles, toolId, workspaceId]);

  useEffect(() => {
    preloadTool(tool);
  }, [tool]);

  useEffect(() => {
    const khmerTitle = tool.khmerTitle ?? tool.title;
    const localized = mode === "en" ? tool.title : mode === "km" ? khmerTitle : `${tool.title} — ${khmerTitle}`;
    document.title = `${localized} — 123 Toolbox`;
  }, [mode, tool]);

  const openTool = useCallback((id: string) => router.push(toolHref(id)), [router]);
  const currentToolId = tool.id;
  const isFavorite = favorites.includes(tool.id);
  function toggleFavorite() {
    const nextFavorite = !isFavorite;
    setFavorites((items) => nextFavorite ? [currentToolId, ...items.filter((id) => id !== currentToolId)] : items.filter((id) => id !== currentToolId));
    if (workspaceId !== "all") {
      setWorkspaceProfiles((profiles) => profiles.map((profile) => profile.id === workspaceId
        ? { ...profile, favoriteToolIds: nextFavorite ? [currentToolId, ...profile.favoriteToolIds.filter((id) => id !== currentToolId)] : profile.favoriteToolIds.filter((id) => id !== currentToolId) }
        : profile));
    }
  }
  const placeholder = <ToolShellPlaceholder title={tool.title} khmerTitle={tool.khmerTitle} description={faq.what.en} descriptionKm={faq.what.km} />;
  const toolPage = useMemo(() => ({ residency: tool.residency, category: tool.category }), [tool.residency, tool.category]);
  const khmerTitle = tool.khmerTitle ?? tool.title;
  const shelf = shelfOfCategory(tool.category);
  const localizedTitle = mode === "en" ? tool.title : mode === "km" ? khmerTitle : `${tool.title} — ${khmerTitle}`;

  return (
    <main className="min-h-screen px-4 pb-16 pt-[4.75rem] sm:px-10 sm:pt-24">
      <header className="fixed inset-x-0 top-0 z-40 border-b border-[var(--ground-line)] bg-[color:color-mix(in_srgb,var(--ground)_90%,transparent)] backdrop-blur-xl">
        <div className="tool-route-header-inner mx-auto flex h-14 max-w-[77rem] items-center gap-3 px-5 sm:px-10">
          <Link href="/" aria-label={t("All tools", "ឧបករណ៍ទាំងអស់")} className="tool-route-back flex shrink-0 items-center gap-1.5 text-sm text-[var(--ink-dim)] hover:text-[var(--ink)]">
            <ArrowLeft size={15} /><span className="tool-route-back-label">{t("All tools", "ឧបករណ៍ទាំងអស់")}</span>
          </Link>
          <ToolHeaderSearch key={localizedTitle} currentToolId={tool.id} label={localizedTitle} toolCount={toolCount} />
          <div className="tool-route-actions flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleFavorite}
              aria-label={isFavorite ? t("Remove from favorites", "ដកចេញពីចំណូលចិត្ត") : t("Add to favorites", "បន្ថែមទៅចំណូលចិត្ត")}
              className={`tool-route-icon flex h-8 w-8 items-center justify-center rounded-md border ${isFavorite ? "border-[var(--gold)] text-[var(--gold-text)]" : "border-[var(--ground-line)] text-[var(--ink-faint)]"}`}
            >
              <MotionIcon icon={Star} size={15} filled={isFavorite} />
            </button>
            <div id="tool-route-more" className={`tool-route-more items-center gap-2 sm:flex ${moreOpen ? "flex" : "hidden"}`}>
              <CollectionsPicker
                toolId={tool.id}
                favorites={favorites}
                onToggleFavorite={(id) => {
                  const nextFavorite = !favorites.includes(id);
                  setFavorites((items) => nextFavorite ? [id, ...items.filter((item) => item !== id)] : items.filter((item) => item !== id));
                  if (workspaceId !== "all") setWorkspaceProfiles((profiles) => profiles.map((profile) => profile.id === workspaceId
                    ? { ...profile, favoriteToolIds: nextFavorite ? [id, ...profile.favoriteToolIds.filter((item) => item !== id)] : profile.favoriteToolIds.filter((item) => item !== id) }
                    : profile));
                }}
                collections={collections}
                setCollections={setCollections}
              />
              <LanguageToggle />
              <ThemeToggle />
              {/* On phones Share and Settings live in this ⋯ tray, so the top bar keeps only back, search, favourite and ⋯. */}
              <ShareToolButton tool={{ id: tool.id, title: tool.title, khmerTitle: tool.khmerTitle, categoryLabel: tool.categoryLabel, categoryKhmer: tool.categoryKhmer, what: faq.what }} />
              <SettingsSheet />
            </div>
            <button
              type="button"
              onClick={() => setMoreOpen((open) => !open)}
              aria-expanded={moreOpen}
              aria-controls="tool-route-more"
              aria-label={moreOpen ? t("Hide more options", "លាក់ជម្រើសបន្ថែម") : t("More options", "ជម្រើសបន្ថែម")}
              className={`tool-route-icon flex h-8 w-8 items-center justify-center rounded-md border sm:hidden ${moreOpen ? "border-[var(--gold-dim)] text-[var(--gold-text)]" : "border-[var(--ground-line)] text-[var(--ink-faint)]"}`}
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>
      </header>
      {/* The placeholder is server-rendered (title + summary visible in the first HTML) and stays
          until the tool's own chunk has loaded, so the page neither flashes nor jumps. */}
      <nav aria-label={t("Breadcrumb", "ផ្លូវរុករក")} className="mx-auto mb-5 w-full max-w-6xl text-sm">
        <ol className="flex flex-wrap items-center gap-1.5 text-[var(--ink-dim)]">
          <li className="hidden sm:block"><Link href="/explore" className="hover:text-[var(--ink)] hover:underline">{t("Explore", "រុករក")}</Link></li>
          <li aria-hidden className="hidden sm:block"><ChevronRight size={14} /></li>
          <li className="flex items-center gap-1.5" style={{ ["--shelf" as string]: shelf.tint }}>
            <span className="shelf-dot" aria-hidden />
            <Link href={exploreHref({ shelf: shelf.id })} className="hover:text-[var(--ink)] hover:underline">{t(shelf.label, shelf.khmer)}</Link>
          </li>
          {shelf.categories.length > 1 && (
            <>
              <li aria-hidden><ChevronRight size={14} /></li>
              <li><Link href={exploreHref({ category: tool.category })} className="hover:text-[var(--ink)] hover:underline">{t(tool.categoryLabel, tool.categoryKhmer)}</Link></li>
            </>
          )}
          <li aria-hidden className="hidden sm:block"><ChevronRight size={14} /></li>
          <li aria-current="page" className="hidden text-[var(--ink)] sm:block">{localizedTitle}</li>
        </ol>
      </nav>
      <ToolPageContext.Provider value={toolPage}>
      {/* data-replay-block: session replays show this area as an empty box, so the files, images
          and text people work with never reach a recording (image previews are often data: URLs,
          which a recording would otherwise carry in full). */}
      <div id="tool-workspace" className="fade-rise" data-replay-block="">
        {toolReady
          ? <ToolErrorBoundary><LazyTool tool={tool} fallback={placeholder} /></ToolErrorBoundary>
          : placeholder}
      </div>
      </ToolPageContext.Provider>
      <ResultDock rootId="tool-workspace" />
      <ToolFaq tool={tool} faq={faq} />
      {related.length > 0 && (
        <section className="mx-auto mt-10 max-w-6xl">
          <h2 className="font-display text-lg font-medium text-[var(--ink)]">{t("Next recommended tools", "ឧបករណ៍ណែនាំបន្ទាប់")}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {related.map(({ id, title, khmerTitle: relatedKhmer, reason, reasonKm }) => {
              const relatedKhmerTitle = relatedKhmer ?? title;
              const relatedTitle = mode === "en" ? title : mode === "km" ? relatedKhmerTitle : `${title} — ${relatedKhmerTitle}`;
              return (
                <Link
                  key={id}
                  href={toolHref(id)}
                  className="rounded-lg border border-[var(--ground-line)] bg-[var(--ground-raised)] px-4 py-3 text-sm text-[var(--ink)] transition hover:border-[var(--gold-dim)] hover:bg-[var(--ground-raised-hi)]"
                >
                  <span className="block font-medium">{relatedTitle}</span>
                  <span className="mt-1 block text-xs text-[var(--ink-faint)]">{t(reason, reasonKm ?? reason)}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <aside className="mx-auto mt-6 flex max-w-6xl items-start gap-3 rounded-lg border border-[var(--teal)]/30 bg-[var(--teal)]/10 px-4 py-3 text-sm text-[var(--ink-dim)]">
        <ShieldCheck className="mt-0.5 shrink-0 text-[var(--teal)]" size={17} aria-hidden="true" />
        <p>
          <span className="font-medium text-[var(--ink)]">{t("Private by design.", "ឯកជនភាពជាចម្បង។")}</span>{" "}
          {t(
            "Files you select are processed in your browser and are never uploaded by 123 Toolbox.",
            "ឯកសារដែលអ្នកជ្រើសរើសត្រូវបានដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក ហើយមិនត្រូវបានផ្ញើឡើងដោយ 123 Toolbox ឡើយ។"
          )}
        </p>
      </aside>
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={openTool} />
    </main>
  );
}

