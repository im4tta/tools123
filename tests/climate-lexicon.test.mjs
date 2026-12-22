// Data checks for lib/data/climate-lexicon.ts. Run with: node tests/climate-lexicon.test.mjs
import assert from "node:assert";
import { CLIMATE_LEXICON_TERMS as TERMS } from "../lib/data/climate-lexicon.ts";

let passed = 0;
function check(name, fn) {
  try { fn(); passed++; } catch (err) { console.error(`FAIL: ${name}`); console.error(err?.message ?? err); process.exitCode = 1; }
}
const find = (en) => TERMS.find((t) => t.en.startsWith(en));

// Entry links use the position in the list, so entries must not be added or removed in the middle.
check("entry count is unchanged", () => assert.equal(TERMS.length, 578));
check("every entry has both terms", () => assert.ok(TERMS.every((t) => t.km.trim() && t.en.trim())));
check("only abbreviations lack a definition", () => assert.deepEqual(TERMS.filter((t) => !t.def && t.page !== "abbr"), []));
// បន្សាប (neutralise) and បន្ទាប់បន្សំ (by-product) are different words and stay.
check("adaptation is never misread as បន្សំ or បន្សា", () =>
  assert.deepEqual(TERMS.filter((t) => /(?<!បន្ទាប់)បន្ស(?:ំ|ា(?!ប))/.test(`${t.km} ${t.def} ${t.indexKm ?? ""}`)).map((t) => t.en), []));
check("indexKm is kept only when it differs", () => assert.deepEqual(TERMS.filter((t) => t.indexKm === t.km), []));
check("definitions added from the website edition", () => {
  assert.ok(find("CO₂e — ").def && find("REDD+ — ").def);
  assert.match(find("Extratropical cyclone").def, /សិសិររដូវ។$/);
});
check("known misreadings stay corrected", () => {
  for (const bad of ["អាអរ៉ូសូល", "ឥន្ទនៈ", "កាបូនិច", "ព្រិល", "អ្វីដ្រូ", "បង្កាំង", "អាំងហ្វា", "ស្មើរ"]) {
    assert.deepEqual(TERMS.filter((t) => `${t.km} ${t.def}`.includes(bad)).map((t) => t.en), [], bad);
  }
});
check("AMO cool phase does not overlap its warm phase (IPCC AR5 glossary)", () => assert.match(find("Atlantic Multi-decadal").def, /១៩០៥-១៩២៥/));

console.log(`${passed} checks passed`);
