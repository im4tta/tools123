import type { Category } from "@/lib/tools";

/**
 * Shelves: a browsing layer that groups the registry's 18 categories into seven places to look.
 * Shelves never replace `tool.category` — URLs, `#cat-*` anchors (now on /explore), SEO and saved state still use
 * the category. The Khmer shelf names are built from the existing category labels in
 * CATEGORY_META and still need a native-speaker review before they are treated as final.
 */
export type ShelfId = "khmer" | "documents" | "media" | "numbers" | "code" | "cambodia" | "play";

export type Shelf = {
  id: ShelfId;
  label: string;
  khmer: string;
  /** Categories on this shelf, in display order. */
  categories: Category[];
  /** CSS colour used for the shelf's tint (a theme variable, so it follows light/dark). */
  tint: string;
  /** Three well-known tools named on the shelf's Home tile, so people see what is inside before opening it. */
  examples: string[];
};

export const SHELVES: Shelf[] = [
  { id: "khmer", label: "Khmer & Text", khmer: "ភាសាខ្មែរ និងអត្ថបទ", categories: ["khmer", "text"], tint: "var(--shelf-khmer)", examples: ["digit-converter", "romanization", "khmer-word-counter"] },
  { id: "documents", label: "Documents & Office", khmer: "ការិយាល័យ", categories: ["office"], tint: "var(--shelf-documents)", examples: ["pdf-merge", "resume-builder", "qr-generator"] },
  { id: "media", label: "Images, Media & Design", khmer: "រូបភាព សំឡេង វីដេអូ និងរចនា", categories: ["images", "design", "audio", "video"], tint: "var(--shelf-media)", examples: ["background-remover", "image-optimizer", "video-trimmer"] },
  { id: "numbers", label: "Numbers, Time & Science", khmer: "គណិតវិទ្យា ពេលវេលា និងវិទ្យាសាស្ត្រ", categories: ["math", "time", "science"], tint: "var(--shelf-numbers)", examples: ["percentage-calculator", "age-calculator", "loan-calculator"] },
  { id: "code", label: "Code, Network & Security", khmer: "អភិវឌ្ឍន៍ បណ្តាញ និងសុវត្ថិភាព", categories: ["dev", "network", "security"], tint: "var(--shelf-code)", examples: ["json-formatter", "password-generator", "whats-my-ip"] },
  { id: "cambodia", label: "Places, Knowledge & Family", khmer: "ភូមិសាស្ត្រ ចំណេះដឹង និងគ្រួសារ", categories: ["geo", "knowledge", "family"], tint: "var(--shelf-cambodia)", examples: ["province-lookup", "postal-code-finder", "pregnancy-due-date"] },
  { id: "play", label: "Fun & Games", khmer: "កំសាន្ត", categories: ["fun", "meta"], tint: "var(--shelf-play)", examples: ["meme-generator", "decision-wheel", "word-cloud"] },
];

const SHELF_BY_CATEGORY = new Map<Category, Shelf>(SHELVES.flatMap((shelf) => shelf.categories.map((cat) => [cat, shelf] as const)));

/** The shelf a category sits on. Every category is on exactly one shelf. */
export function shelfOfCategory(category: Category): Shelf {
  return SHELF_BY_CATEGORY.get(category) ?? SHELVES[SHELVES.length - 1];
}

/** Link to a shelf (or one of its categories) on the Explore page. */
export function exploreHref(target?: { shelf?: ShelfId; category?: Category }): string {
  if (target?.category) return `/explore#cat-${target.category}`;
  if (target?.shelf) return `/explore#shelf-${target.shelf}`;
  return "/explore";
}
