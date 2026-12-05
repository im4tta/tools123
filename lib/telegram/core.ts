// Pure helpers for the 123 Toolbox Telegram bot: command parsing, tool search and HTML-safe text.
// Kept free of path aliases and data imports so tests can load it with plain Node.

export interface BotTool {
  id: string;
  title: string;
  khmerTitle?: string;
  keywords: string[];
  category: string;
  addedOn?: string;
}

/** Telegram's HTML parse mode only needs these three escaped. */
export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** "/find@MyBot merge pdf" -> { command: "find", args: "merge pdf" }; plain text -> command null. */
export function parseCommand(text: string): { command: string | null; args: string } {
  const m = text.trim().match(/^\/([a-z_]+)(?:@\w+)?(?:\s+([\s\S]*))?$/i);
  if (!m) return { command: null, args: text.trim() };
  return { command: m[1].toLowerCase(), args: (m[2] ?? "").trim() };
}

const fold = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/**
 * Tools ranked for a query: exact title, title start, word start in the title, then keyword and Khmer-title matches.
 * Every query word must appear somewhere in the tool's title, Khmer title or keywords.
 */
export function findTools<T extends BotTool>(tools: readonly T[], query: string, limit = 8): T[] {
  const q = fold(query);
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const scored: { tool: T; score: number }[] = [];
  for (const tool of tools) {
    const title = fold(tool.title);
    const km = fold(tool.khmerTitle ?? "");
    const keys = tool.keywords.map(fold);
    const hay = [title, km, ...keys].join(" | ");
    // Short words (qr, pdf, km) must start a word, so "qr" does not match "iqr".
    if (!words.every((w) => (w.length <= 3 ? ` ${hay.replace(/[^\p{L}\p{N}]+/gu, " ")}`.includes(` ${w}`) : hay.includes(w)))) continue;
    let score = 6;
    if (title === q || km === q) score = 0;
    else if (title.startsWith(q) || km.startsWith(q)) score = 1;
    else if (` ${title}`.includes(` ${q}`)) score = 2;
    else if (keys.some((k) => k === q)) score = 3;
    else if (keys.some((k) => k.startsWith(q)) || km.includes(q)) score = 4;
    else if (title.includes(q)) score = 5;
    scored.push({ tool, score });
  }
  scored.sort((a, b) => a.score - b.score || a.tool.title.length - b.tool.title.length || a.tool.title.localeCompare(b.tool.title));
  return scored.slice(0, limit).map((s) => s.tool);
}

/** Tools whose addedOn falls within the last `days` days before `now`, newest first. */
export function recentTools<T extends BotTool>(tools: readonly T[], now: Date, days: number): T[] {
  const since = now.getTime() - days * 86_400_000;
  return tools
    .filter((t) => t.addedOn && Date.parse(t.addedOn) >= since && Date.parse(t.addedOn) <= now.getTime())
    .sort((a, b) => Date.parse(b.addedOn as string) - Date.parse(a.addedOn as string));
}

/** A whole number written with digits, spaces or commas, up to 15 digits ("1,250,000" -> "1250000"). */
export function parseWholeNumber(text: string): string | null {
  const clean = text.replace(/[\s,]/g, "").replace(/[០-៩]/g, (d) => String(d.charCodeAt(0) - 0x17e0));
  return /^\d{1,15}$/.test(clean) ? clean : null;
}

/** Day of the year-long cycle used to pick "of the day" items: the same for everyone on a UTC+7 calendar day. */
export function cambodiaDay(now: Date): number {
  return Math.floor((now.getTime() + 7 * 3_600_000) / 86_400_000);
}

/* ------------------------------------------------------------------ rich text (Telegram HTML) */

/**
 * A two-column table in a monospace block (Telegram has no real tables). Put only Latin text and digits in the left
 * column: Khmer combining marks have no width in monospace, so they would break the alignment.
 */
export function table(rows: [string, string][]): string {
  const width = Math.max(...rows.map(([k]) => [...k].length));
  return `<pre>${rows.map(([k, v]) => `${escapeHtml(k.padEnd(width))}  ${escapeHtml(v)}`).join("\n")}</pre>`;
}

/** A quote block; `collapsed` shows the first lines with a tap-to-expand control. Inner text must already be HTML. */
export function quote(html: string, collapsed = false): string {
  return `<blockquote${collapsed ? " expandable" : ""}>${html}</blockquote>`;
}

/** A divider line that renders the same width on phones. */
export const RULE = "┈┈┈┈┈┈┈┈┈┈┈┈┈┈";

/* ------------------------------------------------------------------ calculator (no eval) */

/**
 * Evaluates + - × ÷ % ^ and brackets on decimal numbers, with the usual precedence; "x" and "×" mean multiply,
 * "÷" divide, and Khmer digits are accepted. Returns null for anything else. `%` after a number means "per cent", and
 * "a + b%" / "a - b%" add or take off b per cent of a.
 */
export function calculate(input: string): number | null {
  const src = input
    .replace(/[០-៩]/g, (d) => String(d.charCodeAt(0) - 0x17e0))
    .replace(/[×xX*]/g, "*")
    .replace(/[÷/]/g, "/")
    .replace(/,/g, "")
    .replace(/\s+/g, "");
  if (!src || src.length > 200 || !/^[\d.+\-*/%^()]+$/.test(src)) return null;
  let i = 0;
  const peek = () => src[i];
  function number(): number | null {
    const m = src.slice(i).match(/^\d+(?:\.\d+)?|^\.\d+/);
    if (!m) return null;
    i += m[0].length;
    let v = Number(m[0]);
    if (peek() === "%") {
      i++;
      v /= 100;
    }
    return v;
  }
  function factor(): number | null {
    if (peek() === "-") {
      i++;
      const v = factor();
      return v === null ? null : -v;
    }
    if (peek() === "+") {
      i++;
      return factor();
    }
    if (peek() === "(") {
      i++;
      const v = expr();
      if (v === null || peek() !== ")") return null;
      i++;
      return v;
    }
    return number();
  }
  function power(): number | null {
    const base = factor();
    if (base === null) return null;
    if (peek() === "^") {
      i++;
      const exp = power();
      return exp === null ? null : base ** exp;
    }
    return base;
  }
  function term(): number | null {
    let v = power();
    while (v !== null && (peek() === "*" || peek() === "/")) {
      const op = src[i++];
      const r = power();
      if (r === null) return null;
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function expr(): number | null {
    let v = term();
    while (v !== null && (peek() === "+" || peek() === "-")) {
      const op = src[i++];
      const start = i;
      let r = term();
      if (r === null) return null;
      // "200 + 10%" adds ten per cent of 200, as on a phone calculator.
      if (/^\d+(?:\.\d+)?%$/.test(src.slice(start, i))) r *= v;
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  const result = expr();
  return result !== null && i === src.length && Number.isFinite(result) ? result : null;
}

/** True when text looks like a sum rather than a plain number or a word (has an operator between digits). */
export function looksLikeSum(text: string): boolean {
  // A digit (optionally followed by % or a closing bracket), an operator, then a number or bracket: "15% * 200", "(2+3)*4".
  return /\d%?\)*\s*[-+×xX*÷/^]\s*[\d(.]|^\s*\(|\d\s*%\s*$/.test(text.replace(/[០-៩]/g, "0")) && calculate(text) !== null;
}

/** Up to 10 significant digits, without float noise (0.1 + 0.2 -> 0.3). */
export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return "—";
  const rounded = Number(n.toPrecision(10));
  return Math.abs(rounded) >= 1e15 || (rounded !== 0 && Math.abs(rounded) < 1e-6) ? rounded.toExponential(6) : rounded.toLocaleString("en-US", { maximumFractionDigits: 10 });
}

/* ------------------------------------------------------------------ unit conversion (SI definitions) */

export interface UnitDef {
  id: string;
  label: string;
  /** Multiply by this to get the base unit (metre, kilogram, square metre, litre); absent for temperature. */
  factor?: number;
}

/** Exact or defined conversion factors (international yard and pound, US liquid gallon). */
export const UNIT_GROUPS: Record<string, { label: string; labelKm: string; units: UnitDef[] }> = {
  len: {
    label: "Length",
    labelKm: "ប្រវែង",
    units: [
      { id: "mm", label: "mm", factor: 0.001 },
      { id: "cm", label: "cm", factor: 0.01 },
      { id: "m", label: "m", factor: 1 },
      { id: "km", label: "km", factor: 1000 },
      { id: "in", label: "inch", factor: 0.0254 },
      { id: "ft", label: "foot", factor: 0.3048 },
      { id: "yd", label: "yard", factor: 0.9144 },
      { id: "mi", label: "mile", factor: 1609.344 },
    ],
  },
  mass: {
    label: "Weight",
    labelKm: "ទម្ងន់",
    units: [
      { id: "g", label: "g", factor: 0.001 },
      { id: "kg", label: "kg", factor: 1 },
      { id: "t", label: "tonne", factor: 1000 },
      { id: "oz", label: "ounce", factor: 0.028349523125 },
      { id: "lb", label: "pound", factor: 0.45359237 },
    ],
  },
  area: {
    label: "Area",
    labelKm: "ផ្ទៃក្រឡា",
    units: [
      { id: "m2", label: "m²", factor: 1 },
      { id: "ha", label: "hectare", factor: 10000 },
      { id: "km2", label: "km²", factor: 1_000_000 },
      { id: "ft2", label: "ft²", factor: 0.09290304 },
      { id: "ac", label: "acre", factor: 4046.8564224 },
    ],
  },
  vol: {
    label: "Volume",
    labelKm: "មាឌ",
    units: [
      { id: "ml", label: "ml", factor: 0.001 },
      { id: "l", label: "litre", factor: 1 },
      { id: "m3", label: "m³", factor: 1000 },
      { id: "gal", label: "US gallon", factor: 3.785411784 },
    ],
  },
  temp: {
    label: "Temperature",
    labelKm: "សីតុណ្ហភាព",
    units: [
      { id: "c", label: "°C" },
      { id: "f", label: "°F" },
      { id: "k", label: "K" },
    ],
  },
};

export function convertUnit(group: string, from: string, to: string, value: number): number | null {
  const g = UNIT_GROUPS[group];
  if (!g) return null;
  if (group === "temp") {
    const toC = from === "c" ? value : from === "f" ? ((value - 32) * 5) / 9 : from === "k" ? value - 273.15 : NaN;
    const out = to === "c" ? toC : to === "f" ? (toC * 9) / 5 + 32 : to === "k" ? toC + 273.15 : NaN;
    return Number.isFinite(out) ? out : null;
  }
  const a = g.units.find((u) => u.id === from)?.factor;
  const b = g.units.find((u) => u.id === to)?.factor;
  return a && b ? (value * a) / b : null;
}

/* ------------------------------------------------------------------ passwords */

export const PASSWORD_SETS = {
  a: "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",
  s: "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_=+?",
  d: "0123456789",
} as const;

/** A password from `random` bytes (pass crypto.getRandomValues output); rejection sampling avoids modulo bias. */
export function makePassword(length: number, charset: string, random: (n: number) => Uint8Array): string {
  const limit = 256 - (256 % charset.length);
  let out = "";
  while (out.length < length) {
    for (const b of random(length * 2)) {
      if (b < limit && out.length < length) out += charset[b % charset.length];
    }
  }
  return out;
}
