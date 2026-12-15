// Tools served by the 123 Toolbox MCP server (app/api/mcp/route.ts; mcp/server.mjs bridges stdio clients to it).
// Each handler is a thin wrapper over the same engine the site's tool uses, so the MCP answer and the site agree.
// Only tools that can run on a server without a browser, a file upload or an AI model are offered here; image, PDF,
// audio, video, OCR and camera tools stay in the browser. Reference data comes only from its cited source.
import { createHash, randomBytes, randomInt, randomUUID } from "node:crypto";
import { CAMBODIA_HOLIDAYS, HOLIDAY_YEARS } from "@/lib/cambodia-holidays";
import { PROVINCE_CAPITALS, haversineKm } from "@/lib/cambodia-geo";
import { depreciationSchedule, irr, marginMarkup, npv, paybackYears, priceFromMargin, type DepreciationMethod } from "@/lib/calc/finance";
import { SIZE_UNITS, SPEED_UNITS, downloadSeconds, expandIpv6, formatIpv6, ipv6Range, ipv6Type, parseIpv6 } from "@/lib/calc/net";
import { parseExclusions, secretSantaDraw } from "@/lib/calc/party";
import { cleanSequence, dilutionSolve, gcContent, halfLife, molarityFromMass, proteinString, reverseComplement, transcribe, type DilutionVariable } from "@/lib/calc/science";
import { marginOfError, sampleSize, zFromConfidence } from "@/lib/calc/stats";
import { HUB_SOURCES, HUB_SOURCE_BY_ID } from "@/lib/data/glossary-hub-data";
import { HUB_GROUPS, HUB_SLUGS } from "@/lib/data/glossary-hub-index";
import { STYLE_LABELS, romanizeFull, type RomanStyle } from "@/lib/data/khmer-romanization";
import { searchGroups } from "@/lib/glossary-hub";
import { termUrl } from "@/lib/glossary-share";
import { khmerClusters } from "@/lib/khmer-clusters";
import { formatKhmerLunarDate, formatKhmerSolarDate, parseIsoDateParts } from "@/lib/khmer-date";
import { KHMER_REGEX, checkTranslations, graphemes, repairMojibake, regexSnippet, safeTruncate, type JsonValue, type LengthUnit, type RegexLang } from "@/lib/khmer-devkit";
import { DEFAULT_RIEL_DENOMS, DEFAULT_USD_DENOMS, computeChange, greedyBreakdown, parseDenoms, tontineSchedule } from "@/lib/khmer-money";
import { segmentWords, splitSentences } from "@/lib/khmer-nlp";
import { convertModernBanking, convertTraditional, toKhmerNumerals } from "@/lib/khmer-number-words";
import { SPOONERISMS, SPOONERISM_CATEGORIES, filterSpoonerisms, type SpoonerismCategory } from "@/lib/khmer-spoonerisms";
import { splitWords } from "@/lib/khmer-syllables";
import { khmerTimePhrase, khmerTimePhraseWords } from "@/lib/khmer-time-words";
import { parseKhqr } from "@/lib/khqr";
import { MEF_EXCHANGE_SOURCE, fetchMefExchangeRates, type MefCurrencyRate } from "@/lib/mef-exchange";
import { MEF_FUEL_HOME, MEF_FUEL_SOURCE, fetchMefFuelPeriods, type FuelPeriod } from "@/lib/mef-fuel";
import { decodePlusCode, encodePlusCode, isValidPlusCode } from "@/lib/open-location-code";
import { BASE_URL, toolUrl } from "@/lib/site";
import { PASSWORD_SETS, UNIT_GROUPS, calculate, convertUnit, makePassword, parseWholeNumber } from "@/lib/telegram/core";
import { bmiOf, monthlyPayment, smartFindTools } from "@/lib/telegram/smart";
import { toolHref } from "@/lib/toolRoutes";
import { CATEGORY_META, TOOLS } from "@/lib/tools";
import { ToolInputError, bool, list, num, numList, oneOf, optNum, str, type JsonSchema, type McpToolDef } from "@/lib/mcp/protocol";

/* ------------------------------------------------------------------ helpers */

const KH_DIGITS = "០១២៣៤៥៦៧៨៩";
const round = (n: number, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits;
const schema = (properties: Record<string, JsonSchema>, required: string[] = []): JsonSchema => ({ type: "object", properties, required, additionalProperties: false });
const s = (description: string, extra: JsonSchema = {}): JsonSchema => ({ type: "string", description, ...extra });
const n = (description: string, extra: JsonSchema = {}): JsonSchema => ({ type: "number", description, ...extra });
const e = (values: readonly string[], description: string): JsonSchema => ({ type: "string", enum: [...values], description });
const b = (description: string): JsonSchema => ({ type: "boolean", description });
const arr = (items: JsonSchema, description: string): JsonSchema => ({ type: "array", items, description });
const invalid = (en: string, km: string) => new ToolInputError(en, km);

/** Today's date on a Cambodia (UTC+7) calendar, as YYYY-MM-DD. */
const cambodiaToday = () => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);

function isoDate(value: string, key: string): string {
  if (!parseIsoDateParts(value)) throw invalid(`"${key}" must be a date as YYYY-MM-DD.`, `"${key}" ត្រូវតែជាកាលបរិច្ឆេទ YYYY-MM-DD។`);
  return value;
}

const RATE_NOTE = "Official exchange rate from the Ministry of Economy and Finance open data (data.mef.gov.kh). For guidance; banks and money changers use their own rates.";
const RATE_DOWN = invalid(
  "The official MEF exchange-rate service did not answer. Try again in a minute, or pass your own `rate`.",
  "សេវាអត្រាប្តូរប្រាក់ផ្លូវការរបស់ក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុមិនឆ្លើយតប។ សូមព្យាយាមម្តងទៀត ឬផ្តល់ `rate` ផ្ទាល់ខ្លួន។",
);

let rateCache: { at: number; rates: MefCurrencyRate[] } | null = null;
let fuelCache: { at: number; periods: FuelPeriod[] } | null = null;
const CACHE_MS = 10 * 60_000;

/** Official MEF rates, cached for 10 minutes; throws a bilingual input error when the service is down. */
async function mefRates(): Promise<MefCurrencyRate[]> {
  if (rateCache && Date.now() - rateCache.at < CACHE_MS) return rateCache.rates;
  try {
    const rates = await fetchMefExchangeRates({ timeoutMs: 8000 });
    rateCache = { at: Date.now(), rates };
    return rates;
  } catch {
    throw RATE_DOWN;
  }
}

async function mefFuel(): Promise<FuelPeriod[]> {
  if (fuelCache && Date.now() - fuelCache.at < CACHE_MS) return fuelCache.periods;
  try {
    const periods = await fetchMefFuelPeriods({ timeoutMs: 8000 });
    fuelCache = { at: Date.now(), periods };
    return periods;
  } catch {
    throw invalid("The official MEF fuel-price service did not answer. Try again in a minute.", "សេវាតម្លៃប្រេងឥន្ធនៈរបស់ក្រសួងសេដ្ឋកិច្ច និងហិរញ្ញវត្ថុមិនឆ្លើយតប។ សូមព្យាយាមម្តងទៀត។");
  }
}

function slugify(text: string, separator: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ក-៿]+/g, " ")
    .trim()
    .replace(/\s+/g, separator);
}

function caseConvert(text: string, mode: string): string {
  switch (mode) {
    case "upper": return text.toUpperCase();
    case "lower": return text.toLowerCase();
    case "title": return text.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    default: return text.replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
  }
}

function relativeTime(ms: number): string {
  const diff = Date.now() - ms;
  const abs = Math.abs(diff);
  const units: [string, number][] = [["year", 31_536_000_000], ["month", 2_592_000_000], ["day", 86_400_000], ["hour", 3_600_000], ["minute", 60_000], ["second", 1000]];
  for (const [name, size] of units) {
    const k = Math.floor(abs / size);
    if (k >= 1) return `${k} ${name}${k > 1 ? "s" : ""} ${diff >= 0 ? "ago" : "from now"}`;
  }
  return "just now";
}

function duration(seconds: number): string {
  if (seconds < 1) return `${round(seconds * 1000, 1)} ms`;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const sec = round(seconds % 60, 1);
  return [h && `${h} h`, m && `${m} min`, `${sec} s`].filter(Boolean).join(" ");
}

function findProvince(name: string) {
  const q = name.trim().toLowerCase();
  const found = PROVINCE_CAPITALS.find((p) => p.en.toLowerCase() === q || p.km === name.trim()) ?? PROVINCE_CAPITALS.find((p) => p.en.toLowerCase().startsWith(q));
  if (!found) throw invalid(`Unknown province "${name}". Use an English or Khmer province name.`, `មិនស្គាល់ខេត្ត "${name}"។ សូមប្រើឈ្មោះខេត្តជាភាសាអង់គ្លេស ឬខ្មែរ។`);
  return found;
}

const UNIT_LIST = Object.entries(UNIT_GROUPS).map(([g, def]) => `${g} (${def.label}): ${def.units.map((u) => u.id).join(", ")}`).join("; ");
const PASSWORD_KINDS = { letters_digits: "a", letters_digits_symbols: "s", digits: "d" } as const;
const ROMAN_STYLES = Object.keys(STYLE_LABELS) as RomanStyle[];
const REGEX_LANGS: readonly RegexLang[] = ["js", "python", "php", "java", "go"];
const LENGTH_UNITS: readonly LengthUnit[] = ["graphemes", "codepoints", "utf16", "utf8"];
const DEPRECIATION: readonly DepreciationMethod[] = ["straight-line", "declining", "double-declining", "sum-of-years"];
const DILUTION_VARS: readonly DilutionVariable[] = ["C1", "V1", "C2", "V2"];

/* ------------------------------------------------------------------ the tools */

export const MCP_TOOLS: McpToolDef[] = [
  /* ---------------- catalogue */
  {
    name: "find_tools",
    title: "Find a 123 Toolbox tool",
    titleKm: "ស្វែងរកឧបករណ៍",
    description: `Search the ${TOOLS.length} tools on 123 Toolbox (PDF, images, Khmer language, calculators, developer tools…) by what you need, in English or Khmer. Returns each tool's name, Khmer name, category and link. Use it to point people to a browser tool that this server cannot run (files, images, PDFs, audio, OCR).`,
    inputSchema: schema({ query: s("What the user wants to do, e.g. \"merge pdf\", \"resize photo\", \"ពន្ធ\"."), limit: n("Max results (1-20, default 8).") }, ["query"]),
    run: (a) => {
      const query = str(a, "query", { required: true, max: 200 });
      const limit = num(a, "limit", { fallback: 8, min: 1, max: 20, integer: true });
      return {
        query,
        results: smartFindTools(TOOLS, query, limit).map((t) => ({
          id: t.id,
          title: t.title,
          titleKm: t.khmerTitle ?? null,
          category: `${CATEGORY_META[t.category].label} · ${CATEGORY_META[t.category].khmer}`,
          url: toolUrl(t.id),
        })),
      };
    },
  },

  /* ---------------- text and developer */
  {
    name: "base64",
    title: "Base64 encode / decode",
    titleKm: "បំប្លែង Base64",
    siteTool: "base64",
    description: "Encode UTF-8 text as Base64, or decode Base64 (standard or URL-safe) back to text.",
    inputSchema: schema({ input: s("Text to encode, or Base64 to decode."), operation: e(["encode", "decode"], "Default encode.") }, ["input"]),
    run: (a) => {
      const input = str(a, "input", { required: true });
      if (oneOf(a, "operation", ["encode", "decode"], "encode") === "encode") return Buffer.from(input, "utf8").toString("base64");
      const clean = input.replace(/\s+/g, "");
      if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(clean)) throw invalid("That is not valid Base64.", "នេះមិនមែនជា Base64 ត្រឹមត្រូវទេ។");
      return Buffer.from(clean.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    },
  },
  {
    name: "hash",
    title: "Hash text",
    titleKm: "គណនា Hash",
    siteTool: "hash",
    description: "Compute an MD5, SHA-1, SHA-256, SHA-384 or SHA-512 hash (hex) of UTF-8 text.",
    inputSchema: schema({ input: s("Text to hash."), algorithm: e(["md5", "sha1", "sha256", "sha384", "sha512"], "Default sha256.") }, ["input"]),
    run: (a) => createHash(oneOf(a, "algorithm", ["md5", "sha1", "sha256", "sha384", "sha512"], "sha256")).update(str(a, "input", { required: true }), "utf8").digest("hex"),
  },
  {
    name: "uuid",
    title: "UUID generator",
    titleKm: "បង្កើត UUID",
    siteTool: "uuid",
    description: "Generate random version-4 UUIDs.",
    inputSchema: schema({ count: n("How many (1-100, default 1).") }),
    run: (a) => Array.from({ length: num(a, "count", { fallback: 1, min: 1, max: 100, integer: true }) }, () => randomUUID()),
  },
  {
    name: "url_encode",
    title: "URL encode / decode",
    titleKm: "បំប្លែង URL",
    siteTool: "url-encode",
    description: "Percent-encode text for use in a URL (encodeURIComponent), or decode it.",
    inputSchema: schema({ input: s("Text to encode or decode."), operation: e(["encode", "decode"], "Default encode.") }, ["input"]),
    run: (a) => {
      const input = str(a, "input", { required: true });
      if (oneOf(a, "operation", ["encode", "decode"], "encode") === "encode") return encodeURIComponent(input);
      try {
        return decodeURIComponent(input);
      } catch {
        throw invalid("That is not valid URL-encoded text.", "នេះមិនមែនជាអត្ថបទ URL-encoded ត្រឹមត្រូវទេ។");
      }
    },
  },
  {
    name: "json_format",
    title: "JSON formatter",
    titleKm: "រៀបចំទម្រង់ JSON",
    siteTool: "json-formatter",
    description: "Validate JSON and pretty-print it with chosen indentation, or minify it.",
    inputSchema: schema({ input: s("JSON text."), indent: n("Spaces per level (0-10, default 2)."), minify: b("Minify instead of pretty-print.") }, ["input"]),
    run: (a) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(str(a, "input", { required: true }));
      } catch (err) {
        throw invalid(`Invalid JSON: ${err instanceof Error ? err.message : "parse error"}.`, "JSON មិនត្រឹមត្រូវ។");
      }
      return bool(a, "minify") ? JSON.stringify(parsed) : JSON.stringify(parsed, null, num(a, "indent", { fallback: 2, min: 0, max: 10, integer: true }));
    },
  },
  {
    name: "case_convert",
    title: "Case converter",
    titleKm: "ប្តូរអក្សរធំ/តូច",
    siteTool: "case-converter",
    description: "Convert text to UPPER, lower, Title or Sentence case (Latin letters; Khmer has no case and is left as is).",
    inputSchema: schema({ input: s("Text."), mode: e(["upper", "lower", "title", "sentence"], "Target case.") }, ["input", "mode"]),
    run: (a) => caseConvert(str(a, "input", { required: true }), oneOf(a, "mode", ["upper", "lower", "title", "sentence"])),
  },
  {
    name: "word_count",
    title: "Word and character counter",
    titleKm: "រាប់ពាក្យ និងតួអក្សរ",
    siteTool: "word-counter",
    description: "Count words, characters, Khmer-aware graphemes (each Khmer cluster counted once) and lines. Khmer is written without spaces, so Khmer word counts use the ICU dictionary segmenter and are approximate.",
    inputSchema: schema({ input: s("Text to count.") }, ["input"]),
    run: (a) => {
      const text = str(a, "input", { required: true });
      return {
        words: splitWords(text).filter((w) => w.isWord).length,
        characters: [...text].length,
        graphemes: graphemes(text).length,
        charactersNoSpaces: [...text.replace(/\s/g, "")].length,
        lines: text === "" ? 0 : text.split(/\r\n|\r|\n/).length,
      };
    },
  },
  {
    name: "slugify",
    title: "Slug generator",
    titleKm: "បង្កើត Slug",
    siteTool: "slug-generator",
    description: "Turn text into a lower-case URL slug. Accents are removed; Khmer letters are kept.",
    inputSchema: schema({ input: s("Text."), separator: s("Word separator (default \"-\").") }, ["input"]),
    run: (a) => slugify(str(a, "input", { required: true }), str(a, "separator", { fallback: "-", max: 3 })),
  },
  {
    name: "unix_time",
    title: "Timestamp converter",
    titleKm: "បំប្លែងត្រាពេលវេលា",
    siteTool: "timestamp",
    description: "Convert a timestamp (milliseconds, or seconds with unit=s) or a date string to ISO 8601 (UTC), Unix seconds, milliseconds and a relative phrase. With no value, uses the current time.",
    inputSchema: schema({ value: { type: ["number", "string"], description: "Timestamp, or a date string such as 2026-12-15T09:00:00+07:00. Default now." }, unit: e(["ms", "s"], "Unit of a numeric value (default ms).") }),
    run: (a) => {
      const raw = a.value;
      let ms: number;
      if (raw === undefined || raw === null || raw === "") ms = Date.now();
      else if (typeof raw === "number" || /^-?\d+(\.\d+)?$/.test(String(raw).trim())) ms = Number(raw) * (oneOf(a, "unit", ["ms", "s"], "ms") === "s" ? 1000 : 1);
      else ms = Date.parse(String(raw));
      if (!Number.isFinite(ms) || Number.isNaN(new Date(ms).getTime())) throw invalid("That is not a valid timestamp or date.", "នេះមិនមែនជាត្រាពេលវេលា ឬកាលបរិច្ឆេទត្រឹមត្រូវទេ។");
      return { iso: new Date(ms).toISOString(), unixSeconds: Math.floor(ms / 1000), milliseconds: ms, relative: relativeTime(ms) };
    },
  },
  {
    name: "password_generate",
    title: "Password generator",
    titleKm: "បង្កើតពាក្យសម្ងាត់",
    siteTool: "password-generator",
    description: "Generate random passwords with a cryptographic random source (look-alike characters such as l, 1, O and 0 are left out of letter sets). Nothing is stored.",
    inputSchema: schema({ length: n("Characters (4-128, default 16)."), characters: e(Object.keys(PASSWORD_KINDS), "Default letters_digits_symbols."), count: n("How many (1-20, default 1).") }),
    run: (a) => {
      const length = num(a, "length", { fallback: 16, min: 4, max: 128, integer: true });
      const set = PASSWORD_SETS[PASSWORD_KINDS[oneOf(a, "characters", Object.keys(PASSWORD_KINDS) as (keyof typeof PASSWORD_KINDS)[], "letters_digits_symbols")]];
      return Array.from({ length: num(a, "count", { fallback: 1, min: 1, max: 20, integer: true }) }, () => makePassword(length, set, (k) => randomBytes(k)));
    },
  },
  {
    name: "calculate",
    title: "Calculator",
    titleKm: "ម៉ាស៊ីនគិតលេខ",
    siteTool: "calculation-notebook",
    description: "Evaluate an arithmetic expression safely (no code execution): + - * / ^, brackets, percent (\"200 + 10%\", \"15% * 200\"), × ÷, thousands separators and Khmer digits.",
    inputSchema: schema({ expression: s("e.g. \"12 * (3 + 4)\" or \"១០ ÷ ៤\".") }, ["expression"]),
    run: (a) => {
      const expression = str(a, "expression", { required: true, max: 500 });
      const result = calculate(expression);
      if (result === null) throw invalid("Could not read that expression. Try e.g. 12 * (3 + 4).", "មិនអាចអានលំហាត់នេះបានទេ។ សូមសាកល្បង 12 * (3 + 4)។");
      return { expression, result };
    },
  },
  {
    name: "unit_convert",
    title: "Unit converter",
    titleKm: "បំប្លែងឯកតា",
    siteTool: "unit-converter",
    description: `Convert length, weight, area, volume and temperature using exact defined factors (international yard and pound, US liquid gallon). Groups and unit ids: ${UNIT_LIST}.`,
    inputSchema: schema({ group: e(Object.keys(UNIT_GROUPS), "Unit group."), from: s("Unit id to convert from."), to: s("Unit id to convert to."), value: n("Value to convert.") }, ["group", "from", "to", "value"]),
    run: (a) => {
      const group = oneOf(a, "group", Object.keys(UNIT_GROUPS));
      const from = str(a, "from", { required: true });
      const to = str(a, "to", { required: true });
      const value = num(a, "value", { required: true });
      const result = convertUnit(group, from, to, value);
      if (result === null) throw invalid(`Unknown unit for ${group}. Use: ${UNIT_GROUPS[group].units.map((u) => u.id).join(", ")}.`, `ឯកតាមិនស្គាល់។ សូមប្រើ: ${UNIT_GROUPS[group].units.map((u) => u.id).join(", ")}។`);
      return { value, from, to, result, group: `${UNIT_GROUPS[group].label} · ${UNIT_GROUPS[group].labelKm}` };
    },
  },
  {
    name: "ipv6_info",
    title: "IPv6 address tool",
    titleKm: "ឧបករណ៍អាសយដ្ឋាន IPv6",
    siteTool: "ipv6-subnet-calculator",
    description: "Expand and compress (RFC 5952) an IPv6 address, name its type (RFC 4291), and for a /prefix give the first and last address and the address count.",
    inputSchema: schema({ address: s("e.g. 2001:db8::1/64.") }, ["address"]),
    run: (a) => {
      const parsed = parseIpv6(str(a, "address", { required: true, max: 100 }));
      if (!parsed) throw invalid("That is not a valid IPv6 address.", "នេះមិនមែនជាអាសយដ្ឋាន IPv6 ត្រឹមត្រូវទេ។");
      const range = parsed.prefix === null ? null : ipv6Range(parsed.value, parsed.prefix);
      return {
        expanded: expandIpv6(parsed.value),
        compressed: formatIpv6(parsed.value),
        type: ipv6Type(parsed.value),
        prefix: parsed.prefix,
        ...(range ? { firstAddress: formatIpv6(range.first), lastAddress: formatIpv6(range.last), addressCount: range.count.toString() } : {}),
      };
    },
  },
  {
    name: "download_time",
    title: "Download time calculator",
    titleKm: "គណនារយៈពេលទាញយក",
    siteTool: "download-time-calculator",
    description: "Ideal transfer time for a file size at a link speed (size in bits / speed). Decimal units are powers of 1000, binary units (KiB, MiB…) powers of 1024. Real downloads are slower because of protocol overhead.",
    inputSchema: schema({ size: n("File size."), size_unit: e(Object.keys(SIZE_UNITS), "Size unit."), speed: n("Link speed."), speed_unit: e(Object.keys(SPEED_UNITS), "Speed unit.") }, ["size", "size_unit", "speed", "speed_unit"]),
    run: (a) => {
      const seconds = downloadSeconds(num(a, "size", { required: true }), oneOf(a, "size_unit", Object.keys(SIZE_UNITS)), num(a, "speed", { required: true }), oneOf(a, "speed_unit", Object.keys(SPEED_UNITS)));
      if (seconds === null) throw invalid("Size and speed must be greater than 0.", "ទំហំ និងល្បឿនត្រូវតែធំជាង 0។");
      return { seconds: round(seconds, 3), readable: duration(seconds) };
    },
  },

  /* ---------------- Khmer language */
  {
    name: "khmer_digits",
    title: "Khmer numerals",
    titleKm: "លេខខ្មែរ",
    description: "Convert Arabic digits (0-9) in text to Khmer digits (០-៩), or back.",
    inputSchema: schema({ input: s("Text containing digits."), to: e(["khmer", "arabic"], "Default khmer.") }, ["input"]),
    run: (a) => {
      const input = str(a, "input", { required: true });
      return oneOf(a, "to", ["khmer", "arabic"], "khmer") === "khmer" ? toKhmerNumerals(input) : input.replace(/[០-៩]/g, (d) => String(KH_DIGITS.indexOf(d)));
    },
  },
  {
    name: "number_to_khmer_words",
    title: "Number to Khmer words",
    titleKm: "លេខជាអក្សរខ្មែរ",
    siteTool: "number-spellout",
    description: "Spell a whole number (up to 15 digits) in Khmer words, as used on cheques and receipts: the modern banking style (មួយលាន…) and the traditional style (ដប់សែន…).",
    inputSchema: schema({ number: { type: ["string", "number"], description: "Whole number; commas, spaces and Khmer digits are fine." } }, ["number"]),
    run: (a) => {
      const digits = parseWholeNumber(String(a.number ?? ""));
      if (!digits) throw invalid("Give a whole number of up to 15 digits.", "សូមផ្តល់ចំនួនគត់មិនលើស ១៥ ខ្ទង់។");
      const clean = digits.replace(/^0+(?=\d)/, "");
      return { number: clean, khmerNumerals: toKhmerNumerals(clean), modern: convertModernBanking(clean), traditional: convertTraditional(clean) };
    },
  },
  {
    name: "khmer_date",
    title: "Khmer solar and lunar date",
    titleKm: "កាលបរិច្ឆេទខ្មែរ ចន្ទគតិ និងសុរិយគតិ",
    siteTool: "full-lunar-date",
    credits: "Lunar date from @thyrith/momentkh by ThyRith (MIT).",
    description: "Write a Gregorian date in Khmer (solar calendar) and give the Khmer lunar (ចន្ទគតិ) date. Defaults to today in Cambodia.",
    inputSchema: schema({ date: s("YYYY-MM-DD (default today, Cambodia time).") }),
    run: (a) => {
      const date = isoDate(str(a, "date", { fallback: cambodiaToday() }), "date");
      return { date, solar: formatKhmerSolarDate(date), lunar: formatKhmerLunarDate(date) || null };
    },
  },
  {
    name: "khmer_time_words",
    title: "Time in Khmer words",
    titleKm: "ម៉ោងជាពាក្យខ្មែរ",
    siteTool: "khmer-time-in-words",
    description: "Say a clock time the way it is spoken in Khmer (e.g. ម៉ោង ៨ ព្រឹក និង ១៥ នាទី), with numerals and fully in words. Day-part words follow common usage and can vary by region. Defaults to now in Cambodia.",
    inputSchema: schema({ time: s("24-hour HH:MM (default now, Cambodia time).") }),
    run: (a) => {
      const now = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(11, 16);
      const m = /^(\d{1,2}):(\d{2})$/.exec(str(a, "time", { fallback: now }).trim());
      if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw invalid("Give the time as 24-hour HH:MM.", "សូមផ្តល់ម៉ោងជា HH:MM (២៤ ម៉ោង)។");
      return { time: `${m[1].padStart(2, "0")}:${m[2]}`, phrase: khmerTimePhrase(Number(m[1]), Number(m[2])), words: khmerTimePhraseWords(Number(m[1]), Number(m[2])) };
    },
  },
  {
    name: "khmer_romanize",
    title: "Khmer romanization",
    titleKm: "សរសេរខ្មែរជាអក្សរឡាតាំង",
    siteTool: "romanization",
    credits: "Rule-based engine of the site's Khmer Romanization tool. Provenance pending: its original reference tables are still being verified. Output is approximate.",
    description: `Transliterate Khmer text into Latin letters. Styles: ${ROMAN_STYLES.map((k) => `${k} (${STYLE_LABELS[k]})`).join(", ")}.`,
    inputSchema: schema({ text: s("Khmer text."), style: e(ROMAN_STYLES, "Default ungegn.") }, ["text"]),
    run: (a) => ({ romanized: romanizeFull(str(a, "text", { required: true, max: 20_000 }), oneOf(a, "style", ROMAN_STYLES, "ungegn")) }),
  },
  {
    name: "khmer_segment",
    title: "Khmer word, sentence and cluster splitter",
    titleKm: "បំបែកពាក្យ ប្រយោគ និងព្យាង្គខ្មែរ",
    siteTool: "khmer-word-segmentation-tester",
    credits: "Word segmentation by split-khmer (Seanghay Yath, MIT) with the site's common-word lexicon; normalisation by khmer-nlp-toolkit (MIT).",
    description: "Split Khmer text (written without spaces) into words, sentences (at ។ ? ! and similar) or orthographic clusters (a consonant with its subscripts and vowel signs). Word boundaries are a best guess.",
    inputSchema: schema({ text: s("Khmer text."), mode: e(["words", "sentences", "clusters"], "Default words.") }, ["text"]),
    run: (a) => {
      const text = str(a, "text", { required: true, max: 50_000 });
      const mode = oneOf(a, "mode", ["words", "sentences", "clusters"], "words");
      const parts = mode === "words" ? segmentWords(text) : mode === "sentences" ? splitSentences(text) : khmerClusters(text).filter((c) => c.trim());
      return { mode, count: parts.length, parts };
    },
  },
  {
    name: "khmer_mojibake_fix",
    title: "Khmer mojibake repair",
    titleKm: "ជួសជុលអក្សរខ្មែរខូច",
    siteTool: "khmer-mojibake-fixer",
    description: "Repair garbled Khmer text (UTF-8 read as Windows-1252, percent-encoding, \\u escapes), including double-encoded text. Reports which repairs were applied.",
    inputSchema: schema({ text: s("Garbled text, e.g. \"áž€\".") }, ["text"]),
    run: (a) => repairMojibake(str(a, "text", { required: true })),
  },
  {
    name: "khmer_safe_truncate",
    title: "Khmer-safe truncate",
    titleKm: "កាត់អត្ថបទដោយមិនបំបែកព្យាង្គ",
    siteTool: "khmer-safe-truncator",
    description: "Shorten text to a limit without cutting a Khmer cluster (subscript stack or vowel sign) in half. The limit can count graphemes, code points, UTF-16 units or UTF-8 bytes.",
    inputSchema: schema({ text: s("Text."), limit: n("Maximum size."), unit: e(LENGTH_UNITS, "Default graphemes."), ellipsis: s("Added when cut (default …)."), word_boundary: b("Prefer cutting at a space.") }, ["text", "limit"]),
    run: (a) => safeTruncate(str(a, "text", { required: true }), num(a, "limit", { required: true, min: 0, max: 1_000_000, integer: true }), oneOf(a, "unit", LENGTH_UNITS, "graphemes"), str(a, "ellipsis", { fallback: "…", max: 10 }), bool(a, "word_boundary")),
  },
  {
    name: "khmer_translation_check",
    title: "Khmer translation file checker",
    titleKm: "ពិនិត្យឯកសារបកប្រែខ្មែរ",
    siteTool: "khmer-i18n-checker",
    description: "Compare a source JSON translation file with its Khmer translation: missing and extra keys, untranslated values, placeholder mismatches ({name}, %s…) and values with no Khmer.",
    inputSchema: schema({ source_json: s("Source language JSON (e.g. en.json)."), target_json: s("Khmer JSON (e.g. km.json)."), require_khmer: b("Flag values with no Khmer letters (default true).") }, ["source_json", "target_json"]),
    run: (a) => {
      const parse = (key: string): JsonValue => {
        try {
          return JSON.parse(str(a, key, { required: true })) as JsonValue;
        } catch {
          throw invalid(`"${key}" is not valid JSON.`, `"${key}" មិនមែនជា JSON ត្រឹមត្រូវទេ។`);
        }
      };
      return checkTranslations(parse("source_json"), parse("target_json"), { requireKhmer: bool(a, "require_khmer", true) });
    },
  },
  {
    name: "khmer_regex",
    title: "Khmer regex catalogue",
    titleKm: "បណ្ណាល័យ Regex ខ្មែរ",
    siteTool: "khmer-regex-builder",
    description: `Ready-made regular expressions for Khmer text (consonants, vowels, digits, whole Khmer runs…) as snippets for a programming language. Ids: ${KHMER_REGEX.map((r) => r.id).join(", ")}.`,
    inputSchema: schema({ id: e(KHMER_REGEX.map((r) => r.id), "One pattern (default: all)."), language: e(REGEX_LANGS, "Snippet language (default js).") }),
    run: (a) => {
      const lang = oneOf(a, "language", REGEX_LANGS, "js");
      const id = a.id == null || a.id === "" ? undefined : oneOf(a, "id", KHMER_REGEX.map((r) => r.id));
      return KHMER_REGEX.filter((r) => !id || r.id === id).map((r) => ({ id: r.id, name: r.en, nameKm: r.km, pattern: r.pattern, note: r.noteEn, noteKm: r.noteKm, snippet: regexSnippet(r.pattern, lang) }));
    },
  },
  {
    name: "khmer_spoonerisms",
    title: "Khmer spoonerisms",
    titleKm: "ពាក្យគន្លាស់កាត់",
    siteTool: "khmer-spoonerisms",
    description: `Search the site's list of Khmer spoonerisms (ពាក្យគន្លាស់កាត់): each word, its swapped form and meaning. Categories: ${SPOONERISM_CATEGORIES.map((c) => c.id).join(", ")}.`,
    inputSchema: schema({ query: s("Word or meaning to look for (default: all)."), category: e(["all", ...SPOONERISM_CATEGORIES.map((c) => c.id)], "Default all."), limit: n("Max results (1-100, default 20).") }),
    run: (a) => {
      const category = oneOf(a, "category", ["all", ...SPOONERISM_CATEGORIES.map((c) => c.id)] as (SpoonerismCategory | "all")[], "all");
      const found = filterSpoonerisms(SPOONERISMS, category, str(a, "query", { max: 100 }));
      return { total: found.length, results: found.slice(0, num(a, "limit", { fallback: 20, min: 1, max: 100, integer: true })).map(({ word, spoonerism, meaning, category: c }) => ({ word, spoonerism, meaning, category: c })) };
    },
  },
  {
    name: "glossary_lookup",
    title: "Khmer technical glossary lookup",
    titleKm: "ស្វែងរកពាក្យបច្ចេកទេសខ្មែរ",
    siteTool: "glossaries",
    description: `Look up an English (or Khmer) technical term across the site's English-Khmer glossaries and see how each source translates it, with definitions and a citation for each entry. Sources: ${HUB_SOURCES.map((x) => `${x.id} (${x.publisher})`).join(", ")}.`,
    inputSchema: schema({ query: s("Term, e.g. \"watershed\" or \"ទំនប់\"."), source: e(HUB_SOURCES.map((x) => x.id), "Only this glossary (default: all)."), limit: n("Max terms (1-20, default 5).") }, ["query"]),
    run: (a) => {
      const query = str(a, "query", { required: true, max: 200 });
      const source = a.source == null || a.source === "" ? undefined : oneOf(a, "source", HUB_SOURCES.map((x) => x.id));
      const groups = searchGroups(HUB_GROUPS, query, source, num(a, "limit", { fallback: 5, min: 1, max: 20, integer: true }));
      return {
        query,
        results: groups.map((g) => ({
          term: g.title,
          url: termUrl(BASE_URL, toolHref("glossaries"), HUB_SLUGS.get(g.key) ?? ""),
          translations: g.entries.map((entry) => {
            const src = HUB_SOURCE_BY_ID.get(entry.source);
            return {
              source: src ? `${src.name} (${src.publisher})` : entry.source,
              ...(src?.unverified ? { unverifiedSource: true } : {}),
              term: entry.term,
              khmer: entry.km,
              ...(entry.defEn ? { definition: entry.defEn } : {}),
              ...(entry.defKm ? { definitionKm: entry.defKm } : {}),
              citation: src ? src.cite(entry) : null,
            };
          }),
        })),
      };
    },
  },

  /* ---------------- money and Cambodia */
  {
    name: "riel_usd",
    title: "Riel ↔ US dollar converter",
    titleKm: "បំប្លែងរៀល ↔ ដុល្លារ",
    siteTool: "riel-usd",
    live: true,
    credits: `Official rates: Ministry of Economy and Finance open data (${MEF_EXCHANGE_SOURCE}).`,
    description: "Convert between Cambodian riel (KHR) and US dollars. Leave out `rate` to use today's official MEF average rate (fetched live, with its date); pass `rate` (riel per 1 USD) to use a shop's or bank's own rate instead.",
    inputSchema: schema({ amount: n("Amount to convert."), direction: e(["usd_to_riel", "riel_to_usd"], "Default usd_to_riel."), rate: n("Optional: riel per 1 USD. Default: official MEF average rate.") }, ["amount"]),
    run: async (a) => {
      const amount = num(a, "amount", { required: true, min: 0, max: 1e15 });
      const direction = oneOf(a, "direction", ["usd_to_riel", "riel_to_usd"], "usd_to_riel");
      const given = optNum(a, "rate", { min: 0.000001, max: 1e6 });
      let rate: number;
      let rateSource: Record<string, unknown>;
      if (given !== undefined) {
        rate = given;
        rateSource = { type: "user-supplied", note: "Rate supplied by the caller; not checked against any official source." };
      } else {
        const usd = (await mefRates()).find((r) => r.code === "USD");
        if (!usd) throw RATE_DOWN;
        rate = usd.average;
        rateSource = { type: "official", name: "Ministry of Economy and Finance (MEF) average rate", url: MEF_EXCHANGE_SOURCE, validDate: usd.validDate, buy: usd.bid, sell: usd.ask, note: RATE_NOTE };
      }
      const result = direction === "usd_to_riel" ? Math.round(amount * rate) : round(amount / rate);
      return { amount, direction, rate, result, unit: direction === "usd_to_riel" ? "KHR" : "USD", rateSource };
    },
  },
  {
    name: "exchange_rates",
    title: "Official exchange rates (MEF)",
    titleKm: "អត្រាប្តូរប្រាក់ផ្លូវការ",
    siteTool: "riel-usd",
    live: true,
    credits: `Ministry of Economy and Finance open data (${MEF_EXCHANGE_SOURCE}).`,
    description: "Today's official exchange rates against the Cambodian riel from the Ministry of Economy and Finance: buy, sell and average riel per 1 unit of each currency, with the date they are valid for.",
    inputSchema: schema({ currencies: arr({ type: "string" }, "Currency codes, e.g. [\"USD\", \"THB\"] (default: all).") }),
    run: async (a) => {
      const want = list(a, "currencies", { max: 60 }).map((c) => c.toUpperCase());
      const rates = (await mefRates()).filter((r) => !want.length || want.includes(r.code));
      if (want.length && !rates.length) throw invalid(`No official rate for ${want.join(", ")}.`, `គ្មានអត្រាផ្លូវការសម្រាប់ ${want.join(", ")}។`);
      return {
        validDate: rates.find((r) => r.validDate)?.validDate ?? null,
        rates: rates.map((r) => ({ code: r.code, name: r.name, buyKhr: r.bid, sellKhr: r.ask, averageKhr: r.average })),
        source: MEF_EXCHANGE_SOURCE,
        note: RATE_NOTE,
      };
    },
  },
  {
    name: "fuel_prices",
    title: "Cambodia fuel price ceilings",
    titleKm: "តម្លៃប្រេងឥន្ធនៈកម្ពុជា",
    siteTool: "cambodia-fuel-prices",
    live: true,
    credits: `Ministry of Economy and Finance open data (${MEF_FUEL_HOME}); prices set by the Ministry of Commerce, with a link to each announcement.`,
    description: "Official retail price ceilings for gasoline 92 and diesel in Cambodia (riel per litre) for recent periods, newest first, with the change from the period before.",
    inputSchema: schema({ periods: n("How many periods (1-12, default 1).") }),
    run: async (a) => {
      const periods = (await mefFuel()).slice(0, num(a, "periods", { fallback: 1, min: 1, max: 12, integer: true }));
      return { unit: "KHR per litre", periods, source: MEF_FUEL_SOURCE, note: "Ceilings set by the Ministry of Commerce and published on the MEF Open Data Platform. Pumps may sell below the ceiling." };
    },
  },
  {
    name: "riel_cash_breakdown",
    title: "Cash note breakdown",
    titleKm: "បំបែកក្រដាសប្រាក់",
    siteTool: "khmer-riel-cash-breakdown",
    description: `Split an amount into the fewest notes (largest first). Default riel notes: ${DEFAULT_RIEL_DENOMS}; default dollar notes: ${DEFAULT_USD_DENOMS}. These are editable lists of commonly used notes, not an official list; pass \`denominations\` to use others.`,
    inputSchema: schema({ amount: n("Amount (whole units)."), currency: e(["khr", "usd"], "Default khr."), denominations: arr({ type: "number" }, "Optional note values to use instead.") }, ["amount"]),
    run: (a) => {
      const amount = num(a, "amount", { required: true, min: 1, max: 1e12 });
      const currency = oneOf(a, "currency", ["khr", "usd"], "khr");
      const custom = numList(a, "denominations", { max: 30 }).filter((d) => d > 0);
      const denoms = custom.length ? parseDenoms(custom.join(",")) : parseDenoms(currency === "khr" ? DEFAULT_RIEL_DENOMS : DEFAULT_USD_DENOMS);
      const { rows, remainder } = greedyBreakdown(amount, denoms);
      return { amount, currency: currency.toUpperCase(), notes: rows.map((r) => ({ note: r.denom, count: r.count, subtotal: r.subtotal })), totalNotes: rows.reduce((t, r) => t + r.count, 0), remainder };
    },
  },
  {
    name: "mixed_change",
    title: "Dollar and riel change",
    titleKm: "គណនាប្រាក់អាប់ ដុល្លារ និងរៀល",
    siteTool: "khmer-mixed-change",
    description: "Work out change when a price and payment mix US dollars and riel, at the shop's own rate (required: shops use different rates). Change can be all riel, or whole dollars plus riel; riel change is rounded down to the smallest note you choose.",
    inputSchema: schema({
      price_usd: n("Price part in USD (default 0)."), price_khr: n("Price part in riel (default 0)."),
      paid_usd: n("Paid in USD (default 0)."), paid_khr: n("Paid in riel (default 0)."),
      rate: n("Shop's rate: riel per 1 USD."), mode: e(["riel", "mixed"], "riel = all change in riel; mixed = whole dollars + riel (default)."),
      round_to: n("Round riel change down to a multiple of this (default 100)."),
    }, ["rate"]),
    run: (a) => {
      const result = computeChange({
        priceUsd: num(a, "price_usd", { fallback: 0, min: 0 }), priceKhr: num(a, "price_khr", { fallback: 0, min: 0 }),
        paidUsd: num(a, "paid_usd", { fallback: 0, min: 0 }), paidKhr: num(a, "paid_khr", { fallback: 0, min: 0 }),
        rate: num(a, "rate", { required: true, min: 0.000001 }), mode: oneOf(a, "mode", ["riel", "mixed"], "mixed"),
        roundTo: num(a, "round_to", { fallback: 100, min: 1, integer: true }),
      });
      if (!result) throw invalid("Check the amounts and rate.", "សូមពិនិត្យចំនួនទឹកប្រាក់ និងអត្រា។");
      return { ...result, owedUsd: round(result.owedUsd) };
    },
  },
  {
    name: "tontine_schedule",
    title: "Tontine (ហ៊ុយ) planner",
    titleKm: "គម្រោងលេងហ៊ុយ",
    siteTool: "khmer-tontine-planner",
    description: "Payment schedule for a rotating savings group (tontine, ហ៊ុយ): who collects each round, what each member pays, and each member's net. Fixed model: everyone pays the full contribution. Bid model: members who have not collected yet pay the contribution minus that round's bid. This is one common arrangement; groups differ.",
    inputSchema: schema({ members: arr({ type: "string" }, "Names in collection order."), contribution: n("Contribution per member per round."), model: e(["fixed", "bid"], "Default fixed."), bids: arr({ type: "number" }, "Bid model: the winning bid for each round, in order.") }, ["members", "contribution"]),
    run: (a) => {
      const members = list(a, "members", { required: true, max: 60 });
      if (members.length < 2) throw invalid("Give at least 2 members.", "សូមផ្តល់សមាជិកយ៉ាងតិច ២ នាក់។");
      return tontineSchedule(members, num(a, "contribution", { required: true, min: 0, max: 1e12 }), oneOf(a, "model", ["fixed", "bid"], "fixed"), numList(a, "bids", { max: 60 }));
    },
  },
  {
    name: "public_holidays",
    title: "Cambodia public holidays",
    titleKm: "ថ្ងៃឈប់សម្រាកសាធារណៈកម្ពុជា",
    siteTool: "cambodia-public-holidays",
    description: `Cambodian public holidays (${HOLIDAY_YEARS.join(", ")}) with English and Khmer names, from a date onward. 2026 dates are the official list; 2027 dates are provisional until the government announces them. Check a current announcement before planning.`,
    inputSchema: schema({ from: s("YYYY-MM-DD (default today, Cambodia time)."), year: n(`Only this year (${HOLIDAY_YEARS.join(" or ")}).`), limit: n("Max holidays (1-60, default 10).") }),
    run: (a) => {
      const from = isoDate(str(a, "from", { fallback: a.year == null ? cambodiaToday() : "1900-01-01" }), "from");
      const year = optNum(a, "year", { integer: true });
      const items = CAMBODIA_HOLIDAYS.filter((h) => h.date >= from && (year === undefined || h.year === year)).sort((x, y) => x.date.localeCompare(y.date));
      return {
        holidays: items.slice(0, num(a, "limit", { fallback: 10, min: 1, max: 60, integer: true })).map((h) => ({ date: h.date, name: h.name, nameKm: h.nameKm, kind: h.kind, ...(h.year === 2027 ? { provisional: true } : {}) })),
        note: "2026 dates are the official list; 2027 dates are provisional until the government announces them.",
      };
    },
  },
  {
    name: "khqr_decode",
    title: "KHQR / Bakong QR decoder",
    titleKm: "អាន KHQR",
    siteTool: "khqr-decoder",
    description: "Decode the text of a KHQR (Bakong / EMVCo) payment QR code into its fields: merchant, city, currency, amount, Bakong account, and whether the CRC checksum is valid. Give the decoded QR text, not an image.",
    inputSchema: schema({ payload: s("QR text starting with 000201…") }, ["payload"]),
    run: (a) => parseKhqr(str(a, "payload", { required: true, max: 1000 }).trim()),
  },
  {
    name: "plus_code",
    title: "Plus Code converter",
    titleKm: "បំប្លែង Plus Code",
    siteTool: "plus-code-converter",
    credits: "Open Location Code (Plus Codes), Google's open standard (github.com/google/open-location-code, Apache-2.0); independent implementation of the published algorithm.",
    description: "Turn latitude/longitude into a full Plus Code, or decode a full Plus Code into its centre point and bounds.",
    inputSchema: schema({ latitude: n("Latitude (-90 to 90)."), longitude: n("Longitude (-180 to 180)."), code: s("A full Plus Code to decode, e.g. 7P36HW4H+H7."), code_length: n("Digits when encoding (default 10, about 14 m).") }),
    run: (a) => {
      const code = str(a, "code", { max: 30 }).trim().toUpperCase();
      if (code) {
        if (!isValidPlusCode(code)) throw invalid("That is not a valid Plus Code.", "នេះមិនមែនជា Plus Code ត្រឹមត្រូវទេ។");
        const area = decodePlusCode(code);
        if (!area) throw invalid("Give a full Plus Code (short codes need a reference place).", "សូមផ្តល់ Plus Code ពេញលេញ។");
        return { code, ...area };
      }
      const lat = num(a, "latitude", { required: true, min: -90, max: 90 });
      const lng = num(a, "longitude", { required: true, min: -180, max: 180 });
      return { latitude: lat, longitude: lng, code: encodePlusCode(lat, lng, num(a, "code_length", { fallback: 10, min: 2, max: 15, integer: true })) };
    },
  },
  {
    name: "cambodia_provinces",
    title: "Cambodia provinces and distances",
    titleKm: "ខេត្តកម្ពុជា និងចម្ងាយ",
    siteTool: "nearest-province",
    description: "List Cambodia's 25 provinces and municipalities with Khmer names; give `from` and `to` for the straight-line distance between two provincial capitals; or give `latitude`/`longitude` for the nearest provincial capitals. Distances are centre-to-centre approximations, not road distances.",
    inputSchema: schema({ from: s("Province name (English or Khmer)."), to: s("Province name (English or Khmer)."), latitude: n("Your latitude."), longitude: n("Your longitude.") }),
    run: (a) => {
      const from = str(a, "from", { max: 60 });
      const to = str(a, "to", { max: 60 });
      if (from || to) {
        const p = findProvince(from), q = findProvince(to);
        return { from: `${p.en} · ${p.km}`, to: `${q.en} · ${q.km}`, straightLineKm: round(haversineKm(p.lat, p.lng, q.lat, q.lng), 1), note: "Straight line between provincial capitals; road distance is longer." };
      }
      const lat = optNum(a, "latitude", { min: -90, max: 90 });
      const lng = optNum(a, "longitude", { min: -180, max: 180 });
      if (lat !== undefined && lng !== undefined) {
        const near = PROVINCE_CAPITALS.map((p) => ({ province: p.en, provinceKm: p.km, straightLineKm: round(haversineKm(lat, lng, p.lat, p.lng), 1) })).sort((x, y) => x.straightLineKm - y.straightLineKm);
        return { nearest: near.slice(0, 3), note: "Nearest provincial capital, not the province you are in: near a border these can differ." };
      }
      return { provinces: PROVINCE_CAPITALS.map((p) => ({ name: p.en, nameKm: p.km, capitalLatitude: p.lat, capitalLongitude: p.lng })), note: "Approximate capital locations for rough distances, not survey-grade data." };
    },
  },

  /* ---------------- maths, finance, health, science */
  {
    name: "bmi",
    title: "BMI calculator",
    titleKm: "គណនា BMI",
    siteTool: "bmi-calculator",
    description: "Body mass index with the World Health Organization adult category (18.5 / 25 / 30). A guide only; not for children or medical advice.",
    inputSchema: schema({ weight_kg: n("Weight in kg."), height_cm: n("Height in cm.") }, ["weight_kg", "height_cm"]),
    run: (a) => {
      const r = bmiOf(num(a, "weight_kg", { required: true, min: 1, max: 700 }), num(a, "height_cm", { required: true, min: 30, max: 300 }));
      if (!r) throw invalid("Weight and height must be greater than 0.", "ទម្ងន់ និងកម្ពស់ត្រូវតែធំជាង 0។");
      return { bmi: round(r.bmi, 1), category: r.category, categoryKm: r.categoryKm, note: "WHO adult categories. A guide only; not for children or medical advice." };
    },
  },
  {
    name: "loan_payment",
    title: "Loan payment calculator",
    titleKm: "គណនាការបង់ប្រាក់កម្ចី",
    siteTool: "loan-calculator",
    description: "Equal monthly payment for a loan (interest compounded monthly), with total paid and total interest. Banks may add fees or calculate differently.",
    inputSchema: schema({ principal: n("Amount borrowed."), annual_rate_pct: n("Yearly interest rate in percent, e.g. 8."), years: n("Term in years (e.g. 3 or 2.5).") }, ["principal", "annual_rate_pct", "years"]),
    run: (a) => {
      const principal = num(a, "principal", { required: true, min: 0 });
      const rate = num(a, "annual_rate_pct", { required: true, min: 0, max: 1000 });
      const years = num(a, "years", { required: true, min: 1 / 12, max: 100 });
      const pay = monthlyPayment(principal, rate, years);
      const months = Math.round(years * 12);
      return { monthlyPayment: round(pay), months, totalPaid: round(pay * months), totalInterest: round(pay * months - principal) };
    },
  },
  {
    name: "margin_markup",
    title: "Margin and markup calculator",
    titleKm: "គណនាប្រាក់ចំណេញ និងការដំឡើងថ្លៃ",
    siteTool: "margin-markup-calculator",
    description: "From cost and selling price: profit, gross margin (% of price) and markup (% of cost). Or give cost and target_margin_pct to get the price that reaches that margin.",
    inputSchema: schema({ cost: n("Cost."), price: n("Selling price."), target_margin_pct: n("Target margin in percent (instead of price).") }, ["cost"]),
    run: (a) => {
      const cost = num(a, "cost", { required: true });
      const target = optNum(a, "target_margin_pct", { max: 99.999 });
      if (target !== undefined) {
        const price = priceFromMargin(cost, target);
        if (price === null) throw invalid("That margin cannot be reached.", "មិនអាចសម្រេចប្រាក់ចំណេញនោះបានទេ។");
        return { cost, targetMarginPct: target, price: round(price, 4), profit: round(price - cost, 4) };
      }
      const price = num(a, "price", { required: true });
      const r = marginMarkup(cost, price);
      return { cost, price, profit: round(r.profit, 4), marginPct: r.marginPct === null ? null : round(r.marginPct, 4), markupPct: r.markupPct === null ? null : round(r.markupPct, 4) };
    },
  },
  {
    name: "npv_irr",
    title: "NPV, IRR and payback",
    titleKm: "NPV, IRR និងរយៈពេលសងដើម",
    siteTool: "npv-irr-calculator",
    description: "Net present value at a discount rate, internal rate of return and simple payback period for yearly cash flows. The first flow is at time 0 (usually the negative investment).",
    inputSchema: schema({ cashflows: arr({ type: "number" }, "Cash flows per year, e.g. [-1000, 300, 400, 500]."), discount_rate_pct: n("Discount rate in percent for NPV (default 10).") }, ["cashflows"]),
    run: (a) => {
      const flows = numList(a, "cashflows", { required: true, max: 200 });
      const rate = num(a, "discount_rate_pct", { fallback: 10, min: -99, max: 1000 });
      const r = irr(flows);
      return { discountRatePct: rate, npv: round(npv(rate / 100, flows)), irrPct: r === null ? null : round(r * 100, 4), paybackYears: (() => { const p = paybackYears(flows); return p === null ? null : round(p, 3); })() };
    },
  },
  {
    name: "depreciation",
    title: "Depreciation schedule",
    titleKm: "តារាងរំលស់",
    siteTool: "depreciation-calculator",
    description: "Year-by-year depreciation, accumulated depreciation and book value: straight-line, declining balance, double-declining balance or sum-of-years' digits.",
    inputSchema: schema({ method: e(DEPRECIATION, "Method."), cost: n("Asset cost."), salvage: n("Salvage value (default 0)."), life_years: n("Useful life in whole years (1-100).") }, ["method", "cost", "life_years"]),
    run: (a) => {
      const rows = depreciationSchedule(oneOf(a, "method", DEPRECIATION), num(a, "cost", { required: true }), num(a, "salvage", { fallback: 0 }), num(a, "life_years", { required: true }));
      if (!rows) throw invalid("Check the inputs: cost ≥ salvage ≥ 0 and a life of 1-100 years.", "សូមពិនិត្យ: តម្លៃ ≥ តម្លៃសល់ ≥ 0 និងអាយុកាល ១-១០០ ឆ្នាំ។");
      return rows.map((r) => ({ year: r.year, depreciation: round(r.depreciation), accumulated: round(r.accumulated), bookValue: round(r.bookValue) }));
    },
  },
  {
    name: "sample_size",
    title: "Survey sample size",
    titleKm: "ទំហំគំរូស្ទង់មតិ",
    siteTool: "sample-size-calculator",
    description: "Cochran's formula: the sample size for a margin of error at 90/95/99% confidence (with finite-population correction when a population is given), or the margin of error for a given sample size.",
    inputSchema: schema({ confidence_pct: e(["90", "95", "99"], "Confidence level (default 95)."), margin_pct: n("Margin of error in percent (to get a sample size)."), sample: n("Sample size (to get a margin of error)."), proportion: n("Expected proportion 0-1 (default 0.5, the most cautious)."), population: n("Population size, if finite.") }),
    run: (a) => {
      const z = zFromConfidence(Number(oneOf(a, "confidence_pct", ["90", "95", "99"], "95"))) as number;
      const p = num(a, "proportion", { fallback: 0.5, min: 0, max: 1 });
      const population = optNum(a, "population", { min: 1 });
      const sample = optNum(a, "sample", { min: 1 });
      if (sample !== undefined) {
        const moe = marginOfError(z, sample, p, population);
        if (moe === null) throw invalid("Check the sample size and proportion.", "សូមពិនិត្យទំហំគំរូ និងសមាមាត្រ។");
        return { sample, marginOfErrorPct: round(moe * 100, 3) };
      }
      const r = sampleSize(z, num(a, "margin_pct", { required: true }), p, population);
      if (!r) throw invalid("Margin must be between 0 and 100%.", "កម្រិតលម្អៀងត្រូវនៅចន្លោះ 0 និង 100%។");
      return { sampleSize: r.sampleSize, uncorrected: round(r.uncorrected, 2), finiteCorrected: r.finiteCorrected };
    },
  },
  {
    name: "half_life",
    title: "Half-life calculator",
    titleKm: "គណនាអាយុពាក់កណ្តាល",
    siteTool: "half-life-calculator",
    description: "Radioactive decay N = N₀·(1/2)^(t/T½): amount remaining, fraction, decay constant and mean lifetime. Use the same time unit for half-life and elapsed time.",
    inputSchema: schema({ initial: n("Starting amount."), half_life: n("Half-life."), elapsed: n("Time passed.") }, ["initial", "half_life", "elapsed"]),
    run: (a) => {
      const r = halfLife(num(a, "initial", { required: true }), num(a, "half_life", { required: true }), num(a, "elapsed", { required: true }));
      if (!r) throw invalid("Half-life must be greater than 0.", "អាយុពាក់កណ្តាលត្រូវតែធំជាង 0។");
      return r;
    },
  },
  {
    name: "dilution",
    title: "Dilution calculator (C₁V₁ = C₂V₂)",
    titleKm: "គណនាការពនរ",
    siteTool: "dilution-calculator",
    description: "Solve C₁V₁ = C₂V₂ for the unknown, giving the other three in consistent units.",
    inputSchema: schema({ solve_for: e(DILUTION_VARS, "Unknown."), c1: n("C₁"), v1: n("V₁"), c2: n("C₂"), v2: n("V₂") }, ["solve_for"]),
    run: (a) => {
      const target = oneOf(a, "solve_for", DILUTION_VARS);
      const value = dilutionSolve(target, num(a, "c1"), num(a, "v1"), num(a, "c2"), num(a, "v2"));
      if (value === null) throw invalid("Give the other three values, all greater than 0.", "សូមផ្តល់តម្លៃបីផ្សេងទៀត ដែលធំជាង 0។");
      return { [target]: value };
    },
  },
  {
    name: "molarity",
    title: "Molarity from mass",
    titleKm: "គណនាម៉ូឡារីតេ",
    siteTool: "dilution-calculator",
    description: "Molarity (mol/L) of a solution from solute mass (g), molar mass (g/mol) and solution volume (mL).",
    inputSchema: schema({ mass_g: n("Solute mass in grams."), molar_mass: n("Molar mass in g/mol."), volume_ml: n("Solution volume in mL.") }, ["mass_g", "molar_mass", "volume_ml"]),
    run: (a) => {
      const m = molarityFromMass(num(a, "mass_g", { required: true }), num(a, "molar_mass", { required: true }), num(a, "volume_ml", { required: true }));
      if (m === null) throw invalid("Molar mass and volume must be greater than 0.", "ម៉ាសម៉ូល និងមាឌត្រូវតែធំជាង 0។");
      return { molarity: m, unit: "mol/L" };
    },
  },
  {
    name: "dna_tools",
    title: "DNA sequence tools",
    titleKm: "ឧបករណ៍លំដាប់ DNA",
    siteTool: "dna-translator",
    description: "For a DNA (or RNA) sequence: RNA transcript, reverse complement, GC content and protein translation with the standard codon table (* = stop) in a reading frame. Characters other than A, C, G, T, U are ignored.",
    inputSchema: schema({ sequence: s("DNA or RNA letters."), frame: n("Reading frame 0, 1 or 2 (default 0).") }, ["sequence"]),
    run: (a) => {
      const seq = cleanSequence(str(a, "sequence", { required: true, max: 100_000 }));
      if (!seq) throw invalid("The sequence has no A, C, G, T or U letters.", "លំដាប់គ្មានអក្សរ A, C, G, T ឬ U ទេ។");
      const frame = num(a, "frame", { fallback: 0, min: 0, max: 2, integer: true }) as 0 | 1 | 2;
      return { length: seq.length, rna: transcribe(seq), reverseComplement: reverseComplement(seq), gcPercent: round(gcContent(seq) * 100, 2), frame, protein: proteinString(seq, frame) };
    },
  },
  {
    name: "secret_santa",
    title: "Secret Santa draw",
    titleKm: "ចាប់ឆ្នោតផ្តល់កាដូ",
    siteTool: "secret-santa-draw",
    description: "Draw gift-giving pairs so everyone gives exactly one gift and receives one, never to themselves, respecting exclusions (lines like \"Dara > Sophea\").",
    inputSchema: schema({ names: arr({ type: "string" }, "Participants (at least 2)."), exclusions: s("One per line: \"giver > receiver\" pairs that must not be drawn.") }, ["names"]),
    run: (a) => {
      const pairs = secretSantaDraw(list(a, "names", { required: true, max: 200 }), parseExclusions(str(a, "exclusions", { max: 10_000 })), () => randomInt(0, 2 ** 32) / 2 ** 32);
      if (!pairs) throw invalid("No valid draw: add more names or remove exclusions.", "មិនអាចចាប់ឆ្នោតបាន៖ សូមបន្ថែមឈ្មោះ ឬដកការលើកលែងចេញ។");
      return pairs;
    },
  },
];

export const MCP_SERVER_INFO = {
  name: "123-toolbox",
  title: "123 Toolbox",
  version: "2.0.0",
  instructions:
    "123 Toolbox tools: text and developer utilities, Khmer language helpers (numbers in words, dates, romanization, segmentation, glossaries), Cambodian money (official MEF exchange rates and fuel prices, cash breakdown, change), and calculators. " +
    "Live data tools (riel_usd without a rate, exchange_rates, fuel_prices) cite their official source; pass that citation on. " +
    "For anything needing files, images, PDFs or audio, use find_tools to send the user to the browser tool.",
};
