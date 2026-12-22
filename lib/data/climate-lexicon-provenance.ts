// Provenance record for the Climate Change Lexicon tool (kept separate from the term data so pages that only need the
// credit, such as the Acknowledgements page, do not import the term list).

/** Machine-readable provenance (shape from READFIRST.md "Required Metadata Shape"). */
export const CLIMATE_LEXICON_PROVENANCE = {
  status: "adapted" as const,
  creator:
    "Climate Change Department, General Secretariat of the National Council for Sustainable Development (NCSD) and Ministry of Environment, Cambodia, with the National Council of Khmer Language",
  origin:
    "សទ្ទានុក្រមការប្រែប្រួលអាកាសធាតុ (Lexicon of Climate Change), 1st edition, 2017; supplied by the Tools123 maintainer as Markdown pages (front matter, pages 11–140 of Part 1, pages 141–190 of the Part 2 index, and the Part 3 abbreviations). Checked in December 2026 against a CSV export of the lexicon's website, also supplied by the maintainer.",
  originalProject: "Lexicon of Climate Change (សទ្ទានុក្រមការប្រែប្រួលអាកាសធាតុ), 1st edition, 2017",
  sources: ["https://lexicon-ncsd.moe.gov.kh/", "https://www.ipcc.ch/site/assets/uploads/2018/02/WG1AR5_AnnexIII_FINAL.pdf"],
  license: undefined as string | undefined,
  notes:
    "The book's copyright page says all rights are reserved by the Climate Change Department of the NCSD General Secretariat and the Ministry of Environment; permission to reproduce it here has not been confirmed. " +
    "Its foreword says it was compiled from the IPCC glossary. Publication was supported by the Cambodia Climate Change Alliance (CCCA; EU, UNDP, Sida), SPCR (CIF via ADB) and GIZ (USAID funding). " +
    "Only part of the book was supplied, so many terms are missing. Text is reproduced as supplied, apart from removing Markdown emphasis and the misreadings and gaps corrected from the website edition, with the IPCC Fifth Assessment Report glossary (Working Group I, Annex III) used to check meaning and one date range (listed in lib/data/climate-lexicon.ts). The website states no reuse terms on the pages checked. Not published or endorsed by the Ministry, NCSD or the National Council of Khmer Language.",
};
