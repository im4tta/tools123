// Khmer spoonerisms (ពាក្យគន្លាស់កាត់): the word list and pure helpers for the
// Khmer Spoonerisms tool. No imports, so tests/khmer-spoonerisms.test.mjs can
// run it under Node.
//
// PROVENANCE: the entries are copied verbatim from a user-supplied standalone
// app (khmer_spoonerisms_app.html, contributed by the site owner). The six
// entries marked `fromImage` come from a widely shared image of Khmer
// spoonerisms whose original author is unknown (Provenance Pending). The other
// entries came with that file and have NOT been checked by a Khmer language
// reviewer; they are labelled as unverified in the UI and must not be
// presented as an authoritative list.
//
// The list was replaced with the site owner's revised file (115 entries, ids
// and categories as supplied; its `isPinned` flag is `fromImage` here). That
// file describes itself as "verified" and checked against Chuon Nath spelling,
// but names no reviewer, so the entries stay labelled unverified. It files ids
// 106-115 under "Classic short spoonerisms (Mr. Ieu Koeus & folk sayings)";
// that attribution is unconfirmed and not shown as a credit.
//
// Each entry: `meaning` is the plain phrase, `spoonerism` is the same phrase
// with sounds swapped between syllables, and `word` is the headword pair the
// entry is filed under.

export type SpoonerismCategory = "image" | "general" | "funny" | "love" | "sad";

export interface Spoonerism {
  id: number;
  word: string;
  spoonerism: string;
  meaning: string;
  category: SpoonerismCategory;
  /** One of the six entries shown in the original shared image. */
  fromImage?: boolean;
  /** Added by the user in this browser (not part of the bundled list). */
  custom?: boolean;
}

export const SPOONERISM_CATEGORIES: { id: SpoonerismCategory; en: string; km: string }[] = [
  { id: "image", en: "From the original image", km: "ក្នុងរូបភាព" },
  { id: "general", en: "General", km: "ទូទៅ" },
  { id: "funny", en: "Funny", km: "កំប្លែង" },
  { id: "love", en: "Love", km: "ស្នេហា" },
  { id: "sad", en: "Sad", km: "កំសត់" },
];

export const SPOONERISMS: Spoonerism[] = [
  { id: 1, word: "ក្រមុំក្រមាច់", spoonerism: "ក្រមាច់ពេញសុំ", meaning: "ក្រមុំពេញសាច់", category: "image", fromImage: true },
  { id: 2, word: "ស្បថស្បែ", spoonerism: "ស្បែមិនកត់", meaning: "ស្បថមិនកែ", category: "image", fromImage: true },
  { id: 3, word: "ស្នេហ៍ស្និទ្ធ", spoonerism: "ស្និទ្ធជាប់ចែ", meaning: "ស្នេហ៍ជាប់ចិត្ត", category: "image", fromImage: true },
  { id: 4, word: "សមសួន", spoonerism: "សួនទាំងខ្លំ", meaning: "សមទាំងខ្លួន", category: "image", fromImage: true },
  { id: 5, word: "ក្មេងក្មាង", spoonerism: "ក្មាងនៅជិតខេង", meaning: "ក្មេងនៅជិតខាង", category: "image", fromImage: true },
  { id: 6, word: "ក្រីក្រ", spoonerism: "ក្រីអប្រ", meaning: "ក្រអប្រិយ", category: "image", fromImage: true },
  { id: 7, word: "កាក់កប", spoonerism: "កាក់គ្រប់ដំណប", meaning: "កបគ្រប់ដំណាក់", category: "general" },
  { id: 8, word: "កកែងកកោង", spoonerism: "កកែងធ្វើឫកដូចព្រះស្ដោង", meaning: "កកោងធ្វើឫកដូចព្រះស្ដែង", category: "funny" },
  { id: 9, word: "កកិចកកុច", spoonerism: "កកុចដោយគំនិតក្រឡុចក្រឡេច", meaning: "កកិចដោយគំនិតក្រឡេចក្រឡុច", category: "general" },
  { id: 10, word: "កក្អាកកក្អាយ", spoonerism: "កក្អាយដោយសើចសាបាក", meaning: "កក្អាកដោយសើចសប្បាយ", category: "funny" },
  { id: 11, word: "កញ្ឆក់កញ្ឆែង", spoonerism: "កញ្ឆែងដោយឥតកោតក្រក់", meaning: "កញ្ឆក់ដោយឥតកោតក្រែង", category: "general" },
  { id: 12, word: "កណ្ដោចកណ្ដែង", spoonerism: "កណ្ដែងតែម្នាក់អោច", meaning: "កណ្ដោចតែម្នាក់ឯង", category: "sad" },
  { id: 13, word: "កម្ទេចកម្ទី", spoonerism: "កម្ទីជាធូលិច", meaning: "កម្ទេចជាធូលី", category: "sad" },
  { id: 14, word: "កៀនកោះ", spoonerism: "កោះចន្លៀន", meaning: "កៀនចន្លោះ", category: "general" },
  { id: 15, word: "កំប្លុកកំប្លែង", spoonerism: "កំប្លុកថ្លែង", meaning: "កំប្លែងត្លុក", category: "funny" },
  { id: 16, word: "កំព្រីកំព្រា", spoonerism: "កំព្រីដោយឥតមេជា", meaning: "កំព្រាដោយឥតមេជី", category: "sad" },
  { id: 17, word: "ក្ដីក្ដាំ", spoonerism: "ក្ដាំប្រកាន់រៀងខ្លួនតាមចំណី", meaning: "ក្ដីប្រកាន់រៀងខ្លួនតាមចំណាំ", category: "general" },
  { id: 18, word: "ក្បាច់ក្បូរ", spoonerism: "ក្បូរចាំដាច់", meaning: "ក្បាច់ចាំដូរ", category: "funny" },
  { id: 19, word: "ក្បាលក្បូង", spoonerism: "ក្បូងដូចលលាដ៍ដាល", meaning: "ក្បាលដូចលលាដ៍ដូង", category: "funny" },
  { id: 20, word: "ក្រវេក្រវូ", spoonerism: "ក្រវេរឿងរបស់កូ", meaning: "ក្រវូរឿងរបស់គេ", category: "funny" },
  { id: 21, word: "កម្លោះកម្លាំង", spoonerism: "កម្លោះទាំងអាំង", meaning: "កម្លាំងទាំងអស់", category: "general" },
  { id: 22, word: "ក្រៀមក្រំ", spoonerism: "ក្រំដូចគេវាយឌៀម", meaning: "ក្រៀមដូចគេវាយដំ", category: "sad" },
  { id: 23, word: "ខងខិត", spoonerism: "ខងទុកជាទ្រព្យក្នុងរបិត", meaning: "ខិតទុកជាទ្រព្យក្នុងរបង", category: "general" },
  { id: 24, word: "ខាប់ខណ្ឌ", spoonerism: "ខាប់ច្រើនពាន់ចង្អៀតតាប់តាន់", meaning: "ខណ្ឌច្រើនពាន់ចង្អៀតតាន់តាប់", category: "general" },
  { id: 25, word: "ខិតខំ", spoonerism: "ខិតធ្វើការឲ្យអស់ពីចំ", meaning: "ខំធ្វើការឲ្យអស់ពីចិត្ត", category: "general" },
  { id: 26, word: "ខ្ជះខ្ជាយ", spoonerism: "ខ្ជាយជះចោលដោយរាត់រះ", meaning: "ខ្ជះជះចោលដោយរាត់រាយ", category: "general" },
  { id: 27, word: "ខ្នល់ខ្នើយ", spoonerism: "ខ្នល់សម្រាប់កើយ", meaning: "ខ្នើយសម្រាប់កល់", category: "general" },
  { id: 28, word: "ខ្លាំងក្លា", spoonerism: "ក្លាគ្រប់ប្រកាំង", meaning: "ខ្លាំងគ្រប់ប្រការ", category: "general" },
  { id: 29, word: "ខ្វល់ខ្វាយ", spoonerism: "ខ្វាយក្នុងរូបកល់", meaning: "ខ្វល់ក្នុងរូបកាយ", category: "sad" },
  { id: 30, word: "ខ្ទេចខ្ទី", spoonerism: "ខ្ទីដូចធូលេច", meaning: "ខ្ទេចដូចធូលី", category: "sad" },
  { id: 31, word: "ខ្មីឃ្មាត", spoonerism: "ឃ្មាតខំធ្វើការកុំឲ្យបង់មាយ៉ី", meaning: "ខ្មីខំធ្វើការកុំឲ្យបង់មារយាទ", category: "general" },
  { id: 32, word: "ខ្មោះខ្មួរ", spoonerism: "ខ្មួរដល់ខោះ", meaning: "ខ្មោះដល់ខួរ", category: "funny" },
  { id: 33, word: "គិតគូរ", spoonerism: "គូរដើម្បីឲ្យបានធិត", meaning: "គិតដើម្បីឲ្យបានធូរ", category: "general" },
  { id: 34, word: "គគ្រឹកគគ្រេង", spoonerism: "គគ្រេងព្រោះមានមនុស្សមកលេងបុណ្យស្ដាប់ភ្លឹក", meaning: "គគ្រឹកព្រោះមានមនុស្សមកលេងបុណ្យស្ដាប់ភ្លេង", category: "funny" },
  { id: 35, word: "គំរោះគំរើយ", spoonerism: "គំរើយដោយជម្លោះ", meaning: "គំរោះដោយជម្លើយ", category: "general" },
  { id: 36, word: "គ្រាំគ្រា", spoonerism: "គ្រាព្រោះចាស់ជរាំ", meaning: "គ្រាំព្រោះចាស់ជរា", category: "sad" },
  { id: 37, word: "ឃោរឃៅ", spoonerism: "ឃៅដោយចិត្តអាស្រូ", meaning: "ឃោរដោយចិត្តអាស្រូវ", category: "sad" },
  { id: 38, word: "ងងឹតងងល់", spoonerism: "ងងល់មើលពុំយឹត", meaning: "ងងឹតមើលពុំយល់", category: "general" },
  { id: 39, word: "ងរងក់", spoonerism: "ងក់មួយសំប៊រ", meaning: "ងរមួយសំបក់", category: "funny" },
  { id: 40, word: "ចង្អៀតចង្អល់", spoonerism: "ចង្អល់តប់ប្រមៀត", meaning: "ចង្អៀតតប់ប្រមល់", category: "sad" },
  { id: 41, word: "ចានក្បាន", spoonerism: "ក្បានជើងចង្ក្រែ", meaning: "ក្បែរជើងចង្ក្រាន", category: "general" },
  { id: 42, word: "ចែចង់", spoonerism: "ចែស្នង់", meaning: "ចង់ស្នេហ៍", category: "love" },
  { id: 43, word: "ចែចូវ", spoonerism: "ចូវដើម្បីបើកផ្លែ", meaning: "ចែដើម្បីបើកផ្លូវ", category: "love" },
  { id: 44, word: "ចំណីចំណុក", spoonerism: "ចំណុកច្រើនគ្រប់ម៉ី", meaning: "ចំណីច្រើនគ្រប់មុខ", category: "general" },
  { id: 45, word: "ឆោមឆាយ", spoonerism: "ឆាយល្អល្បីទៅឆ្ងោម", meaning: "ឆោមល្អល្បីទៅឆ្ងាយ", category: "love" },
  { id: 46, word: "ឆ្មើងឆ្មៃ", spoonerism: "ឆ្មៃវាយឫកឲ្យមានតម្លើង", meaning: "ឆ្មើងវាយឫកឲ្យមានតម្លៃ", category: "funny" },
  { id: 47, word: "ឆ្លេឆ្លា", spoonerism: "ឆ្លេដោយស្ទុះហា", meaning: "ឆ្លាដោយស្ទុះហេ", category: "general" },
  { id: 48, word: "ឆ្អិនឆ្អៅ", spoonerism: "ឆ្អៅពុំមានឆិន", meaning: "ឆ្អិនពុំមានឆៅ", category: "general" },
  { id: 49, word: "ឆ្អែតឆ្អន់", spoonerism: "ឆ្អន់គ្រប់ក្រែត", meaning: "ឆ្អែតគ្រប់គ្រាន់", category: "general" },
  { id: 50, word: "ជ្រុលជ្រួស", spoonerism: "ជ្រួសដើរហ៊ុល", meaning: "ជ្រុលដើរហួស", category: "general" },
  { id: 51, word: "ជ្រោមជ្រែង", spoonerism: "ជ្រោមដោយចោមរែង", meaning: "ជ្រែងដោយចោមរោម", category: "general" },
  { id: 52, word: "ជាតិជៅ", spoonerism: "ជៅលើចុងភៀត", meaning: "ជាតិលើចុងភៅ", category: "funny" },
  { id: 53, word: "ឈូឆរ", spoonerism: "ឆរដោយអរអ៊ូ", meaning: "ឈូដោយអ៊ូអរ", category: "general" },
  { id: 54, word: "ឈ្ងុយឈ្ងប់", spoonerism: "ឈ្ងប់មិនឈុយ", meaning: "ឈ្ងុយមិនឈប់", category: "general" },
  { id: 55, word: "ឈ្លក់ឈ្លី", spoonerism: "ឈ្លីដោយញីញក់", meaning: "ឈ្លក់ដោយញក់ញី", category: "general" },
  { id: 56, word: "ញាប់ញ័រ", spoonerism: "ញាប់ដោយសន្ធ័រ", meaning: "ញ័រដោយសន្ធប់", category: "sad" },
  { id: 57, word: "ដាច់ដោច", spoonerism: "ដោចល្ហាច់", meaning: "ដាច់ល្ហោច", category: "sad" },
  { id: 58, word: "ដំណែដំណឹង", spoonerism: "ដំណែដោយហូរហឹង", meaning: "ដំណឹងដោយហូរហែ", category: "general" },
  { id: 59, word: "ដុកដាន់", spoonerism: "ដាន់រុកកួនដោយចិត្តប្រកុក", meaning: "ដុករុកកួនដោយចិត្តប្រកាន់", category: "general" },
  { id: 60, word: "តាក់តែង", spoonerism: "តាក់ឲ្យបានល្អចែង", meaning: "តែងឲ្យបានល្អជាក់", category: "general" },
  { id: 61, word: "តឹងតែង", spoonerism: "តែងដូចខ្សែខ្លឹង", meaning: "តឹងដូចខ្សែខ្លែង", category: "general" },
  { id: 62, word: "តូចតាច", spoonerism: "តាចគ្មានអំណូច", meaning: "តូចគ្មានអំណាច", category: "general" },
  { id: 63, word: "ថ្កុំថ្កើង", spoonerism: "ថ្កុំឧត្ដមឧត្ដើង", meaning: "ថ្កើងឧត្ដុង្គឧត្ដម", category: "general" },
  { id: 64, word: "ថ្នាក់ថ្នម", spoonerism: "ថ្នាក់មិនឲ្យអម", meaning: "ថ្នមមិនឲ្យអាក់", category: "love" },
  { id: 65, word: "ថ្លោះធ្លោយ", spoonerism: "ធ្លោយដោយការបណ្ដែតបណ្ដោះ", meaning: "ថ្លោះដោយការបណ្ដែតបណ្ដោយ", category: "general" },
  { id: 66, word: "ថ្មីថ្មោង", spoonerism: "ថ្មីព្រហ្មចារ៉ោង", meaning: "ថ្មោងព្រហ្មចារីយ៍", category: "love" },
  { id: 67, word: "ទាក់ទង", spoonerism: "ទងឲ្យត្រូវទំនាក់", meaning: "ទាក់ឲ្យត្រូវទំនង", category: "general" },
  { id: 68, word: "ធំធេង", spoonerism: "ធេងគួរឲ្យវង្វំ", meaning: "ធំគួរឲ្យវង្វេង", category: "general" },
  { id: 69, word: "ធ្ងន់ធ្ងរ", spoonerism: "ធ្ងរដូចនៅក្រោមគំនន់", meaning: "ធ្ងន់ដូចនៅក្រោមគំនរ", category: "general" },
  { id: 70, word: "នឹងនរ", spoonerism: "នរជំហឹង", meaning: "នឹងជំហរ", category: "general" },
  { id: 71, word: "បន្លែបន្លុក", spoonerism: "បន្លុកគ្រប់ម៉ែ", meaning: "បន្លែគ្រប់មុខ", category: "general" },
  { id: 72, word: "ប្រយ័ត្នប្រយែង", spoonerism: "ប្រយែងដោយខ្លួនអាត់", meaning: "ប្រយ័ត្នដោយខ្លួនឯង", category: "general" },
  { id: 73, word: "ប្រកៀកប្រកើយ", spoonerism: "ប្រកើយបម្រុងអៀក", meaning: "ប្រកៀកបម្រុងអើយ", category: "love" },
  { id: 74, word: "ផូរផង់", spoonerism: "ផង់ដោយត្រចូរ", meaning: "ផូរដោយត្រចង់", category: "love" },
  { id: 75, word: "ផ្ទុញផ្ទាល់", spoonerism: "ផ្ទាល់ធ្វើឲ្យទុញ", meaning: "ផ្ទុញធ្វើឲ្យទាល់", category: "general" },
  { id: 76, word: "ផ្អៀងផ្អង", spoonerism: "ផ្អងជាច្រើនដៀង", meaning: "ផ្អៀងជាច្រើនដង", category: "general" },
  { id: 77, word: "ផ្សារផ្សោរ", spoonerism: "ផ្សោរមានចារ", meaning: "ផ្សារមានចោរ", category: "funny" },
  { id: 78, word: "ផ្ទះសម្បែង", spoonerism: "សម្បែងអាត់", meaning: "សម្បត្តិឯង", category: "general" },
  { id: 79, word: "ពាក្យពេចន៍", spoonerism: "ពេចន៍ដែលគេរំលៀក", meaning: "ពាក្យដែលគេរំលេច", category: "general" },
  { id: 80, word: "ភ្លេងភ្លាត់", spoonerism: "ភ្លាត់នឹងមុំ", meaning: "ផ្លុំនឹងមាត់", category: "funny" },
  { id: 81, word: "មនុស្សម្នា", spoonerism: "ម្នាចាំការពុះ", meaning: "មនុស្សចាំការពារ", category: "general" },
  { id: 82, word: "មមើមមាយ", spoonerism: "មមាយនិយើ", meaning: "មមើនិយាយ", category: "funny" },
  { id: 83, word: "ម៉ឹងម៉ាត់", spoonerism: "ម៉ាត់ដោយដាច់ណឹង", meaning: "ម៉ឹងដោយដាច់ណាត់", category: "general" },
  { id: 84, word: "យូរយារ", spoonerism: "យារហួសច្រើនវេលូរ", meaning: "យូរហួសច្រើនវេលា", category: "general" },
  { id: 85, word: "យូរយ៉ាវ", spoonerism: "យ៉ាវទាល់តែស្រែកហ៊ូ", meaning: "យូរទាល់តែស្រែកហៅ", category: "funny" },
  { id: 86, word: "យំយែក", spoonerism: "យែកស្រុម", meaning: "យំស្រែក", category: "sad" },
  { id: 87, word: "រវើរវាយ", spoonerism: "រវាយនិយាយផ្ដេសផ្ដាសរាយមើ", meaning: "រវើនិយាយផ្ដេសផ្ដាសរាយមាយ", category: "funny" },
  { id: 88, word: "រួសរាយ", spoonerism: "រាយមាត់យ៉ាងពព្រួស", meaning: "រួសមាត់យ៉ាងពព្រាយ", category: "general" },
  { id: 89, word: "លះលែង", spoonerism: "លះគ្នាដាច់ជ្រះស្រឡែង", meaning: "លែងគ្នាដាច់ជ្រះស្រឡះ", category: "sad" },
  { id: 90, word: "ល្អល្អាច់", spoonerism: "ល្អាច់ដ", meaning: "ល្អដាច់", category: "love" },
  { id: 91, word: "ល្អិតល្អន់", spoonerism: "ល្អន់ដូចគេអង្កិត", meaning: "ល្អិតដូចគេអង្កន់", category: "general" },
  { id: 92, word: "ល្វីងល្វើយ", spoonerism: "ល្វើយគ្មានកោះត្រឹង", meaning: "ល្វីងគ្មានកោះត្រើយ", category: "sad" },
  { id: 93, word: "វង្វេងវង្វាន់", spoonerism: "វង្វាន់ច្រឡំស្មារតីកេង", meaning: "វង្វេងច្រឡំស្មារតីកាន់", category: "general" },
  { id: 94, word: "វត្តវ៉ា", spoonerism: "វ៉ាបញ្ចុះសីមាត់", meaning: "វត្តបញ្ចុះសីមា", category: "general" },
  { id: 95, word: "សងសឹក", spoonerism: "សឹកតបវិញដោយអំពើអាក្រក់ពន់ឡង", meaning: "សងតបវិញដោយអំពើអាក្រក់ពន្លឹក", category: "sad" },
  { id: 96, word: "សម្លសម្លុក", spoonerism: "សម្លុកបង់ប្រហ", meaning: "សម្លបង់ប្រហុក", category: "funny" },
  { id: 97, word: "ស្នេហ៍ស្នង", spoonerism: "ស្នងនៃមាសបែ", meaning: "ស្នេហ៍នៃមាសបង", category: "love" },
  { id: 98, word: "ស្ទុះស្ទា", spoonerism: "ស្ទារេរុះ", meaning: "ស្ទុះរេរា", category: "general" },
  { id: 99, word: "ហាមប្រាម", spoonerism: "ប្រាមដោយមានបម្រាប់", meaning: "ប្រាប់ដោយមានបម្រាម", category: "general" },
  { id: 100, word: "ហួងហែង", spoonerism: "ហែងសម្បត្តិទុកសម្រាប់ខ្លួនអួង", meaning: "ហួងសម្បត្តិទុកសម្រាប់ខ្លួនឯង", category: "general" },
  { id: 101, word: "ហូរហៀរ", spoonerism: "ហៀរដូចគេកួរ", meaning: "ហូរដូចគេកៀរ", category: "general" },
  { id: 102, word: "ហូរហែ", spoonerism: "ហែដូចខ្សូ", meaning: "ហូរដូចខ្សែ", category: "general" },
  { id: 103, word: "អៀនអន់", spoonerism: "អន់ព្រោះគេចំអៀន", meaning: "អៀនព្រោះគេចំអន់", category: "funny" },
  { id: 104, word: "អើតអើម", spoonerism: "អើមមើលដង្ហើត", meaning: "អើតមើលដង្ហើម", category: "general" },
  { id: 105, word: "អែបអប", spoonerism: "អបជារណែប", meaning: "អែបជារណប", category: "general" },
  { id: 106, word: "កោស", spoonerism: "កោសបាយ", meaning: "កាយបោស", category: "general" },
  { id: 107, word: "ដង្កាប់", spoonerism: "ដង្កាប់ចៀប", meaning: "ដង្កៀបចាប់", category: "general" },
  { id: 108, word: "បង្អោង", spoonerism: "បង្អោងតែក", meaning: "បង្អែកតោង", category: "general" },
  { id: 109, word: "ប្រកែក", spoonerism: "ប្រកែកបាន់", meaning: "ប្រកាន់បែក", category: "general" },
  { id: 110, word: "ភ្លឹក", spoonerism: "ភ្លឹកនេច", meaning: "ភ្លេចនឹក", category: "general" },
  { id: 111, word: "ដាំចេក", spoonerism: "ដេកចាំ", meaning: "ដាំចេក", category: "funny" },
  { id: 112, word: "ចាយបាន", spoonerism: "ចានបាយ", meaning: "ចាយបាន", category: "funny" },
  { id: 113, word: "ឆ្នាំងបាយ", spoonerism: "ឆ្នាយបាំង", meaning: "ឆ្នាំងបាយ", category: "funny" },
  { id: 114, word: "សុខចិត្ត", spoonerism: "សិតចុខ", meaning: "សុខចិត្ត", category: "funny" },
  { id: 115, word: "ចិត្តខ្មៅ", spoonerism: "ចៅខ្មិត", meaning: "ចិត្តខ្មៅ", category: "funny" },
];

/** Filter by category ("all" for every category) and a substring query over all three fields. */
export function filterSpoonerisms(list: Spoonerism[], category: SpoonerismCategory | "all", query: string): Spoonerism[] {
  const q = query.trim();
  return list.filter((w) => (category === "all" || w.category === category) && (!q || w.word.includes(q) || w.spoonerism.includes(q) || w.meaning.includes(q)));
}

/** The one-line form used in the shared image and for copying: word = spoonerism = meaning. */
export function formatSpoonerism(w: Pick<Spoonerism, "word" | "spoonerism" | "meaning">): string {
  return `${w.word} = ${w.spoonerism} = ${w.meaning}`;
}
