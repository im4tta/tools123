// More in-chat tools for the 123 Toolbox bot ("🧰 More tools" menu): exchange rates and conversion (official MEF
// rates), riel cash breakdown, public holidays, time in Khmer, passwords, calculator, unit converter, Plus Codes from a
// shared location, and dice / coin / random number. Each is a quick version of a full tool on the site, with a Mini App
// button to it. Questions that need typed input carry their parameters in the question text (e.g. "📏 ft → m (len)"),
// so the bot stays stateless.
import { randomBytes } from "node:crypto";
import { CAMBODIA_HOLIDAYS } from "@/lib/cambodia-holidays";
import { DEFAULT_RIEL_DENOMS, DEFAULT_USD_DENOMS, greedyBreakdown, parseDenoms } from "@/lib/khmer-money";
import { khmerTimePhrase, khmerTimePhraseWords } from "@/lib/khmer-time-words";
import { MEF_EXCHANGE_SOURCE, normalizeMefRate, type MefCurrencyRate } from "@/lib/mef-exchange";
import { encodePlusCode } from "@/lib/open-location-code";
import { toolUrl } from "@/lib/site";
import { PASSWORD_SETS, RULE, UNIT_GROUPS, attr, calculate, convertUnit, copyRow, escapeHtml as h, footer, formatNumber, heading, makePassword, para, quote, rich, richQuote, richTable, table } from "@/lib/telegram/core";
import type { InlineButton, Keyboard, OutMessage } from "@/lib/telegram/api";
import { bmiOf, monthlyPayment } from "@/lib/telegram/smart";

const MENU_ROW: InlineButton[] = [{ text: "🧰 More tools", callback_data: "m2" }, { text: "🏠 Menu", callback_data: "m" }];
const app = (text: string, url: string): InlineButton => ({ text, web_app: { url } });
const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");

/* ------------------------------------------------------------------ menu page 2 */

export function moreToolsView(): OutMessage {
  return {
    text: [
      "🧰 <b><u>More tools</u></b>  ·  <b>ឧបករណ៍បន្ថែម</b>",
      quote("Quick answers right here. Each one has a 📱 button to the full tool.\nចម្លើយរហ័សនៅទីនេះ។ ចុច 📱 ដើម្បីបើកឧបករណ៍ពេញលេញ។"),
    ].join("\n"),
    rich: rich(
      heading("🧰 More tools · ឧបករណ៍បន្ថែម"),
      richTable(
        [
          ["/fx", "💱 Exchange rates · អត្រាប្តូរប្រាក់"],
          ["/cash", "💵 Riel cash notes · ក្រដាសប្រាក់រៀល"],
          ["/holidays", "🎉 Public holidays · ថ្ងៃឈប់សម្រាក"],
          ["/time", "🕐 Time in Khmer · ម៉ោងជាភាសាខ្មែរ"],
          ["/calc", "🧮 Calculator · គណនា"],
          ["/units", "📏 Unit converter · បំប្លែងឯកតា"],
          ["/password", "🔐 Password · ពាក្យសម្ងាត់"],
          ["/location", "📍 Plus Code · ទីតាំង"],
        ],
        { head: ["Command", "Tool · ឧបករណ៍"] },
      ),
      footer("Quick answers right here. Each one has a 📱 button to the full tool.\nចម្លើយរហ័សនៅទីនេះ។ ចុច 📱 ដើម្បីបើកឧបករណ៍ពេញលេញ។"),
    ),
    keyboard: [
      [{ text: "💱 Exchange rates", callback_data: "fx" }, { text: "💵 Riel cash notes", callback_data: "p:cash" }],
      [{ text: "🎉 Public holidays", callback_data: "hol:0" }, { text: "🕐 Time in Khmer", callback_data: "time:now" }],
      [{ text: "🧮 Calculator", callback_data: "p:calc" }, { text: "📏 Unit converter", callback_data: "u" }],
      [{ text: "🔐 Password", callback_data: "pw:16:s" }, { text: "📍 Plus Code", callback_data: "loc" }],
      [{ text: "🎲 Dice", callback_data: "rnd:dice" }, { text: "🪙 Coin", callback_data: "rnd:coin" }, { text: "🔢 1–100", callback_data: "rnd:100" }],
      [{ text: "🏠 Menu / ម៉ឺនុយ", callback_data: "m" }],
    ],
  };
}

/* ------------------------------------------------------------------ typed-answer questions with parameters */

const PROMPT_TEXT = {
  calc: "🧮 Type a sum · វាយលំហាត់",
  cash: "💵 Riel amount · ចំនួនប្រាក់រៀល",
  time: "🕐 Time (HH:MM) · ម៉ោង",
} as const;

export function extraPrompt(kind: keyof typeof PROMPT_TEXT): OutMessage {
  const placeholder = { calc: "e.g. 1250000 / 4100 or 15% * 200", cash: "e.g. 87500", time: "e.g. 08:15 or 20:45" }[kind];
  return { text: PROMPT_TEXT[kind], forceReply: placeholder };
}

function fxPrompt(from: "USD" | "KHR", to: "USD" | "KHR"): OutMessage {
  return { text: `💱 ${from} → ${to} · amount / ចំនួន`, forceReply: from === "USD" ? "e.g. 25" : "e.g. 100000" };
}

function unitPrompt(group: string, from: string, to: string): OutMessage {
  const g = UNIT_GROUPS[group];
  const label = (id: string) => g.units.find((u) => u.id === id)?.label ?? id;
  return { text: `📏 ${label(from)} → ${label(to)} [${group}:${from}:${to}] · value / តម្លៃ`, forceReply: "e.g. 12.5" };
}

/** Recognises a reply to one of the questions above, with its parameters. */
export async function answerExtraPrompt(question: string, answer: string): Promise<OutMessage | null> {
  if (question.startsWith(PROMPT_TEXT.calc.slice(0, 6))) return calcView(answer);
  if (question.startsWith(PROMPT_TEXT.cash.slice(0, 6))) return cashView(answer, "khr");
  if (question.startsWith(PROMPT_TEXT.time.slice(0, 6))) {
    const m = answer.trim().match(/^(\d{1,2})[:.h ]?(\d{2})?$/);
    if (!m || Number(m[1]) > 23 || Number(m[2] ?? 0) > 59) return { text: "Please type a time like 08:15 or 20:45. · សូមវាយម៉ោងដូចជា 08:15។", forceReply: "e.g. 08:15" };
    return timeView(Number(m[1]), Number(m[2] ?? 0));
  }
  const fx = question.match(/^💱 (USD|KHR) → (USD|KHR)/);
  if (fx) return fxConvertView(fx[1] as "USD" | "KHR", answer);
  const unit = question.match(/\[(\w+):(\w+):(\w+)\]/);
  if (question.startsWith("📏") && unit) return unitResultView(unit[1], unit[2], unit[3], answer);
  return null;
}

/* ------------------------------------------------------------------ exchange rates (official, live) */

let rateCache: { at: number; rates: MefCurrencyRate[] } | null = null;

/** Official rates from the Ministry of Economy and Finance open data API, cached for 10 minutes. */
async function mefRates(): Promise<MefCurrencyRate[] | null> {
  if (rateCache && Date.now() - rateCache.at < 10 * 60_000) return rateCache.rates;
  try {
    const res = await fetch(MEF_EXCHANGE_SOURCE, { headers: { Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const payload = (await res.json()) as { data?: unknown[] };
    const rates = (Array.isArray(payload.data) ? payload.data : []).map((r) => normalizeMefRate(r as Parameters<typeof normalizeMefRate>[0])).filter((r): r is MefCurrencyRate => r !== null);
    if (!rates.length) return null;
    rateCache = { at: Date.now(), rates };
    return rates;
  } catch {
    return null;
  }
}

const RATE_SOURCE = "<i>Official exchange rates from the Ministry of Economy and Finance (data.mef.gov.kh). For guidance; banks and money changers use their own rates.</i>";
const RATE_SOURCE_RICH = footer(`Official exchange rates from the <a href="${attr(MEF_EXCHANGE_SOURCE)}">Ministry of Economy and Finance</a> open data. For guidance; banks and money changers use their own rates.`);
const FX_UNAVAILABLE: OutMessage = {
  text: "💱 <b><u>Exchange rates</u></b>\n" + quote("The official rate service did not answer. Please try again in a minute.\nសេវាអត្រាប្តូរប្រាក់មិនឆ្លើយតប។ សូមព្យាយាមម្តងទៀត។"),
  keyboard: [[{ text: "🔄 Try again", callback_data: "fx" }, app("📱 Full converter", toolUrl("riel-usd"))], MENU_ROW],
};

export async function fxView(): Promise<OutMessage> {
  const rates = await mefRates();
  if (!rates) return FX_UNAVAILABLE;
  const pick = ["USD", "THB", "VND", "EUR", "CNY", "JPY", "GBP", "SGD"].map((c) => rates.find((r) => r.code === c)).filter((r): r is MefCurrencyRate => !!r);
  const valid = rates.find((r) => r.validDate)?.validDate;
  return {
    text: [
      "💱 <b><u>Exchange rates</u></b>  ·  <b>អត្រាប្តូរប្រាក់</b>",
      valid ? `<i>Valid ${h(valid)}</i>` : "",
      table([["1 unit", "Average (KHR)"], ...pick.map((r) => [r.code, formatNumber(r.average)] as [string, string])]),
      RATE_SOURCE,
    ].filter(Boolean).join("\n"),
    rich: rich(
      heading("💱 Exchange rates · អត្រាប្តូរប្រាក់"),
      richTable(
        pick.map((r) => [`<b>${h(r.code)}</b>`, String(r.unit), formatNumber(r.bid), formatNumber(r.ask), `<b>${formatNumber(r.average)}</b>`]),
        { head: ["Currency", "Unit", "Buy (KHR)", "Sell (KHR)", "Average"], caption: valid ? `Valid ${h(valid)}` : undefined },
      ),
      RATE_SOURCE_RICH,
    ),
    keyboard: [
      [{ text: "USD → KHR", callback_data: "fxc:USD" }, { text: "KHR → USD", callback_data: "fxc:KHR" }],
      [app("📱 Full converter", toolUrl("riel-usd"))],
      MENU_ROW,
    ],
  };
}

export async function fxConvertView(from: "USD" | "KHR", input: string): Promise<OutMessage> {
  const amount = calculate(input);
  if (amount === null || amount < 0) return { ...fxPrompt(from, from === "USD" ? "KHR" : "USD"), text: "Please type an amount, e.g. 25. · សូមវាយចំនួនប្រាក់។\n" + fxPrompt(from, from === "USD" ? "KHR" : "USD").text };
  const rates = await mefRates();
  const usd = rates?.find((r) => r.code === "USD");
  if (!usd) return FX_UNAVAILABLE;
  const out = from === "USD" ? amount * usd.average : amount / usd.average;
  return {
    text: [
      `💱 <b><u>${from === "USD" ? `$${formatNumber(amount)}` : `${fmtInt(amount)} ៛`}</u></b>`,
      quote(`<b>${from === "USD" ? `${fmtInt(out)} ៛` : `$${out.toFixed(2)}`}</b>`),
      table([["Rate", `1 USD = ${formatNumber(usd.average)} KHR`], ["Date", usd.validDate ?? "today"]]),
      RATE_SOURCE,
    ].join("\n"),
    rich: rich(
      heading(`💱 ${from === "USD" ? `$${formatNumber(amount)}` : `${fmtInt(amount)} ៛`}`),
      richQuote(`<b>= ${from === "USD" ? `${fmtInt(out)} ៛` : `$${out.toFixed(2)}`}</b>`),
      richTable([
        ["Rate · អត្រា", `1 USD = ${formatNumber(usd.average)} KHR`],
        ["Date · កាលបរិច្ឆេទ", h(usd.validDate ?? "today")],
      ]),
      copyRow("📋 Copy · ចម្លង", from === "USD" ? `${fmtInt(out)} ៛` : `$${out.toFixed(2)}`),
      RATE_SOURCE_RICH,
    ),
    keyboard: [
      [{ text: "↔ Another amount", callback_data: `fxc:${from}` }, { text: "⇄ Swap", callback_data: `fxc:${from === "USD" ? "KHR" : "USD"}` }],
      ...(from === "USD" ? [[{ text: "💵 Notes for this amount", callback_data: `cash:khr:${Math.round(out)}` }]] : []),
      [app("📱 Full converter", toolUrl("riel-usd"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ riel / dollar cash notes */

export function cashView(input: string, currency: "khr" | "usd"): OutMessage {
  const amount = calculate(input);
  if (amount === null || amount <= 0 || amount > 1e12) return { text: "Please type an amount, e.g. 87500. · សូមវាយចំនួនប្រាក់។", forceReply: "e.g. 87500" };
  const denoms = parseDenoms(currency === "khr" ? DEFAULT_RIEL_DENOMS : DEFAULT_USD_DENOMS);
  const { rows, remainder } = greedyBreakdown(amount, denoms);
  const sym = currency === "khr" ? "៛" : "$";
  return {
    text: [
      `💵 <b><u>${fmtInt(amount)} ${sym}</u></b>  ·  <b>${currency === "khr" ? "ក្រដាសប្រាក់រៀល" : "ក្រដាសប្រាក់ដុល្លារ"}</b>`,
      table([["Note", "Count"], ...rows.map((r) => [`${fmtInt(r.denom)} ${sym}`, `× ${r.count}`] as [string, string])]),
      `<b>${rows.reduce((n, r) => n + r.count, 0)}</b> notes${remainder ? ` · <i>${fmtInt(remainder)} ${sym} left over (smaller than the smallest note)</i>` : ""}`,
      "<i>Fewest notes, from commonly used note values (not an official list).</i>",
    ].join("\n"),
    rich: rich(
      heading(`💵 ${fmtInt(amount)} ${sym} · ${currency === "khr" ? "ក្រដាសប្រាក់រៀល" : "ក្រដាសប្រាក់ដុល្លារ"}`),
      richTable(
        [
          ...rows.map((r) => [`${fmtInt(r.denom)} ${sym}`, `× ${r.count}`, `${fmtInt(r.denom * r.count)} ${sym}`]),
          ["<b>Total · សរុប</b>", `<b>${rows.reduce((n, r) => n + r.count, 0)}</b>`, `<b>${fmtInt(amount - remainder)} ${sym}</b>`],
        ],
        { head: ["Note · ក្រដាស", "Count · ចំនួន", "Subtotal"] },
      ),
      remainder > 0 && para(`<i>${fmtInt(remainder)} ${sym} left over (smaller than the smallest note).</i>`),
      footer("Fewest notes, from commonly used note values (not an official list)."),
    ),
    keyboard: [
      [{ text: currency === "khr" ? "Show in $ notes" : "Show in ៛ notes", callback_data: `cash:${currency === "khr" ? "usd" : "khr"}:${Math.round(amount)}` }, { text: "💵 Another amount", callback_data: "p:cash" }],
      [app("📱 Cash counter", toolUrl("khmer-cash-counter")), app("📱 Mixed change", toolUrl("khmer-mixed-change"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ public holidays */

export function holidaysView(page: number, today: string): OutMessage {
  const upcoming = CAMBODIA_HOLIDAYS.filter((x) => x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const per = 6;
  const pages = Math.max(1, Math.ceil(upcoming.length / per));
  const p = Math.min(Math.max(0, page), pages - 1);
  const shown = upcoming.slice(p * per, p * per + per);
  const days = (d: string) => Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
  const lines = shown.map((x) => {
    const n = days(x.date);
    const when = n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
    return quote(`<b>${h(x.nameKm)}</b>\n${h(x.name)}\n<code>${x.date}</code> · <i>${when}</i>${x.year === 2027 ? " · <i>provisional</i>" : ""}`);
  });
  return {
    text: [
      "🎉 <b><u>Upcoming public holidays</u></b>  ·  <b>ថ្ងៃឈប់សម្រាកសាធារណៈ</b>",
      ...(lines.length ? lines : [quote("No more holidays in the list. · គ្មានថ្ងៃឈប់សម្រាកទៀតទេ។")]),
      RULE,
      "<i>2026 dates are the official list; 2027 dates are provisional until the government announces them. Check a current announcement before planning.</i>",
    ].join("\n"),
    rich: rich(
      heading("🎉 Upcoming public holidays · ថ្ងៃឈប់សម្រាកសាធារណៈ"),
      shown.length
        ? richTable(
            shown.map((x) => {
              const n = days(x.date);
              const when = n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
              return [`<code>${x.date}</code>`, `<b>${h(x.nameKm)}</b> · ${h(x.name)}${x.year === 2027 ? " · <i>provisional</i>" : ""}`, when];
            }),
            { head: ["Date", "Holiday · ថ្ងៃឈប់សម្រាក", "When"], caption: `Page ${p + 1} of ${pages}` },
          )
        : richQuote("No more holidays in the list. · គ្មានថ្ងៃឈប់សម្រាកទៀតទេ។"),
      footer("2026 dates are the official list; 2027 dates are provisional until the government announces them. Check a current announcement before planning."),
    ),
    keyboard: [
      [...(p > 0 ? [{ text: "◀ Earlier", callback_data: `hol:${p - 1}` }] : []), ...(p < pages - 1 ? [{ text: "Later ▶", callback_data: `hol:${p + 1}` }] : [])],
      [app("📱 Full holiday list", toolUrl("cambodia-public-holidays")), app("📱 Working days", toolUrl("cambodia-working-days"))],
      MENU_ROW,
    ].filter((row) => row.length > 0),
  };
}

/* ------------------------------------------------------------------ time in Khmer */

export function timeView(h24: number, m: number): OutMessage {
  const hh = ((h24 % 24) + 24) % 24;
  const clock = `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return {
    text: [
      `🕐 <b><u>${clock}</u></b>  ·  <b>ម៉ោងជាភាសាខ្មែរ</b>`,
      quote(`<b>${h(khmerTimePhrase(hh, m))}</b>\n<i>${h(khmerTimePhraseWords(hh, m))}</i>`),
      "<i>Day-part words follow common usage and can vary by region.</i>",
    ].join("\n"),
    rich: rich(
      heading(`🕐 ${clock} · ម៉ោងជាភាសាខ្មែរ`),
      richTable([
        ["Clock · ម៉ោង", `<code>${clock}</code>`],
        ["Khmer · ខ្មែរ", `<b>${h(khmerTimePhrase(hh, m))}</b>`],
        ["In words · ជាពាក្យ", `<i>${h(khmerTimePhraseWords(hh, m))}</i>`],
      ]),
      footer("Day-part words follow common usage and can vary by region."),
    ),
    keyboard: [
      [{ text: "◀ 1 h", callback_data: `time:${(hh + 23) % 24}:${m}` }, { text: "Now", callback_data: "time:now" }, { text: "1 h ▶", callback_data: `time:${(hh + 1) % 24}:${m}` }],
      [{ text: "🕐 Type a time", callback_data: "p:time" }, app("📱 Full tool", toolUrl("khmer-time-in-words"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ password */

export function passwordView(length: number, set: keyof typeof PASSWORD_SETS): OutMessage {
  const len = [8, 12, 16, 24, 32].includes(length) ? length : 16;
  const pw = makePassword(len, PASSWORD_SETS[set], (n) => randomBytes(n));
  const setName = { a: "letters + digits", s: "letters + digits + symbols", d: "digits (PIN)" }[set];
  const lenRow = [12, 16, 24, 32].map((n) => ({ text: n === len ? `• ${n}` : String(n), callback_data: `pw:${n}:${set}` }));
  return {
    text: [
      "🔐 <b><u>New password</u></b>  ·  <b>ពាក្យសម្ងាត់ថ្មី</b>",
      `<pre>${h(pw)}</pre>`,
      `<i>${len} characters, ${setName}. Tap the box to copy. Made just now and not stored; delete this message after you save it.</i>`,
    ].join("\n"),
    rich: rich(
      heading("🔐 New password · ពាក្យសម្ងាត់ថ្មី"),
      `<pre>${h(pw)}</pre>`,
      copyRow("📋 Copy password · ចម្លង", pw),
      richTable([["Length · ប្រវែង", String(len)], ["Characters · តួអក្សរ", setName]]),
      footer("Made just now and not stored; delete this message after you save it."),
    ),
    keyboard: [
      lenRow,
      [
        { text: set === "s" ? "• Symbols" : "Symbols", callback_data: `pw:${len}:s` },
        { text: set === "a" ? "• No symbols" : "No symbols", callback_data: `pw:${len}:a` },
        { text: set === "d" ? "• PIN" : "PIN", callback_data: `pw:${set === "d" ? len : 8}:d` },
      ],
      [{ text: "🔄 Another", callback_data: `pw:${len}:${set}` }, app("📱 Full generator", toolUrl("password-generator"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ calculator */

export function calcView(input: string): OutMessage {
  const result = calculate(input);
  if (result === null) return { text: "I couldn't read that sum. Try e.g. 12 * (3 + 4) or 15% * 200.\nសូមវាយលំហាត់ដូចជា 12 * (3 + 4)។", forceReply: "e.g. 12 * (3 + 4)" };
  return {
    text: ["🧮 <b><u>Calculator</u></b>", `<pre>${h(input.trim().slice(0, 120))}\n= ${h(formatNumber(result))}</pre>`].join("\n"),
    rich: rich(
      heading("🧮 Calculator · គណនា"),
      richTable([["Sum · លំហាត់", `<code>${h(input.trim().slice(0, 120))}</code>`], ["Result · លទ្ធផល", `<b>${h(formatNumber(result))}</b>`]]),
      copyRow("📋 Copy result · ចម្លង", formatNumber(result)),
    ),
    keyboard: [
      [{ text: "🧮 Another sum", callback_data: "p:calc" }, app("📱 Calculation notebook", toolUrl("calculation-notebook"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ unit converter */

export function unitGroupsView(): OutMessage {
  const keys = Object.keys(UNIT_GROUPS);
  const rows: Keyboard = [];
  for (let i = 0; i < keys.length; i += 3) rows.push(keys.slice(i, i + 3).map((k) => ({ text: UNIT_GROUPS[k].label, callback_data: `u:${k}` })));
  return {
    text: ["📏 <b><u>Unit converter</u></b>  ·  <b>បំប្លែងឯកតា</b>", quote("Pick a kind, then the units, then type the value.\nជ្រើសប្រភេទ ឯកតា ហើយវាយតម្លៃ។")].join("\n"),
    keyboard: [...rows, [app("📱 Full unit converter", toolUrl("unit-converter"))], MENU_ROW],
  };
}

/** Step 2 (from) and step 3 (to) of the unit flow. */
export function unitPickView(group: string, from?: string): OutMessage {
  const g = UNIT_GROUPS[group];
  if (!g) return unitGroupsView();
  const choices = g.units.filter((u) => u.id !== from);
  const rows: Keyboard = [];
  for (let i = 0; i < choices.length; i += 3) {
    rows.push(choices.slice(i, i + 3).map((u) => ({ text: u.label, callback_data: from ? `uq:${group}:${from}:${u.id}` : `u:${group}:${u.id}` })));
  }
  const fromLabel = g.units.find((u) => u.id === from)?.label;
  return {
    text: `📏 <b><u>${h(g.label)}</u></b>  ·  <b>${h(g.labelKm)}</b>\n${quote(from ? `From <b>${h(fromLabel ?? from)}</b> to…? · ទៅ…?` : "Convert from…? · បំប្លែងពី…?")}`,
    keyboard: [...rows, [{ text: "◀ Back", callback_data: from ? `u:${group}` : "u" }], MENU_ROW],
  };
}

export function unitQuestion(group: string, from: string, to: string): OutMessage {
  return unitPrompt(group, from, to);
}

export function unitResultView(group: string, from: string, to: string, input: string): OutMessage {
  const value = calculate(input);
  const out = value === null ? null : convertUnit(group, from, to, value);
  if (value === null || out === null) return { ...unitPrompt(group, from, to), text: `Please type a number. · សូមវាយលេខ។\n${unitPrompt(group, from, to).text}` };
  const g = UNIT_GROUPS[group];
  const label = (id: string) => g.units.find((u) => u.id === id)?.label ?? id;
  return {
    text: [`📏 <b><u>${h(g.label)}</u></b>`, quote(`${h(formatNumber(value))} ${h(label(from))}\n= <b>${h(formatNumber(out))} ${h(label(to))}</b>`)].join("\n"),
    rich: rich(
      heading(`📏 ${h(g.label)} · ${h(g.labelKm)}`),
      richTable([[`${h(formatNumber(value))} ${h(label(from))}`, "→", `<b>${h(formatNumber(out))} ${h(label(to))}</b>`]], { head: ["From · ពី", "", "To · ទៅ"] }),
      copyRow("📋 Copy · ចម្លង", formatNumber(out)),
    ),
    keyboard: [
      [{ text: "↔ Another value", callback_data: `uq:${group}:${from}:${to}` }, { text: "⇄ Swap", callback_data: `uq:${group}:${to}:${from}` }],
      [{ text: "📏 Other units", callback_data: `u:${group}` }, app("📱 Full converter", toolUrl("unit-converter"))],
      MENU_ROW,
    ],
  };
}

/* ------------------------------------------------------------------ Plus Code from a shared location */

/** Asks for the location with Telegram's own "share location" button (phones; private chats). */
export function locationAsk(): OutMessage {
  return {
    text: "📍 <b>Share your location</b> with the button below to get its Plus Code. It is used only for this answer and not stored.\n<i>ចុចប៊ូតុងខាងក្រោម ដើម្បីចែករំលែកទីតាំង។</i>",
    requestLocation: "📍 Send my location",
  };
}

export function plusCodeView(lat: number, lng: number): OutMessage {
  const code = encodePlusCode(lat, lng);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(code)}`;
  return {
    text: [
      "📍 <b><u>Plus Code</u></b>",
      `<pre>${h(code)}</pre>`,
      table([["Latitude", lat.toFixed(6)], ["Longitude", lng.toFixed(6)]]),
      "<i>A Plus Code works like a street address anywhere. Share it, or paste it into Google Maps.</i>",
    ].join("\n"),
    rich: rich(
      heading("📍 Plus Code"),
      `<pre>${h(code)}</pre>`,
      copyRow("📋 Copy Plus Code · ចម្លង", code),
      `<tg-map lat="${lat.toFixed(6)}" long="${lng.toFixed(6)}" zoom="16"/>`,
      richTable([["Latitude", lat.toFixed(6)], ["Longitude", lng.toFixed(6)]]),
      footer("A Plus Code works like a street address anywhere. Share it, or paste it into Google Maps."),
    ),
    keyboard: [[{ text: "🗺 Open in Maps", url: map }, app("📱 Plus Code tool", toolUrl("plus-code-converter"))], MENU_ROW],
  };
}

/* ------------------------------------------------------------------ dice, coin, random number */

export function randomView(kind: string): OutMessage {
  const r = (n: number) => (randomBytes(4).readUInt32BE(0) % n) + 1;
  const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  const body =
    kind === "dice"
      ? (() => {
          const v = r(6);
          return `🎲 <b>${faces[v - 1]}  ${v}</b>`;
        })()
      : kind === "coin"
        ? r(2) === 1
          ? "🪙 <b>Heads · ក្បាល</b>"
          : "🪙 <b>Tails · កន្ទុយ</b>"
        : `🔢 <b>${r(100)}</b>  <i>(1–100)</i>`;
  const tool = kind === "dice" ? "dice-roller" : kind === "coin" ? "coin-flip" : "random-number";
  return {
    text: quote(body),
    keyboard: [[{ text: "🔄 Again", callback_data: `rnd:${kind}` }, app("📱 Full tool", toolUrl(tool))], MENU_ROW],
  };
}

/* ------------------------------------------------------------------ button routing for this module */

export async function extraButton(data: string, today: string, nowH: number, nowM: number): Promise<OutMessage | null> {
  const [head, a, b, c] = data.split(":");
  switch (head) {
    case "m2":
      return moreToolsView();
    case "fx":
      return fxView();
    case "fxc":
      return a === "KHR" ? fxPrompt("KHR", "USD") : fxPrompt("USD", "KHR");
    case "cash":
      return cashView(b ?? "", a === "usd" ? "usd" : "khr");
    case "hol":
      return holidaysView(Number(a) || 0, today);
    case "time":
      return a === "now" ? timeView(nowH, nowM) : timeView(Number(a) || 0, Number(b) || 0);
    case "pw":
      return passwordView(Number(a) || 16, (a && b && b in PASSWORD_SETS ? b : "s") as keyof typeof PASSWORD_SETS);
    case "u":
      return a ? unitPickView(a, b) : unitGroupsView();
    case "uq":
      return unitQuestion(a, b, c);
    case "loc":
      return locationAsk();
    case "rnd":
      return randomView(a);
    case "p":
      return a === "calc" || a === "cash" || a === "time" ? extraPrompt(a) : null;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ BMI and loan payment (answers to typed requests) */

export function bmiView(kg: number, cm: number): OutMessage {
  const r = bmiOf(kg, cm);
  if (!r) return { text: "Type e.g. <code>bmi 70 175</code> (weight in kg, height in cm).", keyboard: [MENU_ROW] };
  return {
    text: [
      "⚖️ <b><u>BMI</u></b>",
      table([["Weight", `${formatNumber(kg)} kg`], ["Height", `${formatNumber(cm)} cm`], ["BMI", r.bmi.toFixed(1)]]),
      quote(`<b>${h(r.category)}</b> · <b>${h(r.categoryKm)}</b>`),
      "<i>World Health Organization adult categories (18.5 / 25 / 30). A guide only; not for children or medical advice.</i>",
    ].join("\n"),
    keyboard: [[app("📱 Full BMI tool", toolUrl("bmi-calculator"))], MENU_ROW],
  };
}

export function loanView(principal: number, ratePct: number, years: number): OutMessage {
  const pay = monthlyPayment(principal, ratePct, years);
  if (!Number.isFinite(pay)) return { text: "Type e.g. <code>loan 10000 8% 3 years</code>.", keyboard: [MENU_ROW] };
  const months = Math.round(years * 12);
  return {
    text: [
      "🏦 <b><u>Loan payment</u></b>",
      table([
        ["Amount", formatNumber(principal)],
        ["Rate", `${formatNumber(ratePct)}% a year`],
        ["Term", `${months} months`],
        ["Monthly", formatNumber(Math.round(pay * 100) / 100)],
        ["Total paid", formatNumber(Math.round(pay * months * 100) / 100)],
        ["Interest", formatNumber(Math.round((pay * months - principal) * 100) / 100)],
      ]),
      "<i>Equal monthly payments, interest compounded monthly. Banks may add fees or calculate differently.</i>",
    ].join("\n"),
    keyboard: [[app("📱 Amortization schedule", toolUrl("loan-amortization")), app("📱 True loan cost", toolUrl("true-loan-cost"))], MENU_ROW],
  };
}
