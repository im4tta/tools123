import { test } from "node:test";
import assert from "node:assert/strict";
import { bmiOf, editDistance, monthlyPayment, parseRequest, queryGroups, queryWords, smartFindTools } from "../lib/telegram/smart.ts";

const tools = [
  { id: "image-compressor", title: "Image Compressor", keywords: ["compress", "jpeg", "png", "reduce size"] },
  { id: "image-resizer", title: "Image Resizer", keywords: ["resize", "scale"] },
  { id: "pdf-merge", title: "PDF Merge", khmerTitle: "បញ្ចូល PDF", keywords: ["combine", "pdf"] },
  { id: "qr-generator", title: "QR Code Generator", keywords: ["qr", "wifi"] },
  { id: "cambodia-tax", title: "Cambodian Income Tax Calculator", keywords: ["salary", "tax on salary"] },
];

test("question wording is reduced to meaningful words with synonyms", () => {
  assert.deepEqual(queryGroups("How do I shrink my photo?"), [["shrink", "compress", "resize"], ["photo", "image"]]);
  assert.ok(queryWords("How do I make my photo smaller?").includes("compress"));
  assert.ok(queryWords("combine pdfs").includes("merge"));
});

test("smart search finds tools from everyday questions and typos", () => {
  assert.deepEqual(smartFindTools(tools, "how do i make my photo smaller").slice(0, 2).map((t) => t.id).sort(), ["image-compressor", "image-resizer"]);
  assert.equal(smartFindTools(tools, "I want to combine two pdfs")[0].id, "pdf-merge");
  assert.equal(smartFindTools(tools, "qr for my wifi")[0].id, "qr-generator");
  assert.equal(smartFindTools(tools, "compresor image")[0].id, "image-compressor");
  assert.equal(smartFindTools(tools, "how much tax on my salary")[0].id, "cambodia-tax");
  assert.deepEqual(smartFindTools(tools, "how do I"), []);
  assert.equal(smartFindTools(tools, "តើខ្ញុំបង្រួមរូបភាពយ៉ាងម៉េច")[0].id, "image-compressor");
  assert.equal(smartFindTools([...tools, { id: "qr-decoder", title: "QR Code Decoder", keywords: ["qr", "scan"] }], "make a qr for my wifi")[0].id, "qr-generator");
  assert.equal(editDistance("compresor", "compressor"), 1);
});

test("requests answered directly", () => {
  assert.deepEqual(parseRequest("100 usd to khr"), { kind: "fx", amount: 100, from: "USD", to: "KHR" });
  assert.deepEqual(parseRequest("$25 in riel"), { kind: "fx", amount: 25, from: "USD", to: "KHR" });
  assert.deepEqual(parseRequest("400,000 riel to dollars?"), { kind: "fx", amount: 400000, from: "KHR", to: "USD" });
  assert.deepEqual(parseRequest("5 ft to cm"), { kind: "unit", value: 5, group: "len", from: "ft", to: "cm" });
  assert.deepEqual(parseRequest("30 C to F"), { kind: "unit", value: 30, group: "temp", from: "c", to: "f" });
  assert.equal(parseRequest("5 kg to cm"), null);
  assert.deepEqual(parseRequest("what is 15% of 200"), { kind: "percentOf", percent: 15, amount: 200 });
  assert.deepEqual(parseRequest("bmi 70kg 175cm"), { kind: "bmi", kg: 70, cm: 175 });
  assert.deepEqual(parseRequest("loan 10,000 at 8% for 3 years"), { kind: "loan", principal: 10000, ratePct: 8, years: 3 });
  assert.equal(parseRequest("merge pdf"), null);
});

test("loan and BMI maths", () => {
  assert.equal(monthlyPayment(10000, 8, 3).toFixed(2), "313.36");
  assert.equal(monthlyPayment(1200, 0, 1), 100);
  assert.equal(bmiOf(70, 175).category, "Normal weight");
  assert.equal(bmiOf(70, 175).bmi.toFixed(1), "22.9");
});
