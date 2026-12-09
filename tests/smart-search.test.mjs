// Tests for lib/smart-search.ts: everyday wording, synonyms, typos and Khmer requests find the right tool.
// Run with: node --test tests/smart-search.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { searchTools, stem } from "../lib/smart-search.ts";

const TOOLS = [
  { id: "resume-builder", title: "Resume / CV Builder", khmerTitle: "បង្កើត CV", category: "design", keywords: ["resume", "cv", "curriculum vitae", "job application"] },
  { id: "image-optimizer", title: "Image Resizer & Compressor", khmerTitle: "បង្រួមរូបភាព", category: "images", keywords: ["compress", "resize", "jpg", "png"] },
  { id: "pdf-merge", title: "PDF Merge", khmerTitle: "បញ្ចូល PDF", category: "office", keywords: ["merge", "combine", "pdf"] },
  { id: "riel-usd", title: "Riel ↔ USD Converter", khmerTitle: "ប្តូររៀល ↔ ដុល្លារ", category: "math", keywords: ["riel", "usd", "khr", "exchange", "currency"] },
  { id: "password-generator", title: "Password Generator", khmerTitle: "បង្កើតពាក្យសម្ងាត់", category: "security", keywords: ["password", "random", "secure"] },
  { id: "background-remover", title: "Background Remover", khmerTitle: "លុបផ្ទៃខាងក្រោយ", category: "images", keywords: ["background", "remove bg", "cutout"] },
  { id: "screenshot-ocr", title: "Screenshot OCR", khmerTitle: "OCR រូបថតអេក្រង់", category: "images", keywords: ["ocr", "image to text", "extract text"] },
  { id: "age-calculator", title: "Age Calculator", category: "time", keywords: ["age", "birthday"] },
  { id: "word-counter", title: "Word Counter", category: "text", keywords: ["words", "characters", "count"] },
];

const top = (query) => searchTools(query, TOOLS).hits[0]?.tool.id;

test("finds tools from everyday requests", () => {
  assert.equal(top("make a cv"), "resume-builder");
  assert.equal(top("I want to write my curriculum vitae"), "resume-builder");
  assert.equal(top("how do I make my photo smaller"), "image-optimizer");
  assert.equal(top("combine two pdfs"), "pdf-merge");
  assert.equal(top("merging pdf files"), "pdf-merge");
  assert.equal(top("convert dollars to riel"), "riel-usd");
  assert.equal(top("remove the background from a picture"), "background-remover");
  assert.equal(top("get text from an image"), "screenshot-ocr");
  assert.equal(top("how old am I"), "age-calculator");
  assert.equal(top("count words"), "word-counter");
});

test("tolerates typos and reports the correction", () => {
  const result = searchTools("pasword generator", TOOLS);
  assert.equal(result.hits[0].tool.id, "password-generator");
  assert.equal(result.corrected, "password generator");
  assert.equal(top("compres image"), "image-optimizer");
});

test("matches unfinished words while typing", () => {
  assert.equal(top("resu"), "resume-builder");
  assert.equal(top("backgr"), "background-remover");
});

test("understands Khmer requests", () => {
  assert.equal(top("ខ្ញុំចង់បង្កើត CV"), "resume-builder");
  assert.equal(top("បង្រួមរូបភាព"), "image-optimizer");
  assert.equal(top("ប្តូរលុយដុល្លារ"), "riel-usd");
  assert.equal(top("បញ្ចូល PDF"), "pdf-merge");
});

test("returns nothing for empty or unrelated queries", () => {
  assert.deepEqual(searchTools("   ", TOOLS).hits, []);
  assert.deepEqual(searchTools("zzzz qqqq", TOOLS).hits, []);
});

test("stem brings word forms together", () => {
  assert.equal(stem("merging"), stem("merge"));
  assert.equal(stem("merged"), stem("merge"));
  assert.equal(stem("photos"), stem("photo"));
  assert.equal(stem("images"), stem("image"));
  assert.equal(stem("libraries"), "library");
});
