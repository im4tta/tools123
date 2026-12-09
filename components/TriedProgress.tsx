"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { getToolUsage } from "@/lib/export";
import { SHELVES } from "@/lib/shelves";
import { TOOLS } from "@/lib/tools";
import { toolHref } from "@/lib/toolRoutes";
import { toKhmerNumerals } from "@/lib/khmer-number-words";

const toKh = (n: number) => toKhmerNumerals(String(n));

/**
 * "You've tried 12 of 910 tools": how many tools this browser has opened, per shelf, with a button to try an
 * untried one. Read from the usage counts and recent list kept in this browser only; nothing is sent anywhere.
 */
export function TriedProgress({ recents }: { recents: string[] }) {
  const { text: t } = useLanguage();
  const router = useRouter();
  const [used, setUsed] = useState<Set<string> | null>(null);
  // localStorage is only readable after mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setUsed(new Set([...Object.keys(getToolUsage()), ...recents])), [recents]);

  const rows = useMemo(() => {
    if (!used) return [];
    return SHELVES.map((shelf) => {
      const tools = TOOLS.filter((tool) => shelf.categories.includes(tool.category));
      const untried = tools.filter((tool) => !used.has(tool.id));
      return { shelf, total: tools.length, tried: tools.length - untried.length, untried: untried.filter((tool) => !tool.props) };
    });
  }, [used]);

  if (!used) return null;
  const tried = TOOLS.filter((tool) => used.has(tool.id)).length;
  const share = TOOLS.length ? tried / TOOLS.length : 0;

  return (
    <section className="mt-10" aria-labelledby="shelf-tried">
      <div className="mb-3 flex flex-wrap items-baseline gap-2 border-b border-[var(--ground-line)] pb-2">
        <h2 id="shelf-tried" className="font-display text-base font-semibold text-[var(--ink)]">
          {t(`You've tried ${tried} of ${TOOLS.length} tools`, `អ្នកបានសាកល្បង ${toKh(tried)} ក្នុងចំណោម ${toKh(TOOLS.length)} ឧបករណ៍`)}
        </h2>
        <span className="text-xs text-[var(--ink-faint)]">{t("Counted in this browser only", "រាប់តែក្នុងកម្មវិធីរុករកនេះ")}</span>
      </div>
      <div className="tried-bar" role="img" aria-label={t(`${Math.round(share * 100)} percent tried`, `បានសាកល្បង ${toKh(Math.round(share * 100))} ភាគរយ`)}>
        <span style={{ width: `${Math.max(share * 100, tried ? 1 : 0)}%` }} />
      </div>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {rows.map(({ shelf, total, tried: n, untried }) => (
          <li key={shelf.id} className="tried-row" style={{ ["--shelf" as string]: shelf.tint }}>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-[var(--ink)]">{t(shelf.label, shelf.khmer)}</span>
                <span className="shrink-0 text-xs tabular-nums text-[var(--ink-dim)]">{t(`${n} / ${total}`, `${toKh(n)} / ${toKh(total)}`)}</span>
              </div>
              <div className="tried-bar tried-bar-sm mt-1.5"><span style={{ width: `${total ? (n / total) * 100 : 0}%` }} /></div>
            </div>
            {untried.length > 0 && (
              <button
                type="button"
                className="tried-next"
                onClick={() => router.push(toolHref(untried[Math.floor(Math.random() * untried.length)].id))}
                aria-label={t(`Try a new tool from ${shelf.label}`, `សាកឧបករណ៍ថ្មីពី ${shelf.khmer}`)}
              >
                <Shuffle size={15} aria-hidden /> {t("Try one", "សាកមួយ")}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
