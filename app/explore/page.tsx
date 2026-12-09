"use client";

import dynamic from "next/dynamic";
import { startTransition, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck, CircleDollarSign, WifiOff, Languages, BadgeCheck, FolderGit2, Search } from "lucide-react";
import { AppTopNav } from "@/components/AppTopNav";
import { CommandPalette } from "@/components/CommandPalette";
import { HomeSpotlightCarousel } from "@/components/HomeSpotlightCarousel";
import { ToolGrid, INITIAL_FULL_CARDS } from "@/components/ToolGrid";
import { useLanguage } from "@/components/LanguageProvider";
import { TOOLS, CATEGORY_META, type Category } from "@/lib/tools";
import { toolHref } from "@/lib/toolRoutes";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { SHELVES } from "@/lib/shelves";
import { WORKSPACES } from "@/lib/workspaces";
import { toKhmerNumerals } from "@/lib/khmer-number-words";

// The graph view is ~1,200 lines of canvas code that only runs after switching to it.
const ObsidianGraph = dynamic(() => import("@/components/ObsidianGraph").then((m) => m.ObsidianGraph), {
  ssr: false,
  loading: () => <div className="h-full w-full rounded-xl border border-[var(--ground-line)] bg-[var(--ground-raised)]" />,
});

const toKh = (n: number) => toKhmerNumerals(String(n));
/** Explore views. "grid" (shelves) keeps the value the old home page stored under the same key. */
type ExploreView = "grid" | "az" | "graph";

// "Our picks": tools chosen by hand across a mix of categories. Editorial, not measured usage.
// Missing IDs are skipped gracefully.
const POPULAR_IDS = [
  "pdf-merge", "khqr-decoder", "background-remover", "digit-converter",
  "image-optimizer", "qr-generator", "json-formatter", "postal-code-finder",
  "file-compressor", "base64", "word-counter", "color-converter",
  "hash", "jwt-decoder", "timestamp", "riel-usd",
  "qr-decoder", "cambodia-place-finder",
];

const WHY_FEATURES = [
  {
    icon: ShieldCheck,
    en: "Private by design",
    km: "ឯកជនភាពលំដាប់ខ្ពស់",
    descEn: "Files and text are processed locally on your device — nothing is uploaded to a server.",
    descKm: "ឯកសារ និងអត្ថបទត្រូវបានដំណើរការនៅលើឧបករណ៍របស់អ្នក — គ្មានអ្វីត្រូវបានផ្ទុកឡើងលើម៉ាស៊ីនមេទេ។",
  },
  {
    icon: CircleDollarSign,
    en: "Free, forever",
    km: "ឥតគិតថ្លៃ ជារៀងរហូត",
    descEn: "No accounts, no paywalls, no hidden costs — everything is free to use.",
    descKm: "មិនតម្រូវឱ្យចុះឈ្មោះ គ្មានជញ្ជាំងបង់ប្រាក់ គ្មានថ្លៃលាក់កំបាំង — ប្រើបានឥតគិតថ្លៃទាំងអស់។",
  },
  {
    icon: WifiOff,
    en: "Works offline",
    km: "ដំណើរការដោយគ្មានអ៊ីនធឺណិត",
    descEn: "No API calls or sign-in — most tools run even without a connection.",
    descKm: "មិនពឹងផ្អែកលើ API ឬការចូលប្រើ — ឧបករណ៍ភាគច្រើនដំណើរការបានទោះគ្មានបណ្តាញក៏ដោយ។",
  },
  {
    icon: Languages,
    en: "Khmer-first",
    km: "គិតគូរពីភាសាខ្មែរ",
    descEn: "A fully bilingual interface plus tools made for Khmer: digits, addresses, plates, lexicon.",
    descKm: "ចំណុចប្រទាក់ពីរភាសាពេញលេញ រួមជាមួយឧបករណ៍សម្រាប់ភាសាខ្មែរ៖ លេខ អាសយដ្ឋាន ស្លាកលេខ វចនានុក្រម។",
  },
  {
    icon: BadgeCheck,
    en: "Honest by default",
    km: "ស្មោះត្រង់ជានិច្ច",
    descEn: "Estimates, fallback data, and AI-assisted tools are always clearly labeled.",
    descKm: "តម្លៃប៉ាន់ស្មាន ទិន្នន័យជំនួស និងឧបករណ៍ដែលជំនួយដោយ AI ត្រូវបានដាក់ស្លាកយ៉ាងច្បាស់លាស់ជានិច្ច។",
  },
  {
    icon: FolderGit2,
    en: "Open source",
    km: "ប្រភពបើកចំហ",
    descEn: "The full code is public on GitHub, with verified local projects included.",
    descKm: "លេខកូដទាំងស្រុងជាសាធារណៈនៅលើ GitHub រួមទាំងគម្រោងក្នុងស្រុកដែលបានផ្ទៀងផ្ទាត់។",
  },
];


/** Explore: every tool, on seven shelves split by category, with A–Z, graph and workspace filters. */
export default function ExplorePage() {
  const { text: t, mode } = useLanguage();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { value: storedView, setValue: setView } = useLocalStorage<ExploreView>(STORAGE_KEYS.viewMode, "grid");
  const view: ExploreView = storedView === "az" || storedView === "graph" ? storedView : "grid";
  const { value: workspaceId, setValue: setWorkspaceId } = useLocalStorage(STORAGE_KEYS.workspace, "all");
  const { value: favorites, setValue: setFavorites } = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const [graphFocusCategory, setGraphFocusCategory] = useState<Category | null>(null);

  const openTool = useCallback((id: string) => router.push(toolHref(id)), [router]);
  const toggleFavorite = useCallback(
    (id: string) => setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])),
    [setFavorites]
  );

  // A link to a shelf or category (#shelf-…, #cat-…) needs the shelves view to land on it.
  useEffect(() => {
    if (/^#(shelf|cat)-/.test(window.location.hash)) {
      setView("grid");
      const target = window.location.hash.slice(1);
      requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "start" }));
    }
  }, [setView]);

  // G toggles the graph, as it did on the old home page.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const isEditing = target instanceof HTMLElement && (target.isContentEditable || Boolean(target.closest("input, textarea, select, [contenteditable='true']")));
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || isEditing || event.key.toLowerCase() !== "g") return;
      event.preventDefault();
      setGraphFocusCategory(null);
      setView(view === "graph" ? "grid" : "graph");
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [setView, view]);

  const workspace = WORKSPACES.find((item) => item.id === workspaceId);
  const q = query.trim().toLowerCase();
  const visible = useMemo(
    () => TOOLS.filter((tool) =>
      (!workspace || workspace.keywords.some((id) => id === tool.id))
      && (q === "" || tool.title.toLowerCase().includes(q) || tool.khmerTitle?.toLowerCase().includes(q) || tool.keywords.some((k) => k.toLowerCase().includes(q)))),
    [workspace, q]
  );
  const byCategory = useMemo(() => {
    const map = new Map<Category, typeof TOOLS>();
    for (const tool of visible) map.set(tool.category, [...(map.get(tool.category) ?? []), tool]);
    return map;
  }, [visible]);
  const alphabetical = useMemo(() => {
    const name = (tool: (typeof TOOLS)[number]) => (mode === "km" ? tool.khmerTitle ?? tool.title : tool.title);
    return [...visible].sort((a, b) => name(a).localeCompare(name(b), mode === "km" ? "km" : "en"));
  }, [visible, mode]);
  const browsing = q === "" && !workspace;
  const popularTools = useMemo(() => POPULAR_IDS.map((id) => TOOLS.find((tool) => tool.id === id)).filter(Boolean) as typeof TOOLS, []);
  const localDevTools = useMemo(() => TOOLS.filter((tool) => tool.localProject), []);

  // Categories whose cards have been upgraded from lightweight links to full cards. A section
  // upgrades when it comes near the viewport; every tool link stays in the server HTML.
  const [expandedCats, setExpandedCats] = useState<ReadonlySet<string>>(() => new Set());
  const sectionObserver = useRef<IntersectionObserver | null>(null);
  const observeSection = useCallback((node: HTMLElement | null) => {
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (!sectionObserver.current) {
      sectionObserver.current = new IntersectionObserver((entries) => {
        const cats = entries.filter((entry) => entry.isIntersecting).map((entry) => (entry.target as HTMLElement).dataset.cat ?? "");
        if (!cats.length) return;
        for (const entry of entries) if (entry.isIntersecting) sectionObserver.current?.unobserve(entry.target);
        startTransition(() => setExpandedCats((prev) => new Set([...prev, ...cats])));
      }, { rootMargin: "800px 0px" });
    }
    sectionObserver.current.observe(node);
  }, []);
  useEffect(() => () => sectionObserver.current?.disconnect(), []);

  const views: { id: ExploreView; en: string; km: string }[] = [
    { id: "grid", en: "Shelves", km: "ធ្នើ" },
    { id: "az", en: "A–Z", km: "ក–អ" },
    { id: "graph", en: "Graph", km: "ក្រាហ្វ" },
  ];

  return (
    <main className="home-main relative min-h-screen pb-16">
      <AppTopNav />
      <div className="mx-auto max-w-[77rem] px-5 sm:px-10">
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="desk-title">{t("Explore", "រុករក")}</h1>
            <p className="mt-1 text-sm text-[var(--ink-dim)]">
              {t(`${TOOLS.length} tools on ${SHELVES.length} shelves`, `ឧបករណ៍ ${toKh(TOOLS.length)} មុខ លើធ្នើ ${toKh(SHELVES.length)}`)}
            </p>
          </div>
          <div role="group" aria-label={t("View", "ទិដ្ឋភាព")} className="flex gap-1 rounded-full border border-[var(--ground-line)] p-1">
            {views.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={view === item.id}
                onClick={() => { setGraphFocusCategory(null); setView(item.id); }}
                className={`rounded-full px-3.5 py-1.5 text-sm transition ${view === item.id ? "bg-[var(--ink)] text-[var(--ground)]" : "text-[var(--ink-dim)] hover:text-[var(--ink)]"}`}
              >
                {t(item.en, item.km)}
              </button>
            ))}
          </div>
        </div>

        {view !== "graph" && (
          <div className="mt-5 space-y-3">
            <label data-focus-ring="within" className="flex max-w-xl items-center gap-2 rounded-xl border border-[var(--ground-line-strong)] bg-[var(--ground)] px-3 py-2">
              <Search size={15} className="shrink-0 text-[var(--ink-dim)]" aria-hidden />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Filter tools…", "តម្រងឧបករណ៍…")}
                aria-label={t("Filter tools", "តម្រងឧបករណ៍")}
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
              />
            </label>
            <div role="group" aria-label={t("Workspace", "កន្លែងធ្វើការ")} className="flex gap-2 overflow-x-auto pb-1">
              <button type="button" aria-pressed={!workspace} onClick={() => setWorkspaceId("all")} className="desk-chip shrink-0">
                {t("All tools", "ឧបករណ៍ទាំងអស់")}
              </button>
              {WORKSPACES.map((item) => (
                <button key={item.id} type="button" aria-pressed={workspaceId === item.id} onClick={() => setWorkspaceId(item.id)} className="desk-chip shrink-0">
                  {t(item.label, item.khmer)}
                </button>
              ))}
            </div>
            {browsing && (
              <nav aria-label={t("Shelves", "ធ្នើ")} className="flex gap-2 overflow-x-auto pb-1">
                {SHELVES.map((shelf) => (
                  <a key={shelf.id} href={`#shelf-${shelf.id}`} onClick={() => setView("grid")} className="desk-chip inline-flex shrink-0 items-center gap-1.5" style={{ ["--shelf" as string]: shelf.tint }}>
                    <span className="shelf-dot" aria-hidden />{t(shelf.label, shelf.khmer)}
                  </a>
                ))}
              </nav>
            )}
          </div>
        )}

        {view === "graph" && (
          <div className="relative mt-5 h-[calc(100dvh-10rem)] min-h-[28rem]">
            <ObsidianGraph
              onOpenTool={openTool}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onClose={() => setView("grid")}
              focusCategory={graphFocusCategory}
              onClearFocusCategory={() => setGraphFocusCategory(null)}
            />
          </div>
        )}

        {view === "az" && (
          <div className="mt-8">
            <ToolGrid tools={alphabetical} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} liteFrom={browsing ? INITIAL_FULL_CARDS * 3 : undefined} />
          </div>
        )}

        {view === "grid" && (
          <div className="mt-8">
            {SHELVES.map((shelf) => {
              const cats = shelf.categories.filter((cat) => byCategory.has(cat));
              if (!cats.length) return null;
              const total = cats.reduce((n, cat) => n + (byCategory.get(cat)?.length ?? 0), 0);
              return (
                <section key={shelf.id} id={`shelf-${shelf.id}`} aria-labelledby={`shelf-${shelf.id}-title`} className="mb-12 scroll-mt-20" style={{ ["--shelf" as string]: shelf.tint }}>
                  <div className="mb-4 flex items-baseline gap-2.5">
                    <span className="shelf-dot" aria-hidden />
                    <h2 id={`shelf-${shelf.id}-title`} className="font-display text-xl font-semibold text-[var(--ink)]">{t(shelf.label, shelf.khmer)}</h2>
                    <span className="text-sm text-[var(--ink-faint)]">{t(`${total} tools`, `ឧបករណ៍ ${toKh(total)} មុខ`)}</span>
                  </div>
                  {cats.map((cat) => {
                    const tools = byCategory.get(cat) ?? [];
                    const meta = CATEGORY_META[cat];
                    return (
                      // Each category is its own Suspense boundary so React hydrates the cards in small units.
                      <Suspense key={cat}>
                        <div id={`cat-${cat}`} data-cat={cat} ref={observeSection} className="home-cat-section mb-8 scroll-mt-20">
                          {shelf.categories.length > 1 && (
                            <div className="mb-2 flex items-center gap-2 border-b border-[var(--ground-line)] pb-2">
                              <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} aria-hidden />
                              <h3 className="text-sm font-semibold text-[var(--ink)]">{t(meta.label, meta.khmer)}</h3>
                              <span className="ml-auto text-xs text-[var(--ink-faint)]">{t(`${tools.length} tools`, `${toKh(tools.length)} ឧបករណ៍`)}</span>
                            </div>
                          )}
                          <ToolGrid
                            tools={tools}
                            onSelect={openTool}
                            favorites={favorites}
                            onToggleFavorite={toggleFavorite}
                            showBlurb
                            liteFrom={browsing && !expandedCats.has(cat) ? INITIAL_FULL_CARDS : undefined}
                          />
                        </div>
                      </Suspense>
                    );
                  })}
                </section>
              );
            })}
          </div>
        )}

        {view !== "graph" && visible.length === 0 && (
          <p className="py-16 text-center text-sm text-[var(--ink-faint)]">{t(`No tool matches “${query}”.`, `រកមិនឃើញឧបករណ៍ដែលត្រូវនឹង “${query}” ទេ។`)}</p>
        )}

        {view !== "graph" && browsing && (
          <>
            <section className="mt-4" aria-labelledby="popular-title">
              <div className="mb-3 flex items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
                <h2 id="popular-title" className="font-display text-lg font-semibold text-[var(--ink)]">{t("Our picks", "ជម្រើសរបស់យើង")}</h2>
                <span className="text-sm text-[var(--ink-faint)]">{t("the ones people reach for", "ឧបករណ៍ដែលគេប្រើញឹកញាប់")}</span>
              </div>
              <ToolGrid tools={popularTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showBlurb />
            </section>

            {localDevTools.length > 0 && (
              <section className="mt-10" aria-labelledby="local-dev-title">
                <div className="mb-3 flex flex-wrap items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
                  <h2 id="local-dev-title" className="font-display text-base font-semibold text-[var(--ink)]">{t("Tools from local/Int'l developers", "ឧបករណ៍ពីអ្នកអភិវឌ្ឍន៍ក្នុងស្រុក/អន្តរជាតិ")}</h2>
                  <span className="text-xs text-[var(--ink-faint)]">{t("Verified local projects and references", "គម្រោង និងប្រភពក្នុងស្រុកដែលបានផ្ទៀងផ្ទាត់")}</span>
                </div>
                <ToolGrid tools={localDevTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showCredits />
              </section>
            )}

            <HomeSpotlightCarousel />

            <section className="mt-12" aria-labelledby="why-title">
              <div className="rounded-2xl border border-[var(--ground-line)] bg-[var(--ground-raised)]/40 px-5 py-8 sm:px-8">
                <div className="mb-6">
                  <h2 id="why-title" className="font-display text-lg font-semibold text-[var(--ink)]">{t("Why 123tool?", "ហេតុអ្វីបានជា ១២៣?")}</h2>
                  <p className="mt-1 text-sm text-[var(--ink-faint)]">{t("Free, private, and built for Khmer speakers", "ឥតគិតថ្លៃ ឯកជន និងបង្កើតសម្រាប់អ្នកនិយាយភាសាខ្មែរ")}</p>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {WHY_FEATURES.map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.en} className="rounded-xl border border-[var(--ground-line)] bg-[var(--ground)] p-4">
                        <Icon size={18} className="text-[var(--gold-text)]" aria-hidden />
                        <div className="mt-2 text-sm font-semibold text-[var(--ink)]">{t(f.en, f.km)}</div>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--ink-dim)]">{t(f.descEn, f.descKm)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={openTool} />
    </main>
  );
}
