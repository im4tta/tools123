"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Star } from "lucide-react";
import { AppTopNav } from "@/components/AppTopNav";
import { CommandPalette } from "@/components/CommandPalette";
import { Composer } from "@/components/Composer";
import { ToolGrid } from "@/components/ToolGrid";
import { DiscoverySection, NewTools, TodayStrip } from "@/components/DiscoverySection";
import { preferredScrollBehavior } from "@/lib/use-reduced-motion";
import { parseIntent } from "@/lib/intent-parser";
import { searchTools, type SearchDoc } from "@/lib/smart-search";
import { hasToolBlurb, toolWhatItDoes } from "@/lib/seo";
import { useLanguage } from "@/components/LanguageProvider";
import { TOOLS, CATEGORY_META, Category } from "@/lib/tools";
import { LangText } from "@/components/LangText";
import { toolHref } from "@/lib/toolRoutes";
import { toKhmerToolTitle } from "@/lib/tool-title-km";
import { useLocalStorage, STORAGE_KEYS } from "@/lib/storage";
import { SHELVES, exploreHref } from "@/lib/shelves";
import { TELEGRAM_BOT_URL, TELEGRAM_CHANNEL_URL } from "@/lib/site";


const KH_DIGITS = "០១២៣៤៥៦៧៨៩";
const toKh = (n: number) => String(n).split("").map((d) => KH_DIGITS[Number(d)]).join("");
const TOTAL = TOOLS.length;

// Address-aware search: a lazily-loaded index of Cambodia's administrative
// units (province → district → commune → village) so typing a place name or
// admin code can recommend the Administrative Hierarchy tool. Loaded on demand
// to keep the homepage bundle lean (the full dataset has ~16k entries).
type PlaceEntry = { en: string; kh: string; code: string };
let placeIndex: PlaceEntry[] | null = null;
let placeIndexPromise: Promise<PlaceEntry[]> | null = null;
function loadPlaceIndex(): Promise<PlaceEntry[]> {
  if (!placeIndexPromise) {
    placeIndexPromise = import("@/data/address_data.json").then((mod) => {
      const rows = (mod.default ?? mod) as {
        code: string;
        en: string;
        kh: string;
        districts: {
          code: string;
          en: string;
          kh: string;
          communes: { code: string; en: string; kh: string; villages: { code: string; en: string; kh: string }[] }[];
        }[];
      }[];
      const hits: PlaceEntry[] = [];
      for (const p of rows) {
        hits.push({ en: p.en, kh: p.kh, code: p.code });
        for (const d of p.districts) {
          hits.push({ en: d.en, kh: d.kh, code: d.code });
          for (const c of d.communes) {
            hits.push({ en: c.en, kh: c.kh, code: c.code });
            for (const v of c.villages) hits.push({ en: v.en, kh: v.kh, code: v.code });
          }
        }
      }
      placeIndex = hits;
      return hits;
    });
  }
  return placeIndexPromise;
}

// A lazily-loaded list of ~1,850 common Khmer words for the search's "did you
// mean…" autocomplete. Kept out of the initial bundle; loaded the first time a
// Khmer character is typed.
let khmerWords: string[] | null = null;
let khmerWordsPromise: Promise<string[]> | null = null;
function loadKhmerWords(): Promise<string[]> {
  if (!khmerWordsPromise) {
    khmerWordsPromise = import("@/data/khmer-words.json").then((mod) => {
      khmerWords = (mod.default ?? mod) as string[];
      return khmerWords;
    });
  }
  return khmerWordsPromise;
}

// A small, hand-picked set of broadly useful tools shown to first-time visitors
// who have no favorites or recents yet — gives an immediate sense of what the
// workbench can do instead of a cold wall of 13 categories.
const STARTER_TOOL_IDS = [
  "pdf-merge",
  "background-remover",
  "digit-converter",
  "qr-generator",
  "image-optimizer",
  "file-compressor",
];

// Pool of quick-search chips shown under the search box. A random handful is
// shown each visit (see HOME_CHIP_COUNT) so people keep discovering tools.
const HOME_CHIPS: { q: string; en: string; km: string }[] = [
  { q: "merge pdf", en: "Merge PDF", km: "បញ្ចូល PDF" },
  { q: "khmer digits", en: "Khmer digits", km: "លេខខ្មែរ" },
  { q: "khqr", en: "KHQR", km: "KHQR" },
  { q: "background", en: "Remove background", km: "លុបផ្ទៃខាងក្រោយ" },
  { q: "json", en: "Format JSON", km: "JSON" },
  { q: "postal code", en: "Postal code", km: "លេខប្រៃសណីយ៍" },
  { q: "qr code", en: "QR code", km: "កូដ QR" },
  { q: "word count", en: "Word count", km: "រាប់ពាក្យ" },
  { q: "compress", en: "Compress file", km: "បង្រួមឯកសារ" },
  { q: "color", en: "Color converter", km: "បម្លែងពណ៌" },
  { q: "resize image", en: "Resize image", km: "ប្តូរទំហំរូប" },
  { q: "riel", en: "Riel ↔ USD", km: "រៀល ↔ ដុល្លារ" },
  { q: "romanize", en: "Romanize Khmer", km: "សូរខ្មែរ" },
  { q: "timestamp", en: "Timestamp", km: "ត្រាពេលវេលា" },
  { q: "base64", en: "Base64", km: "Base64" },
  { q: "hash", en: "Hash", km: "Hash" },
  { q: "age", en: "Age calculator", km: "គណនាអាយុ" },
  { q: "distance", en: "Place distance", km: "ចម្ងាយទីកន្លែង" },
  { q: "sentence", en: "Analyze sentence", km: "វិភាគប្រយោគ" },
  { q: "loan", en: "True loan cost", km: "តម្លៃកម្ចីពិត" },
  { q: "lunar", en: "Khmer lunar date", km: "ថ្ងៃចន្ទគតិ" },
  { q: "summarize", en: "Summarize Khmer", km: "សង្ខេបខ្មែរ" },
];
const HOME_CHIP_COUNT = 6;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Tools added in the current Monday–Sunday week (Asia/Phnom_Penh), newest first. */
function addedThisWeek() {
  const ppNow = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Phnom_Penh" }));
  const dow = ppNow.getDay();
  const mon = new Date(ppNow);
  mon.setDate(ppNow.getDate() + (dow === 0 ? -6 : 1 - dow));
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  // addedOn is either "2026-08-03" (midnight in Phnom Penh) or a full ISO timestamp.
  const parseTs = (s: string) => new Date(s.includes("T") ? s : s + "T00:00:00+07:00").getTime();
  const weekStart = parseTs(`${ymd(mon)}T00:00:00+07:00`);
  const weekEnd = parseTs(`${ymd(sun)}T23:59:59+07:00`);
  const tools = TOOLS.filter((t): t is typeof t & { addedOn: string } => {
    if (typeof t.addedOn !== "string") return false;
    const ts = parseTs(t.addedOn);
    return ts >= weekStart && ts <= weekEnd;
  }).sort((a, b) => parseTs(b.addedOn) - parseTs(a.addedOn));
  return { date: `${ymd(mon)} – ${ymd(sun)}`, tools };
}

/** The newest tools by `addedOn`, for when nothing was added this week. */
const parseAdded = (s: string) => new Date(s.includes("T") ? s : s + "T00:00:00+07:00").getTime();
const LATEST_TOOLS = TOOLS.filter((t): t is typeof t & { addedOn: string } => typeof t.addedOn === "string")
  .sort((a, b) => parseAdded(b.addedOn) - parseAdded(a.addedOn))
  .slice(0, 5);

/** How many registry tools sit on each shelf (computed once from the registry). */
const SHELF_COUNTS = new Map(SHELVES.map((shelf) => [shelf.id, TOOLS.filter((tool) => shelf.categories.includes(tool.category)).length]));
/** The example tools named on each shelf tile. */
const SHELF_EXAMPLES = new Map(SHELVES.map((shelf) => [shelf.id, shelf.examples.map((id) => TOOLS.find((tool) => tool.id === id)).filter((tool): tool is (typeof TOOLS)[number] => Boolean(tool))]));

/** Search reads the hand-written descriptions and category names too, so "make my photo smaller" finds the optimizer. */
const SEARCH_OPTIONS = {
  describe: (doc: SearchDoc) => {
    const tool = doc as (typeof TOOLS)[number];
    if (!hasToolBlurb(tool.id)) return undefined;
    const blurb = toolWhatItDoes(tool);
    return `${blurb.en} ${blurb.km}`;
  },
  categoryText: (category: string) => {
    const meta = CATEGORY_META[category as Category];
    return meta ? `${meta.label} ${meta.khmer}` : "";
  },
};

export default function Home() {
  const { text: t } = useLanguage();
  const router = useRouter();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [filter, setFilter] = useState("");
  // Apply ?q= after hydration: reading it during the first render made the client markup differ
  // from the pre-rendered page (React error #418), which forced a full client re-render.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    // One-time read of the URL after mount (SSR-safe).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (q) setFilter(q);
  }, []);
  // The category lists moved to Explore; keep old /#cat-<category> links working.
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#cat-")) router.replace(`/explore${hash}`);
  }, [router]);
  const parsedFilter = useMemo(() => parseIntent(filter), [filter]);
  const isCalculationIntent = Boolean(filter.trim() && parsedFilter.toolId && parsedFilter.domain !== "tool" && parsedFilter.domain !== "khmer");
  // A recognized calculation belongs to its routed calculator, not the tool search.
  const search = useMemo(() => (isCalculationIntent ? { hits: [] } : searchTools(filter, TOOLS, SEARCH_OPTIONS)), [filter, isCalculationIntent]);
  const [placeIndexReady, setPlaceIndexReady] = useState(false);
  useEffect(() => {
    let alive = true;
    loadPlaceIndex()
      .then(() => {
        if (alive) setPlaceIndexReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // Randomise the quick-search chips on each visit. Start from a stable slice so
  // server and client markup match, then shuffle once after hydration.
  const [chips, setChips] = useState(() => HOME_CHIPS.slice(0, HOME_CHIP_COUNT));
  useEffect(() => { setChips(shuffle(HOME_CHIPS).slice(0, HOME_CHIP_COUNT)); }, []); // eslint-disable-line react-hooks/set-state-in-effect

  // Khmer word autocomplete: load the word list the first time a Khmer character
  // appears in the query, then offer "did you mean…" completions.
  const [khmerWordsReady, setKhmerWordsReady] = useState(false);
  const queryHasKhmer = /[ក-៿]/.test(filter);
  useEffect(() => {
    if (!queryHasKhmer || khmerWordsReady) return;
    let alive = true;
    loadKhmerWords().then(() => { if (alive) setKhmerWordsReady(true); }).catch(() => {});
    return () => { alive = false; };
  }, [queryHasKhmer, khmerWordsReady]);

  const wordSuggestions = useMemo(() => {
    const q = filter.trim();
    if (!queryHasKhmer || !khmerWordsReady || !khmerWords || [...q].length < 1) return [] as string[];
    const starts: string[] = [];
    const contains: string[] = [];
    for (const w of khmerWords) {
      if (w === q) continue;
      if (w.startsWith(q)) starts.push(w);
      else if (w.includes(q)) contains.push(w);
      if (starts.length >= 8) break;
    }
    return [...starts, ...contains].slice(0, 8);
  }, [filter, queryHasKhmer, khmerWordsReady]);

  const { value: favorites, setValue: setFavorites } = useLocalStorage<string[]>(STORAGE_KEYS.favorites, []);
  const { value: recents } = useLocalStorage<string[]>(STORAGE_KEYS.recents, []);

  const smartSuggestions = useMemo(() => {
    const value = filter.trim();
    if (!value) return [] as typeof TOOLS;
    if (isCalculationIntent) return [] as typeof TOOLS;
    const ids: string[] = [];
    const push = (...toolIds: string[]) => ids.push(...toolIds);
    // A confident search match ("ខ្ញុំចង់បង្កើត CV" → CV builder) leads; the pattern detectors below follow.
    if ((search.hits[0]?.score ?? 0) >= 30) search.hits.slice(0, 3).forEach(({ tool }) => push(tool.id));
    if (/^eyJ[a-z0-9_-]+\./i.test(value)) push("jwt-decoder", "base64");
    if (/^\s*[-\w]+\s*,\s*[-\w]+(?:\s*\n|$)/.test(value)) push("csv-json", "csv-to-markdown");
    if (/^-?\d+\.\d+\s*,\s*-?\d+\.\d+$/.test(value)) push("dms-converter", "geojson-formatter", "utm-converter");
    if (/\b(ភូមិ|ឃុំ|សង្កាត់|ស្រុក|ខណ្ឌ|ខេត្ត|ក្រុង|village|commune|district|province|address|street)\b/i.test(value)) push("address-formatter", "province-lookup", "postal-code-finder");
    // Typing a real place name or admin code (e.g. Siem Reap, សៀមរាប, 1702)
    // recommends the Administrative Hierarchy browser. Short queries must be
    // exact matches so generic 2-3 letter words don't trigger address hits.
    if (placeIndexReady && placeIndex) {
      const q = value.trim().toLowerCase();
      const isPlace =
        q.length >= 3
          ? placeIndex.some((p) => p.code.includes(q) || p.en.toLowerCase().includes(q) || p.kh.includes(q))
          : placeIndex.some((p) => p.code === q || p.en.toLowerCase() === q || p.kh === q);
      if (isPlace) push("administrative-hierarchy", "address-formatter", "province-lookup");
    }
    if (/\b(state|government|police|military|រដ្ឋ|ប៉ូលិស|យោធា)\b/i.test(value)) push("government-plate-parser", "government-plate-lookup", "vehicle-plate");
    if (/\b(bcg|hepb?|opv|ipv|dpt|hib|pcv|mr|measles|rubella|je|japanese encephalitis|vitamin\s*a|deworming|vaccine|vaccination|ថ្នាំបង្ការ|វីតាមីន)\b/i.test(value)) push("yellow-card-tracker");
    if (/(?:^|\s)(?:\+?855|0[1-9]\d{7,8})(?:\s|$)/.test(value)) push("phone-formatter", "phone-number-cleaner");
    if (/^\d{6}$/.test(value)) push("administrative-code-decoder", "postal-code-finder", "province-lookup");
    // A money amount / bare number (e.g. 1,917,590.55, $50000, 100.50, ១,៩១៧) —
    // recommend the tools that spell it out in words, English and Khmer.
    if (/^[$€£៛]?\s*[\d០-៩][\d០-៩,\s]*(?:[.។][\d០-៩]+)?\s*(?:usd|khr|riel|dollars?|cents?|រៀល|ដុល្លារ|សេន)?$/i.test(value)
      && value.replace(/[^\d០-៩]/g, "").length >= 2) push("currency-to-words", "number-spellout", "riel-usd");
    if (/\b(plate|license|number plate|ស្លាកលេខ)\b/i.test(value) || /\d{1,2}[A-Z]{1,3}[- ]?\d{3,5}/i.test(value)) push("government-plate-parser", "government-plate-lookup", "vehicle-plate", "khmer-numerology");
    // A Khmer word or phrase \u2014 surface the tools that help you look it up,
    // analyse it, correct it, or convert it.
    if (/[\u1780-\u17ff]/.test(value)) push("khmer-lexicon", "khmer-homophone-corrector", "khmer-sentence-analyzer", "romanization", "khmer-word-counter", "khmer-unicode-normalizer");
    try { JSON.parse(value); push("json-formatter", "json-to-typescript", "json-data-converter"); } catch { /* not JSON */ }
    if (/^\s*[{[]/.test(value) && /\}\s*$|\]\s*$/.test(value)) push("json-formatter", "jsonl-validator");

    // Then the best matches from the intent-aware search over every tool.
    search.hits.slice(0, 5).forEach(({ tool }) => push(tool.id));
    return [...new Set(ids)].map((id) => TOOLS.find((tool) => tool.id === id)).filter(Boolean) as typeof TOOLS;
  }, [filter, isCalculationIntent, placeIndexReady, search]);


  const openTool = useCallback((id: string) => router.push(toolHref(id)), [router]);
  const toggleFavorite = useCallback(
    (id: string) => setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [id, ...prev])),
    [setFavorites]
  );

  const filteredByCategory = useMemo(() => {
    const map = new Map<Category, typeof TOOLS>();
    // Categories in the order of their best match, tools in score order within each.
    for (const { tool } of search.hits) map.set(tool.category, [...(map.get(tool.category) ?? []), tool]);
    return map;
  }, [search]);

  const byId = useMemo(() => new Map(TOOLS.map((tool) => [tool.id, tool])), []);
  const toTools = useCallback((ids: string[]) => ids.map((id) => byId.get(id)).filter(Boolean) as typeof TOOLS, [byId]);
  const recentTools = useMemo(() => toTools(recents).slice(0, 4), [recents, toTools]);
  const favoriteTools = useMemo(() => toTools(favorites).slice(0, 4), [favorites, toTools]);
  const starterTools = useMemo(() => toTools(STARTER_TOOL_IDS), [toTools]);
  const isColdStart = recentTools.length === 0 && favoriteTools.length === 0;
  const thisWeek = useMemo(() => addedThisWeek(), []);
  const searching = filter.trim() !== "";

  return (
    <main className="home-main relative min-h-screen pb-16">
      <AppTopNav />

      <div className="mx-auto max-w-[77rem] px-5 sm:px-10">
        <div className={`mt-8 grid gap-8 sm:mt-12 ${searching ? "" : "lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"}`}>
          <section aria-labelledby="desk-title" className="min-w-0">
            <h1 id="desk-title" className="desk-title">
              <LangText en="What do you need to do?" km="តើអ្នកត្រូវការធ្វើអ្វី?" />
            </h1>
            <p className="mt-2 max-w-xl text-sm text-[var(--ink-dim)]">
              {t(
                `Type, paste or try a sum. ${TOTAL} free tools, most of them running on this device.`,
                `វាយ បិទភ្ជាប់ ឬសាកល្បងគណនា។ ឧបករណ៍ឥតគិតថ្លៃ ${toKh(TOTAL)} មុខ ភាគច្រើនដំណើរការលើឧបករណ៍នេះ។`
              )}
            </p>
            {/* On phones the composer floats at the bottom, above the tab bar; on larger screens it sits here. */}
            <Composer
              mode="live"
              value={filter}
              onChange={setFilter}
              onSubmit={() => document.getElementById("tool-results")?.scrollIntoView({ behavior: preferredScrollBehavior(), block: "start" })}
              className="composer-home mt-5"
            />
            <div className="mt-3 flex flex-wrap gap-2" aria-label={t("Try a search", "សាកល្បងស្វែងរក")}>
              {chips.map((c) => (
                <button key={c.q} type="button" className="desk-chip" onClick={() => setFilter(c.q)}>
                  <LangText en={c.en} km={c.km} />
                </button>
              ))}
            </div>

            {wordSuggestions.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="desk-section-title">{t("Did you mean", "តើអ្នកចង់មានន័យថា")}</span>
                {wordSuggestions.map((w) => (
                  <button key={w} type="button" onClick={() => setFilter(w)} lang="km" className="desk-chip font-khmer">
                    {w}
                  </button>
                ))}
              </div>
            )}

            {"corrected" in search && search.corrected && (
              <p className="mt-3 text-sm text-[var(--ink-dim)]">
                {t("Showing results for", "បង្ហាញលទ្ធផលសម្រាប់")} <span className="font-semibold text-[var(--ink)]">{search.corrected}</span>
              </p>
            )}

            {!searching && (
              <>
                <TodayStrip />
                {thisWeek.tools.length > 0 ? (
                  <NewTools tools={thisWeek.tools.slice(0, 5)} title={{ en: "New this week", km: "ថ្មីសប្តាហ៍នេះ" }} allHref="#this-week-title" />
                ) : (
                  <NewTools tools={LATEST_TOOLS} title={{ en: "Recently added", km: "ទើបបន្ថែមថ្មីៗ" }} allHref="/changelog" />
                )}
              </>
            )}

            {smartSuggestions.length > 0 && (
              <div className="mt-5">
                <h2 className="desk-section-title mb-2">{t("Best matches", "ត្រូវគ្នាបំផុត")}</h2>
                <ToolGrid tools={smartSuggestions.slice(0, 6)} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showBlurb />
              </div>
            )}
          </section>

          {!searching && (
            <aside className="min-w-0 space-y-6" aria-label={t("Your desk", "តុធ្វើការរបស់អ្នក")}>
              {isColdStart ? (
                <section>
                  <h2 className="desk-section-title mb-2">{t("Start here", "ចាប់ផ្តើមនៅទីនេះ")}</h2>
                  <ToolGrid tools={starterTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} singleColumn showBlurb />
                </section>
              ) : (
                <>
                  {recentTools.length > 0 && (
                    <section>
                      <h2 className="desk-section-title mb-2">{t("Continue", "បន្ត")}</h2>
                      <ToolGrid tools={recentTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} singleColumn />
                    </section>
                  )}
                  {favoriteTools.length > 0 && (
                    <section>
                      <h2 className="desk-section-title mb-2 flex items-center gap-1.5"><Star size={13} className="text-[var(--gold-text)]" fill="currentColor" aria-hidden />{t("Favorites", "ចំណូលចិត្ត")}</h2>
                      <ToolGrid tools={favoriteTools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} singleColumn />
                    </section>
                  )}
                  <Link href="/shelf" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--gold-text)] hover:underline">
                    {t("Open your shelf", "បើកធ្នើរបស់អ្នក")} <ArrowRight size={14} aria-hidden />
                  </Link>
                </>
              )}
            </aside>
          )}
        </div>

        {!searching && <DiscoverySection favorites={favorites} onToggleFavorite={toggleFavorite} onSelect={openTool} />}

        {!searching && (
          <section className="mt-12" aria-labelledby="shelves-title">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="shelves-title" className="font-display text-lg font-semibold text-[var(--ink)]">{t("Shelves", "ធ្នើ")}</h2>
              <Link href="/explore" className="text-sm font-semibold text-[var(--gold-text)] hover:underline">{t(`All ${TOTAL} tools`, `ឧបករណ៍ទាំង ${toKh(TOTAL)} មុខ`)}</Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SHELVES.map((shelf) => {
                const count = SHELF_COUNTS.get(shelf.id) ?? 0;
                return (
                  <Link key={shelf.id} href={exploreHref({ shelf: shelf.id })} className="shelf-tile" style={{ ["--shelf" as string]: shelf.tint }}>
                    <span className="shelf-dot" aria-hidden />
                    <span className="shelf-tile-name">{t(shelf.label, shelf.khmer)}</span>
                    <span className="shelf-tile-count">{t(`${count} tools`, `ឧបករណ៍ ${toKh(count)} មុខ`)}</span>
                    <span className="shelf-tile-examples">
                      {(SHELF_EXAMPLES.get(shelf.id) ?? []).map((tool) => t(tool.title, tool.khmerTitle ?? toKhmerToolTitle(tool.title))).join(" · ")}
                    </span>
                  </Link>
                );
              })}
              <Link href="/changelog" className="shelf-tile" style={{ ["--shelf" as string]: "var(--ink-dim)" }}>
                <span className="shelf-dot" aria-hidden />
                <span className="shelf-tile-name">{t("Changelog", "បញ្ជីផ្លាស់ប្តូរ")}</span>
                <span className="shelf-tile-count">{t("Every tool by date", "ឧបករណ៍ទាំងអស់តាមកាលបរិច្ឆេទ")}</span>
              </Link>
            </div>
          </section>
        )}

        {!searching && (
          <section className="mt-12" aria-labelledby="telegram-title">
            <h2 id="telegram-title" className="mb-3 font-display text-lg font-semibold text-[var(--ink)]">{t("On Telegram", "នៅលើ Telegram")}</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a href={TELEGRAM_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="shelf-tile" style={{ ["--shelf" as string]: "#229ed9" }}>
                <span className="shelf-dot" aria-hidden />
                <span className="shelf-tile-name">{t("Channel", "ឆានែល")} · @onetwo3tool</span>
                <span className="shelf-tile-count">{t("Word of the day, tool of the day and new tools", "ពាក្យប្រចាំថ្ងៃ ឧបករណ៍ប្រចាំថ្ងៃ និងឧបករណ៍ថ្មីៗ")}</span>
              </a>
              <a href={TELEGRAM_BOT_URL} target="_blank" rel="noopener noreferrer" className="shelf-tile" style={{ ["--shelf" as string]: "#229ed9" }}>
                <span className="shelf-dot" aria-hidden />
                <span className="shelf-tile-name">{t("Bot", "បូត")} · @mouypibeibot</span>
                <span className="shelf-tile-count">{t("Find tools, glossary terms, rates and more in chat", "រកឧបករណ៍ ពាក្យបច្ចេកទេស អត្រាប្តូរប្រាក់ និងច្រើនទៀត ក្នុងការជជែក")}</span>
              </a>
            </div>
          </section>
        )}

        {!searching && thisWeek.tools.length > 0 && (
          <section className="recently-added mt-12" aria-labelledby="this-week-title">
            <div className="mb-3 flex flex-wrap items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
              <h2 id="this-week-title" className="font-display text-base font-semibold text-[var(--ink)]">{t("Added this week", "បានបន្ថែមសប្តាហ៍នេះ")}</h2>
              <span className="text-xs text-[var(--ink-faint)]">
                {t(`${thisWeek.tools.length} tools (${thisWeek.date})`, `ឧបករណ៍ ${toKh(thisWeek.tools.length)} មុខ (${thisWeek.date})`)}
              </span>
            </div>
            <ToolGrid tools={thisWeek.tools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showNewBadge showBlurb />
          </section>
        )}

        {searching && (
          <div id="tool-results" className="mt-10 scroll-mt-20">
            {[...filteredByCategory].map(([cat, tools]) => {
              const meta = CATEGORY_META[cat];
              return (
                <Suspense key={cat}>
                  <section className="mb-8">
                    <div className="mb-3 flex items-center gap-2.5 border-b border-[var(--ground-line)] pb-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} aria-hidden />
                      <h2 className="font-display text-base font-semibold text-[var(--ink)]">{t(meta.label, meta.khmer)}</h2>
                      <span className="ml-auto text-xs text-[var(--ink-faint)]">{t(`${tools.length} tools`, `${toKh(tools.length)} ឧបករណ៍`)}</span>
                    </div>
                    <ToolGrid tools={tools} onSelect={openTool} favorites={favorites} onToggleFavorite={toggleFavorite} showBlurb />
                  </section>
                </Suspense>
              );
            })}
            {filteredByCategory.size === 0 && smartSuggestions.length === 0 && !isCalculationIntent && (
              <p className="py-16 text-center text-sm text-[var(--ink-faint)]">{t(`No tool matches “${filter}”.`, `រកមិនឃើញឧបករណ៍ដែលត្រូវនឹង “${filter}” ទេ។`)}</p>
            )}
          </div>
        )}
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} onSelect={openTool} />
    </main>
  );
}
