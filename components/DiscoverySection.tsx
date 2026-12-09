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
import { CATEGORY_META, type ToolDef } from "@/lib/tools";
import { toolHref } from "@/lib/toolRoutes";

/**
 * Home's discovery block: the tool of the day (the same pick as the Telegram bot and channel), a "Surprise me"
 * button, and hand-picked tools by task. Every pick is editorial; nothing here claims to be "most popular".
 */
export function DiscoverySection({ favorites, onToggleFavorite, onSelect }: { favorites: string[]; onToggleFavorite: (id: string) => void; onSelect: (id: string) => void }) {
  const { text: t } = useLanguage();
  const router = useRouter();
  // The page is pre-rendered, so the day is only known in the browser; until then the card keeps its space.
  const [today, setToday] = useState<ToolDef | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setToday(toolOfTheDay()), []);
  const [setId, setSetId] = useState(PICK_SETS[0].id);
  const set = PICK_SETS.find((s) => s.id === setId) ?? PICK_SETS[0];
  const tools = useMemo(() => pickTools(set), [set]);
  const blurb = today ? toolWhatItDoes(today) : null;
  const shelf = today ? shelfOfCategory(today.category) : null;

  return (
    <section className="mt-12" aria-labelledby="discover-title">
      <h2 id="discover-title" className="mb-3 font-display text-lg font-semibold text-[var(--ink)]">{t("Discover", "ស្វែងយល់")}</h2>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="discover-today" style={{ ["--shelf" as string]: shelf?.tint ?? "var(--gold)" }}>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-dim)]">
            <Sparkles size={14} aria-hidden /> {t("Tool of the day", "ឧបករណ៍ប្រចាំថ្ងៃ")}
          </span>
          {today && blurb ? (
            <>
              <h3 className="mt-2 font-display text-2xl font-bold leading-tight text-[var(--ink)]">{t(today.title, today.khmerTitle ?? today.title)}</h3>
              <p className="mt-1.5 max-w-prose text-sm text-[var(--ink-dim)]">{t(blurb.en, blurb.km)}</p>
              <p className="mt-1 text-xs text-[var(--ink-faint)]">{t(CATEGORY_META[today.category].label, CATEGORY_META[today.category].khmer)}</p>
              <Link href={toolHref(today.id)} className="discover-try mt-4">
                {t("Try it", "សាកល្បង")} <ArrowRight size={16} aria-hidden />
              </Link>
            </>
          ) : (
            <div className="mt-2 h-[8.5rem]" aria-hidden />
          )}
        </div>
        <button type="button" className="discover-surprise" onClick={() => router.push(toolHref(surpriseTool(today?.id).id))}>
          <Shuffle size={22} aria-hidden />
          <span className="text-base font-semibold text-[var(--ink)]">{t("Surprise me", "សាកឧបករណ៍ចៃដន្យ")}</span>
          <span className="text-sm text-[var(--ink-dim)]">{t("Open a random tool you may not know yet.", "បើកឧបករណ៍ចៃដន្យ ដែលអ្នកប្រហែលមិនទាន់ស្គាល់។")}</span>
        </button>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-[var(--ink)]">{t("Best tools for…", "ឧបករណ៍ល្អបំផុតសម្រាប់…")}</h3>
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
      </div>
    </section>
  );
}
