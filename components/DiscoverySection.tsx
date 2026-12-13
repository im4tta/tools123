"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Shuffle, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { ToolGrid } from "@/components/ToolGrid";
import { PICK_SETS, pickTools, surpriseTool, toolOfTheDay } from "@/lib/discovery";
import { toolWhatItDoes } from "@/lib/seo";
import { shelfOfCategory } from "@/lib/shelves";
import type { ToolDef } from "@/lib/tools";
import { toolHref } from "@/lib/toolRoutes";

/**
 * A compact strip with the tool of the day (the same pick as the Telegram bot and channel) and a small shuffle
 * button that opens a random tool. Sits under Home's composer.
 */
export function TodayStrip() {
  const { text: t } = useLanguage();
  const router = useRouter();
  // The page is pre-rendered, so the day is only known in the browser; until then the strip keeps its space.
  const [today, setToday] = useState<ToolDef | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setToday(toolOfTheDay()), []);
  const blurb = today ? toolWhatItDoes(today) : null;
  const shelf = today ? shelfOfCategory(today.category) : null;

  return (
    <div className="today-strip" style={{ ["--shelf" as string]: shelf?.tint ?? "var(--gold)" }}>
      <div className="min-w-0 flex-1 basis-[15rem]">
        <span className="today-strip-label">
          <Sparkles size={13} aria-hidden /> {t("Tool of the day", "ឧបករណ៍ប្រចាំថ្ងៃ")}
        </span>
        {today && blurb ? (
          <>
            <Link href={toolHref(today.id)} className="today-strip-title">{t(today.title, today.khmerTitle ?? today.title)}</Link>
            <p className="today-strip-blurb">{t(blurb.en, blurb.km)}</p>
          </>
        ) : (
          <div className="h-[2.6rem]" aria-hidden />
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1.5 self-center">
        {today && (
          <Link href={toolHref(today.id)} className="discover-try">
            {t("Try it", "សាកល្បង")} <ArrowRight size={15} aria-hidden />
          </Link>
        )}
        <button
          type="button"
          className="today-shuffle"
          onClick={() => router.push(toolHref(surpriseTool(today?.id).id))}
          aria-label={t("Surprise me: open a random tool", "សាកឧបករណ៍ចៃដន្យ")}
          title={t("Surprise me", "សាកឧបករណ៍ចៃដន្យ")}
        >
          <Shuffle size={17} aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Tools added most recently, as small links (from each tool's `addedOn` in the registry). */
export function NewTools({ tools, title, allHref }: { tools: ToolDef[]; title: { en: string; km: string }; allHref: string }) {
  const { text: t } = useLanguage();
  if (tools.length === 0) return null;
  return (
    <div className="mt-5">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="desk-section-title flex items-center gap-1.5">
          <span className="new-tool-badge rounded bg-[var(--latch)] px-1 py-0.5 text-[9px] font-bold leading-none text-[var(--latch-ink)]">{t("NEW", "ថ្មី")}</span>
          {t(title.en, title.km)}
        </h2>
        <Link href={allHref} className="text-xs font-semibold text-[var(--gold-text)] hover:underline">{t("See all", "មើលទាំងអស់")}</Link>
      </div>
      <div className="flex flex-wrap gap-2">
        {tools.map((tool) => (
          <Link key={tool.id} href={toolHref(tool.id)} className="desk-chip">
            {t(tool.title, tool.khmerTitle ?? tool.title)}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Hand-picked tools by task. Every pick is editorial; nothing here claims to be "most popular". */
export function DiscoverySection({ favorites, onToggleFavorite, onSelect }: { favorites: string[]; onToggleFavorite: (id: string) => void; onSelect: (id: string) => void }) {
  const { text: t } = useLanguage();
  const [setId, setSetId] = useState(PICK_SETS[0].id);
  const set = PICK_SETS.find((s) => s.id === setId) ?? PICK_SETS[0];
  const tools = useMemo(() => pickTools(set), [set]);

  return (
    <section className="mt-12" aria-labelledby="discover-title">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="discover-title" className="font-display text-lg font-semibold text-[var(--ink)]">{t("Best tools for…", "ឧបករណ៍ល្អបំផុតសម្រាប់…")}</h2>
        <span className="text-xs text-[var(--ink-faint)]">{t("Picked by 123 Toolbox", "ជ្រើសរើសដោយ 123 Toolbox")}</span>
      </div>
      <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label={t("Choose a task", "ជ្រើសការងារ")}>
        {PICK_SETS.map((s) => (
          <button key={s.id} type="button" className="desk-chip shrink-0" aria-pressed={s.id === set.id} onClick={() => setSetId(s.id)}>
            {t(s.en, s.km)}
          </button>
        ))}
      </div>
      <ToolGrid tools={tools} onSelect={onSelect} favorites={favorites} onToggleFavorite={onToggleFavorite} showBlurb />
    </section>
  );
}
