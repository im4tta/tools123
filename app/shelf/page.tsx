"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { AppTopNav } from "@/components/AppTopNav";
import { CollectionsSection } from "@/components/CollectionsSection";
import { CommandPalette } from "@/components/CommandPalette";
import { ToolGrid } from "@/components/ToolGrid";
import { useLanguage } from "@/components/LanguageProvider";
import { TOOLS } from "@/lib/tools";
import { toolHref } from "@/lib/toolRoutes";
import { useLocalStorage, STORAGE_KEYS, type ToolCollection } from "@/lib/storage";
import { mostUsedToolIds } from "@/lib/export";
import { TriedProgress } from "@/components/TriedProgress";

/** Shelf: everything this browser keeps — favorites, collections, recently and most used tools. */
export default function ShelfPage() {
  const { text: t } = useLanguage();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { value: favorites, setValue: setFavorites, hydrated } = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const { value: recents, setValue: setRecents } = useLocalStorage<string[]>(STORAGE_KEYS.recents, []);
  const { value: collections, setValue: setCollections } = useLocalStorage<ToolCollection[]>(STORAGE_KEYS.collections, []);
  const [mostUsedIds, setMostUsedIds] = useState<string[]>([]);
  // Usage counts live in localStorage, so read them after mount to keep server and client markup equal.
  useEffect(() => setMostUsedIds(mostUsedToolIds(8)), []); // eslint-disable-line react-hooks/set-state-in-effect

  const openTool = useCallback((id: string) => router.push(toolHref(id)), [router]);
  const toggleFavorite = useCallback(
    (id: string) => setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])),
    [setFavorites]
  );
  const byId = useMemo(() => new Map(TOOLS.map((tool) => [tool.id, tool])), []);
  const toTools = useCallback((ids: string[]) => ids.map((id) => byId.get(id)).filter(Boolean) as typeof TOOLS, [byId]);
  const favoriteTools = useMemo(() => toTools(favorites), [favorites, toTools]);
  const recentTools = useMemo(() => toTools(recents), [recents, toTools]);
  const mostUsedTools = useMemo(() => toTools(mostUsedIds), [mostUsedIds, toTools]);
  const empty = hydrated && favoriteTools.length === 0 && recentTools.length === 0 && collections.length === 0;

  return (
    <main className="home-main relative min-h-screen pb-16">
      <AppTopNav />
      <div className="mx-auto max-w-[77rem] px-5 sm:px-10">
        <h1 className="desk-title mt-8">{t("Your shelf", "ធ្នើរបស់អ្នក")}</h1>
        <p className="mt-1 text-sm text-[var(--ink-dim)]">
          {t("Favorites, collections and recent tools. Kept only in this browser.", "ចំណូលចិត្ត បណ្តុំ និងឧបករណ៍ថ្មីៗ។ រក្សាទុកតែក្នុងកម្មវិធីរុករកនេះប៉ុណ្ណោះ។")}
        </p>

        {empty && (
          <div className="mt-10 rounded-2xl border border-dashed border-[var(--ground-line-strong)] px-6 py-12 text-center">
            <Star size={22} className="mx-auto text-[var(--gold-text)]" aria-hidden />
            <p className="mt-3 text-sm text-[var(--ink-dim)]">
              {t("Nothing here yet. Tap the star on any tool to keep it here; tools you open appear under Recent.", "មិនទាន់មានអ្វីនៅឡើយ។ ចុចផ្កាយលើឧបករណ៍ណាមួយដើម្បីរក្សាទុកនៅទីនេះ ហើយឧបករណ៍ដែលអ្នកបើកនឹងបង្ហាញក្នុងផ្នែកថ្មីៗ។")}
            </p>
            <Link href="/explore" className="mt-4 inline-block rounded-lg bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[var(--on-gold)] hover:bg-[var(--gold-hover)]">
              {t("Explore tools", "រុករកឧបករណ៍")}
            </Link>
          </div>
        )}

        <TriedProgress recents={recents} />

        {favoriteTools.length > 0 && (
          <section className="mt-10" aria-labelledby="shelf-favorites">
            <div className="mb-3 flex items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
              <Star size={13} className="text-[var(--gold-text)]" fill="currentColor" aria-hidden />
              <h2 id="shelf-favorites" className="font-display text-base font-semibold text-[var(--ink)]">{t("Favorites", "ចំណូលចិត្ត")}</h2>
            </div>
            <ToolGrid tools={favoriteTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showBlurb />
          </section>
        )}

        {collections.length > 0 && (
          <div className="-mx-5 sm:-mx-10">
            <CollectionsSection collections={collections} setCollections={setCollections} favorites={favorites} onToggleFavorite={toggleFavorite} onSelect={openTool} />
          </div>
        )}

        {recentTools.length > 0 && (
          <section className="mt-10" aria-labelledby="shelf-recent">
            <div className="mb-3 flex items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
              <h2 id="shelf-recent" className="font-display text-base font-semibold text-[var(--ink)]">{t("Recently used", "បានប្រើថ្មីៗ")}</h2>
              <button type="button" onClick={() => setRecents([])} className="ml-auto text-xs text-[var(--ink-dim)] hover:text-[var(--ink)] hover:underline">
                {t("Clear", "សម្អាត")}
              </button>
            </div>
            <ToolGrid tools={recentTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} />
          </section>
        )}

        {mostUsedTools.length > 0 && (
          <section className="mt-10" aria-labelledby="shelf-most-used">
            <div className="mb-3 flex items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
              <h2 id="shelf-most-used" className="font-display text-base font-semibold text-[var(--ink)]">{t("Most used", "បានប្រើច្រើនបំផុត")}</h2>
              <span className="text-xs text-[var(--ink-faint)]">{t("from your own usage", "ពីការប្រើប្រាស់របស់អ្នក")}</span>
            </div>
            <ToolGrid tools={mostUsedTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} />
          </section>
        )}
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={openTool} />
    </main>
  );
}
