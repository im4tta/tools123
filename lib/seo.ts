import { CATEGORY_META, type ToolDef } from "@/lib/tools";
import { BASE_URL, toolUrl } from "@/lib/site";

type ToolBlurb = {
  en: string;
  km: string;
};

const TOOL_BLURBS: Record<string, ToolBlurb> = {
  "pdf-merge": {
    en: "Combine several PDF files into a single document, reorder them, and download the result — all in your browser, nothing uploaded.",
    km: "បញ្ចូលឯកសារ PDF ច្រើនទៅជាឯកសារតែមួយ រៀបលំដាប់ ហើយទាញយកលទ្ធផល — ទាំងអស់ក្នុងកម្មវិធីរុករករបស់អ្នក គ្មានការផ្ទុកឡើងទេ។",
  },
  "background-remover": {
    en: "Erase the background from any photo automatically and download a clean cut-out — processed on your device, nothing uploaded.",
    km: "លុបផ្ទៃខាងក្រោយចេញពីរូបភាពដោយស្វ័យប្រវត្តិ ហើយទាញយករូបភាពច្បាស់ — ដំណើរការនៅលើឧបករណ៍របស់អ្នក គ្មានការផ្ទុកឡើងទេ។",
  },
  "image-optimizer": {
    en: "Resize and compress images to a target size or format (WebP, JPEG, PNG) without leaving your device.",
    km: "ប្តូរទំហំ និងបង្រួមរូបភាពទៅតាមទំហំ ឬទម្រង់គោលដៅ (WebP, JPEG, PNG) ដោយមិនចាំបាច់ចាកចេញពីឧបករណ៍របស់អ្នក។",
  },
  "qr-generator": {
    en: "Make a QR code for a link, text, Wi-Fi, or contact — then export it as PNG or SVG.",
    km: "បង្កើតកូដ QR សម្រាប់តំណ អត្ថបទ Wi-Fi ឬទំនាក់ទំនង — រួចនាំចេញជា PNG ឬ SVG។",
  },
  "json-formatter": {
    en: "Format, validate, and minify JSON with clear error messages so broken data is easy to spot.",
    km: "រៀបចំទម្រង់ ផ្ទៀងផ្ទាត់ និងបង្រួម JSON ជាមួយសារកំហុសច្បាស់លាស់ ដើម្បីមើលឃើញទិន្នន័យខូចយ៉ាងងាយ។",
  },
  "file-compressor": {
    en: "Shrink PDFs and images to a smaller file size, right in your browser — no upload required.",
    km: "បង្រួម PDF និងរូបភាពឲ្យតូចជាង ក្នុងកម្មវិធីរុករករបស់អ្នក — មិនចាំបាច់ផ្ទុកឡើងទេ។",
  },
  "word-counter": {
    en: "Count words, characters, and sentences in your text as you type.",
    km: "រាប់ពាក្យ តួអក្សរ និងប្រយោគក្នុងអត្ថបទរបស់អ្នកពេលកំពុងវាយ។",
  },
  "color-converter": {
    en: "Convert a colour between HEX, RGB, and HSL and preview it instantly.",
    km: "បម្លែងពណ៌រវាង HEX, RGB និង HSL ហើយមើលជាមុនភ្លាមៗ។",
  },
  "hash": {
    en: "Generate SHA-256, SHA-1, or MD5 hashes from text or a file, in your browser.",
    km: "បង្កើត hash បែប SHA-256, SHA-1 ឬ MD5 ពីអត្ថបទ ឬឯកសារ ក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "jwt-decoder": {
    en: "Decode a JSON Web Token to read its header, payload, and claims — nothing is sent anywhere.",
    km: "បកស្រាយ JWT ដើម្បីអានក្បាល ខ្លឹមសារ និង claims របស់វា — គ្មានការបញ្ជូនទៅណាទេ។",
  },
  "timestamp": {
    en: "Convert between Unix timestamps and human-readable dates in any time zone.",
    km: "បម្លែងរវាងត្រាពេលវេលា Unix និងកាលបរិច្ឆេទដែលមនុស្សអានបាន គ្រប់តំបន់ពេលវេលា។",
  },
  "qr-decoder": {
    en: "Read a QR code from an image or your clipboard and see exactly what it contains.",
    km: "អានកូដ QR ពីរូបភាព ឬក្តារតម្បៀតខ្ទាស់ ហើយមើលឃើញអ្វីដែលវាផ្ទុក។",
  },
  "pdf-sign": {
    en: "Add a signature to a PDF without printing it — draw with a finger or mouse, or type your name, then click where it goes on the page, size it, and download the signed file. The rest of the document is copied untouched and nothing is uploaded.",
    km: "បន្ថែមហត្ថលេខាទៅលើ PDF ដោយមិនចាំបាច់បោះពុម្ព — គូរដោយម្រាមដៃ ឬកណ្តុរ ឬវាយឈ្មោះ រួចចុចលើទីតាំងក្នុងទំព័រ កំណត់ទំហំ ហើយទាញយក។ ផ្នែកផ្សេងទៀតនៃឯកសារនៅដដែល ហើយគ្មានការផ្ទុកឡើងទេ។",
  },
  "pdf-text-extractor": {
    en: "Pull the selectable text out of a PDF page by page, then copy it or save it as a .txt file. Lines are rebuilt in reading order so Khmer and English come out in sequence, and a scanned PDF with no text layer is flagged instead of returning an empty box.",
    km: "ស្រង់អត្ថបទដែលអាចជ្រើសបានចេញពី PDF មួយទំព័រម្តងៗ រួចចម្លង ឬរក្សាទុកជា .txt។ បន្ទាត់ត្រូវរៀបតាមលំដាប់អាន ដូច្នេះអក្សរខ្មែរ និងអង់គ្លេសចេញត្រឹមត្រូវ ហើយឯកសារស្កេនគ្មានស្រទាប់អត្ថបទត្រូវបានប្រាប់ជូន។",
  },
  "pdf-compare": {
    en: "See exactly what changed between two versions of a PDF. Both files are reduced to text, aligned page by page and diffed — added lines in green, removed lines in red, and pages present in only one file called out. Useful for contracts, quotes and revised reports.",
    km: "មើលឱ្យច្បាស់ថាអ្វីបានផ្លាស់ប្តូររវាង PDF ពីរជំនាន់។ ឯកសារទាំងពីរត្រូវស្រង់អត្ថបទ រៀបតាមទំព័រ រួចប្រៀបធៀប — បន្ទាត់បន្ថែមពណ៌បៃតង បន្ទាត់ដកចេញពណ៌ក្រហម។ មានប្រយោជន៍សម្រាប់កិច្ចសន្យា និងរបាយការណ៍កែសម្រួល។",
  },
  "pdf-crop": {
    en: "Trim the white margins off every page of a PDF. Set how much to cut from each edge, watch the live preview, and download the cropped file — handy for tightening scans before printing. Page content is never re-rendered, so nothing loses quality.",
    km: "កាត់គែមសនៅជុំវិញគ្រប់ទំព័រនៃ PDF។ កំណត់ចំនួនកាត់ពីគែមនីមួយៗ មើលការមើលជាមុន ហើយទាញយក — មានប្រយោជន៍សម្រាប់រៀបចំរូបស្កេនមុនបោះពុម្ព។ មាតិកាទំព័រមិនបង្ហាញឡើងវិញទេ ដូច្នេះគុណភាពមិនបាត់បង់។",
  },
  "unit-price-comparator": {
    en: "Work out which pack size is genuinely cheaper. Enter the price and size of each option — 500 g, 1.2 kg, a 6-pack of 330 ml — and every one is converted to the same base unit, ranked, and compared with the cheapest so the real value is obvious.",
    km: "ដឹងថាទំហំកញ្ចប់ណាថោកជាងពិតប្រាកដ។ បញ្ចូលតម្លៃ និងទំហំនៃជម្រើសនីមួយៗ — ៥០០ ក្រាម ១.២ គីឡូ ឬកញ្ចប់ ៦ នៃ ៣៣០ មល — រួចទាំងអស់បម្លែងទៅឯកតាដូចគ្នា រៀបលំដាប់ និងប្រៀបធៀបនឹងតម្លៃថោកបំផុត។",
  },
  "khqr-decoder": {
    en: "Paste a KHQR / Bakong payment payload and see it broken into labelled EMVCo data objects — merchant name, Bakong account, amount, currency, and city — with the CRC checksum verified. Everything is parsed locally in your browser; nothing is uploaded.",
    km: "បិទភ្ជាប់ទិន្នន័យ KHQR / Bakong រួចមើលវាបំបែកជាវត្ថុទិន្នន័យ EMVCo មានស្លាក — ឈ្មោះអាជីវករ គណនី Bakong ចំនួនទឹកប្រាក់ រូបិយប័ណ្ណ និងទីក្រុង — ព្រមទាំងផ្ទៀងផ្ទាត់ផលបូក CRC។ ទាំងអស់ត្រូវបានញែកនៅក្នុងកម្មវិធីរុករករបស់អ្នក គ្មានការផ្ទុកឡើងទេ។",
  },
  "khmer-speech-time": {
    en: "Estimate how long a Khmer passage takes to read aloud for voice-overs, subtitles, and speeches — exact syllable count with an adjustable speaking pace and cross-pace comparison.",
    km: "ប៉ាន់ស្មានរយៈពេលអានឮៗនៃអត្ថបទខ្មែរសម្រាប់ការថតសំឡេង ចំណងជើងរង និងសុន្ទរកថា — ចំនួនព្យាង្គជាក់លាក់ ជាមួយល្បឿននិយាយអាចកែបាន និងការប្រៀបធៀបល្បឿន។",
  },
  "khmer-subtitle-chunker": {
    en: "Turn a Khmer script into subtitle-length lines that never break mid-word, with automatic timing from an adjustable speaking rate, and export ready-to-use SRT.",
    km: "បម្លែងអត្ថបទខ្មែរទៅជាបន្ទាត់ចំណងជើងរងដែលមិនកាត់ពាក្យ ជាមួយការកំណត់ពេលស្វ័យប្រវត្តិពីល្បឿននិយាយ ហើយនាំចេញ SRT រួចរាល់។",
  },
  "khmer-glyph-picker": {
    en: "Find and copy any Khmer letter, subscript, vowel sign, diacritic, digit, or hard-to-type punctuation — search by romanisation, Unicode name, or U+ code, and compose glyphs together.",
    km: "ស្វែងរក និងចម្លងអក្សរខ្មែរ ជើង សញ្ញាស្រៈ សញ្ញាកំណត់ លេខ ឬវណ្ណយុត្តិដែលពិបាកវាយ — ស្វែងរកតាមអក្សរឡាតាំង ឈ្មោះ Unicode ឬកូដ U+ ហើយផ្សំតួអក្សរ។",
  },
  "khmer-digit-reader": {
    en: "Read phone numbers, OTPs, and codes aloud one digit at a time in Khmer — the way numbers are spoken over the phone, not as a single value.",
    km: "អានលេខទូរស័ព្ទ OTP និងលេខកូដម្តងមួយខ្ទង់ជាភាសាខ្មែរ — តាមរបៀបនិយាយតាមទូរស័ព្ទ មិនមែនជាតម្លៃតែមួយ។",
  },
  "khmer-riel-cash-breakdown": {
    en: "Break a riel (KHR) amount into the fewest banknotes with a greedy split; denominations are pre-filled with the common riel notes and fully editable.",
    km: "បំបែកចំនួនប្រាក់រៀល (KHR) ទៅជាក្រដាសប្រាក់តិចបំផុត; ប្រភេទក្រដាសបំពេញស្រាប់ដោយក្រដាសរៀលទូទៅ ហើយអាចកែបាន។",
  },
  "khmer-search-normalizer": {
    en: "Fold Khmer words to a base-consonant key — stripping vowel signs, diacritics, the coeng marker, and zero-width characters — for accent-insensitive search and matching.",
    km: "បំបែកពាក្យខ្មែរទៅជាកូនសោព្យញ្ជនៈមូលដ្ឋាន — ដកសញ្ញាស្រៈ សញ្ញាកំណត់ ជើង និងតួអក្សរទទឹងសូន្យ — សម្រាប់ការស្វែងរក និងផ្គូផ្គងដោយមិនគិតការសរសេរ។",
  },
  "plus-code-converter": {
    en: "Convert between latitude/longitude and Plus Codes (Open Location Code) — a free standard for sharing a precise location that has no street address.",
    km: "បម្លែងរវាងរយៈទទឹង/រយៈបណ្តោយ និងលេខកូដ Plus (Open Location Code) — ស្តង់ដារឥតគិតថ្លៃសម្រាប់ចែករំលែកទីតាំងច្បាស់លាស់ដែលគ្មានអាសយដ្ឋានផ្លូវ។",
  },
  "point-in-polygon": {
    en: "Check whether coordinates fall inside a polygon or boundary — paste a GeoJSON Polygon/MultiPolygon or lat,lng vertices and test points one at a time or in bulk.",
    km: "ពិនិត្យថាតើកូអរដោនេស្ថិតនៅក្នុងពហុកោណ ឬព្រំដែនដែរឬទេ — បិទភ្ជាប់ GeoJSON Polygon/MultiPolygon ឬចំណុច lat,lng ហើយសាកល្បងចំណុចម្តងមួយ ឬច្រើន។",
  },
  "khmer-sms-counter": {
    en: "Count characters, Unicode length, and real SMS segments for Khmer and mixed text — Khmer uses UCS-2, so each SMS holds only 70 characters instead of 160.",
    km: "រាប់តួអក្សរ ប្រវែង Unicode និងចំនួនផ្នែក SMS ពិតប្រាកដសម្រាប់អត្ថបទខ្មែរ និងលាយ — ខ្មែរប្រើ UCS-2 ដូច្នេះ SMS នីមួយៗផ្ទុកបានតែ ៧០ តួអក្សរជំនួសឲ្យ ១៦០។",
  },
  "price-adjustment-calculator": {
    en: "Calculate the FIDIC Sub-Clause 13.8 price-adjustment factor (Pn) from cost-element weightings and base/current indices, then apply it to a payment amount.",
    km: "គណនាកត្តាកែតម្រូវតម្លៃ (Pn) តាមមាត្រា 13.8 របស់ FIDIC ពីទម្ងន់ធាតុថ្លៃ និងសន្ទស្សន៍មូលដ្ឋាន/បច្ចុប្បន្ន ហើយអនុវត្តទៅលើចំនួនទឹកប្រាក់បង់។",
  },
  "advance-payment-recovery": {
    en: "Model how a FIDIC advance payment is recovered across interim payment certificates, with per-IPC deductions, running balance, and net payable.",
    km: "គណនាការសងប្រាក់បុរេប្រទានតាម FIDIC ឆ្លងកាត់វិញ្ញាបនបត្របង់ប្រាក់អន្តរកាល ជាមួយការកាត់ក្នុង IPC នីមួយៗ សមតុល្យនៅសល់ និងចំនួនត្រូវបង់សុទ្ធ។",
  },
  "bar-bending-schedule": {
    en: "Build a reinforcement bar bending schedule with per-mark cut lengths, quantities, and theoretical weights, plus per-diameter and grand totals.",
    km: "បង្កើតតារាងកាត់ និងពត់ដែក ជាមួយប្រវែងកាត់ បរិមាណ និងទម្ងន់តាមទ្រឹស្តីនៃលេខសម្គាល់នីមួយៗ ព្រមទាំងសរុបតាមអង្កត់ផ្ចិត និងសរុបទាំងអស់។",
  },
  "cambodia-working-days": {
    en: "Count working days between two dates or add working days to a date, excluding weekends and Cambodian public holidays.",
    km: "រាប់ថ្ងៃធ្វើការរវាងកាលបរិច្ឆេទពីរ ឬបន្ថែមថ្ងៃធ្វើការទៅកាលបរិច្ឆេទ ដោយដកថ្ងៃចុងសប្តាហ៍ និងថ្ងៃឈប់សម្រាកជាតិកម្ពុជា។",
  },
  "contract-time-progress-calculator": {
    en: "Track a construction contract's elapsed time, remaining time, and expected completion date from your start date, duration, extension of time, and reporting cut-off, with a month-by-month day-count check.",
    km: "តាមដានពេលកន្លងផុត ពេលនៅសល់ និងកាលបរិច្ឆេទបញ្ចប់រំពឹងទុកនៃកិច្ចសន្យាសំណង់ ពីកាលបរិច្ឆេទចាប់ផ្តើម រយៈពេល ការបន្ថែមពេល និងកាលកំណត់រាយការណ៍ ព្រមទាំងការផ្ទៀងផ្ទាត់ការរាប់ថ្ងៃខែម្តងៗ។",
  },
  "buddhist-era": {
    en: "Convert between Buddhist Era (BE) and Common Era (CE) years for Cambodian dates and official documents.",
    km: "បម្លែងរវាងឆ្នាំពុទ្ធសករាជ (ព.ស.) និងឆ្នាំគ្រិស្តសករាជ (គ.ស.) សម្រាប់កាលបរិច្ឆេទ និងឯកសារផ្លូវការ។",
  },
  "full-lunar-date": {
    en: "Look up a complete Khmer lunar date, including Buddhist Era, animal year, lunar month, and day.",
    km: "ស្វែងរកកាលបរិច្ឆេទចន្ទគតិខ្មែរពេញលេញ រួមមានពុទ្ធសករាជ ឆ្នាំសត្វ ខែ និងថ្ងៃចន្ទគតិ។",
  },
  "administrative-letter-builder": {
    en: "Create Khmer administrative letters from practical templates and export a ready-to-use official document.",
    km: "បង្កើតលិខិតរដ្ឋបាលខ្មែរពីគំរូអនុវត្តជាក់ស្តែង និងនាំចេញឯកសារផ្លូវការរួចរាល់សម្រាប់ប្រើប្រាស់។",
  },
  "administrative-hierarchy": {
    en: "Browse Cambodia's 25 provinces/capital, 210 districts, 1,661 communes, and 14,546 villages, or type to search any address by English, Khmer, or administrative code.",
    km: "រកមើលរាជធានី-ខេត្តទាំង ២៥ ក្រុង-ស្រុក-ខណ្ឌចំនួន ២១០ ឃុំ-សង្កាត់ចំនួន ១,៦៦១ និងភូមិចំនួន ១៤,៥៤៦ ឬវាយដើម្បីស្វែងរកអាសយដ្ឋានតាមឈ្មោះខ្មែរ អង់គ្លេស ឬលេខកូដរដ្ឋបាល។",
  },
  "cambodia-place-finder": {
    en: "Ask where any place in Cambodia is and get an instant answer — its full location (province › district › commune › village) and postal code — plus the straight-line distance between any two provinces. Search all 14,546 villages by English, Khmer, or code.",
    km: "សួរថាទីកន្លែងណាមួយក្នុងកម្ពុជាស្ថិតនៅឯណា ហើយទទួលបានចម្លើយភ្លាមៗ — ទីតាំងពេញលេញ (ខេត្ត › ស្រុក › ឃុំ › ភូមិ) និងលេខកូដប្រៃសណីយ៍ — ព្រមទាំងចម្ងាយបន្ទាត់ត្រង់រវាងខេត្តពីរណាមួយ។ ស្វែងរកភូមិទាំង ១៤,៥៤៦ តាមឈ្មោះខ្មែរ អង់គ្លេស ឬលេខកូដ។",
  },
  "khmer-sentence-analyzer": {
    en: "Break a Khmer sentence into words and label each word's part of speech — noun, verb, adjective, pronoun, and more — with a colour-coded view and bilingual legend. Segmentation uses split-khmer; parts of speech come from an offline common-vocabulary lexicon. A learning and analysis aid built on Khmer open-source NLP.",
    km: "បំបែកប្រយោគខ្មែរជាពាក្យៗ ហើយដាក់ស្លាកថ្នាក់ពាក្យ — នាម កិរិយាសព្ទ គុណនាម សព្វនាម និងច្រើនទៀត — ជាមួយទិដ្ឋភាពដាក់ពណ៌ និងតារាងពន្យល់ពីរភាសា។ ការបំបែកពាក្យប្រើ split-khmer ឯថ្នាក់ពាក្យមកពីវចនានុក្រមពាក្យធម្មតាក្រៅបណ្តាញ។ ជាឧបករណ៍សិក្សា និងវិភាគ ស្ថាបនាលើ NLP ប្រភពបើកចំហខ្មែរ។",
  },
  "khmer-readability-analyzer": {
    en: "Measure how easy a Khmer text is to read. It segments the text with split-khmer, counts sentences, words, and syllables, and reports average sentence length, average word length, vocabulary variety, and a plain difficulty band (Easy / Moderate / Complex). For teachers, writers, and editors checking a passage fits its audience — all computed in your browser.",
    km: "វាស់ថាតើអត្ថបទខ្មែរងាយអានកម្រិតណា។ វាបំបែកអត្ថបទដោយ split-khmer រាប់ប្រយោគ ពាក្យ និងព្យាង្គ ហើយរាយការណ៍ប្រវែងប្រយោគមធ្យម ប្រវែងពាក្យមធ្យម ភាពសម្បូរវាក្យស័ព្ទ និងកម្រិតលំបាកសាមញ្ញ (ងាយស្រួល / មធ្យម / ស្មុគស្មាញ)។ សម្រាប់គ្រូ អ្នកនិពន្ធ និងអ្នកកែសម្រួល — គណនាទាំងអស់ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-summarizer": {
    en: "Shorten a long Khmer text to its most important sentences. It segments with split-khmer, finds the words that recur most, and keeps the sentences richest in those terms — an extractive summary that selects real sentences from your text (never rewritten or invented), all in your browser.",
    km: "បង្រួញអត្ថបទខ្មែរវែងឲ្យនៅតែប្រយោគសំខាន់បំផុត។ វាបំបែកដោយ split-khmer រកពាក្យលេចឡើងញឹកញាប់ ហើយរក្សាប្រយោគដែលមានពាក្យទាំងនោះច្រើន — ជាការសង្ខេបបែបជ្រើសរើសប្រយោគពិតពីអត្ថបទរបស់អ្នក (មិនសរសេរឡើងវិញ ឬបង្កើតថ្មី) ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-keyword-extractor": {
    en: "Find what a Khmer text is about. It segments with split-khmer, drops grammatical function words, and ranks the remaining content words by frequency, plus the most common two-word phrases. Great for tags, SEO, indexing, and a quick gist — computed in your browser.",
    km: "ស្វែងយល់ថាអត្ថបទខ្មែរនិយាយអំពីអ្វី។ វាបំបែកដោយ split-khmer លុបពាក្យវេយ្យាករណ៍ ហើយតម្រៀបពាក្យខ្លឹមសារតាមចំនួនលេចឡើង ព្រមទាំងឃ្លាពីរពាក្យញឹកញាប់បំផុត។ ល្អសម្រាប់ស្លាក SEO លិបិក្រម និងខ្លឹមសាររហ័ស — គណនាក្នុងកម្មវិធីរុករក។",
  },
  "khmer-concordance": {
    en: "See every place a word appears in a Khmer text, each with the words around it (a keyword-in-context / KWIC view). Segmented with split-khmer, it lines up every occurrence so you can study usage, compare senses, or check consistency — for students, translators, and editors.",
    km: "មើលគ្រប់កន្លែងដែលពាក្យមួយលេចឡើងក្នុងអត្ថបទខ្មែរ ជាមួយពាក្យនៅជុំវិញ (ទិដ្ឋភាព KWIC)។ បំបែកដោយ split-khmer វារៀបរាល់ការលេចឡើង ដើម្បីឲ្យអ្នកសិក្សាការប្រើ ប្រៀបធៀបន័យ ឬពិនិត្យភាពស៊ីសង្វាក់ — សម្រាប់សិស្ស អ្នកបកប្រែ និងអ្នកកែសម្រួល។",
  },
  "khmer-sentence-complexity": {
    en: "Spot the sentences that are too long to read comfortably. It splits your Khmer text into sentences, counts the words in each, and colours them green, amber, or red so you can find and shorten the heavy ones — a practical editing aid for clear, readable Khmer.",
    km: "រកប្រយោគដែលវែងពេកពិបាកអាន។ វាបំបែកអត្ថបទខ្មែរជាប្រយោគ រាប់ចំនួនពាក្យ ហើយដាក់ពណ៌បៃតង លឿង ឬក្រហម ដើម្បីឲ្យអ្នករក និងបង្រួញប្រយោគធ្ងន់ — ជាឧបករណ៍កែសម្រួលជាក់ស្តែងសម្រាប់ខ្មែរច្បាស់ និងងាយអាន។",
  },
  "khmer-invisible-cleaner": {
    en: "Find and remove the hidden characters that quietly break Khmer text — byte-order marks, zero-width joiners, direction marks, and stray non-breaking spaces from PDFs, Facebook, and copy-paste that make search fail, forms reject input, and identical-looking strings refuse to match. Zero-width spaces, often intentional in Khmer, are a separate opt-in.",
    km: "រក និងលុបតួអក្សរមើលមិនឃើញ ដែលធ្វើឲ្យអត្ថបទខ្មែរខូចដោយស្ងាត់ៗ — សញ្ញា BOM, zero-width joiner, សញ្ញាទិសដៅ និងដកឃ្លាមិនបំបែក ពី PDF, Facebook និងការចម្លង ដែលធ្វើឲ្យស្វែងរកបរាជ័យ ទម្រង់មិនទទួល និងអក្សរដូចគ្នាមិនផ្គូផ្គង។ ចន្លោះ zero-width ដែលជារឿយៗមានចេតនាក្នុងភាសាខ្មែរ ជាជម្រើសដាច់ដោយឡែក។",
  },
  "currency-to-words": {
    en: "Spell out a money amount in English words for cheques, invoices, and contracts. For example 1,917,590.55 becomes “United States Dollars One Million Nine Hundred Seventeen Thousand Five Hundred Ninety and Fifty-five Cents”. Pick the currency and subunit, the style, hyphen or space between compound numbers, and Title, Sentence, UPPERCASE, or lowercase.",
    km: "សរសេរចំនួនទឹកប្រាក់ជាអក្សរអង់គ្លេស សម្រាប់មូលប្បទានប័ត្រ វិក្កយបត្រ និងកិច្ចសន្យា។ ឧទាហរណ៍ 1,917,590.55 ក្លាយជា “United States Dollars One Million Nine Hundred Seventeen Thousand Five Hundred Ninety and Fifty-five Cents”។ ជ្រើសរូបិយប័ណ្ណ និងឯកតារង ទម្រង់ សញ្ញាចុច ឬចន្លោះ និងទំហំអក្សរ Title, Sentence, ធំ ឬតូច។",
  },
  "khmer-spell-suggester": {
    en: "Type a Khmer word and, if it isn't in the dictionary, get the closest real words — ranked by how few letters need changing. A quick way to catch a typo or find the right spelling of a word you half-remember, checked against ~1,850 common Khmer words in your browser.",
    km: "វាយពាក្យខ្មែរ ហើយបើវាមិនមានក្នុងវចនានុក្រម អ្នកទទួលបានពាក្យពិតជិតបំផុត — តម្រៀបតាមចំនួនតួអក្សរដែលត្រូវផ្លាស់ប្តូរតិចបំផុត។ ជាមធ្យោបាយរហ័សដើម្បីចាប់កំហុស ឬរកអក្ខរាវិរុទ្ធត្រឹមត្រូវ ផ្ទៀងផ្ទាត់នឹងពាក្យខ្មែរធម្មតាប្រមាណ ១,៨៥០ ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-word-pattern": {
    en: "Find real Khmer words that match a pattern — starting with, containing, or ending with certain letters, and/or a set number of syllables. Handy for crosswords, poems with a fixed metre, word games, and learners hunting for the right word. Searches ~1,850 common Khmer words.",
    km: "ស្វែងរកពាក្យខ្មែរពិតដែលត្រូវនឹងលំនាំ — ចាប់ផ្តើមដោយ មានផ្ទុក ឬបញ្ចប់ដោយតួអក្សរ និង/ឬចំនួនព្យាង្គជាក់លាក់។ មានប្រយោជន៍សម្រាប់ល្បែងផ្គុំពាក្យ កំណាព្យតាមចង្វាក់ ល្បែងពាក្យ និងអ្នករៀន។ ស្វែងរកក្នុងពាក្យខ្មែរធម្មតាប្រមាណ ១,៨៥០។",
  },
  "khmer-anagram-finder": {
    en: "Enter a set of Khmer letters and find real words you can spell from them — exact anagrams that use every letter, or shorter words using only some. Great for word games, unscrambling puzzles, and vocabulary practice. Checks ~1,850 common Khmer words in your browser.",
    km: "បញ្ចូលក្រុមអក្សរខ្មែរ ហើយស្វែងរកពាក្យពិតដែលអ្នកអាចផ្គុំបាន — ច្របូកត្រង់ៗដែលប្រើគ្រប់អក្សរ ឬពាក្យខ្លីៗដែលប្រើតែខ្លះ។ ល្អសម្រាប់ល្បែងពាក្យ ការស្រាយអក្សរ និងការអនុវត្តវាក្យសព្ទ។ ផ្ទៀងផ្ទាត់នឹងពាក្យខ្មែរធម្មតាប្រមាណ ១,៨៥០ ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-minimal-pairs": {
    en: "Type a Khmer word and find real words that differ from it by exactly one letter in the same position — its minimal pairs. A classic teaching aid for spelling and pronunciation drills, searching ~1,850 common Khmer words in your browser.",
    km: "វាយពាក្យខ្មែរ ហើយស្វែងរកពាក្យពិតដែលខុសគ្នាត្រឹមតែមួយអក្សរនៅទីតាំងដូចគ្នា — គូពាក្យប្រហែលរបស់វា។ ជាឧបករណ៍បង្រៀនបុរាណសម្រាប់លំហាត់អក្ខរាវិរុទ្ធ និងការបញ្ចេញសំឡេង ស្វែងរកក្នុងពាក្យខ្មែរធម្មតាប្រមាណ ១,៨៥០ ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-pii-redactor": {
    en: "Paste any text and automatically mask personal details before sharing: phone numbers, email addresses, links, and long ID or card numbers. Everything runs in your browser — nothing is uploaded — with a choice of readable labels or solid blocks.",
    km: "បិទភ្ជាប់អត្ថបទណាមួយ ហើយបិទបាំងព័ត៌មានផ្ទាល់ខ្លួនដោយស្វ័យប្រវត្តិមុនចែករំលែក៖ លេខទូរស័ព្ទ អ៊ីមែល តំណ និងលេខសម្គាល់ ឬលេខកាតវែងៗ។ អ្វីៗដំណើរការក្នុងកម្មវិធីរុករក — គ្មានការផ្ញើឡើងទេ — ដោយមានជម្រើសស្លាកអានបាន ឬប្លុកតាន់។",
  },
  "khmer-script-highlighter": {
    en: "Paste Khmer text and see every part of the script colour-coded: base consonants, subscripts (coeng), vowel signs, independent vowels, diacritics, and digits. A visual aid for learners, teachers, and font designers. Runs in your browser.",
    km: "បិទភ្ជាប់អត្ថបទខ្មែរ ហើយមើលឃើញគ្រប់ផ្នែកនៃអក្សរដាក់ពណ៌៖ ព្យញ្ជនៈ ជើង ស្រៈ ស្រៈពេញតួ វណ្ណយុត្ត និងលេខ។ ជាជំនួយមើលឃើញសម្រាប់អ្នករៀន គ្រូ និងអ្នករចនាពុម្ពអក្សរ។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "khmer-math-worksheet": {
    en: "Generate printable arithmetic practice sheets written in Khmer numerals (០–៩) — addition, subtraction, multiplication, division, or a mix. Set the range and number of problems, flip to an answer key, and print. Made for Cambodian teachers and parents.",
    km: "បង្កើតសន្លឹកលំហាត់គណិតសម្រាប់បោះពុម្ព សរសេរជាលេខខ្មែរ (០–៩) — បូក ដក គុណ ចែក ឬលាយ។ កំណត់ជួរ និងចំនួនលំហាត់ បើកមើលកន្លែងចម្លើយ ហើយបោះពុម្ព។ ធ្វើឡើងសម្រាប់គ្រូ និងឪពុកម្តាយខ្មែរ។",
  },
  "khmer-reverse-dictionary": {
    en: "Know the meaning but not the word? Type a Khmer keyword that describes what you mean, and this searches inside dictionary definitions and examples to find the matching words — the opposite of a normal lookup. Covers ~620 headwords, all in your browser.",
    km: "ដឹងន័យ តែមិនដឹងពាក្យ? វាយពាក្យគន្លឹះខ្មែរដែលពណ៌នាអ្វីដែលអ្នកចង់និយាយ ហើយឧបករណ៍នេះស្វែងរកក្នុងនិយមន័យ និងឧទាហរណ៍នៃវចនានុក្រម ដើម្បីរកពាក្យត្រូវគ្នា — ផ្ទុយពីការស្វែងរកធម្មតា។ គ្របដណ្តប់ពាក្យប្រមាណ ៦២០ ក្នុងកម្មវិធីរុករក។",
  },
  "khmer-word-of-the-day": {
    en: "Learn one Khmer word at a time. See today's word, recall its meaning, then reveal the definition, pronunciation, an example, and related words — or shuffle to a new random word for flashcard-style study. Drawn from an offline dictionary of ~620 words.",
    km: "រៀនពាក្យខ្មែរម្តងមួយ។ មើលពាក្យប្រចាំថ្ងៃ នឹកន័យរបស់វា រួចបង្ហាញនិយមន័យ ការបញ្ចេញសំឡេង ឧទាហរណ៍ និងពាក្យពាក់ព័ន្ធ — ឬចាក់ឆ្នោតទៅពាក្យថ្មីសម្រាប់សិក្សាបែបសន្លឹកសំណួរ។ ដកស្រង់ពីវចនានុក្រមក្រៅបណ្តាញប្រមាណ ៦២០ ពាក្យ។",
  },
  "khmer-vocabulary-comparison": {
    en: "Paste two Khmer texts and compare the words they use — which words they share, which appear only in the first, and which only in the second, with an overlap percentage. Useful for comparing drafts, checking translations, and grading vocabulary.",
    km: "បិទភ្ជាប់អត្ថបទខ្មែរពីរ ហើយប្រៀបធៀបពាក្យដែលពួកវាប្រើ — ពាក្យណារួមគ្នា ពាក្យណាមានតែក្នុងទីមួយ និងពាក្យណាមានតែក្នុងទីពីរ ជាមួយភាគរយត្រួតស៊ី។ មានប្រយោជន៍សម្រាប់ប្រៀបធៀបព្រាង ពិនិត្យការបកប្រែ និងវាយតម្លៃវាក្យសព្ទ។",
  },
  "khmer-text-spacer": {
    en: "Khmer is written without spaces between words. This inserts a visible separator between each word — or each syllable, as a reading aid — while keeping your punctuation and line breaks. Choose a space, dot, bullet, or bar. Runs in your browser.",
    km: "ភាសាខ្មែរសរសេរដោយគ្មានចន្លោះរវាងពាក្យ។ ឧបករណ៍នេះបញ្ចូលសញ្ញាបំបែកមើលឃើញរវាងពាក្យនីមួយៗ — ឬព្យាង្គនីមួយៗ ជាជំនួយអាន — ដោយរក្សាសញ្ញាវណ្ណយុត្ត និងការចុះបន្ទាត់។ ជ្រើសរើសចន្លោះ ចំណុច ចំណុចមូល ឬបន្ទាត់។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "khmer-consonant-skeleton": {
    en: "Strip the vowels, subscripts (coeng), and diacritics from Khmer text to leave just the bare consonant skeleton — the 'bones' of each word. Useful for studying word structure, building keys for fuzzy search, and comparing similar-sounding words.",
    km: "ដកស្រៈ ជើង និងវណ្ណយុត្តចេញពីអត្ថបទខ្មែរ ទុកតែគ្រោងព្យញ្ជនៈសុទ្ធ — «ឆ្អឹង» នៃពាក្យនីមួយៗ។ មានប្រយោជន៍សម្រាប់សិក្សារចនាសម្ព័ន្ធពាក្យ បង្កើតកូនសោសម្រាប់ស្វែងរកប្រហាក់ប្រហែល និងប្រៀបធៀបពាក្យស្តាប់ស្រដៀងគ្នា។",
  },
  "khmer-mojibake-fixer": {
    en: "Repair garbled Khmer text like “áž€áž¶” or “%E1%9E%80” — UTF-8 that was read with the wrong encoding in a database, CSV, email, or website. Undoes single and double mis-encoding plus percent-encoded and escaped bytes, and warns when data was already lost. Runs in your browser.",
    km: "ជួសជុលអត្ថបទខ្មែរខូចដូចជា «áž€áž¶» ឬ «%E1%9E%80» — UTF-8 ដែលត្រូវបានអានដោយការអ៊ិនកូដខុសក្នុងមូលដ្ឋានទិន្នន័យ CSV អ៊ីមែល ឬគេហទំព័រ។ ត្រឡប់ការអ៊ិនកូដខុសម្តង ឬពីរដង ព្រមទាំងបៃអ៊ិនកូដភាគរយ និង escape ហើយព្រមានពេលទិន្នន័យបាត់រួចហើយ។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "khmer-i18n-checker": {
    en: "Compare an English source JSON with its Khmer translation (i18next, react-intl, vue-i18n, Laravel …) and list missing or orphaned keys, empty or untranslated strings, values with no Khmer script, lost placeholders, mismatched HTML tags, and stray spaces. Export missing keys for your translator. Nothing is uploaded.",
    km: "ប្រៀបធៀប JSON ប្រភពអង់គ្លេសជាមួយការបកប្រែខ្មែរ (i18next, react-intl, vue-i18n, Laravel …) ហើយរាយ key ដែលបាត់ ឬនៅសល់ ខ្សែអក្សរទទេ ឬមិនទាន់បកប្រែ តម្លៃគ្មានអក្សរខ្មែរ placeholder ដែលបាត់ ស្លាក HTML មិនត្រូវគ្នា និងចន្លោះលើស។ នាំចេញ key ដែលបាត់សម្រាប់អ្នកបកប្រែ។ គ្មានការផ្ញើឡើងទេ។",
  },
  "khmer-safe-truncator": {
    en: "Shorten Khmer text to a character, code-point, UTF-16, or UTF-8 byte limit without splitting a cluster — no dangling subscripts, orphan vowels, or broken bytes. Compare with a naive cut, optionally stop on a word boundary, and copy a ready JavaScript snippet.",
    km: "កាត់អត្ថបទខ្មែរឱ្យខ្លីតាមដែនកំណត់តួអក្សរ code point UTF-16 ឬបៃ UTF-8 ដោយមិនបំបែកក្រុមអក្សរ — គ្មានជើងអណ្តែត ស្រៈកំព្រា ឬបៃខូច។ ប្រៀបធៀបជាមួយការកាត់ធម្មតា ជាជម្រើសឈប់នៅព្រំដែនពាក្យ ហើយចម្លងកូដ JavaScript ដែលត្រៀមរួច។",
  },
  "khmer-regex-builder": {
    en: "A library of Khmer regular expressions — consonants, vowels, subscripts, Khmer digits, punctuation, name fields, and error checks like a vowel with no base or a dangling coeng. Test them live on your text and copy snippets for JavaScript, Python, PHP, Java, or Go.",
    km: "បណ្ណាល័យ regular expression ខ្មែរ — ព្យញ្ជនៈ ស្រៈ ជើង លេខខ្មែរ វណ្ណយុត្តិ វាលឈ្មោះ និងការពិនិត្យកំហុសដូចជាស្រៈគ្មានតួគោល ឬជើងអណ្តែត។ សាកល្បងផ្ទាល់លើអត្ថបទរបស់អ្នក ហើយចម្លងកូដសម្រាប់ JavaScript, Python, PHP, Java ឬ Go។",
  },
  "khmer-intl-playground": {
    en: "See what your browser's built-in JavaScript Intl APIs output for the Khmer locale — numbers, riel and dollar currency, dates, relative time, lists, plural rules, display names, sorting, and word segmentation — with Khmer or Arabic digits and the Buddhist calendar, each beside copy-ready code.",
    km: "មើលអ្វីដែល API Intl របស់ JavaScript ក្នុងកម្មវិធីរុករកបង្កើតសម្រាប់ locale ខ្មែរ — លេខ រូបិយប័ណ្ណរៀល និងដុល្លារ កាលបរិច្ឆេទ ពេលវេលាប្រៀបធៀប បញ្ជី ច្បាប់ពហុវចនៈ ឈ្មោះបង្ហាញ ការតម្រៀប និងការបំបែកពាក្យ — ជាមួយលេខខ្មែរ ឬអារ៉ាប់ និងប្រតិទិនពុទ្ធសករាជ នីមួយៗនៅក្បែរកូដត្រៀមចម្លង។",
  },
  "khmer-test-strings": {
    en: "Curated tricky Khmer strings for testing software and fonts — stacked subscripts, split vowels, look-alike spellings, Khmer digits and the riel sign, zero-width spaces, invalid sequences, and deprecated code points — with explanations, exact code points, lengths in four units, and JSON fixture export.",
    km: "ខ្សែអក្សរខ្មែរពិបាកៗសម្រាប់សាកល្បងកម្មវិធី និងពុម្ពអក្សរ — ជើងជាន់ ស្រៈបំបែក អក្ខរាវិរុទ្ធមើលដូចគ្នា លេខខ្មែរ និងសញ្ញារៀល ចន្លោះសូន្យ លំដាប់មិនត្រឹមត្រូវ និង code point ដែលលុបចោល — ជាមួយការពន្យល់ code point ពិតប្រាកដ ប្រវែងជាបួនឯកតា និងការនាំចេញ JSON fixture។",
  },
  "khmer-cloze-generator": {
    en: "Turn any Khmer passage into a printable fill-in-the-blank reading exercise: blank every Nth word or a random share, skip small grammar words, add a shuffled word bank, and show the answer key. Built for Khmer teachers and learners.",
    km: "បម្លែងអត្ថបទខ្មែរណាមួយទៅជាលំហាត់អានបំពេញចន្លោះសម្រាប់បោះពុម្ព៖ លុបរៀងរាល់ពាក្យទី N ឬភាគរយចៃដន្យ រំលងពាក្យវេយ្យាករណ៍តូចៗ បន្ថែមបញ្ជីពាក្យច្របល់ ហើយបង្ហាញចម្លើយ។ បង្កើតសម្រាប់គ្រូ និងអ្នករៀនភាសាខ្មែរ។",
  },
  "khmer-word-search": {
    en: "Build a printable Khmer word-search puzzle where every square holds a whole syllable cluster, so subscripts and vowels are never split. Use your own vocabulary or random dictionary words, pick the grid size and directions, and print with or without answers.",
    km: "បង្កើតល្បែងស្វែងរកពាក្យខ្មែរសម្រាប់បោះពុម្ព ដែលប្រអប់នីមួយៗផ្ទុកក្រុមអក្សរពេញ ដូច្នេះជើង និងស្រៈមិនត្រូវបំបែក។ ប្រើវាក្យសព្ទផ្ទាល់ខ្លួន ឬពាក្យចៃដន្យពីវចនានុក្រម ជ្រើសទំហំក្រឡា និងទិស ហើយបោះពុម្ពដោយមាន ឬគ្មានចម្លើយ។",
  },
  "khmer-acrostic-helper": {
    en: "Write a Khmer acrostic poem: type a name or word and get real dictionary words that start with each of its syllable clusters (or the same first letter) to begin each line. Handy for birthday cards, wedding verses, and school poems.",
    km: "សរសេរកំណាព្យអក្សរផ្តើមខ្មែរ៖ វាយឈ្មោះ ឬពាក្យ ហើយទទួលបានពាក្យពិតពីវចនានុក្រមដែលចាប់ផ្តើមដោយក្រុមអក្សរនីមួយៗ (ឬអក្សរដំបូងដូចគ្នា) ដើម្បីចាប់ផ្តើមបន្ទាត់នីមួយៗ។ ងាយស្រួលសម្រាប់កាតខួបកំណើត កំណាព្យមង្គលការ និងកំណាព្យសាលា។",
  },
  "khmer-keyboard-passphrase": {
    en: "Generate a memorable, strong password: random Khmer words you remember, stored as the Latin keys you'd press to type them on the NIDA Khmer keyboard. Uses cryptographic randomness, shows estimated entropy, and never saves or sends anything.",
    km: "បង្កើតពាក្យសម្ងាត់ខ្លាំងដែលងាយចងចាំ៖ ពាក្យខ្មែរចៃដន្យដែលអ្នកចងចាំ រក្សាទុកជាគ្រាប់ចុចឡាតាំងដែលអ្នកនឹងចុចដើម្បីវាយវាលើក្ដារចុចខ្មែរ NIDA។ ប្រើភាពចៃដន្យគ្រីបតូ បង្ហាញ entropy ប៉ាន់ស្មាន ហើយមិនរក្សាទុក ឬផ្ញើអ្វីទេ។",
  },
  "khmer-vocab-quiz": {
    en: "A multiple-choice Khmer vocabulary quiz: see a word and pick its meaning, or read a meaning and pick the word. Questions come from the app's offline Khmer dictionary, with a running score and best streak.",
    km: "ល្បែងសំណួរពហុជម្រើសអំពីវាក្យសព្ទខ្មែរ៖ មើលពាក្យ ហើយជ្រើសន័យ ឬអានន័យ ហើយជ្រើសពាក្យ។ សំណួរមកពីវចនានុក្រមខ្មែរក្រៅបណ្តាញរបស់កម្មវិធី មានពិន្ទុ និងចំនួនត្រូវជាប់ៗល្អបំផុត។",
  },
  "khmer-word-chain": {
    en: "Play word chain in Khmer against the computer: each word must start with the last syllable (or its first letter) of the previous word, with no repeats. Words are checked against an offline Khmer word list.",
    km: "លេងល្បែងតពាក្យជាភាសាខ្មែរជាមួយកុំព្យូទ័រ៖ ពាក្យនីមួយៗត្រូវចាប់ផ្តើមដោយព្យាង្គចុងក្រោយ (ឬអក្សរដំបូងរបស់វា) នៃពាក្យមុន ហើយមិនអាចប្រើដដែល។ ពាក្យត្រូវផ្ទៀងផ្ទាត់នឹងបញ្ជីពាក្យខ្មែរក្រៅបណ្តាញ។",
  },
  "khmer-wordle": {
    en: "Guess the hidden Khmer word in six tries, one syllable per square. Colours show right-place syllables, syllables elsewhere in the word, and a Khmer-specific same-first-letter hint. Choose 2- to 4-syllable words.",
    km: "ទាយពាក្យខ្មែរដែលលាក់ក្នុងការសាកប្រាំមួយដង ព្យាង្គមួយក្នុងមួយប្រអប់។ ពណ៌បង្ហាញព្យាង្គនៅកន្លែងត្រូវ ព្យាង្គនៅកន្លែងផ្សេងក្នុងពាក្យ និងជំនួយអក្សរដំបូងដូចគ្នាសម្រាប់ខ្មែរ។ ជ្រើសពាក្យ ២ ដល់ ៤ ព្យាង្គ។",
  },
  "khmer-series-quiz": {
    en: "Learn which Khmer consonants are 1st series (â) and which are 2nd series (ô) — the rule that decides how every vowel is read. Work through all 33 modern consonants and review the ones you missed.",
    km: "រៀនថាព្យញ្ជនៈខ្មែរណាជាស៊េរីទី១ (អ) និងណាជាស៊េរីទី២ (អូ) — ច្បាប់ដែលកំណត់របៀបអានស្រៈគ្រប់តួ។ ឆ្លងកាត់ព្យញ្ជនៈសម័យទំនើបទាំង ៣៣ ហើយរំលឹកតួដែលអ្នកឆ្លើយខុស។",
  },
  "khmer-number-quiz": {
    en: "Practise reading numbers in Khmer: match Khmer numerals to their words or words to numerals, up to 100,000, in the modern style or with the traditional ម៉ឺន and សែន place names.",
    km: "អនុវត្តការអានលេខជាភាសាខ្មែរ៖ ផ្គូផ្គងលេខខ្មែរទៅនឹងពាក្យ ឬពាក្យទៅនឹងលេខ រហូតដល់ ១០០,០០០ តាមរបៀបទំនើប ឬជាមួយឈ្មោះខ្ទង់ ម៉ឺន និង សែន បែបប្រពៃណី។",
  },
  "khmer-reading-speed": {
    en: "Time yourself reading a Khmer passage and get your speed in words and syllables per minute, with a history of recent attempts to track progress. Use the sample text or your own.",
    km: "កំណត់ពេលអានអត្ថបទខ្មែររបស់អ្នក ហើយទទួលបានល្បឿនជាពាក្យ និងព្យាង្គក្នុងមួយនាទី ព្រមទាំងប្រវត្តិការសាកល្បងថ្មីៗ ដើម្បីតាមដានការរីកចម្រើន។ ប្រើអត្ថបទគំរូ ឬអត្ថបទផ្ទាល់ខ្លួន។",
  },
  "khmer-guided-reader": {
    en: "A reading aid for children and new Khmer readers: a highlight moves through any passage one word or syllable at a time at the speed you choose, in large type, with pause and step controls.",
    km: "ជំនួយការអានសម្រាប់កុមារ និងអ្នកទើបរៀនអានខ្មែរ៖ ពន្លឺរំកិលកាត់អត្ថបទណាមួយម្តងមួយពាក្យ ឬព្យាង្គ តាមល្បឿនដែលអ្នកជ្រើស ជាអក្សរធំ មានប៊ូតុងផ្អាក និងរំកិលម្តងមួយជំហាន។",
  },
  "khmer-gift-ledger": {
    en: "Record the gift envelopes (ចំណងដៃ) from a wedding or ceremony — guest, side, and amount in dollars and/or riel — with totals, search, CSV export, and printing. Saved privately in your browser.",
    km: "កត់ត្រាស្រោមសំបុត្រចំណងដៃពីពិធីមង្គលការ ឬពិធីផ្សេងៗ — ភ្ញៀវ ខាង និងចំនួនជាដុល្លារ និង/ឬរៀល — មានចំនួនសរុប ការស្វែងរក ការនាំចេញ CSV និងការបោះពុម្ព។ រក្សាទុកដោយឯកជនក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "khmer-mixed-change": {
    en: "Work out change when prices and payments mix US dollars and riel: enter the price, what was paid, and the shop's rate, and get the change in riel or whole dollars plus riel, with the notes to hand over and any rounding shown.",
    km: "គណនាប្រាក់អាប់នៅពេលតម្លៃ និងការបង់ប្រាក់លាយដុល្លារ និងរៀល៖ បញ្ចូលតម្លៃ ប្រាក់ដែលបានបង់ និងអត្រារបស់ហាង ហើយទទួលបានប្រាក់អាប់ជារៀល ឬដុល្លារគត់បូករៀល ព្រមទាំងក្រដាសប្រាក់ដែលត្រូវអាប់ និងការបង្គត់។",
  },
  "khmer-tontine-planner": {
    en: "Plan a rotating savings group (ហ៊ុយ): who collects each round, what each member pays, and everyone's total paid, received, and net — for a fixed rotation or a discount-bid model. A planning aid; group rules vary.",
    km: "រៀបចំក្រុមសន្សំវិលជុំ (ហ៊ុយ)៖ អ្នកណាទទួលក្នុងវគ្គនីមួយៗ សមាជិកម្នាក់ៗបង់ប៉ុន្មាន និងសរុបបង់ ទទួល និងចំណេញ/ខាតរបស់ម្នាក់ៗ — សម្រាប់ការវិលជុំថេរ ឬម៉ូដែលដេញការបញ្ចុះ។ ជាជំនួយរៀបចំផែនការ ច្បាប់ក្រុមខុសៗគ្នា។",
  },
  "khmer-crossword": {
    en: "Make and solve Khmer crosswords with one syllable cluster per square — build one from the offline lexicon, whose Khmer definitions become the clues, or from your own word list, then check answers and print it for class.",
    km: "បង្កើត និងដោះស្រាយល្បែងពាក្យខ្វែងខ្មែរ មួយព្យាង្គក្នុងមួយប្រអប់ — បង្កើតពីវចនានុក្រមក្រៅបណ្តាញ ដែលនិយមន័យខ្មែរក្លាយជាតម្រុយ ឬពីបញ្ជីពាក្យរបស់អ្នក រួចពិនិត្យចម្លើយ និងបោះពុម្ពសម្រាប់ថ្នាក់រៀន។",
  },
  "khmer-word-ladder": {
    en: "Climb from one Khmer word to another by changing one syllable cluster at a time, with every step a real word. Play random puzzles with hints, or find the shortest ladder between any two words.",
    km: "ឡើងពីពាក្យខ្មែរមួយទៅពាក្យមួយទៀត ដោយប្តូរមួយព្យាង្គម្តងៗ ហើយជំហាននីមួយៗជាពាក្យពិត។ លេងល្បែងចៃដន្យមានជំនួយ ឬរកជណ្ដើរខ្លីបំផុតរវាងពាក្យពីរ។",
  },
  "khmer-leitner-flashcards": {
    en: "Study Khmer words and their Khmer definitions with Leitner spaced repetition: known cards come back after longer gaps, missed cards return in the same session, and progress is saved on your device.",
    km: "រៀនពាក្យខ្មែរ និងនិយមន័យខ្មែរ ដោយការរំលឹកតាមចន្លោះពេលបែប Leitner៖ កាតដែលស្គាល់ត្រឡប់មកក្រោយចន្លោះពេលវែងជាងមុន កាតដែលភ្លេចត្រឡប់មកក្នុងវគ្គដដែល ហើយវឌ្ឍនភាពរក្សាទុកលើឧបករណ៍របស់អ្នក។",
  },
  "khmer-alphabet-order": {
    en: "A quick game for learning the Khmer consonant order: tap 5, 8, 12 or all 33 letters from ក to អ as fast as you can and beat your best clean time.",
    km: "ល្បែងរហ័សសម្រាប់រៀនលំដាប់ព្យញ្ជនៈខ្មែរ៖ ចុចអក្សរ ៥ ៨ ១២ ឬទាំង ៣៣ ពី ក ដល់ អ ឱ្យលឿនតាមដែលអាច ហើយបំបែកពេលល្អបំផុតរបស់អ្នក។",
  },
  "khmer-coeng-quiz": {
    en: "Practise Khmer subscript (ជើង) forms: match a stacked subscript to its consonant or a consonant to its subscript, with look-alike ្ត / ្ដ never shown together.",
    km: "ហាត់ជើងអក្សរខ្មែរ៖ ផ្គូផ្គងជើងទៅនឹងព្យញ្ជនៈរបស់វា ឬព្យញ្ជនៈទៅនឹងជើងរបស់វា ដោយ ្ត / ្ដ ដែលមើលទៅដូចគ្នា មិនបង្ហាញជាមួយគ្នាទេ។",
  },
  "khmer-syllable-builder": {
    en: "Assemble a Khmer syllable from consonant, subscripts, register shifter, vowel and final sign, and see it in correct Unicode order with code points and an approximate romanization.",
    km: "ផ្គុំព្យាង្គខ្មែរពីព្យញ្ជនៈ ជើង សញ្ញាប្តូរស៊េរី ស្រៈ និងសញ្ញាចុងក្រោយ ហើយមើលវាតាមលំដាប់យូនីកូដត្រឹមត្រូវ ជាមួយលេខកូដ និងការបកជាអក្សរឡាតាំងប្រហាក់ប្រហែល។",
  },
  "khmer-keyboard-lessons": {
    en: "Learn the Khmer NIDA keyboard row by row with short drills, a mini keyboard showing the next key, and characters-per-minute scores — even without a Khmer keyboard installed.",
    km: "រៀនក្ដារចុចខ្មែរ NIDA ម្តងមួយជួរ ជាមួយលំហាត់ខ្លីៗ ក្ដារចុចតូចបង្ហាញគ្រាប់ចុចបន្ទាប់ និងពិន្ទុតួអក្សរក្នុងមួយនាទី — ទោះបីមិនទាន់ដំឡើងក្ដារចុចខ្មែរក៏ដោយ។",
  },
  "khmer-number-bingo": {
    en: "Play 75-ball bingo in Khmer numerals: a caller that shows each number and its Khmer words (read aloud when a Khmer voice is available) plus self-marking, printable cards.",
    km: "លេងប៊ីងហ្គោ ៧៥ គ្រាប់ជាលេខខ្មែរ៖ កម្មវិធីហៅលេខដែលបង្ហាញលេខនីមួយៗ និងពាក្យខ្មែររបស់វា (អានឮៗ នៅពេលមានសំឡេងខ្មែរ) និងកាតដែលគូសដោយខ្លួនឯង និងអាចបោះពុម្ពបាន។",
  },
  "khmer-spelling-bee": {
    en: "Make as many Khmer words as you can from a hive of 6–7 letters, always using the centre letter — at least one word uses them all. Answers come from the offline word list.",
    km: "បង្កើតពាក្យខ្មែរឱ្យបានច្រើនពីសំបុកអក្សរ ៦–៧ តួ ដោយប្រើអក្សរកណ្តាលជានិច្ច — យ៉ាងហោចណាស់មានពាក្យមួយប្រើគ្រប់អក្សរ។ ចម្លើយមកពីបញ្ជីពាក្យក្រៅបណ្តាញ។",
  },
  "khmer-hangman": {
    en: "Guess a hidden Khmer word one consonant at a time with seven lives; vowel signs fill in by themselves and the word's Khmer dictionary definition is there as a clue.",
    km: "ទាយពាក្យខ្មែរដែលលាក់ ម្តងមួយព្យញ្ជនៈ ជាមួយជីវិតប្រាំពីរ ស្រៈបំពេញដោយខ្លួនឯង ហើយនិយមន័យវចនានុក្រមខ្មែររបស់ពាក្យមានជាតម្រុយ។",
  },
  "khmer-word-grid": {
    en: "Find Khmer words in a 4×4 grid of syllables by tracing touching squares, against the clock or untimed, then see every word the grid held.",
    km: "រកពាក្យខ្មែរក្នុងក្រឡាព្យាង្គ ៤×៤ ដោយគូសប្រអប់ដែលនៅជាប់គ្នា ប្រកួតនឹងពេល ឬគ្មានកំណត់ពេល រួចមើលពាក្យទាំងអស់ដែលមានក្នុងក្រឡា។",
  },
  "khmer-matching-pairs": {
    en: "A memory card game for learning Khmer: match consonants with their names or subscripts, digits with Khmer numerals, or numerals with their words.",
    km: "ល្បែងកាតចងចាំសម្រាប់រៀនភាសាខ្មែរ៖ ផ្គូផ្គងព្យញ្ជនៈជាមួយឈ្មោះ ឬជើង លេខជាមួយលេខខ្មែរ ឬលេខខ្មែរជាមួយពាក្យ។",
  },
  "khmer-clock-game": {
    en: "Read an analog clock and pick how the time is said in Khmer, in Khmer numerals or number words, with 15-, 5- or 1-minute steps.",
    km: "មើលនាឡិកាមានទ្រនិច ហើយជ្រើសរបៀបនិយាយម៉ោងជាភាសាខ្មែរ ជាលេខខ្មែរ ឬពាក្យលេខ ជាមួយជំហាន ១៥ ៥ ឬ ១ នាទី។",
  },
  "khmer-cash-counter": {
    en: "Count a pile of riel and dollar notes with + / − buttons and get instant totals, plus an all-in-riel total at the exchange rate you type.",
    km: "រាប់ក្រដាសប្រាក់រៀល និងដុល្លារដោយប៊ូតុង + / − ហើយទទួលបានសរុបភ្លាមៗ ព្រមទាំងសរុបជារៀលតាមអត្រាដែលអ្នកវាយ។",
  },
  "khmer-math-drill": {
    en: "Ten quick arithmetic questions written in Khmer numerals, answered on a Khmer number pad — add, subtract, multiply or divide, with best times for perfect rounds.",
    km: "សំណួរគណិតរហ័សដប់ សរសេរជាលេខខ្មែរ ឆ្លើយលើបន្ទះលេខខ្មែរ — បូក ដក គុណ ឬចែក ជាមួយពេលល្អបំផុតសម្រាប់ជុំដែលត្រូវទាំងអស់។",
  },
  "khmer-vowel-quiz": {
    en: "Learn how each Khmer vowel sign is read after 1st- and 2nd-series consonants: see a syllable and pick its reading, with the other-series reading always among the options.",
    km: "រៀនរបៀបអានស្រៈខ្មែរនីមួយៗបន្ទាប់ពីព្យញ្ជនៈស៊េរីទី១ និងទី២៖ មើលព្យាង្គ ហើយជ្រើសការអានរបស់វា ដោយការអានតាមស៊េរីផ្សេងតែងតែមាននៅក្នុងជម្រើស។",
  },
  "khmer-spoonerisms": {
    en: "Browse, search, and quiz yourself on Khmer spoonerisms (ពាក្យគន្លាស់កាត់) — wordplay that swaps sounds between syllables — with 100+ examples by category, your own additions, and a downloadable poster image in the classic style.",
    km: "រុករក ស្វែងរក និងល្បងប្រាជ្ញាខ្លួនឯងលើពាក្យគន្លាស់កាត់ខ្មែរ — ការលេងពាក្យដែលប្តូរសំឡេងរវាងព្យាង្គ — ជាមួយឧទាហរណ៍ជាង ១០០ តាមប្រភេទ ពាក្យដែលអ្នកបន្ថែមផ្ទាល់ និងរូបភាពផ្ទាំងបដាសម្រាប់ទាញយកតាមបែបបុរាណ។",
  },
  "mesh-gradient-generator": {
    en: "Generate soft, multi-colour mesh gradients — the smooth, blurry blends used as hero and card backgrounds. Randomise until you like one, adjust the number of colour points, then copy the CSS or download a PNG. Everything is generated in your browser.",
    km: "បង្កើតជម្រាលពណ៌មេសពហុពណ៌ដ៏ទន់ភ្លន់ — ការលាយពណ៌រលោងព្រិលៗដែលប្រើជាផ្ទៃខាងក្រោយ។ ចាក់ឆ្នោតរហូតដល់អ្នកពេញចិត្ត កែចំនួនចំណុចពណ៌ រួចចម្លង CSS ឬទាញយក PNG។ អ្វីៗបង្កើតក្នុងកម្មវិធីរុករក។",
  },
  "svg-blob-generator": {
    en: "Create smooth, organic blob shapes for backgrounds, avatars, and illustrations. Randomise the shape, tune how many points and how wobbly it is, pick a solid or gradient fill, then copy the SVG or download SVG/PNG. Runs entirely in your browser.",
    km: "បង្កើតរូបរាងប្លុបរលោងធម្មជាតិសម្រាប់ផ្ទៃខាងក្រោយ រូបតំណាង និងរូបភាព។ ចាក់ឆ្នោតរូបរាង កែចំនួនចំណុច និងកម្រិតរលាក់ ជ្រើសពណ៌តាន់ ឬជម្រាល រួចចម្លង SVG ឬទាញយក SVG/PNG។ ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក។",
  },
  "svg-wave-generator": {
    en: "Make layered wave shapes for section dividers, page headers, and footers — the smooth curved edges between coloured blocks on modern websites. Set layers, height, and colours, shuffle for a new shape, then copy the SVG or download SVG/PNG.",
    km: "បង្កើតរូបរលកជាស្រទាប់សម្រាប់បំបែកផ្នែក ក្បាល និងជើងទំព័រ — គែមកោងរលោងរវាងប្លុកពណ៌នៅលើគេហទំព័រទំនើប។ កំណត់ស្រទាប់ កម្ពស់ និងពណ៌ ចាក់ឆ្នោតរូបរាងថ្មី រួចចម្លង SVG ឬទាញយក SVG/PNG។",
  },
  "low-poly-generator": {
    en: "Generate faceted low-poly backgrounds — the triangulated 'crystal' gradients popular for hero sections, wallpapers, and cover images. Choose two colours, set the triangle size and jitter, shuffle, then copy the SVG or download SVG/PNG.",
    km: "បង្កើតផ្ទៃខាងក្រោយ low-poly ជាមុខ — ជម្រាល «គ្រីស្តាល់» ត្រីកោណដែលពេញនិយមសម្រាប់ផ្នែកសំខាន់ ផ្ទាំងរូបភាព និងរូបគម្រប។ ជ្រើសពណ៌ពីរ កំណត់ទំហំត្រីកោណ និងការរើ ចាក់ឆ្នោត រួចចម្លង SVG ឬទាញយក SVG/PNG។",
  },
  "tessellation-generator": {
    en: "Create seamless tiling patterns from geometric shapes — triangles, diamonds, chevrons, fish scales, and crosses — for backgrounds and textures. Pick two colours and the tile size, then copy the SVG (a repeating pattern) or download SVG/PNG.",
    km: "បង្កើតលំនាំក្រាលឥតថ្នេរពីរូបរាងធរណីមាត្រ — ត្រីកោណ ពេជ្រ ស្នៀត ស្រកាត្រី និងឈើឆ្កាង — សម្រាប់ផ្ទៃខាងក្រោយ និងវាយនភាព។ ជ្រើសពណ៌ពីរ និងទំហំក្រឡា រួចចម្លង SVG ឬទាញយក SVG/PNG។",
  },
  "obsidian-callout-builder": {
    en: "Build Obsidian callouts (admonitions) visually and copy the Markdown. Pick a type — note, tip, warning, danger, quote, and more — add a title and body, choose whether it's foldable, and see a live preview. Runs in your browser.",
    km: "បង្កើត Callout (admonition) សម្រាប់ Obsidian ដោយមើលឃើញ ហើយចម្លង Markdown។ ជ្រើសប្រភេទ — note, tip, warning, danger, quote និងច្រើនទៀត — បន្ថែមចំណងជើង និងខ្លឹមសារ ជ្រើសថាតើអាចបត់បាន និងមើលការបង្ហាញផ្ទាល់។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "obsidian-canvas-generator": {
    en: "Turn a list of notes into an Obsidian Canvas (.canvas) file. Write one card per line, choose a grid layout and colour, optionally chain cards with arrows, then download the .canvas file and open it in Obsidian. Runs in your browser.",
    km: "បម្លែងបញ្ជីកំណត់ត្រាទៅជាឯកសារ Obsidian Canvas (.canvas)។ សរសេរមួយកាតក្នុងមួយបន្ទាត់ ជ្រើសប្លង់ក្រឡា និងពណ៌ ភ្ជាប់កាតដោយព្រួញតាមជម្រើស រួចទាញយកឯកសារ .canvas ហើយបើកក្នុង Obsidian។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "obsidian-frontmatter-builder": {
    en: "Build the YAML frontmatter (properties) block for an Obsidian note without hand-writing YAML. Add title, tags, aliases, dates, checkboxes, and custom properties with the right type, and copy a clean, correctly-quoted --- block.",
    km: "បង្កើតប្លុក YAML frontmatter (properties) សម្រាប់កំណត់ត្រា Obsidian ដោយមិនចាំបាច់សរសេរ YAML ដោយដៃ។ បន្ថែមចំណងជើង ស្លាក ឈ្មោះក្លែង កាលបរិច្ឆេទ ប្រអប់ធីក និង property ផ្ទាល់ខ្លួន ហើយចម្លងប្លុក --- ស្អាតត្រឹមត្រូវ។",
  },
  "wikilink-converter": {
    en: "Convert between Obsidian-style wikilinks [[note|alias]] and standard Markdown links [alias](note.md), in both directions. Internal note links are converted while real external URLs are left untouched. Runs in your browser.",
    km: "បម្លែងរវាង wikilink បែប Obsidian [[note|alias]] និងតំណ Markdown ស្តង់ដារ [alias](note.md) ទាំងសងខាង។ តំណកំណត់ត្រាខាងក្នុងត្រូវបម្លែង ចំណែក URL ខាងក្រៅពិតត្រូវទុកដដែល។ ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "dataview-query-builder": {
    en: "Build Dataview queries for Obsidian without memorising the syntax. Choose TABLE, LIST, or TASK, set the source (a #tag, folder, or link), add WHERE conditions, sorting, and a limit, then copy a ready-to-paste dataview code block.",
    km: "បង្កើត Dataview query សម្រាប់ Obsidian ដោយមិនចាំបាច់ចងចាំវាក្យសម្ព័ន្ធ។ ជ្រើស TABLE, LIST ឬ TASK កំណត់ប្រភព (#tag, folder ឬ link) បន្ថែមលក្ខខណ្ឌ WHERE ការតម្រៀប និងដែនកំណត់ រួចចម្លងប្លុកកូដ dataview ត្រៀមបិទភ្ជាប់។",
  },
  "khmer-sorter": {
    en: "Sort Khmer text lines or words into an approximate dictionary order with this bilingual tool.",
    km: "រៀបតម្រៀបបន្ទាត់ ឬពាក្យអត្ថបទខ្មែរតាមលំដាប់វចនានុក្រមប្រហាក់ប្រហែល ជាមួយឧបករណ៍ជាពីរភាសានេះ។",
  },
  "khmer-text-stats": {
    en: "Analyze Khmer text: count words, characters, consonants, vowels, diacritics, and digits by Unicode range.",
    km: "វិភាគអត្ថបទខ្មែរ៖ រាប់ពាក្យ តួអក្សរ ព្យញ្ជនៈ ស្រៈ សញ្ញាវណ្ណយុត្ត និងលេខតាមជួរ Unicode។",
  },
  "json-diff": {
    en: "Compare two JSON documents and see added, removed, and changed paths at a glance.",
    km: "ប្រៀបធៀបឯកសារ JSON ពីរ និងមើលឃើញអ្វីដែលបន្ថែម ដកចេញ និងផ្លាស់ប្តូរភ្លាមៗ។",
  },
  "excel-column-converter": {
    en: "Convert Excel column letters to numbers and back (A=1, Z=26, AA=27, up to XFD).",
    km: "បម្លែងអក្សរជួរឈរ Excel ទៅជាលេខ និងបញ្ច្រាស់ (A=1, Z=26, AA=27 រហូតដល់ XFD)។",
  },
  "text-compressor": {
    en: "Compress and decompress text in your browser with gzip or deflate, and compare the size savings.",
    km: "បង្ហាប់ និងស្រាយអត្ថបទនៅក្នុងកម្មវិធីរុករកជាមួយ gzip ឬ deflate ហើយប្រៀបធៀបទំហំដែលសន្សំបាន។",
  },
  "pixelate-image": {
    en: "Turn any photo into a pixel-art style image with an adjustable block size and PNG download.",
    km: "បំលែងរូបថតណាមួយទៅជារូបភាពបែប Pixel Art ជាមួយទំហំប្លុកដែលអាចលៃតម្រូវបាន និងទាញយក PNG។",
  },
  "chord-progression-generator": {
    en: "Browse and play common chord progressions in any key, with note names and audio preview.",
    km: "រកមើល និងស្តាប់ Chord Progression ទូទៅក្នុងគ្រប់សោភ្លេង ជាមួយឈ្មោះសន្លឹកភ្លេង និងការស្តាប់ជាក់ស្តែង។",
  },
  "audio-file-size-calculator": {
    en: "Estimate audio file size from bitrate, duration, and channels for MP3, WAV, and more.",
    km: "ប៉ាន់ស្មានទំហំឯកសារអូឌីយ៉ូពី Bitrate រយៈពេល និងចំនួន Channel សម្រាប់ MP3, WAV ជាដើម។",
  },
  "frame-rate-converter": {
    en: "Convert between video frame rates and see the resulting speed change and new duration.",
    km: "បម្លែងរវាង Frame Rate វីដេអូ ហើយមើលការប្រែប្រួលល្បឿន និងរយៈពេលថ្មី។",
  },
  "video-file-size-calculator": {
    en: "Estimate video file size from resolution, bitrate, and duration, with recommended bitrate references.",
    km: "ប៉ាន់ស្មានទំហំឯកសារវីដេអូពីគុណភាព ប៊ីតរេត និងរយៈពេល ជាមួយតារាងប៊ីតរេតដែលណែនាំ។",
  },
  "work-hours-calculator": {
    en: "Track daily work hours, breaks, overtime, and estimated pay with a simple time card.",
    km: "តាមដានម៉ោងធ្វើការប្រចាំថ្ងៃ ការសម្រាក ម៉ោងបន្ថែម និងប្រាក់ខែប៉ាន់ស្មានជាមួយតារាងម៉ោងសាមញ្ញ។",
  },
  "business-days-calculator": {
    en: "Count weekdays between two dates or add business days to a date, excluding weekends.",
    km: "រាប់ថ្ងៃធ្វើការរវាងកាលបរិច្ឆេទពីរ ឬបន្ថែមថ្ងៃធ្វើការទៅកាលបរិច្ឆេទ ដោយមិនរាប់បញ្ចូលថ្ងៃសៅរ៍-អាទិត្យ។",
  },
  "day-of-year-calculator": {
    en: "Find the day-of-year number, ISO week number, and days remaining for any date (or reverse it).",
    km: "ស្វែងរកលេខថ្ងៃទីប៉ុន្មាននៃឆ្នាំ លេខសប្តាហ៍ ISO និងចំនួនថ្ងៃដែលនៅសល់សម្រាប់កាលបរិច្ឆេទណាមួយ (ឬបញ្ច្រាស់)។",
  },
  "quadratic-equation-solver": {
    en: "Solve ax²+bx+c=0 with step-by-step working: discriminant, real or complex roots.",
    km: "ដោះស្រាយ ax²+bx+c=0 មួយជំហានម្តង៖ ឌីស្គ្រីមីណង់ ឫសពិត ឬឫសកុំផ្លិច។",
  },
  "angle-converter": {
    en: "Convert angles between degrees, radians, gradians, and turns instantly in every direction.",
    km: "បម្លែងមុំរវាងដឺក្រេ រ៉ាដ្យង់ ហ្គ្រេដ្យង់ និងជុំ ភ្លាមៗគ្រប់ទិសដៅ។",
  },
  "sleep-cycle-calculator": {
    en: "Find ideal bedtimes or wake times based on 90-minute sleep cycles for feeling more rested.",
    km: "ស្វែងរកពេលចូលគេង ឬពេលភ្ញាក់ដែលសមស្របតាមវដ្តនៃដំណេក ៩០ នាទី ដើម្បីឱ្យមានការសម្រាកគ្រប់គ្រាន់។",
  },
  "step-distance-calculator": {
    en: "Convert steps into distance using your height or stride, with an approximate calorie estimate.",
    km: "បម្លែងចំនួនជំហានទៅជាចម្ងាយដោយប្រើកម្ពស់ ឬជំហានរបស់អ្នក ជាមួយការប៉ាន់ស្មានកាឡូរី។",
  },
  "ingredient-substitution-guide": {
    en: "Look up quick cooking and baking substitutes for common ingredients like eggs, buttermilk, and more.",
    km: "ស្វែងរកគ្រឿងផ្សំជំនួសសម្រាប់ការចម្អិន និងដុតនំដូចជា ស៊ុត ទឹកដោះគោជូរ ជាដើម។",
  },
  "salary-calculator": {
    en: "Estimate net pay from gross salary with selectable progressive tax tables and a bracket breakdown.",
    km: "ប៉ាន់ស្មានប្រាក់ខែសុទ្ធពីប្រាក់ខែសរុប ជាមួយតារាងពន្ធរីកចម្រើនដែលអាចជ្រើសរើស និងលម្អិតតាមកម្រិតពន្ធ។",
  },
  "late-fee-calculator": {
    en: "Calculate the interest or fee on late payments from the principal, annual rate, and days overdue.",
    km: "គណនាការបន្ថែម ឬការប្រាក់លើការបង់យឺត ពីទឹកប្រាក់ដើម អត្រាប្រចាំឆ្នាំ និងចំនួនថ្ងៃយឺត។",
  },
  "morse-code-translator": {
    en: "Translate text to Morse code and back using the standard ITU alphabet, with copy buttons.",
    km: "បម្លែងអត្ថបទទៅជាកូដម័រស និងបញ្ច្រាស់ដោយប្រើអក្ខរក្រម ITU ស្តង់ដារ ជាមួយប៊ូតុងចម្លង។",
  },
  "word-search-generator": {
    en: "Generate printable word search puzzles from your own word list with solution included.",
    km: "បង្កើតល្បែងរកពាក្យដែលអាចបោះពុម្ពបានពីបញ្ជីពាក្យរបស់អ្នក រួមទាំងដំណោះស្រាយ។",
  },
  "khmer-address-parser": {
    en: "Paste a free-text Khmer or English address and split it into house, street, village, commune, district, and province fields.",
    km: "បិទភ្ជាប់អាសយដ្ឋានខ្មែរ ឬអង់គ្លេស ហើយបំបែកវាទៅជាផ្ទះ ផ្លូវ ភូមិ ឃុំ ស្រុក និងខេត្ត។",
  },
  "khmer-keyboard-layout": {
    en: "Explore the standard NIIDA Khmer keyboard layout, click keys to type, and find where any character sits.",
    km: "រកមើលប្លង់ក្តារចុចខ្មែរ NIIDA ស្តង់ដារ ចុចគ្រាប់ចុចដើម្បីវាយ និងស្វែងរកទីតាំងតួអក្សរណាមួយ។",
  },
  "khmer-layout-converter": {
    en: "Recover text you typed with the wrong keyboard layout active. Meant to type Khmer but got Latin gibberish (English layout was on), or meant to type English but got Khmer gibberish (NIIDA layout was on)? This remaps the keys to what you intended, using the standard NIIDA layout. Best-effort — letters and vowels remap reliably, some punctuation is approximate. Runs locally.",
    km: "ទាញយកអក្សរដែលអ្នកវាយពេលបើកប្លង់ក្ដារចុចខុសវិញ។ ចង់វាយខ្មែរ តែទទួលបានអក្សរឡាតាំងច្របូកច្របល់ (ប្លង់អង់គ្លេសកំពុងបើក) ឬចង់វាយអង់គ្លេស តែទទួលបានអក្សរខ្មែរច្របូកច្របល់ (ប្លង់ NIIDA កំពុងបើក)? ឧបករណ៍នេះបម្លែងគ្រាប់ចុចទៅជាអ្វីដែលអ្នកចង់បាន តាមប្លង់ NIIDA ស្ដង់ដារ។ ជាការប៉ាន់ស្មាន — អក្សរ និងស្រៈបម្លែងបានត្រឹមត្រូវ ឯវណ្ណយុត្តិខ្លះប្រហែល។ ដំណើរការក្នុងម៉ាស៊ីន។",
  },
  "khmer-coeng-chart": {
    en: "A reference for the subscript (coeng / ជើងអក្សរ) form of every Khmer consonant — the stacked letter written below another with the invisible Coeng sign (U+17D2). Pick any base consonant to preview how each subscript stacks under it, filter by romanization or name, and copy the exact ្+consonant sequence for typing clusters like ស្ត or ក្ន.",
    km: "ឯកសារយោងសម្រាប់ទម្រង់ជើងអក្សរ (coeng / ជើងអក្សរ) នៃព្យញ្ជនៈខ្មែរនីមួយៗ — អក្សរដែលសរសេរនៅក្រោមអក្សរមួយទៀតដោយសញ្ញា Coeng ដែលមើលមិនឃើញ (U+17D2)។ ជ្រើសព្យញ្ជនៈគោលណាមួយ ដើម្បីមើលពីរបៀបជើងអក្សរតម្រួតនៅក្រោមវា ត្រងតាមអក្សរឡាតាំង ឬឈ្មោះ ហើយចម្លងលំដាប់ ្+ព្យញ្ជនៈ ត្រឹមត្រូវសម្រាប់វាយបន្សំដូចជា ស្ត ឬ ក្ន។",
  },
  "chmod-calculator": {
    en: "Convert Unix/Linux file permissions between the checkbox grid, the octal mode (755, 644, 4755…), and the symbolic string (rwxr-xr-x) — including the setuid, setgid, and sticky bits — and get the exact chmod command. Type an octal mode to decode it, or tick boxes to build one. Runs locally, nothing is sent anywhere.",
    km: "បម្លែងសិទ្ធិឯកសារ Unix/Linux រវាងក្រឡាគូស លេខ octal (755, 644, 4755…) និងខ្សែអក្សរនិមិត្តសញ្ញា (rwxr-xr-x) — រួមទាំង setuid, setgid, និង sticky — ហើយទទួលបានពាក្យបញ្ជា chmod ត្រឹមត្រូវ។ វាយលេខ octal ដើម្បីឌិកូដ ឬគូសប្រអប់ដើម្បីបង្កើត។ ដំណើរការក្នុងម៉ាស៊ីន គ្មានការផ្ញើទៅណាទេ។",
  },
  "benford-analyzer": {
    en: "Compare the leading-digit distribution of a set of numbers to Benford's law — where 1 leads about 30% of the time — with a bar chart and a chi-square check. A quick first-pass screen for accounting, election, or survey data that flags datasets worth a closer look; it is a heuristic, not proof of fraud, and bounded data legitimately does not follow it. Runs entirely in your browser.",
    km: "ប្រៀបធៀបការបែងចែកលេខនាំមុខនៃសំណុំលេខនឹងច្បាប់ Benford — ដែលលេខ ១ នាំមុខប្រហែល ៣០% — ជាមួយតារាងរបារ និងការត្រួតពិនិត្យ chi-square។ ការត្រួតពិនិត្យដំបូងឆាប់រហ័សសម្រាប់ទិន្នន័យគណនេយ្យ ការបោះឆ្នោត ឬការស្ទង់មតិ ដែលសម្គាល់ទិន្នន័យគួរពិនិត្យបន្ថែម; វាជាការប៉ាន់ស្មាន មិនមែនជាភស្តុតាងនៃការក្លែងបន្លំ ហើយទិន្នន័យមានព្រំដែនស្របច្បាប់មិនអនុវត្តតាមវាទេ។ ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "khmer-loanword-dictionary": {
    en: "Look up common Khmer loanwords with their origin language, meaning, and usage examples.",
    km: "ស្វែងរកពាក្យកម្ចីខ្មែរទូទៅ ជាមួយភាសាប្រភព អត្ថន័យ និងឧទាហរណ៍ប្រើប្រាស់។",
  },
  "khmer-word-frequency": {
    en: "Paste Khmer text to see total and unique word counts and a ranked top-20 frequency chart.",
    km: "បិទភ្ជាប់អត្ថបទខ្មែរ ដើម្បីមើលចំនួនពាក្យសរុប ពាក្យតែមួយ និងតារាងប្រេកង់លំដាប់កំពូលទាំង ២០។",
  },
  "khmer-pronunciation-guide": {
    en: "Learn how Khmer consonants and vowels sound with approximate English equivalents and example words.",
    km: "រៀនពីការអានព្យញ្ជនៈ និងស្រៈខ្មែរ ជាមួយសំឡេងប្រហាក់ប្រហែលជាភាសាអង់គ្លេស និងពាក្យឧទាហរណ៍។",
  },
  "khmer-time-in-words": {
    en: "Convert any clock time into Khmer-spoken form — with Khmer numerals, day-part words (ព្រឹក, រសៀល, ល្ងាច…), and a live clock ticker.",
    km: "បម្លែងម៉ោងណាមួយទៅជាទម្រង់និយាយខ្មែរ — ជាមួយលេខខ្មែរ ពាក្យផ្នែកថ្ងៃ (ព្រឹក, រសៀល, ល្ងាច…) និងនាឡិកាផ្ទាល់។",
  },
  "khmer-uposatha-days": {
    en: "Find all four traditional Khmer Buddhist uposatha (ថ្ងៃសីល) observance days inside any Gregorian month or date range, using the Khmer lunisolar calendar.",
    km: "ស្វែងរកថ្ងៃសីល ៤ ប្រភេទជាប្រពៃណីព្រះសាសនាខ្មែរ (ថ្ងៃសីល) នៅក្នុងខែ ឬចន្លោះថ្ងៃណាមួយ តាមប្រតិទិនចន្ទគតិខ្មែរ។",
  },
  "khmer-baby-name-finder": {
    en: "Browse Khmer given names with their root meanings (Pali/Sanskrit glosses), filter by gender, search by name or meaning, keep favourites, and copy names.",
    km: "រកមើលឈ្មោះកណ្ដាលខ្មែរ ជាមួយអត្ថន័យឫស (ពាក្យបាលី សំស្ក្រឹត) ច្រោះតាមភេទ ស្វែងរកតាមឈ្មោះ ឬអត្ថន័យ រក្សាចំណូលចិត្ត និងចម្លងឈ្មោះ។",
  },
  "khmer-poem-metre-checker": {
    en: "Check Khmer poetry (កាព្យ) line by line for approximate syllable count, ending pattern, and consecutive rhyme groups — mismatches are flagged.",
    km: "ពិនិត្យកំណាព្យខ្មែរ (កាព្យ) ជាបន្ទាត់ៗ សម្រាប់ចំនួនព្យាង្គប្រហាក់ប្រហែល គំរូបញ្ចប់ និងក្រុមចង្វាក់ជាប់ៗ — បន្ទាត់ដែលមិនត្រូវគ្នាត្រូវបានសម្គាល់។",
  },
  "khmer-typing-test": {
    en: "Measure your Khmer typing speed (characters per minute) and accuracy across 4 built-in passages, with a live timer and per-character feedback.",
    km: "វាស់ល្បឿនវាយអក្សរខ្មែរ (ចំនួនតួក្នុងមួយនាទី) និងភាពត្រឹមត្រូវលើអត្ថបទ ៤ គំរូ ដោយមានម៉ោងរាប់ផ្ទាល់ និងផ្តល់មតិប្រតិកម្មតាមតួអក្សរ។",
  },
  "anagram-solver": {
    en: "Enter a pile of letters and find all dictionary words you can spell — filter by length or use a wildcard pattern like a__le.",
    km: "បញ្ចូលអក្សរជាច្រើន រកពាក្យវចនានុក្រមទាំងអស់ដែលអ្នកអាចប្រកបបាន — ច្រោះតាមប្រវែង ឬប្រើគំរូឥតកំណត់ដូចជា a__le。",
  },
  "secret-santa-draw": {
    en: "Run a Secret Santa gift exchange: enter names, draw privately one pair at a time, then copy the full giver→recipient list as CSV.",
    km: "ធ្វើការផ្លាស់ប្តូរអំណោយសម្ងាត់៖ បញ្ចូលឈ្មោះ គូរឯកជនម្តងមួយគូ រួចចម្លងបញ្ជីអ្នកឲ្យ→អ្នកទទួលទាំងមូលជា CSV។",
  },
  "name-compatibility": {
    en: "A playful compatibility score between two names, with a shake-to-reroll button and a Khmer-friendly verdict line. For entertainment only.",
    km: "ពិន្ទុភាពត្រូវគ្នាលេងសប្បាយរវាងឈ្មោះពីរ មានប៊ូតុងអង្រួនគណនាឡើងវិញ និងឃ្លាសម្រាយតាមបែបខ្មែរ។ សម្រាប់ការកម្សាន្តតែប៉ុណ្ណោះ។",
  },
  "flashcard-quiz": {
    en: "Build your own study deck with Question | Answer lines, then run a flashcard-style quiz until every card is marked mastered.",
    km: "បង្កើតសន្លឹកសិក្សាផ្ទាល់ខ្លួនដោយប្រើបន្ទាត់ សំណួរ | ចម្លើយ រួចសាកល្បងរហូតដល់សន្លឹកទាំងអស់ត្រូវបានសម្គាល់ថាចេះ។",
  },
  "honorific-guide": {
    en: "Find appropriate Khmer official honorifics, salutations, and formal address for letters and protocol.",
    km: "ស្វែងរកគោរមងារ ពាក្យសំពះ និងរបៀបហៅតាមផ្លូវការខ្មែរសម្រាប់លិខិត និងពិធីការ។",
  },
  "ministry-directory": {
    en: "Browse Cambodia government institutions and ministries in one practical directory.",
    km: "ស្វែងរកព័ត៌មានក្រសួង និងស្ថាប័នរដ្ឋកម្ពុជានៅក្នុងបញ្ជីតែមួយដែលងាយស្រួលប្រើ។",
  },
  "government-plate-lookup": {
    en: "Identify Cambodian government vehicle plate categories, agencies, and common state-vehicle markings.",
    km: "ស្គាល់ប្រភេទផ្លាកលេខរថយន្តរដ្ឋកម្ពុជា ស្ថាប័នពាក់ព័ន្ធ និងសញ្ញាសម្គាល់យានយន្តរដ្ឋ។",
  },
  "government-plate-parser": {
    en: "Parse and normalize Cambodia government vehicle plate text to identify its category and agency.",
    km: "វិភាគ និងកែទម្រង់អត្ថបទផ្លាកលេខរថយន្តរដ្ឋកម្ពុជា ដើម្បីសម្គាល់ប្រភេទ និងស្ថាប័នពាក់ព័ន្ធ។",
  },
  "safety-code-pro": {
    en: "Reference Cambodian construction safety practices, PPE color coding, regulations, and official sources.",
    km: "យោងអំពីការអនុវត្តសុវត្ថិភាពសំណង់កម្ពុជា ពណ៌ឧបករណ៍ PPE បទប្បញ្ញត្តិ និងប្រភពផ្លូវការ។",
  },
  "social-post-generator": {
    en: "Design a styled social post for X, Facebook, Telegram, or Instagram at the correct per-platform size and export it as a PNG, entirely in your browser.",
    km: "រចនាប៉ុស្តិ៍បណ្ដាញសង្គមសម្រាប់ X, Facebook, Telegram ឬ Instagram នៅទំហំត្រឹមត្រូវតាមវេទិកា ហើយនាំចេញជា PNG ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "math-symbols": {
    en: "Search a reference of common math symbols — name, meaning, LaTeX, and Unicode — and copy any symbol to your clipboard.",
    km: "ស្វែងរកសញ្ញាគណិតវិទ្យាទូទៅ — ឈ្មោះ អត្ថន័យ LaTeX និង Unicode — ហើយចម្លងសញ្ញាទៅក្ដារចម្លងរបស់អ្នក។",
  },
  "formula-solver": {
    en: "Pick a common formula, enter the values you know, and solve for any one variable — area, volume, speed, density, and more.",
    km: "ជ្រើសរើសរូបមន្តទូទៅ បញ្ចូលតម្លៃដែលអ្នកដឹង ហើយដោះស្រាយរកអថេរណាមួយ — ផ្ទៃក្រឡា មាឌ ល្បឿន ដង់ស៊ីតេ និងច្រើនទៀត។",
  },
  "permutation-combination": {
    en: "Compute permutations (nPr), combinations (nCr), and factorials exactly for integers.",
    km: "គណនាការរៀបលំដាប់ (nPr) ការបន្សំ (nCr) និងហ្វាក់តូរីយែលយ៉ាងជាក់លាក់សម្រាប់ចំនួនគត់។",
  },
  "complex-number": {
    en: "Add, subtract, multiply, and divide complex numbers (a + bi), with modulus, argument, and conjugate.",
    km: "បូក ដក គុណ និងចែកចំនួនកុំផ្លិច (a + bi) ព្រមទាំងម៉ូឌុល អាគុយម៉ង់ និងកុងជូហ្គេត។",
  },
  "geometry-calculator": {
    en: "Compute area, perimeter, volume, and surface area for common 2D and 3D shapes.",
    km: "គណនាផ្ទៃក្រឡា បរិមាត្រ មាឌ និងផ្ទៃប្រអប់សម្រាប់រាង 2D និង 3D ទូទៅ។",
  },
  "exponent-logarithm": {
    en: "Solve aᵇ = c for base, exponent, or result, and compute logarithms in any base.",
    km: "ដោះស្រាយ aᵇ = c រកគ្រឹះ ស្វ័យគុណ ឬលទ្ធផល និងគណនាលោការីតក្នុងគ្រឹះណាមួយ។",
  },
  "trig-values": {
    en: "Reference exact sine, cosine, and tangent for common angles, and compute them for any angle.",
    km: "យោងតម្លៃស៊ីនុស កូស៊ីនុស និងតង់សង់ពិតប្រាកដសម្រាប់មុំទូទៅ និងគណនាវាសម្រាប់មុំណាមួយ។",
  },
  "electronics-calculators": {
    en: "Calculate resistor color codes, LED series resistors, voltage dividers, and Ohm's law — all in your browser.",
    km: "គណនាកូដពណ៌រេស៊ីស្ទ័រ រេស៊ីស្ទ័រ LED បំរែបំរួលតង់ស្យុង និងច្បាប់អូម — ទាំងអស់ក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "one-rep-max": {
    en: "Estimate your one-rep max from weight and reps using Epley, Brzycki, Lombardi, and O'Conner formulas.",
    km: "ប៉ាន់ប្រមាណទម្ងន់អតិបរមាដែលអាចលើកបាន ១ដង ពីទម្ងន់ និងចំនួនដង ដោយរូបមន្ត Epley, Brzycki, Lombardi និង O'Conner។",
  },
  "matrix-operations": {
    en: "Add, multiply, transpose, invert, and find the determinant of 2×2 and 3×3 matrices.",
    km: "បូក គុណ ប្តូរជួរឈរ រកអ៊ីនវ៉េស និងដេតេមីណង់នៃម៉ាទ្រីស ២×២ និង ៣×៣។",
  },
  "vector-calculator": {
    en: "Compute dot and cross products, magnitude, angle, and projection for 2D and 3D vectors.",
    km: "គណនាគុណចំណុច និងគុណវ៉ិចទ័រ ម៉ាហ្គីនីទុយត មុំ និងការព្យាករសម្រាប់វ៉ិចទ័រ 2D និង 3D។",
  },
  "image-palette-extractor": {
    en: "Extract the dominant colors from any image as hex swatches with coverage percentages.",
    km: "ស្រង់ពណ៌សំខាន់ៗពីរូបភាពជាការ៉េ hex ជាមួយភាគរយគ្របដណ្តប់។",
  },
  "barcode-generator": {
    en: "Generate Code 128, EAN-13, EAN-8, UPC-A, and Code 39 barcodes as SVG.",
    km: "បង្កើតកូដបារកូដ Code 128, EAN-13, EAN-8, UPC-A និង Code 39 ជា SVG។",
  },
  "inflation-calculator": {
    en: "Estimate how purchasing power changes over time at a given annual inflation rate.",
    km: "ប៉ាន់ប្រមាណការប្រែប្រួលកម្លាំងទិញតាមពេលវេលា តាមអត្រាអតិផរណាប្រចាំឆ្នាំ។",
  },
  "svg-to-png": {
    en: "Render SVG markup to a PNG image at any size, entirely in your browser.",
    km: "បំប្លែងកូដ SVG ទៅជារូប PNG តាមទំហំណាមួយ ក្នុងកម្មវិធីរុករក។",
  },
  "deepseek-rate-desk": {
    en: "Check DeepSeek V4 API pricing with peak/off-peak windows and estimate token costs for any usage.",
    km: "ពិនិត្យតម្លៃ DeepSeek V4 API ជាមួយម៉ោងខ្ពស់/ទាប និងប៉ាន់ប្រមាណថ្លៃ Token សម្រាប់ការប្រើប្រាស់ណាមួយ។",
  },
  "excel-password-remover": {
    en: "Remove worksheet and workbook protection passwords from an .xlsx or .xlsm file, entirely in your browser.",
    km: "ដកពាក្យសម្ងាត់ការពារសន្លឹក និងសៀវភៅការងារពីឯកសារ .xlsx ឬ .xlsm ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "webcam-mic-test": {
    en: "Test your webcam and microphone with a live preview, resolution readout, and input level meter.",
    km: "សាកល្បងកាមេរ៉ា និងមីក្រូហ្វូនជាមួយការមើលផ្ទាល់ គុណភាពបង្ហាញ និងកម្រិតសំឡេង។",
  },
  "screen-recorder": {
    en: "Record your screen, a window, or a browser tab to a WebM video — with optional microphone narration.",
    km: "ថតអេក្រង់ វីនដូ ឬផ្ទាំងកម្មវិធីរុករកទៅជា WebM — ជាមួយសំឡេងមីក្រូហ្វូនបើចង់បាន។",
  },
  "screen-color-picker": {
    en: "Pick any pixel on your screen with the built-in eyedropper and copy its hex, RGB, or HSL value.",
    km: "ជ្រើសរើសពណ៌ណាមួយលើអេក្រង់ដោយ eyedropper ហើយចម្លងតម្លៃ hex, RGB ឬ HSL។",
  },
  "periodic-table": {
    en: "Browse all 118 elements and compute the molar mass of any chemical formula.",
    km: "រុករកធាតុទាំង ១១៨ និងគណនាម៉ាសម៉ូលានៃរូបមន្តគីមីណាមួយ។",
  },
  "word-cloud": {
    en: "Turn any text into a word cloud sized by word frequency and export it as PNG.",
    km: "បម្លែងអត្ថបទទៅជាពពកពាក្យ ដែលទំហំផ្អែកលើប្រេកង់ពាក្យ និងនាំចេញជា PNG។",
  },
  "braille-translator": {
    en: "Convert text to grade-1 braille and back using Unicode braille patterns.",
    km: "បម្លែងអត្ថបទទៅជាអក្សរប្រៃយ៍កម្រិត១ និងត្រឡប់វិញ ដោយប្រើយូនីកូដប្រៃយ៍។",
  },
  "script-analyzer": {
    en: "Break text down by Unicode script, expose mixed-script homoglyph tricks like Cyrillic 'а' in 'аpple', and strip invisible characters.",
    km: "វិភាគអត្ថបទតាមយូនីកូដ បង្ហាញអក្សរក្លែងក្លាយ ហើយសម្អាតតួអក្សរក្រឡេកមិនឃើញ។",
  },
  "dns-lookup": {
    en: "Query live DNS records (A, AAAA, MX, TXT, NS, CNAME, SOA) for any domain via DNS-over-HTTPS.",
    km: "សួរកំណត់ត្រា DNS ផ្ទាល់ (A, AAAA, MX, TXT, NS, CNAME, SOA) សម្រាប់ដូមេនណាមួយ។",
  },
  "whats-my-ip": {
    en: "Show your public IP address with ISP and approximate location from a free IP API.",
    km: "បង្ហាញលេខ IP សាធារណៈរបស់អ្នក ព្រមទាំងអ៊ីស្ពី និងទីតាំងប្រហាក់ប្រហែល។",
  },
  "http-request-tester": {
    en: "Send HTTP requests with custom headers and bodies, then inspect status, timing, and response.",
    km: "ផ្ញើសំណើ HTTP ជាមួយក្បាល និងខ្លឹមសារដោយខ្លួនឯង ហើយពិនិត្យស្ថានភាព ពេលវេលា និងចម្លើយ។",
  },
  "hmac-generator": {
    en: "Compute HMAC signatures with SHA-1/256/384/512 locally via the Web Crypto API.",
    km: "គណនាហត្ថលេខា HMAC ដោយ SHA-1/256/384/512 ក្នុងឧបករណ៍តាម Web Crypto API។",
  },
  "text-to-speech": {
    en: "Read any text aloud with your browser's built-in voices, plus rate, pitch, and volume controls.",
    km: "អានអត្ថបទជាសំឡេងដោយសំឡេងក្នុងកម្មវិធីរុករក ព្រមទាំងគ្រប់គ្រងល្បឿន តុរឹង និងកម្រិត។",
  },
  "images-to-gif": {
    en: "Combine ordered images into an animated GIF with adjustable delay and quality.",
    km: "ផ្គុំរូបភាពតាមលំដាប់ទៅជា GIF មានចលនា ជាមួយពេល និងគុណភាពដែលអាចកំណត់បាន។",
  },
  "meme-generator": {
    en: "Add classic top and bottom captions to any image and export the result as PNG.",
    km: "បន្ថែមអត្ថបទខាងលើ និងខាងក្រោមទៅលើរូបភាព ហើយនាំចេញជា PNG។",
  },
  "file-checksum": {
    en: "Hash any file with SHA-1/256/384/512 and verify it against an expected checksum, entirely locally.",
    km: "គណនាកូដ SHA-1/256/384/512 នៃឯកសារណាមួយ ហើយផ្ទៀងផ្ទាត់ក្នុងឧបករណ៍របស់អ្នក។",
  },
  "speed-test": {
    en: "Measure real ping, jitter, download, and upload speed against Cloudflare's public endpoints.",
    km: "វាស់ពិង ជីតធឺ ការទាញយក និងការបញ្ជូនជាក់ស្តែងតាមចំណុចបម្រើ Cloudflare។",
  },
  "qr-batch": {
    en: "Turn a list of links or texts into many QR codes and download them all as a ZIP of SVGs.",
    km: "បម្លែងបញ្ជីតំណ ឬអត្ថបទទៅជាកូដ QR ជាច្រើន ដោយទាញយកជា ZIP នៃ SVG។",
  },
  "curl-converter": {
    en: "Paste a curl command and get equivalent fetch, axios, Python requests, or Go code.",
    km: "បិទភ្ជាប់ពាក្យបញ្ជា curl ហើយទទួលបានកូដ fetch, axios, Python requests ឬ Go សមមូល។",
  },
  "markdown-toc": {
    en: "Generate a table of contents with GitHub-style anchors from Markdown headings.",
    km: "បង្កើតតារាងមាតិកាជាមួយអង់គ័របែប GitHub ពីចំណងជើង Markdown។",
  },
  "voice-dictation": {
    en: "Dictate text with your voice using browser speech recognition — Khmer supported where available.",
    km: "សរសេរអត្ថបទដោយសំឡេងតាមការសម្គាល់សំឡេងរបស់កម្មវិធីរុករក — គាំទ្រភាសាខ្មែរ បើមាន។",
  },
  "savings-goal": {
    en: "Find how long it takes to reach a savings goal, or the monthly deposit needed to hit a deadline.",
    km: "រកពេលដែលត្រូវការដើម្បីសម្រេចគោលដៅសន្សំ ឬការដាក់ប្រាក់ក្នុងមួយខែតាមកាលកំណត់។",
  },
  "meta-tag-generator": {
    en: "Generate SEO and social-share meta tags — title, description, Open Graph, Twitter cards.",
    km: "បង្កើតសញ្ញាសម្គាល់ SEO និងបណ្ដាញសង្គម — ចំណងជើង ការពិពណ៌នា Open Graph Twitter cards។",
  },
  "pregnancy-due-date": {
    en: "Estimate a due date, current pregnancy week, and trimester dates from the last menstrual period.",
    km: "ប៉ាន់ប្រមាណថ្ងៃសម្រាល សប្តាហ៍ផ្ទៃពោះ និងកាលបរិច្ឆេទត្រីមាស ពីខែចុងក្រោយ។",
  },
  "debt-settle-up": {
    en: "Split shared expenses fairly and get the minimum transfers that settle everyone up.",
    km: "ចែកចំណាយរួមយុត្តិធម៌ ហើយទទួលបានការផ្ទេរប្រាក់តិចតួចបំផុត។",
  },
  "khmer-studio": {
    en: "Create print-ready Khmer PDFs with correct script shaping — variable-weight posters, crossword/word-search puzzles from a word list, paginated exam sheets with answer keys, and double-sided flashcard decks.",
    km: "បង្កើតឯកសារ PDF ខ្មែរដែលមានរូបរាងត្រឹមត្រូវ — ផ្ទាំងពុម្ពអក្សរ ល្បែងអូសអក្សរ សំណុំបែបបទប្រឡងជាមួយចម្លើយ និងកាតរំលឹក។",
  },
  "khmer-lyrics": {
    en: "Browse and read real Khmer song lyrics from the public khlyrics database — title and artist index, bilingual search, and a copy-ready view.",
    km: "ស្វែងរក និងអានខ្លឹមសារបទចម្រៀងខ្មែរពិតប្រាកដពីមូលដ្ឋានទិន្នន័យ khlyrics សាធារណៈ — លិបិក្រមតាមចំណងជើង និងអ្នកចម្រៀង ការស្វែងរកទ្វេភាសា និងទិដ្ឋភាពអាន។",
  },
  "site-forensics": {
    en: "Inspect any domain in one shot — live DNS records, HTTP response headers, WHOIS registration via RDAP, IP geolocation, and Wayback Machine history.",
    km: "ពិនិត្យដូមេនណាមួយក្នុងមួយដង — កំណត់ត្រា DNS ផ្ទាល់ បឋមកថា HTTP ការចុះបញ្ជី WHOIS ទីតាំង IP និងប្រវត្តិ Wayback Machine។",
  },
  "flight-route-planner": {
    en: "Compute the great-circle distance and estimated cruise time between two airports from real airport coordinates — a truthful distance reference, not a live fare scanner.",
    km: "គណនាចម្ងាយផ្ទៃធំ និងពេលហោះប៉ាន់ស្មានរវាងអាកាសយានដ្ឋានពីរ ពីកូអរដោនេពិតប្រាកដ — ជាឯកសារយោងចម្ងាយដ៏ពិតប្រាកដ មិនមែនជាឧបករណ៍ស្កេនតម្លៃផ្ទាល់ទេ។",
  },
  "map-poster-generator": {
    en: "Create a printable map poster of any location — a live pan-and-zoom map with a real basemap, exported as a high-resolution PNG.",
    km: "បង្កើតផ្ទាំងផែនទីសម្រាប់ទីកន្លែងណាមួយ — ផែនទីផ្ទាល់អូស-ពង្រីក ជាមួយផ្ទៃខាងក្រោយពិតប្រាកដ នាំចេញជា PNG គុណភាពខ្ពស់។",
  },
  "route-on-map": {
    en: "Draw the great-circle route between two airports on a real map and see the distance, using real OurAirports coordinates.",
    km: "គូសផ្លូវរវាងអាកាសយានដ្ឋានពីរលើផែនទីផ្ទាល់ និងមើលចម្ងាយ ដោយប្រើកូអរដោនេពិតប្រាកដពី OurAirports។",
  },
  "khmer-text-diff": {
    en: "Compare two Khmer texts and highlight what changed at the grapheme-cluster level, so stacked syllables stay intact.",
    km: "ប្រៀបធៀបអត្ថបទខ្មែរពីរ និងបន្លិចអ្វីដែលប្តូរប្រែនៅកម្រិតក្រុមអក្សរ ដើម្បីកុំឱ្យព្យាង្គពីរតួដាច់ពីគ្នា។",
  },
  "khmer-greeting-cards": {
    en: "Make an elegant Khmer greeting card from traditional well-wish templates — new year, wedding, condolence and more — and export it as a PNG.",
    km: "បង្កើតកាតជូនពរខ្មែរដ៏ស្រស់ស្អាតពីគំរូបុរាណ — ចូលឆ្នាំថ្មី អាពាហ៍ពិពាហ៍ រំលែកទុក្ខ និងច្រើនទៀត — រួចនាំចេញជា PNG។",
  },
  "khmer-bionic-reader": {
    en: "Bold the leading grapheme clusters of each Khmer word to skim stacked-syllable text faster — a Khmer-tuned bionic reader.",
    km: "ដិតក្រុមអក្សរនាំមុខនៃពាក្យខ្មែរនីមួយៗ ដើម្បីស្កេនអត្ថបទដែលមានព្យាង្គពីរតួគ្នាលឿនជាងមុន — ជាឧបករណ៍អានបែប bionic សម្រាប់ខ្មែរ។",
  },
  "magic-byte-checker": {
    en: "Detect a file's real type from its magic bytes (PNG, PDF, ZIP, DOCX, audio, video, fonts) — upload a file or paste hex, entirely in your browser.",
    km: "ស្វែងរកប្រភេទពិតប្រាកដរបស់ឯកសារពី magic bytes (PNG, PDF, ZIP, DOCX, សំឡេង, វីដេអូ, ពុម្ពអក្សរ) — ផ្ទុកឯកសារ ឬបិទភ្ជាប់ hex, ដំណើរការក្នុងកម្មវិធីរុករក។",
  },
  "water-bill-calculator": {
    en: "Estimate a water bill from monthly cubic-meter usage with editable tier rates — sample defaults you replace with your actual rates.",
    km: "ប៉ាន់ស្មានវិក្កយបត្រទឹកពីការប្រើប្រាស់ម៉ែត្រគូបប្រចាំខែ ដោយអត្រាកម្រិតដែលអាចកែបាន — អត្រាលំនាំដើមជាគំរូ សូមជំនួសដោយអត្រាពិតរបស់អ្នក។",
  },
  "nssf-payroll-calculator": {
    en: "Estimate NSSF contributions (employee + employer) with editable percentages — sample defaults you replace with the current official rates.",
    km: "ប៉ាន់ស្មានការរួមចំណែក NSSF (បុគ្គលិក + និយោជក) ដោយភាគរយដែលអាចកែបាន — តម្លៃលំនាំដើមជាគំរូ សូមជំនួសដោយអត្រាផ្លូវការ។",
  },
  "insurance-premium-estimator": {
    en: "Estimate a monthly insurance premium from tier, age band and members — sample default rates you replace with your real quote.",
    km: "ប៉ាន់ស្មានបុព្វលាភប្រចាំខែពីកម្រិត ក្រុមអាយុ និងចំនួនអ្នកធានា — អត្រាលំនាំដើមជាគំរូ សូមជំនួសដោយតម្លៃពិតរបស់អ្នក។",
  },
  "ride-fare-estimator": {
    en: "Estimate tuk-tuk or ride-hailing fares from distance or two points — sample rates you set to your own observed fares.",
    km: "ប៉ាន់ស្មានថ្លៃទុកទុក ឬរថយន្តកិច្ចសន្យាពីចម្ងាយ ឬពីរចំណុច — អត្រាគំរូដែលអ្នកកំណត់តាមថ្លៃពិតដែលអ្នកបានសង្កេត។",
  },
  "document-expiry-reminder": {
    en: "Check how long a passport, visa, or document stays valid, with a warning for the 6-month-before-expiry travel rule.",
    km: "ពិនិត្យរយៈពេលនៃលិខិតឆ្លងដែន ទិដ្ឋាការ ឬឯកសារនៅមានសុពលភាព ជាមួយក្រុមអាសន្នសម្រាប់ច្បាប់ ៦ ខែមុនផុតកំណត់។",
  },
  "emergency-hotlines": {
    en: "Quick bilingual reference for Cambodia emergency numbers, utility companies (EDC, PPWSA), telecom support, and government hotlines.",
    km: "ឯកសារយោងរហ័សជាពីរភាសាសម្រាប់លេខបន្ទាន់ ក្រុមហ៊ុនឧបករណ៍ប្រើប្រាស់ (EDC, PPWSA) សេវាទូរគមនាគមន៍ និងលេខរដ្ឋាភិបាល។",
  },
  "school-year-planner": {
    en: "Plan a Cambodian school year into two semesters with a mid-year break from a configurable start date.",
    km: "រៀបចំផែនការឆ្នាំសិក្សាកម្ពុជាជាពីរឆមាស ជាមួយការឈប់សម្រាកពាក់កណ្តាលឆ្នាំ ពីកាលបរិច្ឆេទចាប់ផ្តើមដែលអាចកំណត់បាន។",
  },
  "clipboard-manager": {
    en: "Capture, search, split, and merge your clipboard history entirely in this browser — with Khmer text support, pinning, and one-click re-copy.",
    km: "ចាប់យក ស្វែងរក បំបែក និងបញ្ចូលប្រវត្តិក្ដារចម្លងទាំងស្រុងក្នុងកម្មវិធីរុករក — ជាមួយការគាំទ្រអក្សរខ្មែរ ការខ្ទាស់ និងការចម្លងឡើងវិញមួយចុច។",
  },
  "screenshot-ocr": {
    en: "Read Khmer and English text from an image with in-browser OCR engines (Chakkhu by Ing Muyleang, KhmerOCR CRNN or Kiri OCR transformer) — region boxes and per-line confidence, no upload.",
    km: "អានអក្សរខ្មែរ និងអង់គ្លេសពីរូបភាពជាមួយម៉ាស៊ីនអានអក្សរក្នុងកម្មវិធីរុករក (Chakkhu ដោយ Ing Muyleang, KhmerOCR CRNN ឬ Kiri OCR transformer) — ជាមួយប្រអប់តំបន់ និងភាពជឿជាក់តាមបន្ទាត់ គ្មានការបញ្ចូលឡើយ។",
  },
  "object-counter": {
    en: "Upload an image and count objects on-device — people, animals, vehicles, plants, furniture, food and more — using a YOLOS detection model in your browser.",
    km: "ផ្ទុករូបភាព រួចរាប់វត្ថុនៅលើឧបករណ៍ — មនុស្ស សត្វ យានយន្ត រុក្ខជាតិ គ្រឿងសង្ហារឹម អាហារ... ដោយប្រើម៉ូដេល YOLOS ក្នុងកម្មវិធីរុករក។",
  },
  "lsb-steganography": {
    en: "Hide a secret message inside an image's pixels (LSB steganography) or read one back — invisible to the eye and fully offline.",
    km: "លាក់សារសម្ងាត់ក្នុងភីកសែលរូបភាព (LSB steganography) ឬអានវាមកវិញ — មើលមិនឃើញ និងដំណើរការក្រៅបណ្តាញទាំងស្រុង។",
  },
  "audio-visualizer-player": {
    en: "Play an audio track with a live animated visualizer — spectrum bars, waveform, or radial — drawn in real time with the Web Audio API.",
    km: "ចាក់សំឡេងជាមួយរូបភាពចលនាផ្ទាល់ — របារស្ពែកទ្រុម រលកសំឡេង ឬរ៉ាឌីល — គូរតាមពេលជាក់ស្តែងដោយ Web Audio API។",
  },
  "video-to-audio": {
    en: "Extract the audio track from a video file and download it as a WAV — entirely in your browser, no upload.",
    km: "ទាញយកសំឡេងពីឯកសារវីដេអូ ហើយនាំចេញជា WAV — ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក គ្មានការបញ្ចូលឡើយ។",
  },
  "video-merger": {
    en: "Combine multiple video files into a single video — re-encoded client-side with MediaRecorder, no upload.",
    km: "បញ្ចូលឯកសារវីដេអូជាច្រើនទៅជាវីដេអូតែមួយ — ដោយប្រើ MediaRecorder ក្នុងកម្មវិធីរុករក គ្មានការបញ្ចូលឡើយ។",
  },
  "subtitle-player": {
    en: "Play a video with .srt subtitles synced to playback — paste SRT text or load a file and read the active cue in real time.",
    km: "ចាក់វីដេអូជាមួយអក្សររត់ពីក្រោម .srt ដែលស្របតាមពេលចាក់ — បិទភ្ជាប់អត្ថបទ SRT ឬផ្ទុកឯកសារ រួចអានអត្ថបទបច្ចុប្បន្នតាមពេលវេលា។",
  },
  "video-frame-batch": {
    en: "Extract a frame every N seconds from a video and download all the frames as a ZIP — entirely in your browser.",
    km: "ទាញយករូបភាពមួយសន្លឹករៀងរាល់ N វិនាទីពីវីដេអូ ហើយនាំចេញទាំងអស់ជា ZIP — ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក។",
  },
  "khmer-practice-sheets": {
    en: "Generate ruled Khmer handwriting practice worksheets with a solid example and faint tracing cells for each letter or word.",
    km: "បង្កើតសន្លឹកអនុវត្តសរសេរអក្សរខ្មែរ — ឧទាហរណ៍ច្បាស់មួយ និងក្រឡាធំៗសម្រាប់ហ្វឹកហាត់។",
  },
  "certificate-generator": {
    en: "Batch-generate decorated certificates with correctly shaped Khmer names — one page per recipient.",
    km: "បង្កើតលិខិតសម្គាល់ជាបាច់ ជាមួយឈ្មោះខ្មែរដែលបង្ហាញត្រឹមត្រូវ — មួយទំព័រក្នុងមួយឈ្មោះ។",
  },
  "envelope-printer": {
    en: "Print Khmer addresses onto DL/C6 envelopes or A4 label sheets, batch-ready and correctly shaped.",
    km: "បោះពុម្ពអាសយដ្ឋានខ្មែរលើសំបុត្រ DL/C6 ឬស្លាក A4 — រួចរាល់ជាបាច់។",
  },
  "event-ticket-sheet": {
    en: "Generate numbered event tickets with tear lines and optional QR codes on print-ready A4 sheets.",
    km: "បង្កើតសំបុត្រលេខរៀង ជាមួយបន្ទាត់បោះ និងកូដ QR បើចង់បាន — ទម្រង់ A4។",
  },
  "id-card-studio": {
    en: "Design staff ID badges and event cards in batches — add photos, pick a layout, background and fonts, attach a QR code or barcode, add a back side, then export a PNG, a print-ready A4 PDF, or a ZIP of every card. Import people from CSV; everything runs locally in your browser with full Khmer support.",
    km: "រចនាប័ណ្ណសម្គាល់បុគ្គលិក និងកាតព្រឹត្តិការណ៍ជាបាច់ — បន្ថែមរូបថត ជ្រើសប្លង់ ផ្ទៃខាងក្រោយ និងពុម្ពអក្សរ ភ្ជាប់កូដ QR ឬបាកូដ បន្ថែមផ្នែកខាងក្រោយ រួចនាំចេញជា PNG សន្លឹក A4 សម្រាប់បោះពុម្ព ឬ ZIP នៃកាតទាំងអស់។ នាំចូលមនុស្សពី CSV — ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក ជាមួយការគាំទ្រភាសាខ្មែរពេញលេញ។",
  },
  "rotation-bench": {
    en: "Fix the orientation and skew of a scanned PDF in your browser — every page is auto-checked with OCR orientation detection, sideways and upside-down pages are corrected, crooked pages are auto-straightened (deskewed), and low-confidence pages are flagged for a one-click or bulk rotate. Rotation-only pages are exported losslessly by rewriting each page's rotation; only pages that need a fine straighten are re-rendered. Nothing is uploaded.",
    km: "កែទិសដៅ និងភាពផ្អៀងនៃឯកសារ PDF ស្កេនក្នុងកម្មវិធីរុករករបស់អ្នក — គ្រប់ទំព័រត្រូវពិនិត្យស្វ័យប្រវត្តិដោយ OCR ទំព័រផ្ដេក និងបញ្ច្រាសត្រូវកែ ទំព័រផ្អៀងត្រូវតម្រង់ស្វ័យប្រវត្តិ ហើយទំព័រដែលមិនប្រាកដត្រូវសម្គាល់ឲ្យចុចបង្វិល (ម្ដង ឬច្រើន)។ ទំព័របង្វិលៗត្រូវនាំចេញដោយរក្សាគុណភាពដើម មានតែទំព័រដែលត្រូវតម្រង់ប៉ុណ្ណោះទើបបង្ហាញឡើងវិញ។ គ្មានអ្វីត្រូវផ្ទុកឡើងទេ។",
  },
  "pdf-metadata-cleaner": {
    en: "View, edit, or strip the hidden metadata a PDF carries — title, author, the app that created it, and creation dates — then save a cleaned copy before you share it. A privacy step that runs entirely in your browser; nothing is uploaded.",
    km: "មើល កែ ឬលុបទិន្នន័យមេតាដែលលាក់ក្នុង PDF — ចំណងជើង អ្នកនិពន្ធ កម្មវិធីបង្កើត និងកាលបរិច្ឆេទ — រួចរក្សាទុកច្បាប់ចម្លងស្អាតមុនចែករំលែក។ ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក គ្មានការផ្ទុកឡើង។",
  },
  "pdf-page-stamper": {
    en: "Add page numbers, footers, or Bates numbering (PREFIX-000123) to every page of a PDF, with a live preview and control over position, size, and colour. Text is drawn as real PDF text so the file stays lossless. Runs locally.",
    km: "បន្ថែមលេខទំព័រ ឬលេខ Bates (PREFIX-000123) ទៅគ្រប់ទំព័រនៃ PDF ជាមួយការមើលជាមុន និងការគ្រប់គ្រងទីតាំង ទំហំ និងពណ៌។ អក្សរត្រូវសរសេរជាអក្សរ PDF ពិត ដូច្នេះឯកសាររក្សាគុណភាពដើម។ ដំណើរការក្នុងម៉ាស៊ីន។",
  },
  "pdf-redactor": {
    en: "Black out sensitive text or images in a PDF and export a file where the covered content is truly gone — each page is flattened to an image so nothing can be copied out from underneath. Everything runs locally in your browser.",
    km: "លុបអត្ថបទ ឬរូបភាពសម្ងាត់ក្នុង PDF រួចនាំចេញឯកសារដែលមាតិកាដែលគ្របត្រូវលុបពិតប្រាកដ — គ្រប់ទំព័រត្រូវបំបែកជារូបភាព ដូច្នេះគ្មានអ្វីអាចចម្លងចេញពីខាងក្រោមបានទេ។ ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "pdf-page-remover": {
    en: "Delete specific pages from a PDF and download the rest — type the page numbers or ranges to drop (like 1, 3, 5-8), or click page thumbnails to mark them, then export the trimmed file. Kept pages keep their original content and rotation. Everything runs locally in your browser; nothing is uploaded.",
    km: "លុបទំព័រជាក់លាក់ចេញពី PDF រួចទាញយកទំព័រនៅសល់ — វាយលេខទំព័រ ឬចន្លោះដែលត្រូវលុប (ដូចជា 1, 3, 5-8) ឬចុចរូបតូចទំព័រដើម្បីសម្គាល់ រួចនាំចេញឯកសារដែលកាត់រួច។ ទំព័រដែលរក្សាទុករក្សាមាតិកា និងទិសដៅដើម។ ដំណើរការទាំងស្រុងក្នុងកម្មវិធីរុករក គ្មានការផ្ទុកឡើងទេ។",
  },
  "payslip-generator": {
    en: "Turn payroll figures into a clean, printable bilingual (English + Khmer) payslip PDF. You enter each earning and deduction as a line item and the tool totals the net pay — amounts are yours, no tax or contribution rate is assumed. Khmer text is shaped correctly. Runs locally.",
    km: "បម្លែងតួលេខប្រាក់ខែទៅជាប័ណ្ណបើកប្រាក់ខែ PDF ពីរភាសា (អង់គ្លេស + ខ្មែរ) ស្អាត និងអាចបោះពុម្ព។ អ្នកបញ្ចូលប្រាក់ចំណូល និងការកាត់នីមួយៗ ហើយឧបករណ៍គណនាប្រាក់សុទ្ធ — តួលេខជារបស់អ្នក គ្មានការសន្មតអត្រាពន្ធ ឬ​ភាគទានណាមួយ។ អក្សរខ្មែរបង្ហាញត្រឹមត្រូវ។ ដំណើរការក្នុងម៉ាស៊ីន។",
  },
  "loan-amortization": {
    en: "See a month-by-month breakdown of principal and interest for a loan — reducing-balance (standard amortizing) or flat method — with the monthly payment, total interest, total paid, and a downloadable CSV. All figures are yours; no lender rates are assumed.",
    km: "មើលការបំបែកប្រាក់ដើម និងការប្រាក់ជារៀងរាល់ខែសម្រាប់ប្រាក់កម្ចី — វិធីបញ្ចុះសមតុល្យ (ស្តង់ដារ) ឬវិធីថេរ — ជាមួយការបង់ប្រចាំខែ ការប្រាក់សរុប សរុបត្រូវបង់ និង CSV ទាញយកបាន។ តួលេខជារបស់អ្នក; គ្មានការសន្មតអត្រាកម្ចីណាមួយ។",
  },
  "true-loan-cost": {
    en: "Reveal the real interest rate hidden in a “flat rate” loan or shop instalment. Enter the flat rate you were quoted — or just the monthly payment they want — and see the true effective annual (reducing-balance) rate, which is often nearly double the flat rate, plus exactly how much extra you pay. Everything is calculated in your browser; no rates are looked up.",
    km: "បង្ហាញអត្រាការប្រាក់ពិតដែលលាក់ក្នុងប្រាក់កម្ចី «អត្រាថេរ» ឬការបង់រំលស់តាមហាង។ បញ្ចូលអត្រាថេរដែលគេប្រាប់ ឬគ្រាន់តែប្រាក់បង់ប្រចាំខែ រួចមើលអត្រាការប្រាក់ពិតប្រចាំឆ្នាំ (បញ្ចុះសមតុល្យ) ដែលច្រើនតែស្ទើរតែទ្វេដងនៃអត្រាថេរ ព្រមទាំងចំនួនប្រាក់បន្ថែមដែលអ្នកបង់។ គណនាទាំងអស់ក្នុងកម្មវិធីរុករក គ្មានការរកមើលអត្រាទេ។",
  },
  "passport-photo": {
    en: "Crop a portrait to a common ID- or passport-photo size, optionally replace the background with a plain colour (matting runs locally on your device), and export a single photo or a print-ready sheet of copies at 300 DPI. Sizes are common presets — check your document's exact requirement. Nothing is uploaded.",
    km: "កាត់រូបបញ្ឈរទៅទំហំរូបថតសម្គាល់ខ្លួនធម្មតា ប្តូរផ្ទៃខាងក្រោយទៅពណ៌រាបស្មើ (ដំណើរការក្នុងឧបករណ៍) រួចនាំចេញរូបតែមួយ ឬសន្លឹកច្បាប់ចម្លងត្រៀមបោះពុម្ព ៣០០ DPI។ ទំហំជាគំរូទូទៅ — សូមពិនិត្យតម្រូវការជាក់លាក់នៃឯកសាររបស់អ្នក។ គ្មានការផ្ទុកឡើងទេ។",
  },
  "scan-cleanup": {
    en: "Turn phone photos of documents into clean scans — pages are auto-straightened, then thresholded to crisp black-and-white (or kept grayscale/colour) — and exported as a small multipage PDF. Everything runs locally in your browser.",
    km: "បម្លែងរូបថតឯកសារពីទូរស័ព្ទទៅជាការស្កេនស្អាត — ទំព័រត្រូវតម្រង់ស្វ័យប្រវត្តិ រួចបម្លែងទៅ ស-ខ្មៅ ច្បាស់ (ឬរក្សាប្រផេះ/ពណ៌) — ហើយនាំចេញជា PDF ច្រើនទំព័រតូច។ ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "print-studio": {
    en: "Lay out images and characters onto print-ready A4 sheets — packed many-per-page (great for flashcards, stickers, or labels) or one-per-page. A full glyph palette covers the entire Khmer script (consonants, subscripts, vowels, signs, digits), Latin, currency/math/arrow symbols, and hundreds of emoji; type or click to add each as a styled tile with your own fill and outline. Export a PDF or a ZIP of PNGs, all in your browser.",
    km: "រៀបចំរូបភាព និងតួអក្សរលើសន្លឹក A4 ត្រៀមបោះពុម្ព — ដាក់ច្រើនក្នុងមួយទំព័រ (ល្អសម្រាប់កាតរៀន ស្ទីកគ័រ ឬស្លាក) ឬមួយក្នុងមួយទំព័រ។ ផ្ទាំងតួអក្សរពេញលេញគ្របដណ្តប់អក្សរខ្មែរទាំងមូល (ព្យញ្ជនៈ ជើង ស្រៈ សញ្ញា លេខ) ឡាតាំង និមិត្តសញ្ញា និងអុីម៉ូជីរាប់រយ; វាយ ឬចុចដើម្បីបន្ថែមជាប្លុកតុបតែងជាមួយពណ៌ និងគែមផ្ទាល់ខ្លួន។ នាំចេញ PDF ឬ ZIP ក្នុងកម្មវិធីរុករក។",
  },
  "pdf-form-filler": {
    en: "Fill a PDF's interactive form fields right in your browser with a live preview, then optionally flatten the form so the values are locked in and can't be edited. Handles text fields, checkboxes, radio buttons, and dropdowns. Runs locally with pdf-lib; nothing is uploaded.",
    km: "បំពេញវាលទម្រង់អន្តរកម្មនៃ PDF ក្នុងកម្មវិធីរុករករបស់អ្នក ជាមួយការមើលផ្ទាល់ រួចជ្រើសបំបែកទម្រង់ដើម្បីចាក់សោតម្លៃកុំឲ្យកែបាន។ គាំទ្រវាលអក្សរ ប្រអប់ធីក ប៊ូតុងជ្រើស និងបញ្ជីទម្លាក់។ ដំណើរការក្នុងម៉ាស៊ីនដោយ pdf-lib; គ្មានការផ្ទុកឡើង។",
  },
  "cash-receipt-generator": {
    en: "Create a numbered, printable bilingual (English + Khmer) cash-receipt or payment voucher — payer, amount, purpose, and method, with an amount-in-words line that auto-fills in English and can be edited for Khmer. Khmer is shaped correctly. Everything runs locally.",
    km: "បង្កើតបង្កាន់ដៃ ឬប័ណ្ណទូទាត់ពីរភាសា (អង់គ្លេស + ខ្មែរ) មានលេខរៀង និងអាចបោះពុម្ព — អ្នកបង់ ចំនួន គោលបំណង និងវិធីទូទាត់ ជាមួយបន្ទាត់ចំនួនជាអក្សរដែលបំពេញស្វ័យប្រវត្តិជាអង់គ្លេស ហើយកែសម្រាប់ខ្មែរបាន។ អក្សរខ្មែរបង្ហាញត្រឹមត្រូវ។ ដំណើរការក្នុងម៉ាស៊ីន។",
  },
  "yaml-formatter": {
    en: "Validate and pretty-print YAML configuration files with clear error locations, or minify them to JSON.",
    km: "ផ្ទៀងផ្ទាត់ និងរៀបចំទម្រង់ YAML ឱ្យស្អាត ជាមួយទីតាំងកំហុសច្បាស់លាស់ ឬបង្រួមជា JSON។",
  },
  "xml-formatter": {
    en: "Validate and pretty-print XML with two-space indentation, plus a minify mode and element statistics.",
    km: "ផ្ទៀងផ្ទាត់ និងរៀបចំទម្រង់ XML ដោយចូលបន្ទាត់ ២ ដក រួមទាំងរបៀបបង្រួម និងស្ថិតិធាតុ។",
  },
  "code-to-image": {
    en: "Turn a code snippet into a styled image with a theme, line numbers, and title bar, ready to share as PNG.",
    km: "បម្លែងកូដទៅជារូបភាពស្អាត ជាមួយផ្ទាំងពណ៌ លេខបន្ទាត់ និងចំណងជើង រួចរាល់សម្រាប់ចែករំលែកជា PNG។",
  },
  "websocket-tester": {
    en: "Connect to any ws:// or wss:// server, send text or JSON messages, and inspect the live message log.",
    km: "ភ្ជាប់ទៅម៉ាស៊ីនមេ ws:// ឬ wss:// ណាមួយ ផ្ញើសារជាអត្ថបទ ឬ JSON ហើយមើលកំណត់ហេតុសារផ្ទាល់។",
  },
  "punycode-converter": {
    en: "Convert internationalized domain names to and from punycode (xn--) using RFC 3492.",
    km: "បម្លែងឈ្មោះដូមេនអន្តរជាតិ ទៅ និងពី punycode (xn--) តាម RFC 3492។",
  },
  "mac-vendor-lookup": {
    en: "Normalize and validate a MAC address, then look up its vendor from a labeled sample OUI list.",
    km: "កែទម្រង់ និងផ្ទៀងផ្ទាត់អាសយដ្ឋាន MAC រួចស្វែងរកម្ចាស់របស់វាពីបញ្ជី OUI គំរូដែលមានស្លាក។",
  },
  "hash-identifier": {
    en: "Identify the likely algorithm of a hash string by its pattern, length, and encoding.",
    km: "កំណត់ក្បួនដែលទំនងរបស់ hash ពីលំនាំ ប្រវែង និងការអ៊ិនកូដរបស់វា។",
  },
  "email-header-analyzer": {
    en: "Paste raw email headers to trace the Received path, extract IPs, and review SPF, DKIM, and DMARC results.",
    km: "បិទភ្ជាប់បឋមកថាអ៊ីមែល ដើម្បីតាមដានផ្លូវ Received ស្រង់ IP និងពិនិត្យលទ្ធផល SPF, DKIM និង DMARC។",
  },
  "totp-authenticator": {
    en: "Generate time-based (TOTP) and counter-based (HOTP) one-time codes from a base32 secret and verify codes you enter.",
    km: "បង្កើតលេខកូដតែម្តងតាមពេល (TOTP) និងតាមលេខរាប់ (HOTP) ពី secret ប្រភេទ base32 និងផ្ទៀងផ្ទាត់លេខកូដដែលអ្នកបញ្ចូល។",
  },
  "aes-encryption": {
    en: "Encrypt and decrypt text with AES-GCM using a passphrase derived through PBKDF2, entirely in your browser.",
    km: "អ៊ិនគ្រីប និងឌិគ្រីបអត្ថបទជាមួយ AES-GCM ដោយប្រើពាក្យសម្ងាត់ដែលបង្កើតតាម PBKDF2 ទាំងស្រុងក្នុងកម្មវិធីរុករក។",
  },
  "rsa-key-generator": {
    en: "Generate RSA key pairs (2048 or 4096-bit) and export them as PEM, with strength notes and privacy warnings.",
    km: "បង្កើតសោ RSA (2048 ឬ 4096 ប៊ីត) និងនាំចេញជា PEM ជាមួយកំណត់ត្រាកម្លាំង និងការព្រមានឯកជនភាព។",
  },
  "base58-codec": {
    en: "Encode and decode Base58 (Bitcoin alphabet) with optional Base58Check checksum verification.",
    km: "អ៊ិនកូដ និងឌិកូដ Base58 (អក្ខរក្រម Bitcoin) ជាមួយការផ្ទៀងផ្ទាត់ checksum Base58Check ជាជម្រើស។",
  },
  "certificate-viewer": {
    en: "Paste a PEM certificate to read its subject, issuer, validity dates, and SANs, and see its expiry status.",
    km: "បិទភ្ជាប់វិញ្ញាបនបត្រ PEM ដើម្បីអានម្ចាស់ អ្នកចេញ កាលបរិច្ឆេទសុពលភាព និង SAN ព្រមទាំងស្ថានភាពផុតកំណត់។",
  },
  "pwned-check": {
    en: "Check whether a password appears in known data breaches using the Have I Been Pwned range API, without sending the full password.",
    km: "ពិនិត្យថាតើពាក្យសម្ងាត់លេចឡើងក្នុងការលេចធ្លាយទិន្នន័យដែលគេស្គាល់ ដោយប្រើ API របស់ Have I Been Pwned ដោយមិនផ្ញើពាក្យសម្ងាត់ទាំងមូល។",
  },
  "bitwise-calculator": {
    en: "Perform bitwise AND, OR, XOR, NOT, and shifts on 32-bit integers with decimal, hex, and binary views.",
    km: "គណនា AND, OR, XOR, NOT និងការប្តូរប៊ីតលើចំនួនគត់ ៣២ ប៊ីត ជាមួយទិដ្ឋភាពគោលដប់ គោលដប់ប្រាំមួយ និងគោលពីរ។",
  },
  "odds-converter": {
    en: "Convert between decimal, fractional, American odds and implied probability, and compute payouts for a stake.",
    km: "បម្លែងរវាង odds គោលដប់ ប្រភាគ អាមេរិក និងប្រូបាប៊ីលីតេបង្កប់ ព្រមទាំងគណនាការសងសម្រាប់ទឹកប្រាក់ភ្នាល់។",
  },
  "linear-regression": {
    en: "Fit a straight line to pasted X,Y data and read slope, intercept, R², correlation, and predictions.",
    km: "សមទិន្នន័យ X,Y ទៅនឹងបន្ទាត់ត្រង់ ហើយអានជម្រាល ចំណុចប្រសព្វ R² ការជាប់ទាក់ទង និងការព្យាករណ៍។",
  },
  "zscore-calculator": {
    en: "Compute z-scores, cumulative probability, and percentiles for a normal distribution, or invert a probability to a z.",
    km: "គណនា z-score ប្រូបាប៊ីលីតេបង្គរ និងភាគរយសម្រាប់ការចែកចាយធម្មតា ឬបម្លែងប្រូបាប៊ីលីតេទៅជា z។",
  },
  "sequence-solver": {
    en: "Find the nth term and sum of arithmetic and geometric sequences, or detect the type from given terms.",
    km: "រកតួទី n និងផលបូកនៃលំដាប់នព្វន្ត និងធរណីមាត្រ ឬកំណត់ប្រភេទពីតួដែលបានផ្តល់។",
  },
  "language-detector": {
    en: "Detect the likely language and script of a text using character and stopword heuristics (approximate results).",
    km: "កំណត់ភាសា និងអក្សរដែលទំនងនៃអត្ថបទ ដោយប្រើ heuristics លើតួអក្សរ និងពាក្យ (លទ្ធផលប្រហាក់ប្រហែល)។",
  },
  "ngram-finder": {
    en: "Count N-grams (1–5 words) in pasted text with frequency, sorting, and CSV export.",
    km: "រាប់ N-gram (១–៥ ពាក្យ) ក្នុងអត្ថបទដែលបិទភ្ជាប់ ជាមួយប្រេកង់ ការតម្រៀប និងការនាំចេញ CSV។",
  },
  "ipa-phonetics": {
    en: "Get approximate English pronunciations in IPA from a sample word list with rule-based fallback.",
    km: "ទទួលបានការបញ្ចេញសំឡេងអង់គ្លេសប្រហាក់ប្រហែលជា IPA ពីបញ្ជីពាក្យគំរូ ជាមួយការជំនួសតាមវិធាន។",
  },
  "unicode-text-generator": {
    en: "Transform text into zalgo, fullwidth, small caps, bold, strikethrough, or superscript Unicode styles.",
    km: "បំលែងអត្ថបទទៅជារចនាប័ទ្ម Unicode ដូចជា zalgo អក្សរពេញទទឹង អក្សរតូច ដិត កាត់បន្ទាត់ ឬអក្សរលើ។",
  },
  "glassmorphism-generator": {
    en: "Create a frosted-glass panel with adjustable blur, opacity, border, and shadow, and copy the CSS.",
    km: "បង្កើតផ្ទាំងកញ្ចក់ស្រអែម ដោយលៃតម្រូវ blur ភាពថ្លា ស៊ុម និងស្រមោល រួចចម្លង CSS។",
  },
  "neumorphism-generator": {
    en: "Design soft UI controls with inset shadows and copy the generated CSS.",
    km: "រចនាប៊ូតុង soft UI ជាមួយស្រមោលខាងក្នុង រួចចម្លង CSS ដែលបង្កើត។",
  },
  "text-shadow-generator": {
    en: "Stack multiple text-shadow layers on live preview text and copy the CSS.",
    km: "ដាក់ស្រទាប់ text-shadow ជាច្រើនលើអត្ថបទមើលផ្ទាល់ រួចចម្លង CSS។",
  },
  "css-filter-generator": {
    en: "Apply CSS filter effects such as grayscale, sepia, and hue-rotate to an image and copy the CSS.",
    km: "អនុវត្តបែបផែន CSS filter ដូចជា grayscale, sepia, hue-rotate លើរូបភាព រួចចម្លង CSS។",
  },
  "font-pair-finder": {
    en: "Browse curated Google Font pairings for headings and body text with live preview.",
    km: "រកមើលគូ Google Font ដែលបានជ្រើសរើសសម្រាប់ចំណងជើង និងអត្ថបទ ជាមួយការមើលផ្ទាល់។",
  },
  "css-grid-playground": {
    en: "Experiment with CSS Grid columns, rows, gaps, and alignment and copy the layout CSS.",
    km: "សាកល្បង CSS Grid ជាមួយជួរឈរ ជួរដេក គម្លាត និងការតម្រឹម រួចចម្លង CSS ប្លង់។",
  },
  "svg-path-inspector": {
    en: "Break an SVG path's d attribute into commands with stats and a live preview.",
    km: "បំបែកលក្ខណៈ d របស់ SVG path ទៅជាពាក្យបញ្ជា ជាមួយស្ថិតិ និងការមើលផ្ទាល់។",
  },
  "svg-pattern-generator": {
    en: "Generate SVG patterns like dots, stripes, grids, and checkerboards with copyable code.",
    km: "បង្កើត SVG pattern ដូចជា ចំនុច ឆ្នូត ក្រឡាចត្រង្គ និង checkerboard ជាមួយកូដសម្រាប់ចម្លង។",
  },
  "graph-visualizer": {
    en: "Visualize nodes and edges as an interactive force-directed graph with drag and hover.",
    km: "បង្ហាញថ្នាំង និងបន្ទាត់តភ្ជាប់ជាក្រាហ្វអន្តរកម្ម ដោយអាចអូស និងដាក់កណ្តុរ។",
  },
  "resume-builder": {
    en: "Pick from 30 professional and creative templates, add your photo, details and social links with QR codes, watch the A4 CV update live, then download it as PDF or Word.",
    km: "ជ្រើសរើសពីគំរូអាជីព និងច្នៃប្រឌិតចំនួន 30 បន្ថែមរូបថត ព័ត៌មាន និងតំណបណ្តាញសង្គមជាមួយកូដ QR មើល CV ទំហំ A4 ប្តូរភ្លាមៗ រួចទាញយកជា PDF ឬ Word។",
  },
  "concrete-calculator": {
    en: "Estimate concrete volume and nominal cement, sand, and gravel for slabs, footings, and columns.",
    km: "ប៉ាន់ស្មានមាឌបេតុង និងស៊ីម៉ង់ត៍ ខ្សាច់ ក្រួសតាមសមាមាត្រស្តង់ដារ សម្រាប់កម្រាល គ្រឹះ និងសសរ។",
  },
  "rebar-calculator": {
    en: "Convert rebar diameter to weight per meter and estimate quantities for slabs and beams.",
    km: "បម្លែងអង្កត់ផ្ចិតដែកទៅជាទម្ងន់ក្នុងមួយម៉ែត្រ និងប៉ាន់ស្មានបរិមាណសម្រាប់កម្រាល និងធ្នឹម។",
  },
  "tile-calculator": {
    en: "Calculate how many floor or wall tiles and boxes you need with wastage included.",
    km: "គណនាចំនួនក្បឿង និងប្រអប់ដែលអ្នកត្រូវការសម្រាប់កម្រាល ឬជញ្ជាំង រាប់ទាំងការខូចខាត។",
  },
  "solar-calculator": {
    en: "Size a solar system from daily energy use: panels, battery bank, and inverter.",
    km: "គណនាទំហំប្រព័ន្ធពន្លឺព្រះអាទិត្យពីការប្រើប្រាស់ថាមពលប្រចាំថ្ងៃ៖ បន្ទះ ថ្ម និងអាំងវឺរទ័រ។",
  },
  "ac-btu-calculator": {
    en: "Estimate the air-conditioning capacity (BTU/kW) a room needs from its size, occupants, and sun exposure.",
    km: "ប៉ាន់ស្មានសមត្ថភាពម៉ាស៊ីនត្រជាក់ (BTU/kW) ដែលបន្ទប់ត្រូវការ ពីទំហំ ចំនួនមនុស្ស និងការប៉ះពន្លឺព្រះអាទិត្យ។",
  },
  "generator-sizing": {
    en: "Add your appliances to find the generator size needed for running and starting loads.",
    km: "បន្ថែមឧបករណ៍របស់អ្នក ដើម្បីរកទំហំម៉ាស៊ីនភ្លើងសម្រាប់បន្ទុកធម្មតា និងបន្ទុកពេលបើក។",
  },
  "gold-price-calculator": {
    en: "Convert gold weight between chi, gram, and troy ounce and value it at the rate you enter.",
    km: "បម្លែងទម្ងន់មាសរវាងជី ក្រាម និង troy ounce ហើយគណនាតម្លៃតាមអត្រាដែលអ្នកបញ្ចូល។",
  },
  "sitemap-generator": {
    en: "Generate a valid sitemap.xml from your base URL and page list, with optional lastmod, frequency, and priority.",
    km: "បង្កើត sitemap.xml ត្រឹមត្រូវពី URL មូលដ្ឋាន និងបញ្ជីទំព័ររបស់អ្នក ជាមួយ lastmod, frequency និង priority ជាជម្រើស។",
  },
  "robots-txt-generator": {
    en: "Build a robots.txt file with user-agent rules, allow/disallow lines, crawl-delay, and sitemap links.",
    km: "បង្កើតឯកសារ robots.txt ជាមួយវិធាន user-agent, allow/disallow, crawl-delay និងតំណ sitemap។",
  },
  "rss-generator": {
    en: "Create a valid RSS 2.0 feed from feed metadata and your list of items, ready to copy or download.",
    km: "បង្កើត RSS 2.0 feed ត្រឹមត្រូវពីព័ត៌មាន feed និងបញ្ជីអត្ថបទរបស់អ្នក រួចរាល់សម្រាប់ចម្លង ឬទាញយក។",
  },
  "khmer-proverbs": {
    en: "Browse a curated collection of well-known Khmer proverbs with Khmer meanings and English translations.",
    km: "រកមើលបណ្តុំសុភាសិតខ្មែរដ៏ល្បីដែលបានជ្រើសរើស ជាមួយអត្ថន័យខ្មែរ និងការបកប្រែអង់គ្លេស។",
  },
  "khmer-rhyming-dictionary": {
    en: "Find words that rhyme with any Khmer word, grouped by final-sound patterns from a large offline dictionary.",
    km: "ស្វែងរកពាក្យដែលស្លោកជាមួយពាក្យខ្មែរណាមួយ ដោយដាក់ជាក្រុមតាមលំនាំសំឡេងចុង ពីវចនានុក្រមក្រៅបណ្តាញធំ។",
  },
  "khmer-poem-generator": {
    en: "Generate sample Khmer kâp verses from themed word banks with rhyme schemes and syllable counts.",
    km: "បង្កើតកាព្យខ្មែរគំរូពីធនាគារពាក្យតាមប្រធានបទ ជាមួយរបៀបស្លោក និងចំនួនព្យាង្គ។",
  },
  "heart-rate-zones": {
    en: "Calculate your maximum and target heart-rate zones using the 220-age and Karvonen formulas.",
    km: "គណនាអត្រាបេះដូងអតិបរមា និងតំបន់គោលដៅរបស់អ្នក ដោយប្រើរូបមន្ត 220−អាយុ និង Karvonen។",
  },
  "git-cheatsheet": {
    en: "A copyable reference of common Git commands: setup, daily workflow, branches, undo, and remotes.",
    km: "សន្លឹកយោង Git ដែលអាចចម្លងបាន៖ ការដំឡើង ការងារប្រចាំថ្ងៃ សាខា ការមិនធ្វើវិញ និង remotes។",
  },
  "html-css-cheatsheet": {
    en: "A practical HTML5 and CSS reference with tags, attributes, selectors, flexbox, grid, and examples.",
    km: "ឯកសារយោង HTML5 និង CSS អនុវត្តជាក់ស្តែង ជាមួយ tags, attributes, selectors, flexbox, grid និងឧទាហរណ៍។",
  },
  "sql-cheatsheet": {
    en: "A reference of core SQL: SELECT, JOINs, grouping, aggregates, CRUD, and table creation with examples.",
    km: "ឯកសារយោង SQL មូលដ្ឋាន៖ SELECT, JOIN, grouping, aggregates, CRUD និងការបង្កើតតារាង ជាមួយឧទាហរណ៍។",
  },
  "linux-cheatsheet": {
    en: "A quick reference of essential Linux commands for files, permissions, processes, networks, and text.",
    km: "ឯកសារយោងរហ័សនៃពាក្យបញ្ជា Linux សំខាន់ៗ សម្រាប់ឯកសារ ការអនុញ្ញាត ដំណើរការ បណ្តាញ និងអត្ថបទ។",
  },
  "country-dialing-codes": {
    en: "Look up international country calling codes and example phone formats for 80 countries.",
    km: "ស្វែងរកលេខកូដទូរស័ព្ទអន្តរជាតិ និងទម្រង់លេខទូរស័ព្ទឧទាហរណ៍សម្រាប់ ៨០ ប្រទេស។",
  },
  "currency-codes": {
    en: "Browse a reference table of ISO 4217 currency codes, numbers, names, and symbols.",
    km: "រកមើលតារាងយោង ISO 4217 នៃលេខកូដរូបិយប័ណ្ណ លេខ ឈ្មោះ និងនិមិត្តសញ្ញា។",
  },
  "food-calorie-reference": {
    en: "Check approximate calorie values for common foods and Cambodian dishes (reference values, verify with labels).",
    km: "ពិនិត្យតម្លៃកាឡូរីប្រហាក់ប្រហែលសម្រាប់អាហារទូទៅ និងម្ហូបខ្មែរ (តម្លៃយោង សូមផ្ទៀងផ្ទាត់ជាមួយស្លាកផលិតផល)។",
  },
  "recipe-resizer": {
    en: "Scale any recipe to a different number of servings and copy the adjusted ingredient list.",
    km: "កែទំហំរូបមន្តណាមួយទៅចំនួនមនុស្សផ្សេង ហើយចម្លងបញ្ជីគ្រឿងផ្សំដែលបានកែ។",
  },
  "coffee-ratio": {
    en: "Find the right coffee-to-water ratio for pour-over, French press, espresso, and more.",
    km: "រកសមាមាត្រកាហ្វេទឹកត្រឹមត្រូវសម្រាប់ pour-over, French press, espresso និងច្រើនទៀត។",
  },
  "image-collage": {
    en: "Combine several photos into a grid collage with adjustable spacing and export it as PNG.",
    km: "ផ្សំរូបថតជាច្រើនទៅជា collage ជាក្រឡាចត្រង្គ ជាមួយគម្លាតអាចកែបាន ហើយនាំចេញជា PNG។",
  },
  "image-vectorizer": {
    en: "Trace a photo or drawing into a simplified SVG outline right in your browser.",
    km: "តាមដានរូបថត ឬគំនូរទៅជា SVG គ្រោងសាមញ្ញ ដោយផ្ទាល់ក្នុងកម្មវិធីរុករករបស់អ្នក។",
  },
  "placeholder-image": {
    en: "Create custom SVG placeholder images with your own size, text, and colors.",
    km: "បង្កើតរូបភាព placeholder SVG ផ្ទាល់ខ្លួន ជាមួយទំហំ អត្ថបទ និងពណ៌របស់អ្នក។",
  },
  "gif-splitter": {
    en: "Split a GIF into its frames, remove frames, and change playback speed, then re-encode it.",
    km: "បំបែក GIF ជាស៊ុម ដកស៊ុមចេញ ប្តូរល្បឿនលេង រួចអ៊ិនកូដវិញ។",
  },
  "barcode-reader": {
    en: "Decode EAN-13, UPC-A, and EAN-8 barcodes from an image with the built-in decoder or the native API.",
    km: "អានលេខកូដ EAN-13, UPC-A និង EAN-8 ពីរូបភាព ជាមួយ decoder ភ្ជាប់មក ឬ API ដើម។",
  },
  "image-histogram": {
    en: "Analyze the red, green, blue, and luminance distribution of a photo with a histogram.",
    km: "វិភាគការចែកចាយក្រហម បៃតង ខៀវ និងពន្លឺរបស់រូបថត ជាមួយអ៊ីស្តូក្រាម។",
  },
  "pixel-art": {
    en: "Turn an image into pixel art with color quantization, or draw on a blank pixel grid.",
    km: "បំលែងរូបភាពទៅជាសិល្បៈ pixel ជាមួយការកាត់បន្ថយពណ៌ ឬគូរលើក្រឡាចត្រង្គ pixel ទទេ។",
  },
  "audio-merger": {
    en: "Combine multiple audio files into one WAV, or convert a single file to WAV, entirely in your browser.",
    km: "បញ្ចូលឯកសារសំឡេងច្រើនទៅជា WAV មួយ ឬបម្លែងឯកសារតែមួយទៅជា WAV ទាំងស្រុងក្នុងកម្មវិធីរុករក។",
  },
  "tempo-changer": {
    en: "Play audio at a different tempo and pitch with speed and detune controls.",
    km: "ចាក់សំឡេងតាមចង្វាក់ និងកម្រិតផ្សេង ជាមួយការគ្រប់គ្រងល្បឿន និង detune។",
  },
  "noise-generator": {
    en: "Generate white, pink, or brown noise for sleep or focus and download it as WAV.",
    km: "បង្កើតសំឡេង white, pink ឬ brown noise សម្រាប់គេង ឬផ្តោតអារម្មណ៍ ហើយទាញយកជា WAV។",
  },
  "virtual-piano": {
    en: "Play a two-octave virtual piano with your mouse or keyboard, and hear common chords.",
    km: "លេងព្យាណូនិម្មិតពីរ octave ដោយកណ្តុរ ឬក្តារចុច ហើយស្តាប់ chord ទូទៅ។",
  },
  "video-compressor": {
    en: "Re-encode a video at a lower resolution and bitrate in your browser and download it as WebM.",
    km: "អ៊ិនកូដវីដេអូវិញនៅកម្រិតភាពច្បាស់ និង bitrate ទាបក្នុងកម្មវិធីរុករក ហើយទាញយកជា WebM។",
  },
  "subtitle-editor": {
    en: "Edit SRT and VTT subtitles: fix timings and text, shift by an offset, and export either format.",
    km: "កែសម្រួលអក្សររត់ SRT និង VTT៖ កែពេលវេលា និងអត្ថបទ ប្តូរដោយ offset ហើយនាំចេញទម្រង់ណាមួយ។",
  },
  "period-tracker": {
    en: "Track your cycle and estimate future periods, ovulation, and the fertile window (estimates, not medical advice).",
    km: "តាមដានវដ្តរបស់អ្នក និងប៉ាន់ស្មានរដូវបន្ទាប់ ថ្ងៃបញ្ចេញពង និងរយៈពេលមានកូន (ការប៉ាន់ស្មាន មិនមែនជាដំបូន្មានវេជ្ជសាស្ត្រ)។",
  },
  "fasting-timer": {
    en: "Run an intermittent-fasting countdown with presets like 16:8 and 18:6, with a saved history.",
    km: "ដំណើរការកម្មវិធីរាប់ម៉ោងតមអាហារ ជាមួយ presets ដូចជា 16:8 និង 18:6 ជាមួយប្រវត្តិរក្សាទុក។",
  },
  "sudoku": {
    en: "Play generated Sudoku puzzles with three difficulties, hints, notes, and a solver.",
    km: "លេងល្បែងស៊ូដូគូដែលបង្កើតដោយស្វ័យប្រវត្តិ កម្រិត ៣ ជាមួយជំនួយ កំណត់ត្រា និងអ្នកដោះស្រាយ។",
  },
  "trivia-quiz": {
    en: "Test your general knowledge with 50 curated multiple-choice questions, including Cambodia culture.",
    km: "សាកល្បងចំណេះទូទៅរបស់អ្នក ជាមួយសំណួរជ្រើសរើស ៥០ ដែលបានជ្រើសរើស រួមទាំងវប្បធម៌កម្ពុជា។",
  },
  "bingo-generator": {
    en: "Generate classic 1–75 Bingo cards with a free center and print a sheet of cards.",
    km: "បង្កើតកាតប៊ីងហ្គូ 1–75 បុរាណ ជាមួយកណ្តាលទំនេរ ហើយបោះពុម្ពសន្លឹកកាត។",
  },
  "cambodia-geography-quiz": {
    en: "Quiz yourself on Cambodian provinces, capitals, and famous landmarks with explanations.",
    km: "សាកល្បងចំណេះដឹងអំពីខេត្ត រាជធានី និងទីតាំងល្បីរបស់កម្ពុជា ជាមួយការពន្យល់។",
  },
  "stereo-channel-test": {
    en: "Check left/right speaker balance with a 440 Hz tone or noise from the left, right, both, or a sweeping channel.",
    km: "ពិនិត្យតុល្យភាពសំឡេងឆ្វេង/ស្តាំ ជាមួយសំឡេង 440 Hz ឬសម្លេងរំខាន ចេញពីឆ្វេង ស្តាំ ទាំងពីរ ឬរំកិលឆ្លាស់។",
  },
  "css-animation-generator": {
    en: "Build a CSS keyframe animation visually — property, easing, duration, iteration — and copy the code.",
    km: "បង្កើត CSS animation បែប keyframes ដោយមើលឃើញ — លក្ខណៈសម្បត្តិ easing រយៈពេល ចំនួនវគ្គ — រួចចម្លងកូដ។",
  },
  "keyboard-event-viewer": {
    en: "Press any key and read its key, code, keyCode, modifiers, and location — handy for shortcuts and Khmer keyboards.",
    km: "ចុចគ្រាប់ចុចណាមួយ ហើយអាន key, code, keyCode, គ្រាប់ចុចរួម និងទីតាំង — ងាយស្រួលសម្រាប់ផ្លូវកាត់ និងក្ដារចុចខ្មែរ។",
  },
  "sample-size-calculator": {
    en: "Work out how many people to survey using Cochran's formula with an optional finite-population correction.",
    km: "គណនាចំនួនមនុស្សដែលត្រូវស្ទង់មតិ ដោយរូបមន្ត Cochran ជាមួយការកែតម្រូវចំនួនប្រជាជន (ជម្រើស)។",
  },
  "margin-markup-calculator": {
    en: "Convert between cost, price, margin %, and markup %, and price from a target margin.",
    km: "បម្លែងរវាងតម្លៃធ្វើ តម្លៃលក់ កំរិតចំណេញ % និង markup % ព្រមទាំងកំណត់តម្លៃលក់ពីកំរិតចំណេញគោលដៅ។",
  },
  "device-info": {
    en: "See what this browser and device expose: screen, CPU, memory, network, battery, timezone, and storage.",
    km: "មើលអ្វីដែលកម្មវិធីរុករក និងឧបករណ៍បង្ហាញ៖ អេក្រង់ CPU អង្គចងចាំ បណ្តាញ ថ្ម តំបន់ពេលវេលា និងកន្លែងផ្ទុក។",
  },
  "download-time-calculator": {
    en: "Estimate how long a download takes at your link speed, distinguishing MB, MiB, Mbit/s, and MB/s.",
    km: "ប៉ាន់ស្មានពេលទាញយកឯកសារតាមល្បឿនបណ្តាញ ដោយបែងចែក MB, MiB, Mbit/s និង MB/s។",
  },
  "ipv6-subnet-calculator": {
    en: "Expand or compress an IPv6 address, identify its scope, and compute the exact subnet first/last address and size.",
    km: "ពង្រីក ឬបង្រួមអាសយដ្ឋាន IPv6 កំណត់ប្រភេទរបស់វា និងគណនាអាសយដ្ឋានដើម/ចុង និងទំហំ subnet ពិតប្រាកដ។",
  },
  "depreciation-calculator": {
    en: "Build a year-by-year depreciation schedule: straight-line, declining balance, double declining, or sum-of-years digits.",
    km: "បង្កើតតារាងការធ្លាក់តម្លៃសម្បត្តិរយៈពេលឆ្នាំម្ដងៗ៖ ត្រង់ៗ តុល្យភាពធ្លាក់ចុះ ធ្លាក់ចុះពីរដង ឬផលបូកលេខឆ្នាំ។",
  },
  "meeting-cost-calculator": {
    en: "See what a meeting really costs from attendees × average hourly rate × time, with a live ticking mode.",
    km: "មើលចំណាយពិតរបស់ការប្រជុំ ពីអ្នកចូលរួម × អត្រាម៉ោងមធ្យម × ពេលវេលា ជាមួយរបៀបមើលផ្ទាល់។",
  },
  "npv-irr-calculator": {
    en: "Analyze cash flows with net present value, internal rate of return, and simple payback from a pasted list.",
    km: "វិភាគចរន្តសាច់ប្រាក់៖ តម្លៃបច្ចុប្បន្នសុទ្ធ (NPV) អត្រាត្រឡប់មូលធនផ្ទៃក្នុង (IRR) និងរយៈពេលសងសរុប ពីបញ្ជីចរន្តសាច់ប្រាក់។",
  },
  "volumetric-weight-calculator": {
    en: "Calculate chargeable shipping weight as the greater of actual and volumetric weight (L×W×H ÷ divisor).",
    km: "គណនាទម្ងន់គិតថ្លៃសម្រាប់ការដឹកជញ្ជូន៖ យកទម្ងន់ធំជាងគេ រវាងទម្ងន់ពិត និងទម្ងន់តាមទំហំ (បណ្តោយ×ទទឹង×កម្ពស់ ÷ កត្តា)។",
  },
  "dilution-calculator": {
    en: "Solve C₁V₁ = C₂V₂ for any missing value and compute molarity from mass, molar mass, and volume.",
    km: "ដោះស្រាយ C₁V₁ = C₂V₂ សម្រាប់តួដែលបាត់ និងគណនា molarity ពីម៉ាស ម៉ាសម៉ូលារ និងកម្រិតទឹក។",
  },
  "dna-translator": {
    en: "Clean a DNA/RNA sequence, transcribe to mRNA, get the reverse complement, GC content, and all six reading frames.",
    km: "សម្អាតលំដាប់ DNA/RNA បម្លែងទៅ mRNA គណនា reverse complement ខ្លឹមសារ GC និងបកប្រែស៊ុមអានទាំង ៦។",
  },
  "half-life-calculator": {
    en: "Compute the amount left after a given time, the decay constant λ, and the mean lifetime from a half-life.",
    km: "គណនាបរិមាណសល់ក្រោយពេលកំណត់ ស្ថិរភាពថេរខ្ទេច (λ) និងអាយុកាលមធ្យម ពីរយៈពេលពាក់កណ្តាល។",
  },
  "khmer-musical-instruments": {
    en: "Browse a curated reference of traditional Khmer musical instruments with Khmer and English names and descriptions.",
    km: "រកមើលឯកសារយោងឧបករណ៍ភ្លេងប្រពៃណីខ្មែរ ជាមួយឈ្មោះ និងការពណ៌នាជាភាសាខ្មែរ និងអង់គ្លេស។",
  },
  "khmer-dances-festivals": {
    en: "Discover well-known Khmer classical and folk dances and festivals with timings and descriptions.",
    km: "ស្វែងយល់អំពីរបាំបុរាណ និងប្រពៃណី និងពិធីបុណ្យខ្មែរល្បីៗ ជាមួយពេលវេលា និងការពណ៌នា។",
  },
  "environment-glossary": {
    en: "Look up Khmer-English environment and natural resources terms (impact assessment, biodiversity, waste, pollution, forests, climate change) with Khmer definitions from the Ministry of Environment's Lexicon of the Code of Environment and Natural Resources. For practical reference, not a legal text.",
    km: "ស្វែងរកពាក្យខ្មែរ-អង់គ្លេសផ្នែកបរិស្ថាន និងធនធានធម្មជាតិ (ការវាយតម្លៃហេតុប៉ះពាល់ ជីវៈចម្រុះ សំណល់ ការបំពុល ព្រៃឈើ ការប្រែប្រួលអាកាសធាតុ) ជាមួយនិយមន័យខ្មែរពីវចនានុក្រមនៃក្រមបរិស្ថាន និងធនធានធម្មជាតិរបស់ក្រសួងបរិស្ថាន។ សម្រាប់ជាឯកសារយោង មិនមែនជាអត្ថបទច្បាប់ទេ។",
  },
  "french-loanwords-glossary": {
    en: "Browse over 1,600 Khmer words borrowed from French, from កាហ្វេ (café) to ប៉ូលិស (police), with the French original, romanized pronunciation, English meaning and example sentences, in 24 themes. Each word shows the source tag the list gives it; the tags have not been checked against the cited dictionaries.",
    km: "រកមើលពាក្យខ្មែរជាង ១៦០០ ដែលខ្ចីពីភាសាបារាំង ចាប់ពី កាហ្វេ (café) ដល់ ប៉ូលិស (police) ជាមួយពាក្យបារាំងដើម ការបញ្ចេញសំឡេងជាអក្សរឡាតាំង អត្ថន័យជាភាសាអង់គ្លេស និងប្រយោគឧទាហរណ៍ ចែកជា ២៤ ប្រធានបទ។ ពាក្យនីមួយៗបង្ហាញស្លាកប្រភពតាមបញ្ជី ដែលមិនទាន់បានផ្ទៀងផ្ទាត់ជាមួយវចនានុក្រមដែលបានយោងទេ។",
  },
  "climate-change-lexicon": {
    en: "Look up Khmer-English climate change terms (adaptation, mitigation, carbon markets, Kyoto Protocol, IPCC and more) with Khmer definitions from the Lexicon of Climate Change published by Cambodia's Ministry of Environment, NCSD and the National Council of Khmer Language (2017). Part of the book has been added so far.",
    km: "ស្វែងរកបច្ចេកសព្ទការប្រែប្រួលអាកាសធាតុខ្មែរ-អង់គ្លេស (បន្ស៊ាំ ការកាត់បន្ថយ ទីផ្សារកាបូន ពិធីសារក្យូតូ IPCC និងច្រើនទៀត) ជាមួយនិយមន័យខ្មែរ ពីសទ្ទានុក្រមការប្រែប្រួលអាកាសធាតុរបស់ក្រសួងបរិស្ថាន ក្រុមប្រឹក្សាជាតិអភិវឌ្ឍន៍ដោយចីរភាព និងក្រុមប្រឹក្សាជាតិភាសាខ្មែរ (២០១៧)។ ទើបបញ្ចូលផ្នែកខ្លះនៃសៀវភៅប៉ុណ្ណោះ។",
  },
  "glossaries": {
    en: "Search all of 123 Toolbox's technical glossaries at once — MOWRAM water resources, MPWT public works, Ministry of Environment, the Lexicon of Climate Change and French loanwords — and see side by side how each source renders the same term in Khmer, with definitions, a citation and a printable term page.",
    km: "ស្វែងរកវចនានុក្រមបច្ចេកទេសទាំងអស់របស់ 123 Toolbox ក្នុងពេលតែមួយ — ធនធានទឹក (MOWRAM) សាធារណការ (MPWT) ក្រសួងបរិស្ថាន សទ្ទានុក្រមការប្រែប្រួលអាកាសធាតុ និងពាក្យកម្ចីបារាំង — ហើយមើលពីរបៀបដែលប្រភពនីមួយៗប្រើពាក្យខ្មែរសម្រាប់ពាក្យតែមួយ ជាមួយនិយមន័យ ការដកស្រង់ និងទំព័រពាក្យដែលអាចបោះពុម្ពបាន។",
  },
  "khmer-dish-glossary": {
    en: "Look up well-known Khmer dishes by Khmer or English name with short descriptions.",
    km: "ស្វែងរកម្ហូបខ្មែរល្បីៗ តាមឈ្មោះខ្មែរ ឬអង់គ្លេស ជាមួយការពណ៌នាខ្លីៗ។",
  },
  "construction-water-glossary": {
    en: "Look up Khmer-English terms for construction contracts, procurement and BOQ, irrigation works, road building, safeguards, and public works (roads, traffic, bridges, pavement), plus water resources, hydrology and meteorology terms from the MOWRAM Technical Lexicon (2026), with English and Khmer definitions for the public works set. For practical reference, not an official or legal translation.",
    km: "ស្វែងរកពាក្យខ្មែរ-អង់គ្លេសសម្រាប់កិច្ចសន្យាសំណង់ លទ្ធកម្ម និង BOQ ការងារប្រព័ន្ធទឹក ការសាងសង់ផ្លូវ ការការពារបរិស្ថាន និងសង្គម និងសាធារណការ ព្រមទាំងពាក្យធនធានទឹក ជលសាស្ត្រ និងឧតុនិយមពីវចនានុក្រមបច្ចេកទេសរបស់ក្រសួងធនធានទឹក និងឧតុនិយម (២០២៦) (ផ្លូវ ចរាចរណ៍ ស្ពាន ស្រទាប់ផ្លូវ) ជាមួយនិយមន័យជាភាសាខ្មែរ និងអង់គ្លេសសម្រាប់ក្រុមសាធារណការ។ សម្រាប់យោងជាក់ស្តែង មិនមែនជាការបកប្រែផ្លូវការ ឬផ្លូវច្បាប់ទេ។",
  },
  "khmer-birthday-personality": {
    en: "Find the traditional Khmer personality traits and color for the weekday you were born on (for fun, not scientific).",
    km: "ស្វែងរកលក្ខណៈបុគ្គលតាមប្រពៃណីខ្មែរ និងពណ៌សម្រាប់ថ្ងៃសប្តាហ៍ដែលអ្នកកើត (សម្រាប់កំសាន្ត មិនមែនវិទ្យាសាស្ត្រ)។",
  },
  "khmer-lunar-calendar": {
    en: "View a month grid with the Khmer lunar day for every date, including waxing/waning and the lunar month.",
    km: "មើលប្រតិទិនខែ ជាមួយថ្ងៃចន្ទគតិខ្មែរសម្រាប់រាល់កាលបរិច្ឆេទ រាប់ទាំងកើត/រោច និងខែចន្ទគតិ។",
  },
  "khmer-new-year-countdown": {
    en: "Live countdown to the next Khmer New Year (Moha Songkran, around mid-April) with the zodiac animal.",
    km: "រាប់ថយក្រោយផ្ទាល់ទៅចូលឆ្នាំខ្មែរបន្ទាប់ (មហាសង្រ្កាន្ត ប្រហែលពាក់កណ្តាលខែមេសា) ជាមួយឆ្នាំសត្វ។",
  },
  "semver-calculator": {
    en: "Validate, compare, and increment semantic versions (semver.org 2.0.0) with suggested next releases.",
    km: "ផ្ទៀងផ្ទាត់ ប្រៀបធៀប និងបន្ថែមលេខកំណែ semantic version (semver.org 2.0.0) ជាមួយការស្នើកំណែបន្ទាប់។",
  },
  "env-validator": {
    en: "Validate .env files line by line: syntax, duplicates, quoting, and empty or invalid keys.",
    km: "ផ្ទៀងផ្ទាត់ឯកសារ .env បន្ទាត់ម្តងៗ៖ វេយ្យាករណ៍ ការស្ទួន ការដាក់សញ្ញាសម្រង់ និងគ្រាប់ចុចទទេ ឬមិនត្រឹមត្រូវ។",
  },
  "jsonpath-tester": {
    en: "Evaluate JSONPath expressions against your JSON and see the matched results with counts.",
    km: "វាយតម្លៃ JSONPath expressions ទល់នឹង JSON របស់អ្នក ហើយមើលលទ្ធផលដែលត្រូវ ជាមួយចំនួន។",
  },
  "pwa-manifest-generator": {
    en: "Build a valid manifest.json for your progressive web app with icons, colors, and display settings.",
    km: "បង្កើត manifest.json ត្រឹមត្រូវសម្រាប់កម្មវិធី PWA របស់អ្នក ជាមួយរូបតំណាង ពណ៌ និងការកំណត់បង្ហាញ។",
  },
  "conventional-commit-generator": {
    en: "Write conventional commit messages with type, scope, breaking changes, body, and footer.",
    km: "សរសេរសារប្រគល់ conventional commit ជាមួយប្រភេទ scope ការផ្លាស់ប្តូរបំបែក body និង footer។",
  },
  "cookie-parser": {
    en: "Parse Cookie and Set-Cookie headers into readable tables and build Cookie headers, per RFC 6265.",
    km: "វិភាគបឋមកថា Cookie និង Set-Cookie ទៅជាតារាងងាយអាន និងបង្កើតបឋមកថា Cookie តាម RFC 6265។",
  },
  "avatar-identicon-generator": {
    en: "Generate initials avatars and deterministic identicons as SVG or PNG for profiles and apps.",
    km: "បង្កើត avatar អក្សរផ្តើម និង identicon ថេរជា SVG ឬ PNG សម្រាប់ប្រវត្តិរូប និងកម្មវិធី។",
  },
  "loading-spinner-generator": {
    en: "Pick a spinner style, colors, and speed and copy the CSS or SVG loader for your site.",
    km: "ជ្រើសរើសរចនាប័ទ្ម spinner ពណ៌ និងល្បឿន រួចចម្លង CSS ឬ SVG loader សម្រាប់គេហទំព័ររបស់អ្នក។",
  },
  "skeleton-loader-generator": {
    en: "Compose a skeleton loading screen from lines, avatars, and blocks and copy the shimmer CSS.",
    km: "រៀបចំអេក្រង់ skeleton loading ពីបន្ទាត់ avatar និងប្លុក រួចចម្លង CSS shimmer។",
  },
  "css-transform-generator": {
    en: "Build CSS transforms with translate, rotate, scale, skew, and perspective and copy the code.",
    km: "បង្កើត CSS transforms ជាមួយ translate, rotate, scale, skew និង perspective រួចចម្លងកូដ។",
  },
  "image-compare-slider": {
    en: "Drag a divider to compare two images side by side, perfect for before/after shots.",
    km: "អូសបន្ទាត់បំបែក ដើម្បីប្រៀបធៀបរូបភាពពីរ ល្អសម្រាប់រូបមុន/ក្រោយ។",
  },
  "webcam-photo-booth": {
    en: "Take webcam photos with mirror and filter options and download them as PNG.",
    km: "ថតរូបតាមកាមេរ៉ាជាមួយជម្រើសកញ្ចក់ឆ្លុះ និងតម្រង រួចទាញយកជា PNG។",
  },
  "duplicate-image-checker": {
    en: "Upload images and find visually similar or duplicate ones using perceptual hashes.",
    km: "ផ្ទុករូបភាព ហើយរករូបស្រដៀងគ្នា ឬស្ទួន ដោយប្រើ perceptual hash។",
  },
  "beat-maker": {
    en: "Program a 16-step drum beat with kick, snare, hi-hat, clap, and bass and play it live.",
    km: "រៀបចំចង្វាក់ស្គរ ១៦ ជំហាន ជាមួយ kick, snare, hi-hat, clap និង bass ហើយលេងផ្ទាល់។",
  },
  "instrument-tuner": {
    en: "Tune your instrument with your microphone: detect the pitch and see the nearest note and cents.",
    km: "លៃសំឡេងឧបករណ៍របស់អ្នកជាមួយមីក្រូហ្វូន៖ រកប្រេកង់ ហើយមើលសម្លេងជិតបំផុត និង cents។",
  },
  "sound-effect-generator": {
    en: "Generate sweep, siren, chirp, laser, ring, and alarm sounds and download them as WAV.",
    km: "បង្កើតសំឡេង sweep, siren, chirp, laser, ring និង alarm ហើយទាញយកជា WAV។",
  },
  "video-speed-changer": {
    en: "Re-encode a video at 0.25x–4x speed in your browser and download the WebM.",
    km: "អ៊ិនកូដវីដេអូវិញក្នុងល្បឿន ០.២៥x–៤x ក្នុងកម្មវិធីរុករក ហើយទាញយកជា WebM។",
  },
  "video-green-screen": {
    en: "Remove a green screen from a video and compose it over a background, then export WebM.",
    km: "ដកផ្ទៃបៃតងចេញពីវីដេអូ ហើយផ្សំលើផ្ទៃខាងក្រោយ រួចនាំចេញជា WebM។",
  },
  "video-watermark": {
    en: "Add a text watermark to a video with position, opacity, and color, then export WebM.",
    km: "ដាក់សញ្ញាទឹកអត្ថបទលើវីដេអូ ជាមួយទីតាំង ភាពថ្លា និងពណ៌ រួចនាំចេញជា WebM។",
  },
  "sig-figs-calculator": {
    en: "Count significant figures, round to a chosen precision, and see each digit explained.",
    km: "រាប់ខ្ទង់សំខាន់ បង្គត់ទៅភាពជាក់លាក់ដែលជ្រើស ហើយមើលការពន្យល់រាល់ខ្ទង់។",
  },
  "modular-arithmetic": {
    en: "Add, subtract, multiply, and exponentiate modulo m, find inverses, and solve congruences step by step.",
    km: "បូក ដក គុណ និងស្វ័យគុណម៉ូឌុល m រក inverse និងដោះស្រាយ congruence មួយជំហានម្តង។",
  },
  "quartile-outlier-analyzer": {
    en: "Compute quartiles and IQR, and flag outliers in your data with Tukey's fence rule.",
    km: "គណនា quartile និង IQR ហើយសម្គាល់ outlier ក្នុងទិន្នន័យរបស់អ្នក តាមវិធាន Tukey fence។",
  },
  "break-even-calculator": {
    en: "Find the break-even units and revenue from fixed costs, variable cost, and price.",
    km: "រកចំនួនឯកតា និងចំណូលចំណុចដាច់ ពីតម្លៃថេរ តម្លៃប្រែប្រួល និងតម្លៃលក់។",
  },
  "cooking-converter": {
    en: "Convert cooking measures between cups, spoons, ounces, and grams for common ingredients.",
    km: "បម្លែងឯកតាចម្អិនអាហារ រវាងពែង ស្លាបព្រា អោនស៍ និងក្រាម សម្រាប់គ្រឿងផ្សំទូទៅ។",
  },
  "calories-burned": {
    en: "Estimate calories burned by activity, weight, and duration using a MET reference table.",
    km: "ប៉ាន់ស្មានកាឡូរីដុតតាមសកម្មភាព ទម្ងន់ និងរយៈពេល ដោយប្រើតារាង MET យោង។",
  },
  "blood-pressure-log": {
    en: "Log your blood pressure readings with summaries and general category references (not medical advice).",
    km: "កត់ត្រាសម្ពាធឈាមរបស់អ្នក ជាមួយសេចក្តីសង្ខេប និងការប្រៀបធៀបទូទៅ (មិនមែនជាដំបូន្មានវេជ្ជសាស្ត្រ)។",
  },
  "hiit-timer": {
    en: "Run HIIT intervals with work/rest presets like Tabata and a phase-change beep.",
    km: "ដំណើរការ HIIT interval ជាមួយ presets ដូចជា Tabata និងសំឡេងរោទិ៍ពេលប្តូរដំណាក់កាល។",
  },
  "minesweeper": {
    en: "Play classic Minesweeper with beginner, intermediate, and expert boards.",
    km: "លេងល្បែង Minesweeper បុរាណ ជាមួយក្តារកម្រិតដំបូង មធ្យម និងជំនាញ។",
  },
  "game-2048": {
    en: "Play 2048: slide tiles to merge them into 2048, with keyboard and touch controls.",
    km: "លេង ២០៤៨៖ រំកិលក្បឿងដើម្បីផ្សំឲ្យបាន ២០៤៨ ជាមួយការគ្រប់គ្រងក្តារចុច និងប៉ះ។",
  },
  "snake": {
    en: "Play the classic Snake arcade game with growing length and increasing speed.",
    km: "លេងល្បែងពស់បុរាណ ដែលពស់កាន់តែវែង និងលឿនជាងមុន។",
  },
  "connect-four": {
    en: "Play Connect Four against a friend or a simple AI on a 7×6 board.",
    km: "លេងល្បែងភ្ជាប់បួន ជាមួយមិត្ត ឬ AI សាមញ្ញ លើក្តារ ៧×៦។",
  },
  "mad-libs": {
    en: "Fill in words to build a funny story with Mad Libs templates in English and Khmer.",
    km: "បំពេញពាក្យដើម្បីបង្កើតរឿងកំប្លែង ជាមួយគំរូ Mad Libs ជាភាសាអង់គ្លេស និងខ្មែរ។",
  },
  "solstice-calculator": {
    en: "Estimate the equinox and solstice dates for any year with day-length comparisons.",
    km: "ប៉ាន់ស្មានកាលបរិច្ឆេទ equinox និង solstice សម្រាប់ឆ្នាំណាមួយ ជាមួយការប្រៀបធៀបប្រវែងថ្ងៃ។",
  },
  "serial-date-converter": {
    en: "Convert dates to and from Excel serial numbers and Julian Day numbers, including MJD.",
    km: "បម្លែងកាលបរិច្ឆេទ ទៅ និងពីលេខស៊េរី Excel និងលេខ Julian Day រួមទាំង MJD។",
  },
  "ouk-chatrang": {
    en: "Play Ouk Chatrang (Cambodian Chess) against an AI opponent or a friend, with a 3D board, full Cambodian rules, and Khmer piece labels.",
    km: "លេងអុកចត្រង្គទល់នឹងកុំព្យូទ័រ ឬមិត្ត ជាមួយក្តារ 3D ក្បួនខ្មែរពេញលេញ និងឈ្មោះកូនជាភាសាខ្មែរ។",
  },
  "khmer-font-studio": {
    en: "Fix Khmer fonts across one or many bilingual .docx files in seconds — every Khmer text run is switched to your chosen font while English, digits, and all other formatting stay untouched. Runs entirely in your browser.",
    km: "ជួសជុលពុម្ពអក្សរខ្មែរក្នុងឯកសារ .docx ជាច្រើន​ក្នុងរយៈពេលប៉ុន្មានវិនាទី — run អក្សរខ្មែរទាំងអស់ត្រូវបានផ្លាស់ប្តូរពុម្ព ខណៈអក្សរ​អង់គ្លេស លេខ និង​ទ្រង់ទ្រាយ​ផ្សេង​ទៀត​ត្រូវ​បាន​រក្សា​ទុក​ដូចដើម​ — ដំណើរការ​ទាំង​ស្រុង​ក្នុង​កម្មវិធី​រុករក​របស់​អ្នក​។",
  },
};

export function toolDescription(tool: ToolDef) {
  const blurb = TOOL_BLURBS[tool.id];
  if (blurb) return `${blurb.en} ${blurb.km}`;

  const category = CATEGORY_META[tool.category];
  const khmerTitle = tool.khmerTitle ?? tool.title;
  return `Free ${tool.title} ${category.label.toLowerCase()} tool. ${khmerTitle} គឺជាឧបករណ៍${category.khmer}ឥតគិតថ្លៃសម្រាប់ប្រើក្នុងកម្មវិធីរុករករបស់អ្នក។`;
}

export function toolJsonLd(tool: ToolDef) {
  const category = CATEGORY_META[tool.category];
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.title,
    alternateName: tool.khmerTitle,
    description: toolDescription(tool),
    url: toolUrl(tool.id),
    applicationCategory: "UtilitiesApplication",
    applicationSubCategory: category.label,
    operatingSystem: "Web",
    browserRequirements: "Requires a modern web browser",
    inLanguage: ["en", "km"],
    isAccessibleForFree: true,
    featureList: tool.keywords.slice(0, 10),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

/** Truthful per-tool FAQ (free, browser-only, bilingual UI). */
export function toolFaqLd(tool: ToolDef) {
  const what = toolWhatItDoes(tool);
  const how = toolHowToUse(tool);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `What does ${tool.title} do?`,
        acceptedAnswer: { "@type": "Answer", text: what.en },
      },
      {
        "@type": "Question",
        name: `How do I use ${tool.title}?`,
        acceptedAnswer: { "@type": "Answer", text: how.en.join(" ") },
      },
      {
        "@type": "Question",
        name: `Is ${tool.title} free to use?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Yes. ${tool.title} on 123 Toolbox is free and runs directly in your browser — no account or payment required.`,
        },
      },
      {
        "@type": "Question",
        name: `Do I need to install anything to use ${tool.title}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "No installation is required. It runs in a modern web browser and processes your input locally on your device.",
        },
      },
      {
        "@type": "Question",
        name: `Is ${tool.title} available in Khmer?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. The 123 Toolbox interface supports English, Khmer, and a bilingual English–Khmer mode.",
        },
      },
    ],
  };
}

/** "What does this tool do?" — bilingual description. */
/** True when the tool has a hand-written "what it does" line (not the generic fallback). */
export function hasToolBlurb(id: string): boolean {
  return id in TOOL_BLURBS;
}

export function toolWhatItDoes(tool: ToolDef): { en: string; km: string } {
  const blurb = TOOL_BLURBS[tool.id];
  if (blurb) return { en: blurb.en, km: blurb.km };
  const category = CATEGORY_META[tool.category];
  const khmerTitle = tool.khmerTitle ?? tool.title;
  return {
    en: `${tool.title} is a free ${category.label.toLowerCase()} tool that runs directly in your browser.`,
    km: `${khmerTitle} គឺជាឧបករណ៍${category.khmer}ឥតគិតថ្លៃ ដែលដំណើរការដោយផ្ទាល់ក្នុងកម្មវិធីរុករករបស់អ្នក។`,
  };
}

/** "How do I use this tool?" — specific steps when known, otherwise generic. */
export function toolHowToUse(tool: ToolDef): { en: string[]; km: string[] } {
  const specific = HOWTO_TOOLS[tool.id];
  if (specific) {
    return {
      en: specific,
      km: specific,
    };
  }
  return {
    en: [
      "Open the tool.",
      "Enter or paste your input.",
      "View the result instantly.",
      "Copy or download the output if needed.",
    ],
    km: [
      "បើកឧបករណ៍។",
      "បញ្ចូល ឬបិទភ្ជាប់ទិន្នន័យរបស់អ្នក។",
      "មើលលទ្ធផលភ្លាមៗ។",
      "ចម្លង ឬទាញយកលទ្ធផលបើចាំបាច់។",
    ],
  };
}

/** Curated tools that get HowTo structured data (their steps are well-defined). */
const HOWTO_TOOLS: Record<string, string[]> = {
  "pdf-sign": ["Draw your signature on the pad, or switch to Type and enter your name", "Choose the PDF you want to sign", "Click the spot on the page where the signature belongs and set its width", "Download the signed PDF"],
  "pdf-text-extractor": ["Choose a PDF", "Read the extracted text, page by page, and toggle page-break markers if you want them", "Copy the text or download it as a .txt file"],
  "pdf-compare": ["Choose the original PDF as A and the revised one as B", "Read the summary: how many pages differ and how many lines were added or removed", "Scroll the page-by-page diff — green is added, red is removed — and tick “Show unchanged lines” for full context"],
  "pdf-crop": ["Choose a PDF", "Enter how much to trim from the top, right, bottom and left as a percentage", "Check the shaded preview of what gets cut, then download the cropped PDF"],
  "unit-price-comparator": ["Pick what you are comparing by — weight, volume, count or length", "Enter the price, size and unit for each option (add the pack count for multi-buys)", "Read the price per base unit; the cheapest is highlighted and the rest show how much more they cost"],
  "khqr-decoder": ["Paste the KHQR payload — the text a KHQR image scans to (starts with 0002…)", "Read the summary: merchant, Bakong account, amount, currency, and city", "Check the CRC verdict and the full labelled breakdown of every EMVCo data object"],
  "khmer-speech-time": ["Paste your Khmer script", "Pick a speaking pace or enter a custom syllables-per-minute rate and per-sentence pause", "Read the estimated read-aloud time, syllable count, and time at each pace"],
  "khmer-subtitle-chunker": ["Paste your Khmer script", "Set the maximum line width, speaking pace, gap, and minimum cue duration", "Review the timed cues and copy the SRT"],
  "khmer-glyph-picker": ["Search by romanisation, Unicode name, or U+ code (or browse the sections)", "Click a glyph to add it to the compose box, or double-click to copy just that one", "Copy the composed text"],
  "khmer-digit-reader": ["Enter a number, phone number, or code (Western or Khmer digits)", "Read it aloud digit by digit in Khmer, with an approximate romanisation"],
  "khmer-riel-cash-breakdown": ["Enter a riel amount", "Adjust the denomination list if needed", "Read the fewest-notes breakdown and any uncoverable remainder"],
  "khmer-search-normalizer": ["Paste Khmer words, one per line", "Choose whether to collapse spaces into one compact key", "Copy the base-consonant search keys for indexing"],
  "plus-code-converter": ["Enter a latitude and longitude and pick a code length to get the Plus Code", "Or paste a full Plus Code to get the center coordinate and cell bounds", "Open the location on plus.codes or Google Maps"],
  "point-in-polygon": ["Paste a polygon as GeoJSON or as lat,lng vertices (one per line)", "Enter one or more points as lat,lng with an optional label", "Read which points fall inside the boundary"],
  "khmer-sms-counter": ["Type or paste your message", "Read the detected encoding (Khmer forces UCS-2), character count, and grapheme clusters", "Check how many SMS segments it takes and how many characters remain"],
  "price-adjustment-calculator": ["Enter the fixed (non-adjustable) portion and each cost element's weighting", "Add the base and current index for every element", "Read the Pn factor and percentage change, and optionally the adjusted amount for a payment"],
  "advance-payment-recovery": ["Enter the contract price, advance percentage, and recovery start/finish thresholds", "Add the gross certified amount for each interim payment certificate", "Read the per-IPC recovery, advance outstanding, and net amount payable"],
  "bar-bending-schedule": ["Add a row per bar mark with its diameter, cut length, and quantity", "Read the total length and theoretical weight for each mark", "Check the per-diameter and grand-total weights, or copy the schedule"],
  "cambodia-working-days": ["Choose count-between or add-working-days mode", "Enter the date(s) or number of working days", "Read the result with weekends and Cambodian public holidays excluded"],
  "contract-time-progress-calculator": ["Enter the start (commencement) date, contract duration in days, and any approved extension of time", "Set the reporting cut-off date (or use Set cut-off to today) and pick the counting rule", "Read the expected completion date, time elapsed, and time remaining, and verify the day count month by month"],
  "administrative-hierarchy": ["Type a province, district, commune, or village name (English, Khmer, or code)", "Pick the matching result to fill the full address path", "Or browse level by level with the four dropdowns", "Copy the selected path and administrative codes"],
  "cambodia-place-finder": ["Type a place name — province, district, commune, or village — in English, Khmer, or code", "Read the instant answer card: its full location path and postal code", "For distance, pick a From and To province to see the approximate straight-line kilometres between them"],
  "khmer-sentence-analyzer": ["Type or paste a Khmer sentence (or tap an example)", "Read the colour-coded breakdown: each word is underlined and labelled with its part of speech", "Check the legend and counts for the parts of speech found, and copy the word-by-word tags"],
  "khmer-readability-analyzer": ["Paste a Khmer paragraph or longer text", "Read the difficulty band and the metrics — sentences, words, syllables, words per sentence, syllables per word, and lexical variety", "Copy the figures, or shorten sentences and simplify words to bring the difficulty down"],
  "khmer-summarizer": ["Paste a Khmer article or passage of at least two sentences", "Pick how short the summary should be — about a third, a half, or the top 3 sentences", "Read the extractive summary (real sentences kept in order) and copy it"],
  "khmer-keyword-extractor": ["Paste Khmer text", "Read the ranked keywords (single content words) and the top two-word phrases", "Copy the keyword list for tags, SEO, or indexing"],
  "khmer-concordance": ["Paste your Khmer text", "Type the word you want to study", "Read every occurrence lined up with the words around it, keyword highlighted in the middle"],
  "khmer-sentence-complexity": ["Paste your Khmer text", "Read the stats and the sentence-by-sentence list — green is short, amber medium, red long", "Rewrite or split the red sentences to make the text easier to read"],
  "khmer-invisible-cleaner": ["Paste text that might contain hidden characters", "Read the report of what was found (BOM, zero-width joiners, direction marks, non-breaking spaces)", "Toggle whether to also remove word-break spaces (ZWSP), then copy the cleaned text"],
  "currency-to-words": ["Type or paste the amount, e.g. 1,917,590.55", "Set the currency name, subunit, and style", "Pick the letter case and hyphen/space, then copy the words"],
  "khmer-spell-suggester": ["Type a Khmer word you're unsure about", "If it's in the dictionary you'll see a tick; otherwise read the closest words ranked by how few letters differ", "Click a suggestion to replace your input with it"],
  "khmer-word-pattern": ["Enter any combination of starts-with, contains, ends-with, and a syllable count", "Read the list of matching Khmer words", "Copy the list — useful for crosswords, poems, and word games"],
  "khmer-anagram-finder": ["Type or paste the Khmer letters you have", "Choose exact anagrams or any words made from those letters", "Read and copy the real dictionary words you can spell"],
  "khmer-minimal-pairs": ["Type one Khmer word", "Read the real words that differ from it by exactly one letter", "The changed letter is highlighted in each result"],
  "khmer-pii-redactor": ["Paste text containing personal details", "Toggle which categories to mask (phone, email, link, ID) and the mask style", "Copy the redacted text — nothing is uploaded"],
  "khmer-script-highlighter": ["Paste or type Khmer text", "See each part colour-coded: consonants, subscripts, vowels, diacritics, and digits", "Read the legend counts for a breakdown"],
  "khmer-math-worksheet": ["Pick the operation, number range, and how many problems", "Regenerate for a fresh set, or flip to the answer key", "Print or save as PDF"],
  "khmer-reverse-dictionary": ["Type a Khmer keyword describing the meaning you want", "Read the words whose definitions or examples mention it", "Pick the word that fits"],
  "khmer-word-of-the-day": ["See today's word and try to recall its meaning", "Reveal the definition, pronunciation, and example", "Shuffle to a new random word to keep studying"],
  "khmer-vocabulary-comparison": ["Paste one text in A and another in B", "See which words are shared, only in A, or only in B", "Read the overlap percentage; copy any column"],
  "khmer-text-spacer": ["Paste Khmer text that has no spaces", "Choose to separate by word or by syllable, and pick a separator", "Copy the spaced text"],
  "khmer-consonant-skeleton": ["Paste or type Khmer text", "Choose whether to keep independent vowels", "Copy the consonant-only skeleton"],
  "khmer-mojibake-fixer": ["Paste the garbled text (e.g. áž€áž¶ or %E1%9E%80)", "Leave the repairs you want switched on", "Copy the repaired Khmer text and read what was fixed"],
  "khmer-i18n-checker": ["Paste your English source JSON on the left", "Paste your Khmer JSON on the right", "Review the issues by type and copy the missing-keys JSON for your translator"],
  "khmer-safe-truncator": ["Paste Khmer text", "Choose the unit your system limits (characters, code points, UTF-16, or UTF-8 bytes) and the maximum", "Copy the safe result or the JavaScript snippet"],
  "khmer-regex-builder": ["Pick a pattern from the Khmer library or type your own", "Check the highlighted matches in the test text", "Choose your language and copy the code snippet"],
  "khmer-intl-playground": ["Choose km or km-KH, Khmer or Arabic digits, and the calendar", "Enter a number and a date", "Read each live output and copy the code beside it"],
  "khmer-test-strings": ["Filter by category", "Copy individual strings, or read their code points and lengths", "Export them all as JSON fixtures for your tests"],
  "khmer-cloze-generator": ["Paste a Khmer passage", "Choose every Nth word or a random share, and whether to skip grammar words", "Print the worksheet, then show the answers to mark it"],
  "khmer-word-search": ["Enter Khmer words (one per line) or draw random dictionary words", "Pick the grid size and whether to include diagonals", "Print the puzzle, then show answers for the key"],
  "khmer-acrostic-helper": ["Type a Khmer name or word", "Choose exact-cluster or same-first-letter suggestions", "Click a word for each line and copy your acrostic starters"],
  "khmer-keyboard-passphrase": ["Choose how many words and the separator", "Press Generate", "Remember the Khmer words and copy the Latin keystrokes as your password"],
  "khmer-vocab-quiz": ["Choose word → meaning or meaning → word", "Press Start and pick one of four answers", "See the correct answer, then go to the next question"],
  "khmer-word-chain": ["Choose the easier (same first letter) or harder (same syllable) rule", "Press Start; the computer plays the first word", "Type a word that starts where the last one ended — run the computer out of words to win"],
  "khmer-wordle": ["Pick a word length (2–4 syllables) and press Start", "Type a real Khmer word of that length and press Guess", "Use the colours to narrow it down within six tries"],
  "khmer-series-quiz": ["Press Start to see the 33 consonants in random order", "Choose 1st or 2nd series for each letter", "Read the name and IPA, then review the letters you missed at the end"],
  "khmer-number-quiz": ["Choose number → words or words → number, the range, and the word style", "Press Start and pick the matching answer", "Check the full reading, then continue"],
  "khmer-reading-speed": ["Use the sample passage or paste your own", "Press Start reading, read at your normal pace, then press Done", "Read your words and syllables per minute and compare with past attempts"],
  "khmer-guided-reader": ["Paste a passage or keep the sample", "Choose word or syllable steps, a speed, and a text size", "Press Start and read along with the highlight; pause or step as needed"],
  "khmer-gift-ledger": ["Optionally name the event", "Add each envelope: guest name, side, and the amount in USD and/or riel", "Review totals, search, and export a CSV or print the list"],
  "khmer-mixed-change": ["Enter the shop's exchange rate", "Enter the price and what the customer paid, in USD and/or riel", "Choose all-riel or dollars-plus-riel change and read the amount and notes to give"],
  "khmer-tontine-planner": ["List the members in payout order and set the contribution", "Choose fixed rotation or the bid model (and enter each round's bid)", "Read the round schedule and each member's paid, received, and net totals"],
  "khmer-crossword": ["Choose the Khmer lexicon or type your own word = clue lines", "Tap New layout until you like the grid, then fill one syllable per square", "Use Check answers or Show answers, and Print for class"],
  "khmer-word-ladder": ["Pick a word length and start a new puzzle", "Type a word that changes one syllable of the last word, using Hint if stuck", "Reach the target word, or switch to Solver to find the shortest ladder"],
  "khmer-leitner-flashcards": ["Optionally choose a first letter and how many new cards to add", "Start a session, read the word, then tap Show meaning", "Mark Knew it or Didn't know; come back when more cards are due"],
  "khmer-alphabet-order": ["Choose how many letters per round", "Tap the letters in dictionary order from ក to អ", "Finish without mistakes to set your best time"],
  "khmer-coeng-quiz": ["Choose subscript → consonant or consonant → subscript", "Pick the matching answer for each of the 12 questions", "Review the subscripts you missed at the end"],
  "khmer-syllable-builder": ["Pick a consonant, then optional subscripts, shifter, vowel and final sign", "Read the built syllable, its code points and approximate reading", "Copy it or add it to a word"],
  "khmer-keyboard-lessons": ["Choose a keyboard row and the normal or Shift layer", "Type the drill, following the highlighted key on the mini keyboard", "Check your characters per minute and accuracy, then try a new drill"],
  "khmer-number-bingo": ["Choose how many cards to show or print", "Press Call number for each ball; the number and its Khmer words appear", "Cards mark themselves and show BINGO when a line is complete"],
  "khmer-spelling-bee": ["Press New puzzle to get a hive of letters", "Tap letters and vowel signs (or type) to build a word that uses the centre letter, then Enter", "Find as many words as you can; Show answers reveals the rest"],
  "khmer-hangman": ["Press New word", "Tap consonants to guess; correct ones reveal their syllables", "Use Show clue for the dictionary definition before your seven lives run out"],
  "khmer-word-grid": ["Pick a time limit and press New grid", "Tap touching squares in order to spell a word, then Submit word", "When time runs out (or you press Finish), see every word in the grid"],
  "khmer-matching-pairs": ["Choose what to match and how many pairs", "Flip two cards at a time to find matching pairs", "Clear the board in as few moves as you can"],
  "khmer-clock-game": ["Choose the minute steps and whether answers use numerals or words", "Read the clock and the day part under it", "Pick the matching Khmer phrase for each of 10 clocks"],
  "khmer-cash-counter": ["Tap + or − (or type) the number of notes for each value", "Read the riel and dollar totals at the top", "Optionally type your exchange rate to see everything in riel, then copy the summary"],
  "khmer-math-drill": ["Choose an operation and the number range", "Answer each question on the Khmer number pad or keyboard", "Review your answers and try to beat your best perfect-round time"],
  "khmer-vowel-quiz": ["Press Start quiz", "Look at the syllable and its consonant series, then pick the reading", "Check the reading and IPA after each answer"],
  "khmer-spoonerisms": ["Browse the word list, search, or filter by category", "Open Quiz to guess the real meaning behind 10 spoonerisms", "Open Poster image, pick up to six entries, and download the PNG"],
  "mesh-gradient-generator": ["Press Randomize until you like a gradient", "Adjust the number of colour points", "Copy the CSS or download a PNG/SVG"],
  "svg-blob-generator": ["Randomize to get a new blob shape", "Tune the points, wobble, and colours", "Copy the SVG or download SVG/PNG"],
  "svg-wave-generator": ["Choose the number of layers and colours", "Shuffle for a new wave and set the height", "Copy the SVG or download SVG/PNG"],
  "low-poly-generator": ["Pick two gradient colours", "Set the triangle size and jitter, then shuffle", "Copy the SVG or download SVG/PNG"],
  "tessellation-generator": ["Choose a shape (triangles, scales, chevron…)", "Set the tile size and two colours", "Copy the seamless SVG or download SVG/PNG"],
  "obsidian-callout-builder": ["Pick a callout type and add a title and body", "Choose whether it folds", "Copy the Markdown into your Obsidian note"],
  "obsidian-canvas-generator": ["Type one card per line (or blank line between cards)", "Choose columns, colour, and whether to connect them", "Download the .canvas file and open it in Obsidian"],
  "obsidian-frontmatter-builder": ["Fill in title, tags, and other properties", "Add custom properties and pick each one's type", "Copy the --- frontmatter block to the top of your note"],
  "wikilink-converter": ["Paste Markdown or wikilink text", "Pick the conversion direction and options", "Copy the converted output"],
  "dataview-query-builder": ["Choose TABLE, LIST, or TASK and the source", "Add WHERE conditions, sorting, and a limit", "Copy the dataview code block into your note"],
  "khmer-sorter": ["Paste or type your Khmer text", "Choose to sort lines or words", "Copy the sorted output"],
  "khmer-text-stats": ["Paste or type your Khmer text", "Read the word, character, consonant, vowel, and digit counts"],
  "json-diff": ["Paste JSON document A", "Paste JSON document B", "Review the added, removed, and changed paths"],
  "excel-column-converter": ["Enter a column letter (e.g. AA) or number (e.g. 27)", "Read the converted value instantly"],
  "text-compressor": ["Paste your text", "Choose gzip or deflate", "Copy the compressed base64 output and compare sizes"],
  "pixelate-image": ["Upload or drop an image", "Adjust the pixel block size", "Download the pixelated PNG"],
  "chord-progression-generator": ["Pick a key and scale", "Choose a common progression", "Press Play to hear the chords or copy the note names"],
  "audio-file-size-calculator": ["Enter bitrate, duration, and channels", "Read the estimated file size for the chosen format"],
  "frame-rate-converter": ["Pick the source and target frame rates", "Enter the clip duration", "Read the speed change and new duration"],
  "video-file-size-calculator": ["Choose a resolution", "Enter bitrate and duration", "Read the estimated file size"],
  "work-hours-calculator": ["Enter start time, end time, and break for each shift", "Set the overtime threshold if needed", "Read total, regular, and overtime hours"],
  "business-days-calculator": ["Pick count-between or add-days mode", "Enter the dates or number of days", "Read the weekday result"],
  "day-of-year-calculator": ["Pick a date", "Read the day-of-year, week number, and days remaining", "Or enter a day number to find the date"],
  "quadratic-equation-solver": ["Enter a, b, and c", "Read the discriminant and roots with steps"],
  "angle-converter": ["Enter an angle in any unit", "Read the degrees, radians, gradians, and turns instantly"],
  "sleep-cycle-calculator": ["Choose wake-up or bedtime mode", "Enter your target time", "Read the recommended times for 4-6 cycles"],
  "step-distance-calculator": ["Enter steps and your height or stride length", "Read the distance in km/m and estimated calories"],
  "ingredient-substitution-guide": ["Search an ingredient", "Read the substitute and ratio"],
  "salary-calculator": ["Select a tax table", "Enter the gross monthly salary", "Read the net pay and bracket breakdown"],
  "late-fee-calculator": ["Enter principal, annual rate, and days late", "Read the late fee and total due"],
  "morse-code-translator": ["Type text or paste Morse", "Read the live translation in the other direction", "Copy the result"],
  "word-search-generator": ["Enter up to 12 words", "Pick a grid size and generate", "Print or copy the grid, with the solution list"],
  "khmer-address-parser": ["Paste or type a free-text address (Khmer or English)", "Click Parse", "Copy the structured fields or open it on Google Maps"],
  "khmer-keyboard-layout": ["Click keys to type Khmer characters", "Toggle Shift for the shifted layer", "Or paste a character to find its key"],
  "khmer-layout-converter": ["Choose a direction: English layout → Khmer, or Khmer layout → English", "Paste the gibberish text you got from the wrong layout", "Read the recovered text in the output and copy it", "Use Swap to convert the result back the other way"],
  "khmer-coeng-chart": ["Pick a base consonant to preview subscripts stacked under it", "Browse the grid, or filter by romanization, name, or letter", "Click any subscript to copy its ្+consonant sequence", "Paste the sequence after a base letter to type a stacked cluster"],
  "chmod-calculator": ["Tick read, write, and execute for owner, group, and others", "Add any special bits (setuid, setgid, sticky) you need", "Or type an octal mode like 755 to decode it into the grid", "Copy the octal mode, symbolic string, or the ready-made chmod command"],
  "benford-analyzer": ["Paste your numbers, separated by spaces, commas, or new lines", "Compare the observed leading-digit bars against the Benford markers", "Check the χ² value against the 0.05 critical value (15.51)", "Treat a large deviation as a prompt to investigate, not proof of fraud"],
  "khmer-loanword-dictionary": ["Search a Khmer word or origin language", "Read its origin, meaning, and example"],
  "khmer-word-frequency": ["Paste Khmer text", "Read total, unique, and top-20 word frequencies"],
  "khmer-pronunciation-guide": ["Click a consonant or vowel", "Read its approximate sound and an example word"],
  "khmer-time-in-words": ["Enter any 24-hour time or switch to 12-hour AM/PM", "Read the Khmer numeral phrase and the fully-spelled word phrase", "Or enable Live clock to follow the current time"],
  "khmer-uposatha-days": ["Pick a starting date or month", "Optionally set an end date for a range", "Read the 4 uposatha types with lunar day names, weekday names, and Gregorian dates"],
  "khmer-baby-name-finder": ["Filter by gender or leave it on Any", "Search by name or meaning keyword", "Tap the star to add favourites and copy any name"],
  "khmer-poem-metre-checker": ["Paste your Khmer poem (កាព្យ), one verse per line", "Review the syllable count, ending pattern key, and rhyme group per line", "Check for mismatch highlights on consecutive lines"],
  "khmer-typing-test": ["Choose a passage and click into the typing box", "Type the sample exactly — the timer starts on your first keystroke", "When you finish read your CPM, accuracy, and error count; Reset to try again"],
  "anagram-solver": ["Enter your letters", "Optionally set min/max length or a wildcard pattern with underscores", "Browse the grouped results and click any word to copy it"],
  "secret-santa-draw": ["Enter participant names one per line (2–25)", "Click Draw next to reveal one private pair at a time until everyone is matched", "Use Reshuffle to start over, or copy the full result as CSV"],
  "name-compatibility": ["Enter two names and an optional relationship tag", "Read the compatibility score and verdict", "Click Shake dice to reroll with a new random seed"],
  "flashcard-quiz": ["Enter Question | Answer lines (one card per line)", "Click Start quiz and flip each card when ready to reveal the answer", "Mark I knew it to master the card, or Not yet to retry it later"],
  "pdf-merge": ["Open the PDF Merge tool", "Select or drag in two or more PDF files", "Choose the page order, then click Merge", "Download the combined PDF"],
  "qr-generator": ["Choose a content type (URL, Wi-Fi, contact, and more) and fill the fields", "Or upload an existing QR image / paste from clipboard in the Scan & redesign card to auto-populate everything", "Pick a style, color, size, badge, and optional logo", "Download the QR code as PNG or SVG"],
  "base64": ["Enter or paste your text", "Choose Encode or Decode", "Copy or download the result"],
  "json-formatter": ["Paste your JSON", "Click Format (or Minify)", "Copy the formatted output"],
  "uuid": ["Open the UUID Generator", "Choose how many UUIDs you need", "Copy the generated identifiers"],
  "hash": ["Enter your text", "Select an algorithm (MD5, SHA-1, SHA-256…)", "Copy the resulting hash"],
  "digit-converter": ["Enter Khmer or Arabic numerals", "Choose the conversion direction", "Copy the converted number"],
  "url-encode": ["Paste a URL or string", "Choose Encode or Decode", "Copy the result"],
  "case-converter": ["Paste your text", "Choose a case mode (UPPER, lower, Title, Sentence)", "Copy the converted text"],
  "word-counter": ["Paste your text", "View the live word, character, and line counts"],
  "social-post-generator": ["Pick the platform preset (X, Facebook, Telegram, or Instagram)", "Enter your handle, headline, subline, and hashtags", "Style the text and background colors, and add a logo if you want", "Download the post as a PNG"],
  "math-symbols": ["Open the Math Symbol Dictionary", "Search by name, meaning, or LaTeX, or filter by category", "Click the copy button on any symbol to copy it (or its LaTeX)"],
  "formula-solver": ["Choose a formula", "Select which variable to solve for", "Enter the known values", "Read the solved result"],
  "permutation-combination": ["Enter n (total items)", "Enter r (chosen items)", "Read the permutations, combinations, and factorial"],
  "complex-number": ["Choose an operation (add, subtract, multiply, divide)", "Enter the real and imaginary parts of both numbers", "Read the result, modulus, argument, and conjugate"],
  "geometry-calculator": ["Choose a 2D or 3D shape", "Enter the shape's dimensions", "Read the area/volume and perimeter/surface area"],
  "exponent-logarithm": ["Choose what to solve for (base, exponent, or result)", "Enter the two known values", "Read the result, then use the log section for logₐ(x)"],
  "trig-values": ["View the table of exact values for common angles", "Enter any angle and choose degrees or radians", "Read the sine, cosine, and tangent"],
  "electronics-calculators": ["Pick the section you need (resistor color code, LED resistor, voltage divider, or Ohm's law)", "Enter the values you know", "Read the calculated result"],
  "one-rep-max": ["Enter the weight you lifted", "Enter how many reps you completed", "Read the estimated 1RM and the percentage table"],
  "matrix-operations": ["Choose a matrix size (2×2 or 3×3)", "Enter the values for matrix A (and B)", "Pick an operation", "Read the result matrix or determinant"],
  "vector-calculator": ["Choose 2D or 3D", "Enter the components of vectors A and B", "Read the dot/cross products, magnitudes, angle, and projection"],
  "image-palette-extractor": ["Upload or drop an image", "Choose how many colors to extract", "Copy the hex codes of the dominant colors"],
  "barcode-generator": ["Choose a barcode type", "Enter the value", "Download the barcode as SVG"],
  "inflation-calculator": ["Enter an amount and start/end years", "Enter an annual inflation rate", "Read the equivalent value and total inflation"],
  "svg-to-png": ["Paste or upload SVG markup", "Set the output width and height", "Download the rendered PNG"],
  "deepseek-rate-desk": ["Pick a model (v4-flash or v4-pro)", "Choose auto, off-peak, or peak", "Set tokens, cache hit rate, and request count", "Read the estimated cost"],
  "excel-password-remover": ["Upload an .xlsx or .xlsm file", "Review the detected protection (sheets and workbook)", "Click Remove protection & download", "Open the downloaded, unprotected copy"],
  "webcam-mic-test": ["Choose your camera and microphone", "Click Start test and allow permissions", "Check the live preview, resolution, and mic level meter"],
  "screen-recorder": ["Optionally enable microphone narration", "Click Start recording and choose a screen or tab", "Stop when finished", "Preview and download the WebM video"],
  "screen-color-picker": ["Click Pick a color from screen", "Hover any pixel and click to capture it", "Copy the hex, RGB, or HSL value"],
  "periodic-table": ["Click any element to see its details", "Type a chemical formula like H2SO4", "Read the molar mass and per-element breakdown"],
  "word-cloud": ["Paste your text", "Shuffle the layout if you like", "Download the cloud as PNG"],
  "braille-translator": ["Choose Text → Braille or Braille → Text", "Enter your text", "Copy the converted output"],
  "script-analyzer": ["Paste suspicious text, a URL, or a username", "Review the script breakdown and homoglyph alerts", "Copy the cleaned text with invisible characters stripped"],
  "dns-lookup": ["Enter a domain name", "Choose a record type (A, MX, TXT…)", "Click Look up", "Read the live records with their TTLs"],
  "whats-my-ip": ["Open the tool", "Your public IP appears automatically", "Copy it or review the ISP and location details"],
  "http-request-tester": ["Pick a method and enter the URL", "Add headers and a body if needed", "Send the request", "Review status, timing, and response body"],
  "hmac-generator": ["Choose an algorithm", "Enter the message and secret key", "Copy the HMAC in hex or base64"],
  "text-to-speech": ["Type or paste text", "Choose a voice and adjust rate, pitch, volume", "Click Speak"],
  "images-to-gif": ["Add images in play order", "Set frame delay, width, and quality", "Generate and download the GIF"],
  "meme-generator": ["Upload an image", "Type top and bottom captions", "Adjust font size if needed", "Download as PNG"],
  "file-checksum": ["Drop or browse for a file", "Copy the SHA-256 (or other) hash", "Paste an expected checksum to verify the match"],
  "speed-test": ["Click Start speed test", "Wait through ping, download, and upload phases", "Read your ping, jitter, and Mbps results"],
  "qr-batch": ["Paste one entry per line (text | file-name)", "Choose error-correction level", "Download the ZIP of SVG QR codes"],
  "curl-converter": ["Paste a curl command", "Choose the target language or library", "Copy the generated code"],
  "markdown-toc": ["Paste your Markdown", "Set the maximum heading depth", "Copy the generated table of contents"],
  "voice-dictation": ["Choose your language", "Click Start dictating and allow microphone access", "Speak — text appears as you talk"],
  "savings-goal": ["Enter your goal and current savings", "Choose time-to-goal or deadline mode", "Read months needed or required monthly deposit"],
  "meta-tag-generator": ["Fill in title, description, and URLs", "Review the generated snippet", "Paste it into your page's <head>"],
  "pregnancy-due-date": ["Enter the first day of the last period", "Adjust cycle length if it differs from 28 days", "Read the due date, current week, and trimester dates"],
  "debt-settle-up": ["Add each person and what they paid", "Review total and fair share", "Follow the minimal transfers to settle up"],
  "khmer-studio": ["Pick a tab: Poster, Crossword / Word search, Exam sheet, or Flashcards", "Type your Khmer text or paste a word/question list (or load a word bank)", "Adjust font, weight, palette, and format", "Download the print-ready PDF (answer keys included for puzzles and exams)"],
  "khmer-practice-sheets": ["Type the letters or words to practice (one per line)", "Choose a font and how many tracing cells", "Preview and download the worksheet PDF"],
  "certificate-generator": ["Enter organisation, award line, and date", "Paste recipient names (one per line)", "Pick a font and border color", "Download one PDF with a page per recipient"],
  "envelope-printer": ["Paste addresses separated by blank lines", "Choose DL, C6, or A4 label format", "Optionally add a sender block", "Download and print"],
  "event-ticket-sheet": ["Enter event title, date, venue, and price", "Set start number and quantity", "Add a QR link prefix if needed", "Download the numbered ticket sheets"],
  "id-card-studio": ["Add people (or import a CSV) and upload each photo", "Pick a layout, background, fonts, and colors in the Design and Type tabs", "Set the ID fields and choose a QR code or barcode", "Export the active card as PNG, or all cards as an A4 PDF or ZIP"],
  "rotation-bench": ["Drop or choose a scanned PDF", "Wait while pages are read and orientation and skew are auto-detected", "Click any flagged page to rotate it 90°, or open a page to fine-tune its straighten", "Export the corrected PDF (rotation-only pages stay lossless)"],
  "pdf-metadata-cleaner": ["Choose a PDF", "Review the title, author, producer, and dates it carries", "Edit any field, or click Strip all metadata", "Save the cleaned PDF"],
  "pdf-page-stamper": ["Choose a PDF", "Pick a format (page number, N of total, or Bates) and a position", "Adjust size, margin, colour, and whether to skip page 1", "Save the stamped PDF"],
  "pdf-redactor": ["Choose a PDF", "Drag boxes over anything sensitive on each page", "Use the page arrows to redact more pages", "Export — every page is flattened so covered content is truly removed"],
  "pdf-page-remover": ["Choose a PDF", "Type the page numbers or ranges to remove (e.g. 1, 3, 5-8), or click page thumbnails to mark them", "Check how many pages will remain", "Export — the kept pages download as a new PDF"],
  "payslip-generator": ["Fill in the company and employee details", "Add each earning and deduction as a line item", "Check the gross, deductions, and net pay totals", "Download the bilingual payslip PDF"],
  "loan-amortization": ["Enter the loan amount, interest rate, and term", "Choose reducing-balance or flat, and a currency", "Read the monthly payment and totals", "Download the full schedule as CSV"],
  "true-loan-cost": ["Enter the amount borrowed and the term in months", "Pick what you know — a flat interest rate, or the monthly payment they want", "Read the true effective annual rate, the monthly payment, and how much extra you pay", "Check the warning if the effective rate is very high"],
  "passport-photo": ["Choose a portrait photo", "Pick a photo size and a background colour", "Position the face with zoom and move sliders", "Download the photo, or a print sheet of copies"],
  "scan-cleanup": ["Choose one or more document photos", "Pick black & white, grayscale, or colour, and leave Auto-straighten on", "Check the cleaned previews and adjust ink strength", "Export the multipage PDF"],
  "print-studio": ["Import images, and/or type or pick characters from the Khmer/Latin/symbol/emoji palette", "Style typed characters with a fill and outline", "Choose pack-per-sheet or one-per-sheet, size, margin, and resolution", "Export a print-ready PDF or a ZIP of PNG sheets"],
  "pdf-form-filler": ["Choose a fillable PDF", "Fill the text fields, checkboxes, and dropdowns — the preview updates live", "Tick Flatten if you want the values locked in", "Download the filled PDF"],
  "cash-receipt-generator": ["Enter the issuer, payer, amount, and purpose", "Pick a payment method and currency", "Click Auto for the amount in words, or edit it (e.g. Khmer)", "Download the numbered receipt PDF"],
  "khmer-lyrics": ["Pick Sample or paste your khlyrics JSON", "Search by title, artist, or lyric", "Select a song to read its lyrics", "Copy the lyrics to use elsewhere"],
  "site-forensics": ["Enter a domain or URL", "Click Inspect", "Review DNS, HTTP, WHOIS, IP, and Wayback sections", "Check the source note about live data"],
  "flight-route-planner": ["Type an origin IATA code or city name", "Pick the airport from the suggestions", "Do the same for the destination", "Read the route distance and estimated cruise time"],
  "map-poster-generator": ["Choose a Cambodian location", "Pick a basemap and theme", "Adjust zoom and title", "Export and download the PNG poster"],
  "route-on-map": ["Enter an origin airport code", "Enter a destination airport code", "Review the route drawn on the map", "Read the great-circle distance"],
  "khmer-text-diff": ["Paste the original Khmer text", "Paste the changed Khmer text", "Choose grapheme or word granularity", "Read the highlighted differences"],
  "khmer-greeting-cards": ["Pick an occasion and theme", "Edit the Khmer and English message", "Add your name", "Preview and download the card"],
  "clipboard-manager": ["Copy text, or paste from your clipboard", "Browse the captured history", "Pin, search, and clear items", "Click Copy to reuse any entry"],
  "screenshot-ocr": ["Choose an image of Khmer or English text", "Pick an OCR engine (Chakkhu is the default) and, for Chakkhu, Best or Fast reading", "Click Read text", "Check the per-line confidence and copy the recognized text"],
  "lsb-steganography": ["Upload an image", "Choose Hide or Read mode", "Enter a message and hide it, or read one back", "Download the encoded PNG"],
  "audio-visualizer-player": ["Choose an audio file", "Pick a visualizer mode (bars, wave, radial)", "Adjust the color", "Play to see the live visualization"],
  "video-to-audio": ["Choose a video file", "Click Extract audio", "Review the detected duration", "Download the WAV file"],
  "video-merger": ["Select two or more video files", "Reorder or remove clips as needed", "Click Merge videos", "Download the combined WebM"],
  "subtitle-player": ["Choose a video file", "Paste SRT text or load a .srt file", "Play the video", "Read the active caption synced to playback"],
  "video-frame-batch": ["Choose a video file", "Set the frame interval in seconds", "Click Extract frames", "Download all frames as a ZIP"],
  "khmer-bionic-reader": ["Paste Khmer text", "Pick an intensity level", "Read the bolded preview", "Copy the HTML output if needed"],
  "magic-byte-checker": ["Upload a file or paste hex bytes", "Review the detected type", "Check the byte preview", "Use the result to rename/identify the file"],
  "water-bill-calculator": ["Enter your monthly cubic-meter usage", "Adjust or verify the tier rates if needed", "Read the estimated bill in KHR and USD", "Confirm against your PPWSA bill"],
  "nssf-payroll-calculator": ["Enter base salary and headcount", "Set the salary ceiling and exchange rate", "Review the editable contribution rates", "Read the employee, employer and total shares"],
  "insurance-premium-estimator": ["Pick a coverage tier", "Choose the age band", "Set the number of members", "Read the estimated monthly and yearly premium"],
  "ride-fare-estimator": ["Choose a vehicle type", "Enter km or two map points", "Read the estimated fare in KHR and USD", "Allow for surge and real road distance"],
  "document-expiry-reminder": ["Enter the document expiry date", "Set the travel-rule window", "Read days and months remaining", "Renew before it hits the rule window"],
  "emergency-hotlines": ["Search or filter by category", "Find the number you need", "Tap the number to call", "Keep emergency lines 117/118/119/911 saved"],
  "school-year-planner": ["Set the first-semester start", "Set semester and break lengths", "Read the two-semester timeline", "Verify against your school calendar"],
  "object-counter": ["Upload an image", "Click Count objects", "Review the detected boxes on the image", "Read the total and per-category counts"],
  "yaml-formatter": ["Paste your YAML", "Choose Format, Validate, or Minify", "Fix any reported error at the given line", "Copy the formatted output"],
  "xml-formatter": ["Paste your XML", "Choose Format, Minify, or Validate", "Fix any reported error at the given line", "Copy the formatted output"],
  "code-to-image": ["Paste or type your code", "Pick a theme and toggle line numbers", "Adjust the title bar text", "Download the image as PNG"],
  "websocket-tester": ["Enter a ws:// or wss:// URL", "Click Connect", "Type a message and Send (text or JSON)", "Review the timestamped log, then Disconnect"],
  "punycode-converter": ["Enter a unicode domain or an xn-- punycode label", "Choose Encode or Decode", "Copy the converted domain"],
  "mac-vendor-lookup": ["Paste a MAC address in any common format", "Check the detected OUI", "Read the vendor from the sample list or follow the IEEE link for the full registry"],
  "hash-identifier": ["Paste the hash string", "Review the candidate algorithms and confidence", "Use the matching algorithm in the Hash tool if needed"],
  "email-header-analyzer": ["Open the raw email headers from your mail client", "Paste them into the tool", "Review the From/To/Received chain and SPF/DKIM/DMARC results"],
  "totp-authenticator": ["Paste a base32 secret (from a setup key or QR content)", "Read the current 6-digit code and countdown", "Enter a code to verify it", "Switch to HOTP counter mode if needed"],
  "aes-encryption": ["Enter a passphrase and text", "Click Encrypt to get the base64 output", "Paste the output and the same passphrase, then Decrypt to recover the text"],
  "rsa-key-generator": ["Choose a key size (2048 or 4096)", "Click Generate", "Copy the public and private PEM keys", "Store the private key securely — it never leaves your device"],
  "base58-codec": ["Enter text or hex, or paste a Base58 string", "Choose Encode or Decode", "Toggle Base58Check to verify a checksum"],
  "certificate-viewer": ["Paste a PEM certificate", "Review subject, issuer, validity, and SANs", "Check the expiry status (valid, expiring, expired)"],
  "pwned-check": ["Type or paste a password", "Click Check", "Review the result (found count or not found)", "Only the first 5 hash characters are sent, never the password"],
  "bitwise-calculator": ["Enter two integers (decimal or 0x hex)", "Choose an operation (AND, OR, XOR, NOT, shift)", "Read the result in decimal, hex, and binary"],
  "odds-converter": ["Enter any one odds format", "Read the converted decimal, fractional, American, and implied probability", "Optionally enter a stake to see payout"],
  "linear-regression": ["Paste X,Y pairs (CSV or x,y lines)", "Read slope, intercept, R², and correlation", "Enter an x to predict y"],
  "zscore-calculator": ["Enter value, mean, and standard deviation", "Read the z-score, probability, and percentile", "Switch to probability → z to invert"],
  "sequence-solver": ["Choose arithmetic or geometric", "Enter the first term and common difference/ratio", "Set n to read the nth term and the sum"],
  "language-detector": ["Paste your text", "Read the detected script and likely language", "Treat the result as an approximation"],
  "ngram-finder": ["Paste your text", "Choose the N size and options (ignore case, skip stopwords)", "Review the frequency list or copy it as CSV"],
  "ipa-phonetics": ["Type or paste an English word", "Read its approximate IPA transcription", "Check the sample dictionary note for coverage limits"],
  "unicode-text-generator": ["Type your text", "Pick a style (zalgo, fullwidth, small caps, bold, strikethrough)", "Copy the transformed result"],
  "glassmorphism-generator": ["Adjust blur, opacity, border, radius, and shadow", "Watch the live glass preview", "Copy the generated CSS"],
  "neumorphism-generator": ["Adjust distance, blur, color, and radius", "Watch the soft UI preview", "Copy the generated CSS"],
  "text-shadow-generator": ["Add or remove shadow layers", "Set offset, blur, and color per layer", "Copy the CSS text-shadow"],
  "css-filter-generator": ["Adjust the filter sliders (grayscale, sepia, brightness…)", "Watch the live image preview", "Copy the filter CSS"],
  "font-pair-finder": ["Browse the curated heading/body pairings", "Edit the sample text", "Use the pairing with its Google Fonts links"],
  "css-grid-playground": ["Set columns, rows, gap, and alignment", "Watch the live grid preview", "Copy the generated CSS"],
  "svg-path-inspector": ["Paste an SVG path d attribute", "Review the parsed commands and stats", "Check the live path preview"],
  "svg-pattern-generator": ["Pick a pattern type (dots, stripes, grid…)", "Set colors, sizes, and spacing", "Copy the SVG code"],
  "graph-visualizer": ["Paste edges (one per line, like A-B) or edit the sample graph", "Review the force-directed layout", "Drag nodes or hover for details"],
  "resume-builder": ["Choose a template, colour and font", "Add your photo and fill in each step", "Add social links and turn on QR codes if you want them", "Check the live A4 preview", "Download as PDF or Word, or print"],
  "concrete-calculator": ["Choose the shape (slab, column, beam, footing)", "Enter the dimensions and mix ratio", "Read the volume and the cement/sand/gravel estimate"],
  "rebar-calculator": ["Pick a rebar diameter", "Enter length and quantity", "Read the weight, plus slab/beam quantity estimates"],
  "tile-calculator": ["Enter the floor or wall area", "Pick a tile size and joint width", "Set wastage % and tiles per box", "Read tiles and boxes needed"],
  "solar-calculator": ["Enter your daily energy use in kWh", "Adjust panel wattage, system voltage, and battery depth-of-discharge", "Read panels, battery bank, and inverter size"],
  "ac-btu-calculator": ["Enter room dimensions, occupants, and sun exposure", "Adjust electronics wattage if needed", "Read the recommended BTU/kW and capacity"],
  "generator-sizing": ["Add each appliance with its running watts", "Flag motor loads for the surge factor", "Read total running and starting loads and the recommended generator size"],
  "gold-price-calculator": ["Enter the current gold rate (user-supplied)", "Choose the weight unit (chi, gram, troy ounce)", "Pick the purity and read the value in KHR and USD"],
  "sitemap-generator": ["Enter your base URL", "Add one page path per line (optionally with lastmod/frequency/priority)", "Copy or download the generated sitemap.xml"],
  "robots-txt-generator": ["Add user-agent groups with Allow/Disallow rules", "Optionally set Crawl-delay and a Sitemap URL", "Copy or download the robots.txt"],
  "rss-generator": ["Fill in feed metadata (title, link, description)", "Add your items (title, link, description, optional date)", "Copy or download the RSS 2.0 XML"],
  "khmer-proverbs": ["Browse or search the curated proverbs", "Use the shuffle to get a proverb of the day", "Read the Khmer meaning and English translation"],
  "khmer-rhyming-dictionary": ["Type a Khmer word to search", "Click a word to open its rhyme family", "Read the rhyming partners with definitions"],
  "khmer-poem-generator": ["Pick a theme and stanza count", "Choose a rhyme scheme", "Click Generate and review the sample verses"],
  "heart-rate-zones": ["Enter your age", "Optionally add your resting heart rate", "Read your max HR and Z1–Z5 target zones"],
  "git-cheatsheet": ["Browse the grouped commands", "Click copy on any command", "Paste it into your terminal"],
  "html-css-cheatsheet": ["Browse the HTML5 and CSS reference groups", "Click copy on any snippet", "Paste it into your code"],
  "sql-cheatsheet": ["Browse the SQL reference groups", "Click copy on any query", "Paste it into your SQL editor"],
  "linux-cheatsheet": ["Browse the command groups", "Click copy on any command", "Paste it into your terminal"],
  "country-dialing-codes": ["Search by country, code, or ISO2", "Find the calling code and example format", "Copy the code"],
  "currency-codes": ["Search by code, number, or name", "Read the ISO 4217 details and symbol", "Copy the code"],
  "food-calorie-reference": ["Search or filter by food category", "Review the approximate kcal values", "Always verify with the product label"],
  "recipe-resizer": ["Add your ingredients with amounts and units", "Set the original and target servings", "Read the scaled amounts and copy the recipe"],
  "coffee-ratio": ["Pick a brew method preset", "Enter coffee grams or water ml", "Read the other amount and servings"],
  "image-collage": ["Upload multiple images", "Choose grid rows/columns, gap, and background", "Download the combined PNG"],
  "image-vectorizer": ["Upload an image", "Adjust threshold and simplify tolerance", "Copy or download the SVG outline"],
  "placeholder-image": ["Set width, height, text, and colors", "Preview the SVG placeholder", "Copy the SVG or download it"],
  "gif-splitter": ["Upload a GIF", "Review the extracted frames and adjust speed", "Remove unwanted frames if needed", "Re-encode and download the GIF"],
  "barcode-reader": ["Upload a barcode image (EAN/UPC)", "Read the decoded value and checksum result", "Check the browser-support note for the native API"],
  "image-histogram": ["Upload an image", "Toggle R/G/B/luminance channels", "Read the channel statistics"],
  "pixel-art": ["Upload an image and choose the grid size", "Enable color quantization if you like", "Preview and export the PNG, or draw on a blank grid"],
  "audio-merger": ["Add audio files in order", "Reorder them if needed", "Click Merge and download the WAV"],
  "tempo-changer": ["Load an audio file", "Adjust the tempo and pitch sliders", "Play to hear the effect"],
  "noise-generator": ["Pick white, pink, or brown noise", "Set duration and volume", "Play, or download the WAV"],
  "virtual-piano": ["Click the keys or use your computer keyboard", "Hold for sustain", "Play a chord from the dictionary"],
  "video-compressor": ["Load a video", "Set scale and bitrate", "Start the re-encode and download the WebM"],
  "subtitle-editor": ["Load or paste SRT/VTT subtitles", "Edit cue timings and text", "Apply a global offset if needed", "Export as SRT or VTT"],
  "period-tracker": ["Set your cycle and period lengths", "Enter your last period start date", "Read the predicted periods, ovulation, and fertile window"],
  "fasting-timer": ["Pick a fasting preset or set a custom window", "Start the timer", "Pause or reset as needed, and review the history"],
  "sudoku": ["Choose a difficulty and start a new game", "Tap a cell and enter a number (or use notes)", "Use Check, Hint, or Solve as needed"],
  "trivia-quiz": ["Start the quiz", "Pick an answer for each question", "Read your score and the result"],
  "bingo-generator": ["Choose how many cards you need", "Generate the cards", "Print the sheet of cards"],
  "cambodia-geography-quiz": ["Start the quiz", "Answer the province, capital, and landmark questions", "Read the explanations for each answer"],
  "stereo-channel-test": ["Pick a signal type (tone or noise)", "Choose left, right, both, or sweep", "Adjust the volume and check which speaker plays"],
  "css-animation-generator": ["Choose a property and from/to values", "Set easing, duration, delay, and iteration", "Copy the generated keyframe CSS"],
  "keyboard-event-viewer": ["Click the box to focus it", "Press any key and watch the event details", "Clear the log when done"],
  "sample-size-calculator": ["Pick a confidence level", "Enter the margin of error and expected proportion", "Optionally add the population size", "Read the required sample size and achieved margin"],
  "margin-markup-calculator": ["Choose a mode (from price, from margin, or from cost)", "Enter the two known values", "Read margin, markup, and implied price"],
  "device-info": ["Open the tool", "Review the read-only device and browser details", "Click Refresh to re-read values"],
  "download-time-calculator": ["Enter the file size and its unit", "Enter the link speed and its unit", "Read the estimated time and transfer rate"],
  "ipv6-subnet-calculator": ["Enter an IPv6 address, optionally with /prefix", "Read the type, expanded/compressed forms", "Review the subnet first/last address and size"],
  "depreciation-calculator": ["Enter asset cost, salvage value, and life", "Pick a depreciation method", "Read the year-by-year schedule"],
  "meeting-cost-calculator": ["Enter attendees, average hourly rate, and minutes", "Read the total, per-person, and per-minute cost", "Start live mode to watch it tick"],
  "npv-irr-calculator": ["Paste a cash-flow list (one value per line)", "Enter a discount rate", "Read NPV, IRR, and simple payback"],
  "volumetric-weight-calculator": ["Enter length, width, height, and actual weight", "Pick a divisor (default 5000) or custom", "Read the volumetric and chargeable weight"],
  "dilution-calculator": ["Choose which variable to solve for", "Enter the other three values", "Read the solved value and the molarity section"],
  "dna-translator": ["Paste a DNA or RNA sequence", "Pick a reading frame", "Read transcription, reverse complement, GC content, and translation"],
  "half-life-calculator": ["Enter the initial amount and half-life", "Enter the elapsed time", "Read the remaining amount, λ, and mean lifetime"],
  "khmer-musical-instruments": ["Browse or search the instruments", "Filter by strings, percussion, or wind", "Read the Khmer and English names and descriptions"],
  "khmer-dances-festivals": ["Browse or search the dances and festivals", "Filter by type", "Read the timing and description"],
  "environment-glossary": ["Search by English or Khmer term, or scroll the A–Z list", "Open a term to read its Khmer definition and lexicon number", "Copy it, copy its link, or save it as an image with a QR code"],
  "french-loanwords-glossary": ["Pick a theme tab or leave it on All", "Search in French, Khmer, English or the romanized pronunciation", "Open a word to see its French original, meaning, example sentence and source tag, then copy it, copy its link, or save it as an image with a QR code"],
  "climate-change-lexicon": ["Leave the tab on All, or pick With definition or Index only", "Search by English or Khmer term, or scroll the A–Z list", "Open a term to read its Khmer definition, then copy it, copy its link, or save it as an image with a QR code"],
  "glossaries": ["Type a term in English, Khmer or French, or pick a source to narrow the results", "Open a result to see every source's Khmer term and definition side by side", "Copy the Khmer term or a citation, copy the link, save a card with a QR code, or print the page"],
  "khmer-dish-glossary": ["Search by Khmer or English name", "Open a dish to read its short description", "Copy its link or save it as an image with a QR code to share it"],
  "construction-water-glossary": ["Pick a category tab or leave it on All", "Search by English or Khmer term, or scroll the list", "Open a term to read the Khmer term and numbered definitions, then copy it, copy its link, or save it as an image with a QR code"],
  "khmer-birthday-personality": ["Enter your birth date", "Read your Khmer weekday", "Review the traditional personality traits and color"],
  "khmer-lunar-calendar": ["Pick a month with the picker or arrows", "Read the lunar day under each date", "Check the lunar month and zodiac year"],
  "khmer-new-year-countdown": ["Open the tool", "Read the live countdown to the next Khmer New Year", "See the current zodiac animal and the mid-April note"],
  "semver-calculator": ["Enter a version to validate and inspect", "Optionally enter a second version to compare", "Click an increment button to suggest the next version"],
  "env-validator": ["Paste your .env content", "Review the per-line issues and summary", "Fix duplicates, quoting, or invalid keys"],
  "jsonpath-tester": ["Paste your JSON", "Type a JSONPath expression like $.items[*].id", "Read the matched results and count"],
  "pwa-manifest-generator": ["Fill in name, start_url, and other fields", "Add icons with sizes and purpose", "Copy or download the manifest.json"],
  "conventional-commit-generator": ["Pick a type and optional scope", "Write the description and optional body", "Copy the generated commit message"],
  "cookie-parser": ["Paste Cookie or Set-Cookie headers", "Review the parsed attributes table", "Or build a Cookie header from name/value pairs"],
  "avatar-identicon-generator": ["Enter a name for an initials avatar, or any string for an identicon", "Pick colors, shape, and size", "Copy the SVG or download the PNG"],
  "loading-spinner-generator": ["Pick a spinner style", "Set color, size, and speed", "Copy the CSS or SVG code"],
  "skeleton-loader-generator": ["Toggle avatar, lines, card, and button blocks", "Set the shimmer colors and duration", "Copy the generated CSS"],
  "css-transform-generator": ["Adjust the transform sliders", "Set perspective and transform-origin", "Copy the CSS"],
  "image-compare-slider": ["Upload a before and after image", "Drag the divider to compare", "Swap sides if needed"],
  "webcam-photo-booth": ["Allow camera access", "Toggle mirror and effects", "Capture photos and download them as PNG"],
  "duplicate-image-checker": ["Upload multiple images", "Adjust the similarity threshold", "Review the grouped similar or duplicate images"],
  "beat-maker": ["Pick a preset or program your own steps", "Set the BPM", "Press Play and adjust while it loops"],
  "instrument-tuner": ["Allow microphone access", "Play a note on your instrument", "Read the nearest note and cents, and adjust tuning"],
  "sound-effect-generator": ["Pick an effect type", "Adjust frequencies and duration", "Play it or download the WAV"],
  "video-speed-changer": ["Load a video", "Choose a speed (0.25x–4x)", "Re-encode and download the WebM"],
  "video-green-screen": ["Load a video with a green screen", "Optionally load a background image", "Adjust the key tolerance", "Preview and export the WebM"],
  "video-watermark": ["Load a video", "Type the watermark text and set style", "Preview and export the WebM"],
  "sig-figs-calculator": ["Enter a number", "Read the significant-figure count and explanation", "Optionally round to a chosen number of sig figs"],
  "modular-arithmetic": ["Pick an operation", "Enter the values and modulus", "Read the result with steps"],
  "quartile-outlier-analyzer": ["Paste a list of numbers", "Read the quartiles and IQR", "Review the flagged outliers"],
  "break-even-calculator": ["Enter fixed costs, variable cost per unit, and price", "Read the break-even units and revenue", "Optionally enter a target volume for profit"],
  "cooking-converter": ["Choose an ingredient or plain volume mode", "Enter an amount and unit", "Read the converted amount"],
  "calories-burned": ["Pick an activity", "Enter your weight and duration", "Read the estimated calories burned"],
  "blood-pressure-log": ["Add a reading with systolic, diastolic, and pulse", "Review the summary and category badge", "Delete or clear entries as needed"],
  "hiit-timer": ["Pick a preset like Tabata or set custom intervals", "Start the timer", "Follow the work/rest phases and rounds"],
  "minesweeper": ["Pick a difficulty", "Left-click to reveal, right-click to flag", "Clear the board without hitting a mine"],
  "game-2048": ["Use arrow keys or swipe to slide tiles", "Merge equal tiles", "Reach 2048 (or undo a move if needed)"],
  "snake": ["Use arrow keys, WASD, or the on-screen pad", "Eat the food and avoid the walls and yourself", "Beat your best score"],
  "connect-four": ["Pick two-player or vs AI", "Click a column to drop a disc", "Connect four in a row, column, or diagonal"],
  "mad-libs": ["Pick a story template", "Fill in each word type", "Read the funny completed story"],
  "solstice-calculator": ["Enter a year", "Read the equinox and solstice dates", "Compare day lengths by season"],
  "serial-date-converter": ["Enter a date, Excel serial, or Julian Day number", "Read the converted values", "Copy the result"],
  "ouk-chatrang": ["Click a piece to select it — valid moves light up on the board", "Click a highlighted square to move", "Use Hint for a suggested move, or Undo to take a move back", "Open Settings to change difficulty, board theme, or switch to 2D view"],
  "khmer-font-studio": ["Drop one or more .docx files onto the upload zone", "Choose a target Khmer font and adjust the conversion rules", "Click Convert queue — each file is processed locally in your browser", "Download each converted file individually, or use Download all (.zip)"],
};

/** HowTo structured data for tools with well-defined, truthful steps. */
export function toolHowToLd(tool: ToolDef) {
  const steps = HOWTO_TOOLS[tool.id];
  if (!steps) return null;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to use ${tool.title}`,
    description: toolDescription(tool),
    url: toolUrl(tool.id),
    inLanguage: ["en", "km"],
    totalTime: "PT1M",
    step: steps.map((text, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: text,
    })),
  };
}

/** Breadcrumb for a tool page: Home → Category → Tool. */
export function toolBreadcrumbLd(tool: ToolDef) {
  const category = CATEGORY_META[tool.category];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "123 Toolbox", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: category.label, item: BASE_URL },
      { "@type": "ListItem", position: 3, name: tool.title, item: toolUrl(tool.id) },
    ],
  };
}

/** Site-wide Organization + WebSite schema (with search action). */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "123 Toolbox",
        url: BASE_URL,
        logo: `${BASE_URL}/icons/icon-512.png`,
        sameAs: ["https://github.com/im4tta/tools123"],
      },
      {
        "@type": "WebSite",
        name: "123 Toolbox",
        url: BASE_URL,
        inLanguage: ["en", "km"],
        publisher: { "@id": `${BASE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${BASE_URL}/?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Is 123 Toolbox free to use?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. Every tool on 123 Toolbox is free and runs directly in your browser — no account or payment required.",
            },
          },
          {
            "@type": "Question",
            name: "Are my files uploaded to a server?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No. Files and text are processed locally in your browser and are not uploaded by 123 Toolbox, except for a few tools that clearly depend on an external resource.",
            },
          },
          {
            "@type": "Question",
            name: "What kinds of tools are available?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "123 Toolbox includes hundreds of tools for PDFs, images, developers, designers, Khmer language, geospatial data, security, math, and everyday work.",
            },
          },
          {
            "@type": "Question",
            name: "Which languages does 123 Toolbox support?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "The interface supports English, Khmer, and a bilingual English–Khmer mode.",
            },
          },
        ],
      },
    ],
  };
}
