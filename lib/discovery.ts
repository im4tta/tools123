// Helping people find good tools: the tool of the day, "Surprise me" and hand-picked sets by task.
// All picks are chosen by 123 Toolbox (editorial), not measured popularity: the site has no usage numbers to show.
import { TOOLS, type ToolDef } from "@/lib/tools";
import { hasToolBlurb } from "@/lib/seo";

/** Hand-built tools (not generated unit pairs) that have a real description, so a featured pick can say what it does. */
export const FEATURABLE: ToolDef[] = TOOLS.filter((t) => !t.props && hasToolBlurb(t.id));

/** Day number on the Cambodia (UTC+7) calendar: the same for everyone on that day. */
export function cambodiaDay(now: Date): number {
  return Math.floor((now.getTime() + 7 * 3_600_000) / 86_400_000);
}

/** A random featured tool, other than `exclude`. */
export function surpriseTool(exclude?: string): ToolDef {
  const pool = FEATURABLE.filter((t) => t.id !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

export interface PickSet {
  id: string;
  en: string;
  km: string;
  ids: string[];
}

/** Six tools per task, picked by hand. Missing ids are skipped. */
export const PICK_SETS: PickSet[] = [
  { id: "office", en: "Office work", km: "ការងារការិយាល័យ", ids: ["pdf-merge", "pdf-sign", "images-to-pdf", "file-compressor", "document-number-generator", "resume-builder"] },
  { id: "money", en: "Money in Cambodia", km: "លុយនៅកម្ពុជា", ids: ["riel-usd", "khmer-cash-counter", "khmer-mixed-change", "khqr-generator", "cambodia-tax", "salary-calculator"] },
  { id: "khmer", en: "Writing Khmer", km: "សរសេរខ្មែរ", ids: ["number-to-words", "digit-converter", "khmer-spell-suggester", "khmer-keyboard-lessons", "glossaries", "date-formatter"] },
  { id: "students", en: "Students", km: "សិស្ស និស្សិត", ids: ["percentage-calculator", "statistics-calculator", "khmer-leitner-flashcards", "word-counter", "pomodoro-timer", "geometry-calculator"] },
  { id: "photos", en: "Photos", km: "រូបថត", ids: ["background-remover", "image-optimizer", "passport-photo", "image-editor", "screenshot-ocr", "document-scanner"] },
  { id: "dev", en: "Developers", km: "អ្នកអភិវឌ្ឍន៍", ids: ["json-formatter", "base64", "jwt-decoder", "hash", "timestamp", "regex-tester"] },
];

const BY_ID = new Map(TOOLS.map((t) => [t.id, t]));
export const pickTools = (set: PickSet): ToolDef[] => set.ids.map((id) => BY_ID.get(id)).filter((t): t is ToolDef => Boolean(t));

/** The daily rotation: the hand-picked tools above that have a description (the best ones, not obscure ones). */
const DAILY: ToolDef[] = [...new Set(PICK_SETS.flatMap((set) => set.ids))]
  .map((id) => BY_ID.get(id))
  .filter((t): t is ToolDef => Boolean(t) && hasToolBlurb((t as ToolDef).id));

/** The tool of the day: the same for the site, the bot and the channel post. */
export function toolOfTheDay(now = new Date()): ToolDef {
  const pool = DAILY.length ? DAILY : FEATURABLE;
  return pool[cambodiaDay(now) % pool.length];
}
