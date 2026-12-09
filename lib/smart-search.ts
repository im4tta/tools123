/**
 * Intent-aware tool search shared by Home, the command palette and the tool-page header search.
 *
 * People type what they want to do ("how do I make my photo smaller", "combine pdf", "ប្តូរលុយដុល្លារ"),
 * not tool titles. This ranks tools by:
 * - dropping filler words ("how do I", "I want to", "ខ្ញុំចង់"…),
 * - expanding everyday words to the words tools use (shrink → compress, cv → resume, លុយ → money…),
 * - light stemming (merging → merge, photos → photo) and the last word as a prefix while typing,
 * - typo tolerance against the words that appear in tool titles and keywords,
 * - matching Khmer text inside Khmer titles, keywords and descriptions (Khmer has no spaces).
 * Pure functions with no app imports, so tests can load it directly.
 */

export interface SearchDoc {
  id: string;
  title: string;
  khmerTitle?: string;
  keywords: readonly string[];
  category: string;
}

export interface SearchOptions {
  /** Extra text per tool (e.g. its English and Khmer description), weighted lower than titles and keywords. */
  describe?: (doc: SearchDoc) => string | undefined;
  /** Category label words, e.g. "Images រូបភាព". */
  categoryText?: (category: string) => string;
  limit?: number;
}

export interface SearchHit<T extends SearchDoc> {
  tool: T;
  score: number;
}

export interface SearchResult<T extends SearchDoc> {
  hits: SearchHit<T>[];
  /** The query after spelling fixes, when any word was corrected (for "Showing results for …"). */
  corrected?: string;
}

const KHMER_DIGITS = "០១២៣៤៥៦៧៨៩";
const KHMER_RE = /[ក-៿]/;

/** Filler words that say nothing about which tool is wanted. */
const STOP_WORDS = new Set(
  (
    "a an the and or of for to in on at by with from into my me i im i'm we you your our it its this that these those " +
    "is are was be been am do does did can could would should will want wanna need needs needed help please pls " +
    "how what which where when why who way ways tool tools app online free best good easy quick quickly simple " +
    "some any something thing things just like using use make makes making create get give let lets show find " +
    "there here about so very really also new one ones all"
  ).split(" "),
);

/** Khmer filler, removed before matching (longest first so "ដើម្បី" goes before shorter overlaps). */
const KHMER_STOP_WORDS = [
  "តើធ្វើដូចម្តេច", "ធ្វើដូចម្តេច", "ដូចម្តេច", "យ៉ាងដូចម្តេច", "ខ្ញុំចង់", "ខ្ញុំត្រូវការ", "ត្រូវការ", "ចង់បាន",
  "ដើម្បី", "របៀប", "សូមជួយ", "ជួយ", "សូម", "ខ្ញុំ", "ចង់", "តើ", "មួយ", "របស់", "និង", "ដែល", "នៅ", "អោយ", "ឲ្យ", "បាន",
].sort((a, b) => b.length - a.length);

/**
 * Phrases rewritten before splitting into words: everyday wording → the words tools use.
 * Keep the right side to words that appear in tool titles or keywords.
 */
const PHRASES: [RegExp, string][] = [
  [/\btext (?:from|in|out of) (?:an? )?(?:image|photo|picture|screenshot|pic)s?\b/g, "ocr image to text"],
  [/\b(?:image|photo|picture|screenshot) to text\b/g, "ocr image to text"],
  [/\b(?:speech|voice|audio) to text\b/g, "transcribe speech dictation"],
  [/\btext to (?:speech|voice|audio)\b/g, "text to speech tts"],
  [/\b(?:remove|delete|erase|cut out) (?:the )?(?:background|bg)\b/g, "background remover"],
  [/\bmake (?:it |them )?(?:smaller|lighter)\b/g, "compress"],
  [/\b(?:smaller|reduce|shrink|decrease) (?:the )?(?:file )?size\b/g, "compress"],
  [/\bput (?:together|in one)\b/g, "merge"],
  [/\b(?:join|combine) (?:two|2|multiple|many|several)?\s*/g, "merge "],
  [/\bcurriculum vitae\b/g, "resume cv"],
  [/\bjob application\b/g, "resume cover letter"],
  [/\bqr ?code\b/g, "qr"],
  [/\bexchange rate\b/g, "currency exchange"],
  [/\bhow old\b/g, "age"],
  [/\bdays? (?:between|until|since|left)\b/g, "date difference days"],
  [/\bword count\b/g, "word counter"],
  [/\bsign (?:a |my |the )?(?:pdf|document|contract)\b/g, "pdf sign signature"],
  [/\bpassport (?:size )?photo\b/g, "passport photo"],
  [/\bid photo\b/g, "passport photo"],
];

/** Everyday words → extra words to look for. Each key also matches itself. */
const SYNONYMS: Record<string, string[]> = {
  cv: ["resume"], resume: ["cv"], resumes: ["resume", "cv"], biodata: ["resume", "cv"],
  combine: ["merge", "join"], join: ["merge", "combine"], merge: ["combine", "join"], unite: ["merge"],
  shrink: ["compress", "resize"], smaller: ["compress", "resize"], reduce: ["compress"], compress: ["optimize", "optimizer"],
  optimize: ["compress", "optimizer"], minify: ["compress", "minifier"], zip: ["compress", "archive"],
  picture: ["image", "photo"], pictures: ["image", "photo"], pic: ["image", "photo"], pics: ["image", "photo"], img: ["image"],
  photo: ["image"], photos: ["image", "photo"], image: ["photo"], jpeg: ["jpg", "image"], jpg: ["image"], png: ["image"],
  selfie: ["photo", "image"], screenshot: ["image", "screen"],
  convert: ["converter"], converter: ["convert"], change: ["convert", "converter"], turn: ["convert"], transform: ["convert"],
  calculate: ["calculator"], calc: ["calculator"], compute: ["calculator"], count: ["counter", "calculator"],
  dollar: ["usd", "currency"], dollars: ["usd", "currency"], usd: ["dollar", "currency"], riel: ["khr", "currency"], riels: ["riel", "khr"],
  khr: ["riel"], money: ["currency", "cash", "riel", "usd"], cash: ["money", "currency"], exchange: ["currency", "convert"],
  salary: ["payroll", "wage"], wage: ["salary"], pay: ["salary", "payment"], tax: ["taxes"], taxes: ["tax"],
  loan: ["mortgage", "interest"], mortgage: ["loan"], interest: ["loan"], invoice: ["receipt", "bill"], receipt: ["invoice"], bill: ["invoice"],
  sign: ["signature"], signature: ["sign"], scan: ["scanner"], scanner: ["scan"], ocr: ["text recognition"],
  translate: ["translation", "translator"], translation: ["translate"], spell: ["spelling", "spell checker"], spelling: ["spell"],
  typo: ["spell"], grammar: ["spell"], password: ["passphrase", "generator"], pass: ["password"], secure: ["security"],
  random: ["generator", "picker"], generate: ["generator"], generator: ["generate"], pick: ["picker", "random"],
  video: ["mp4"], mp4: ["video"], movie: ["video"], clip: ["video"], audio: ["sound", "mp3"], sound: ["audio"],
  music: ["audio"], song: ["audio"], mp3: ["audio"], voice: ["audio", "speech"], record: ["recorder"], recorder: ["record"],
  cut: ["trim", "crop"], trim: ["cut"], crop: ["cut"], split: ["separate", "splitter"], separate: ["split"], rotate: ["rotation"],
  watermark: ["stamp"], unlock: ["password", "remove"], protect: ["password", "encrypt"], encrypt: ["encryption"],
  weight: ["kg", "mass"], kg: ["weight"], height: ["length"], tall: ["height"], fat: ["bmi"], bmi: ["body"],
  age: ["birthday", "birth"], birthday: ["age", "birth"], date: ["calendar", "day"], day: ["date"], days: ["date"],
  calendar: ["date"], time: ["clock", "timer"], timer: ["countdown", "stopwatch"], alarm: ["timer"], countdown: ["timer"],
  study: ["learning", "flashcards"], learn: ["learning", "lessons"], exam: ["study", "flashcards"], school: ["student"],
  type: ["typing", "keyboard"], typing: ["keyboard"], keyboard: ["typing"], font: ["fonts"], fonts: ["font"],
  letter: ["document"], doc: ["document", "docx", "word"], docx: ["word", "document"], word: ["docx"], excel: ["spreadsheet", "csv", "xlsx"],
  spreadsheet: ["csv", "excel"], table: ["csv", "markdown"], pdf: ["document"], document: ["pdf", "doc"], file: ["files"],
  map: ["location", "gps"], gps: ["location", "coordinates"], location: ["map"], address: ["location"], phone: ["mobile"],
  number: ["numbers"], numbers: ["number"], words: ["word", "text"], text: ["words"], khmer: ["cambodian"], cambodia: ["khmer", "cambodian"],
  wedding: ["marriage"], baby: ["child", "family"], pregnancy: ["pregnant", "due"], health: ["medical", "bmi"],
  color: ["colour", "palette"], colour: ["color"], logo: ["icon", "design"], icon: ["icons"], barcode: ["qr"],
};

/** Khmer words → words tools use. Matched as substrings because Khmer is written without spaces. */
const KHMER_SYNONYMS: [string, string[]][] = [
  ["ប្រវត្តិរូបសង្ខេប", ["resume", "cv"]], ["ប្រវត្តិរូប", ["resume", "cv"]], ["សេវីត", ["cv", "resume"]],
  ["បង្រួម", ["compress"]], ["តូចជាង", ["compress"]], ["បញ្ចូលគ្នា", ["merge"]], ["ភ្ជាប់", ["merge", "join"]],
  ["បំបែក", ["split"]], ["កាត់", ["cut", "crop", "trim"]], ["បង្វិល", ["rotate"]],
  ["រូបថត", ["photo", "image"]], ["រូបភាព", ["image", "photo"]], ["ផ្ទៃខាងក្រោយ", ["background"]],
  ["លុយ", ["money", "currency"]], ["ប្រាក់ខែ", ["salary"]], ["ប្រាក់កម្ចី", ["loan"]], ["ការប្រាក់", ["interest", "loan"]],
  ["ដុល្លារ", ["usd", "dollar", "currency"]], ["រៀល", ["riel", "khr", "currency"]], ["អត្រាប្តូរប្រាក់", ["currency", "exchange"]],
  ["ប្តូរ", ["convert"]], ["បំលែង", ["convert"]], ["បម្លែង", ["convert"]], ["គណនា", ["calculator", "calculate"]], ["ពន្ធ", ["tax"]],
  ["វិក្កយបត្រ", ["invoice"]], ["បង្កាន់ដៃ", ["receipt"]], ["ហត្ថលេខា", ["signature", "sign"]], ["ស្កេន", ["scan", "scanner"]],
  ["ឯកសារ", ["document", "pdf"]], ["លិខិត", ["letter"]], ["អត្ថបទ", ["text"]], ["ពាក្យ", ["word", "words"]],
  ["អក្ខរាវិរុទ្ធ", ["spell", "spelling"]], ["បកប្រែ", ["translate"]], ["ក្តារចុច", ["keyboard"]], ["វាយអក្សរ", ["typing", "keyboard"]],
  ["ពុម្ពអក្សរ", ["font"]], ["លេខ", ["number"]], ["ចំនួន", ["number", "count"]], ["ភាគរយ", ["percentage", "percent"]],
  ["អាយុ", ["age"]], ["ថ្ងៃខែ", ["date"]], ["កាលបរិច្ឆេទ", ["date"]], ["ប្រតិទិន", ["calendar"]], ["ម៉ោង", ["time", "clock"]],
  ["ពេលវេលា", ["time"]], ["ទម្ងន់", ["weight"]], ["កម្ពស់", ["height"]], ["សុខភាព", ["health"]], ["ពាក្យសម្ងាត់", ["password"]],
  ["វីដេអូ", ["video"]], ["សំឡេង", ["audio", "sound"]], ["ចម្រៀង", ["audio", "music"]], ["ថត", ["record", "recorder"]],
  ["ផែនទី", ["map"]], ["អាសយដ្ឋាន", ["address"]], ["ខេត្ត", ["province"]], ["ទូរស័ព្ទ", ["phone"]], ["ពណ៌", ["color"]],
  ["រៀន", ["learning", "lessons"]], ["ប្រឡង", ["exam", "study"]], ["សិស្ស", ["student"]], ["អាពាហ៍ពិពាហ៍", ["wedding"]],
  ["កូន", ["baby", "child"]], ["ចៃដន្យ", ["random"]], ["បង្កើត", ["generator", "maker", "builder"]],
];

function normalize(value: string): string {
  return [...value.toLowerCase()]
    .map((ch) => {
      const digit = KHMER_DIGITS.indexOf(ch);
      return digit >= 0 ? String(digit) : ch;
    })
    .join("")
    .replace(/[​‌‍]/g, "")
    .trim();
}

/** A rough English stem so "merging", "merged" and "merges" meet "merge". */
export function stem(word: string): string {
  if (word.length <= 3 || KHMER_RE.test(word)) return word;
  let w = word;
  if (w.endsWith("ies") && w.length > 4) w = w.slice(0, -3) + "y";
  else if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3).replace(/(.)\1$/, "$1");
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2).replace(/(.)\1$/, "$1");
  else if (w.endsWith("er") && w.length > 5) w = w.slice(0, -2);
  else if (/(?:ses|xes|zes|ches|shes)$/.test(w)) w = w.slice(0, -2);
  else if (w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  // A final silent "e" goes too, so "merge", "merged" and "merging" all become "merg".
  if (w.endsWith("e") && w.length > 4) w = w.slice(0, -1);
  return w;
}

/** Edit distance with an early exit once it exceeds `max`. */
function editDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

interface Indexed<T extends SearchDoc> {
  doc: T;
  title: string;
  khmerTitle: string;
  titleWords: Set<string>;
  keywordWords: Set<string>;
  keywords: string[];
  idWords: Set<string>;
  extraWords: Set<string>;
  extraText: string;
  khmerText: string;
}

const WORD_SPLIT = /[^a-z0-9ក-៿]+/;
const words = (text: string) => normalize(text).split(WORD_SPLIT).filter(Boolean);
const stems = (text: string) => new Set(words(text).flatMap((w) => [w, stem(w)]));

const indexCache = new WeakMap<readonly SearchDoc[], { items: Indexed<SearchDoc>[]; vocab: string[] }>();

function buildIndex<T extends SearchDoc>(docs: readonly T[], options: SearchOptions) {
  const cached = indexCache.get(docs);
  if (cached) return cached as unknown as { items: Indexed<T>[]; vocab: string[] };
  const vocab = new Set<string>();
  const items = docs.map((doc) => {
    const extra = [options.describe?.(doc) ?? "", options.categoryText?.(doc.category) ?? ""].join(" ");
    const titleWords = stems(doc.title);
    const keywordWords = stems(doc.keywords.join(" "));
    titleWords.forEach((w) => vocab.add(w));
    keywordWords.forEach((w) => vocab.add(w));
    const item: Indexed<T> = {
      doc,
      title: normalize(doc.title),
      khmerTitle: normalize(doc.khmerTitle ?? ""),
      titleWords,
      keywordWords,
      keywords: doc.keywords.map(normalize),
      idWords: stems(doc.id.replace(/-/g, " ")),
      extraWords: stems(extra),
      extraText: normalize(extra),
      khmerText: normalize([doc.khmerTitle ?? "", ...doc.keywords, extra].join(" ")),
    };
    return item;
  });
  const built = { items, vocab: [...vocab].filter((w) => w.length >= 3 && !KHMER_RE.test(w)) };
  indexCache.set(docs, built as unknown as { items: Indexed<SearchDoc>[]; vocab: string[] });
  return built;
}

interface QueryTerm {
  /** Alternatives for one query word: the word, its stem and its synonyms. The first is the word as typed. */
  forms: string[];
  /** The word as typed is the last one and may be unfinished. */
  prefix: boolean;
}

function parseQuery(raw: string, vocab: string[]): { terms: QueryTerm[]; khmer: string[]; phrase: string; corrected?: string } {
  let text = normalize(raw);
  const phrase = text;
  // Khmer: pull out known words (as English synonyms), then drop filler; what's left is matched as Khmer text.
  const khmerTerms: QueryTerm[] = [];
  let khmerRest = text.replace(/[^ក-៿]+/g, " ");
  for (const [km, en] of KHMER_SYNONYMS) {
    if (khmerRest.includes(km)) khmerTerms.push({ forms: [km, ...en], prefix: false });
  }
  for (const filler of KHMER_STOP_WORDS) khmerRest = khmerRest.split(filler).join(" ");
  const khmer = khmerRest.split(/\s+/).filter((part) => [...part].length >= 2);

  text = text.replace(/[ក-៿]+/g, " ");
  for (const [pattern, replacement] of PHRASES) text = text.replace(pattern, replacement);
  const typed = text.split(WORD_SPLIT).filter(Boolean);
  const endsMidWord = /[a-z0-9]$/.test(normalize(raw));
  const kept = typed.filter((w, i) => !STOP_WORDS.has(w) || (typed.length === 1 && i === 0));

  let changed = false;
  const correctedWords: string[] = [];
  const terms: QueryTerm[] = kept.map((word, index) => {
    const isLast = index === kept.length - 1 && endsMidWord && word === typed[typed.length - 1];
    let base = word;
    const s = stem(word);
    const known = vocab.includes(word) || vocab.includes(s) || SYNONYMS[word] || SYNONYMS[s];
    const prefixHit = isLast && vocab.some((v) => v.startsWith(word));
    if (!known && !prefixHit && word.length >= 4 && !/^\d+$/.test(word)) {
      const max = word.length >= 7 ? 2 : 1;
      let best = "";
      let bestDistance = max + 1;
      for (const v of vocab) {
        const d = editDistance(word, v, max);
        if (d < bestDistance || (d === bestDistance && best && v.length < best.length)) {
          best = v;
          bestDistance = d;
        }
      }
      if (best && bestDistance <= max) {
        base = best;
        changed = true;
      }
    }
    correctedWords.push(base);
    const forms = new Set([base, stem(base), ...(SYNONYMS[base] ?? []), ...(SYNONYMS[stem(base)] ?? [])]);
    return { forms: [...forms], prefix: isLast && base === word };
  });

  return {
    terms: [...terms, ...khmerTerms],
    khmer,
    phrase,
    corrected: changed ? correctedWords.join(" ") : undefined,
  };
}

function termScore(item: Indexed<SearchDoc>, term: QueryTerm): number {
  let best = 0;
  term.forms.forEach((form, i) => {
    // The word as typed counts fully; its synonyms a little less.
    const weight = i === 0 || i === 1 ? 1 : 0.7;
    const s = stem(form);
    let score = 0;
    if (item.titleWords.has(form) || item.titleWords.has(s)) score = 12;
    else if (item.keywordWords.has(form) || item.keywordWords.has(s)) score = 9;
    else if (item.idWords.has(form) || item.idWords.has(s)) score = 8;
    else if (KHMER_RE.test(form) && (item.khmerTitle.includes(form))) score = 12;
    else if (KHMER_RE.test(form) && item.khmerText.includes(form)) score = 7;
    else if (term.prefix && i === 0 && form.length >= 2 && [...item.titleWords].some((w) => w.startsWith(form))) score = 8;
    else if (term.prefix && i === 0 && form.length >= 2 && [...item.keywordWords].some((w) => w.startsWith(form))) score = 6;
    else if (item.extraWords.has(form) || item.extraWords.has(s)) score = 4;
    else if (form.length >= 4 && item.keywords.some((k) => k.includes(form))) score = 4;
    best = Math.max(best, score * weight);
  });
  return best;
}

/** Rank tools for a free-text query. Returns nothing for an empty query. */
export function searchTools<T extends SearchDoc>(query: string, docs: readonly T[], options: SearchOptions = {}): SearchResult<T> {
  const raw = query.trim();
  if (!raw) return { hits: [] };
  const { items, vocab } = buildIndex(docs, options);
  const parsed = parseQuery(raw, vocab);
  const { terms, khmer, corrected } = parsed;
  // Whole-query matching uses the spelling-corrected words when there were typos.
  const phrase = corrected ?? parsed.phrase;
  const hits: SearchHit<T>[] = [];

  for (const item of items) {
    let score = 0;
    // Whole-query matches: the strongest signal.
    if (item.title === phrase || item.khmerTitle === phrase) score += 100;
    else if (item.title.startsWith(phrase) || (item.khmerTitle && item.khmerTitle.startsWith(phrase))) score += 60;
    else if (phrase.length >= 3 && (item.title.includes(phrase) || item.khmerTitle.includes(phrase))) score += 40;
    else if (phrase.length >= 3 && item.keywords.some((k) => k === phrase)) score += 35;
    else if (phrase.length >= 4 && item.keywords.some((k) => k.includes(phrase))) score += 15;

    let matched = 0;
    for (const term of terms) {
      const s = termScore(item as Indexed<SearchDoc>, term);
      if (s > 0) matched++;
      score += s;
    }
    let khmerMatched = 0;
    for (const part of khmer) {
      if (item.khmerTitle.includes(part)) { score += 14; khmerMatched++; }
      else if (item.khmerText.includes(part)) { score += 6; khmerMatched++; }
    }
    const total = terms.length + khmer.length;
    const covered = matched + khmerMatched;
    if (total > 0) {
      const coverage = covered / total;
      // Most of what was asked must be there; a tool matching one word of four is noise.
      if (score < 35 && (covered === 0 || (total >= 2 && coverage < 0.5))) continue;
      score += coverage * coverage * 20;
    }
    if (score > 0) hits.push({ tool: item.doc, score });
  }

  hits.sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title));
  // Drop the weak tail: anything far below the best match only adds noise.
  const floor = hits.length ? Math.max(15, hits[0].score * 0.3) : 0;
  const kept = hits.filter((hit) => hit.score >= floor);
  return { hits: options.limit ? kept.slice(0, options.limit) : kept, corrected };
}
