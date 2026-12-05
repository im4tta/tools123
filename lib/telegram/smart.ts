// "Smart search" for the Telegram bot (no AI): understands question wording ("how do I make my photo smaller"),
// common synonyms, small typos, and a few request shapes it can answer directly (currency, units, percent-of, BMI,
// loan payments). Pure functions without imports, so tests can run them in plain Node.

export interface SmartTool {
  id: string;
  title: string;
  khmerTitle?: string;
  keywords: string[];
}

/** Words that carry no meaning for finding a tool. */
const STOP = new Set(
  (
    "a an the to of for in on at by with from and or my me i im i'm you your we our it its this that these those is are was be can could " +
    "would should will do does did how what which where who why when want wanna need needs please pls help show give get find tool tools " +
    "app online free some any turn into use using way best easy quick quickly just like there here thing something am " +
    "much many more two three one all very so than then also about if" + " " +
    "ចង់ ធ្វើ យ៉ាងម៉េច យ៉ាងដូចម្តេច របៀប ជួយ ខ្ញុំ សូម មួយ ដែល នៃ និង ឬ ទៅ ជា ពី ក្នុង មាន អាច ឲ្យ ឱ្យ បាន"
  ).split(/\s+/),
);

/** Words that only nudge the ranking ("make a qr" prefers a generator) and never decide a match on their own. */
const WEAK = new Set(["make", "create", "generate"]);

/** Everyday words → the words tools are listed under. */
const SYNONYMS: Record<string, string[]> = {
  make: ["generator", "maker", "create", "builder"],
  create: ["generator", "maker", "create", "builder"],
  generate: ["generator", "generate"],
  old: ["age"],
  smaller: ["compress", "resize"],
  shrink: ["compress", "resize"],
  reduce: ["compress"],
  bigger: ["resize", "upscale"],
  photo: ["image"],
  photos: ["image"],
  picture: ["image"],
  pictures: ["image"],
  pic: ["image"],
  pics: ["image"],
  img: ["image"],
  jpg: ["image", "jpeg"],
  combine: ["merge"],
  join: ["merge"],
  split: ["split"],
  cut: ["split", "crop"],
  translate: ["translate", "translator"],
  money: ["currency", "riel"],
  riel: ["riel", "khr"],
  dollar: ["usd", "currency"],
  dollars: ["usd", "currency"],
  tax: ["tax"],
  salary: ["salary", "tax", "payroll"],
  wifi: ["qr", "wifi"],
  barcode: ["barcode", "qr"],
  calendar: ["calendar", "date"],
  birthday: ["age", "date"],
  age: ["age"],
  weight: ["weight", "mass"],
  height: ["height", "length"],
  write: ["text", "writer"],
  letter: ["letter"],
  word: ["word", "text"],
  words: ["word", "text"],
  typing: ["keyboard", "typing"],
  keyboard: ["keyboard"],
  font: ["font"],
  fonts: ["font"],
  khmer: ["khmer"],
  ខ្មែរ: ["khmer"],
  រូបភាព: ["image"],
  រូប: ["image"],
  បង្រួម: ["compress"],
  ប្រាក់: ["currency", "riel"],
  លុយ: ["currency", "riel"],
  ពន្ធ: ["tax"],
  ថ្ងៃ: ["date"],
  កាលបរិច្ឆេទ: ["date"],
};

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** The meaningful words of a question; each comes with its alternatives (plural trimmed, synonyms). */
export function queryGroups(query: string): string[][] {
  // Khmer is written without spaces between words: pull out the known Khmer words inside each run first.
  const khmerGroups: string[][] = [];
  const spaced = fold(query).replace(/[\u1780-\u17ff]+/g, (run) => {
    const known = Object.keys(SYNONYMS).filter((k) => /[\u1780-\u17ff]/.test(k) && run.includes(k));
    for (const k of known) khmerGroups.push([k, ...SYNONYMS[k]]);
    // Without a known word, keep the run itself (it may still appear in a tool's Khmer title).
    return known.length ? " " : ` ${run} `;
  });
  const words = spaced
    .replace(/[?!.,;:"“”()[\]{}]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^'+|'+$/g, ""))
    .filter((w) => w && !STOP.has(w));
  return [
    ...khmerGroups,
    ...[...new Set(words)].map((w) => {
      const base = w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
      return [...new Set([base, w, ...(SYNONYMS[w] ?? SYNONYMS[base] ?? [])])];
    }),
  ];
}

/** All the words a question is searched with (flattened groups). */
export function queryWords(query: string): string[] {
  return [...new Set(queryGroups(query).flat())];
}

/** Edit distance up to a small limit (returns limit + 1 when further apart). */
export function editDistance(a: string, b: string, limit = 2): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > limit) return limit + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Tools for a free-form question, best first. Every meaningful word (or one of its synonyms) scores where it appears
 * (title > keyword > Khmer title), with one-letter typos forgiven for longer words. Tools must match at least half of
 * the question's words.
 */
export function smartFindTools<T extends SmartTool>(tools: readonly T[], query: string, limit = 5): T[] {
  const groups = queryGroups(query);
  if (!groups.length) return [];
  const scored: { tool: T; score: number }[] = [];
  for (const tool of tools) {
    const title = fold(tool.title);
    const titleWords = title.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const keys = tool.keywords.map(fold);
    const keyWords = keys.flatMap((k) => k.split(/[^\p{L}\p{N}]+/u)).filter(Boolean);
    const km = fold(tool.khmerTitle ?? "");
    const wordScore = (w: string) => {
      if (titleWords.includes(w)) return 5;
      if (keyWords.includes(w) || keys.includes(w)) return 4;
      if (title.includes(w) && w.length >= 3) return 3;
      if (km && w.length >= 2 && km.includes(w)) return 3;
      if (keys.some((k) => k.includes(w)) && w.length >= 4) return 2;
      if (w.length >= 5 && [...titleWords, ...keyWords].some((t) => t.length >= 4 && editDistance(w, t, 1) <= 1)) return 2;
      return 0;
    };
    let score = 0;
    let hits = 0;
    let needed = 0;
    for (const group of groups) {
      // A word counts once, by its best spelling or synonym; synonyms add a little so "photo smaller" prefers compress.
      const scores = group.map(wordScore);
      const best = Math.max(...scores);
      if (WEAK.has(group[0])) {
        score += best * 0.3;
        continue;
      }
      needed++;
      if (best) hits++;
      score += best + scores.filter((x) => x > 0).length * 0.5;
    }
    if (hits > 0 && hits * 2 >= needed) scored.push({ tool, score: score + hits * 3 - title.length / 100 });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.tool);
}

/* ------------------------------------------------------------------ requests answered directly */

export type Intent =
  | { kind: "fx"; amount: number; from: "USD" | "KHR"; to: "USD" | "KHR" }
  | { kind: "unit"; value: number; group: string; from: string; to: string }
  | { kind: "percentOf"; percent: number; amount: number }
  | { kind: "bmi"; kg: number; cm: number }
  | { kind: "loan"; principal: number; ratePct: number; years: number };

const NUM = "([\\d,]*\\.?\\d+)";
const num = (s: string) => Number(s.replace(/,/g, ""));
const CURRENCY: Record<string, "USD" | "KHR"> = { usd: "USD", "$": "USD", dollar: "USD", dollars: "USD", khr: "KHR", riel: "KHR", riels: "KHR", "៛": "KHR", រៀល: "KHR", ដុល្លារ: "USD" };

/** Unit words → [group, unit id] for the converter in core.ts (UNIT_GROUPS). */
export const UNIT_ALIASES: Record<string, [string, string]> = {
  mm: ["len", "mm"], cm: ["len", "cm"], m: ["len", "m"], meter: ["len", "m"], metre: ["len", "m"], meters: ["len", "m"], metres: ["len", "m"],
  km: ["len", "km"], in: ["len", "in"], inch: ["len", "in"], inches: ["len", "in"], ft: ["len", "ft"], foot: ["len", "ft"], feet: ["len", "ft"],
  yd: ["len", "yd"], yard: ["len", "yd"], yards: ["len", "yd"], mi: ["len", "mi"], mile: ["len", "mi"], miles: ["len", "mi"],
  g: ["mass", "g"], gram: ["mass", "g"], grams: ["mass", "g"], kg: ["mass", "kg"], kilo: ["mass", "kg"], kilos: ["mass", "kg"],
  t: ["mass", "t"], tonne: ["mass", "t"], tonnes: ["mass", "t"], oz: ["mass", "oz"], ounce: ["mass", "oz"], ounces: ["mass", "oz"],
  lb: ["mass", "lb"], lbs: ["mass", "lb"], pound: ["mass", "lb"], pounds: ["mass", "lb"],
  m2: ["area", "m2"], "m²": ["area", "m2"], sqm: ["area", "m2"], ha: ["area", "ha"], hectare: ["area", "ha"], hectares: ["area", "ha"],
  km2: ["area", "km2"], "km²": ["area", "km2"], ft2: ["area", "ft2"], sqft: ["area", "ft2"], acre: ["area", "ac"], acres: ["area", "ac"],
  ml: ["vol", "ml"], l: ["vol", "l"], liter: ["vol", "l"], litre: ["vol", "l"], liters: ["vol", "l"], litres: ["vol", "l"],
  m3: ["vol", "m3"], gal: ["vol", "gal"], gallon: ["vol", "gal"], gallons: ["vol", "gal"],
  c: ["temp", "c"], "°c": ["temp", "c"], celsius: ["temp", "c"], f: ["temp", "f"], "°f": ["temp", "f"], fahrenheit: ["temp", "f"], k: ["temp", "k"], kelvin: ["temp", "k"],
};

/** Recognises a request the bot can answer itself, or null. */
export function parseRequest(input: string): Intent | null {
  const q = fold(input)
    .replace(/[០-៩]/g, (d) => String(d.charCodeAt(0) - 0x17e0))
    .replace(/[?!]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // "100 usd to khr", "$25 in riel", "100000 riel to dollars", "១០០ ដុល្លារ ជា រៀល"
  const fx = q.match(new RegExp(`^(?:how much is )?(\\$|៛)?\\s*${NUM}\\s*(usd|dollars?|khr|riels?|៛|\\$|រៀល|ដុល្លារ)?\\s*(?:to|in|into|=|ជា|ទៅ)\\s*(usd|dollars?|khr|riels?|រៀល|ដុល្លារ)$`));
  if (fx) {
    const from = CURRENCY[(fx[1] ?? fx[3] ?? "").trim()];
    const to = CURRENCY[fx[4]];
    if (from && to && from !== to) return { kind: "fx", amount: num(fx[2]), from, to };
  }

  // "5 ft to m", "70 kg in lb", "30 c to f", "2 hectares to m2"
  const unit = q.match(new RegExp(`^(?:convert )?(-?${NUM.slice(1, -1)})\\s*([a-z°²0-9]+)\\s*(?:to|in|into|=|ជា|ទៅ)\\s*([a-z°²0-9]+)$`));
  if (unit) {
    const a = UNIT_ALIASES[unit[2]];
    const b = UNIT_ALIASES[unit[3]];
    if (a && b && a[0] === b[0] && a[1] !== b[1]) return { kind: "unit", value: num(unit[1]), group: a[0], from: a[1], to: b[1] };
  }

  // "15% of 200", "what is 15 percent of 200"
  const pct = q.match(new RegExp(`^(?:what is )?${NUM}\\s*(?:%|percent|ភាគរយ)\\s*(?:of|នៃ)\\s*${NUM}$`));
  if (pct) return { kind: "percentOf", percent: num(pct[1]), amount: num(pct[2]) };

  // "bmi 70 175", "bmi 70kg 175cm"
  const bmi = q.match(new RegExp(`^bmi\\s+${NUM}\\s*(?:kg)?\\s+${NUM}\\s*(?:cm)?$`));
  if (bmi) return { kind: "bmi", kg: num(bmi[1]), cm: num(bmi[2]) };

  // "loan 10000 8% 3 years", "loan 5,000 at 12% for 2 years"
  const loan = q.match(new RegExp(`^(?:loan|ប្រាក់កម្ចី)\\s+\\$?${NUM}\\s+(?:at\\s+)?${NUM}\\s*%\\s+(?:for\\s+)?${NUM}\\s*(?:years?|yrs?|ឆ្នាំ)?$`));
  if (loan) return { kind: "loan", principal: num(loan[1]), ratePct: num(loan[2]), years: num(loan[3]) };

  return null;
}

/** Monthly payment for an amortised loan (annual rate in per cent, compounded monthly). */
export function monthlyPayment(principal: number, ratePct: number, years: number): number {
  const n = Math.round(years * 12);
  const r = ratePct / 100 / 12;
  if (n <= 0) return NaN;
  return r === 0 ? principal / n : (principal * r) / (1 - (1 + r) ** -n);
}

/** BMI and the World Health Organization adult category. */
export function bmiOf(kg: number, cm: number): { bmi: number; category: string; categoryKm: string } | null {
  if (!(kg > 0 && cm > 0)) return null;
  const bmi = kg / (cm / 100) ** 2;
  if (bmi < 18.5) return { bmi, category: "Underweight", categoryKm: "ស្គមពេក" };
  if (bmi < 25) return { bmi, category: "Normal weight", categoryKm: "ទម្ងន់ធម្មតា" };
  if (bmi < 30) return { bmi, category: "Overweight", categoryKm: "លើសទម្ងន់" };
  return { bmi, category: "Obesity", categoryKm: "ធាត់" };
}
