// Data model, sample content and design options for the Resume / CV Builder (resume-builder.tsx).

export type TemplateId =
  | "classic" | "modern" | "executive" | "minimal" | "timeline" | "ats"
  | "bold" | "split" | "cards" | "gradient" | "editorial" | "geometric" | "infographic" | "monogram" | "midnight";
export type TemplateGroup = "professional" | "creative" | "simple";
export type FontId = "sans" | "serif" | "display";
export type CvLang = "en" | "km";

export interface Experience {
  id: number;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  /** One point per line. */
  details: string;
}

export interface Education {
  id: number;
  degree: string;
  school: string;
  start: string;
  end: string;
  details: string;
}

export interface ResumeData {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  /** JPEG data URL (resized on upload) or "". */
  photo: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  /** Comma or line separated. */
  skills: string;
  /** One per line, e.g. "Khmer — Native". */
  languages: string;
  /** One per line. */
  certificates: string;
  /** Free text, e.g. "Available on request". */
  references: string;
}

export interface ResumeDesign {
  template: TemplateId;
  accent: string;
  font: FontId;
  photoShape: "circle" | "square";
  cvLang: CvLang;
}

export const TEMPLATES: { id: TemplateId; group: TemplateGroup; en: string; km: string; noteEn: string; noteKm: string }[] = [
  { id: "modern", group: "professional", en: "Modern", km: "ទំនើប", noteEn: "Coloured side column with photo", noteKm: "ជួរចំហៀងមានពណ៌ និងរូបថត" },
  { id: "executive", group: "professional", en: "Executive", km: "នាយកប្រតិបត្តិ", noteEn: "Bold banner across the top", noteKm: "បដាដិតនៅខាងលើ" },
  { id: "classic", group: "professional", en: "Classic", km: "បុរាណ", noteEn: "Centred heading, one column", noteKm: "ក្បាលកណ្តាល ជួរតែមួយ" },
  { id: "timeline", group: "professional", en: "Timeline", km: "បន្ទាត់ពេលវេលា", noteEn: "Experience on a timeline", noteKm: "បទពិសោធន៍លើបន្ទាត់ពេលវេលា" },
  { id: "infographic", group: "professional", en: "Infographic", km: "អ៊ីនហ្វូក្រាហ្វិក", noteEn: "Icons and year badges", noteKm: "រូបតំណាង និងស្លាកឆ្នាំ" },
  { id: "bold", group: "creative", en: "Bold", km: "ដិតខ្លាំង", noteEn: "Big colour header, photo overlap", noteKm: "ក្បាលពណ៌ធំ រូបថតត្រួតលើ" },
  { id: "split", group: "creative", en: "Split", km: "ពុះពីរ", noteEn: "Dark column with a full-width photo", noteKm: "ជួរងងឹត មានរូបថតពេញទទឹង" },
  { id: "gradient", group: "creative", en: "Gradient", km: "ពណ៌ជម្រាល", noteEn: "Colour wave header, centred photo", noteKm: "ក្បាលពណ៌ជម្រាល រូបថតកណ្តាល" },
  { id: "cards", group: "creative", en: "Cards", km: "កាត", noteEn: "Each section on its own card", noteKm: "ផ្នែកនីមួយៗនៅលើកាតដាច់ដោយឡែក" },
  { id: "geometric", group: "creative", en: "Geometric", km: "ធរណីមាត្រ", noteEn: "Playful circles and shapes", noteKm: "រង្វង់ និងរូបរាងរស់រវើក" },
  { id: "editorial", group: "creative", en: "Magazine", km: "ទស្សនាវដ្តី", noteEn: "Large serif name, two columns", noteKm: "ឈ្មោះអក្សរធំ ពីរជួរ" },
  { id: "monogram", group: "creative", en: "Monogram", km: "អក្សរកាត់", noteEn: "Initials badge, elegant and centred", noteKm: "ស្លាកអក្សរកាត់ ប្រណិត និងនៅកណ្តាល" },
  { id: "midnight", group: "creative", en: "Midnight", km: "រាត្រី", noteEn: "Dark page; best on screen", noteKm: "ទំព័រងងឹត; ល្អបំផុតលើអេក្រង់" },
  { id: "minimal", group: "simple", en: "Minimal", km: "សាមញ្ញ", noteEn: "Labels left, lots of white space", noteKm: "ស្លាកនៅខាងឆ្វេង មានចន្លោះច្រើន" },
  { id: "ats", group: "simple", en: "Plain (ATS)", km: "សាមញ្ញ (ATS)", noteEn: "No photo or columns; easiest for job-site software to read", noteKm: "គ្មានរូបថត ឬជួរ; កម្មវិធីគេហទំព័រការងារអានបានងាយបំផុត" },
];

export const TEMPLATE_GROUPS: { id: TemplateGroup | "all"; en: string; km: string }[] = [
  { id: "all", en: "All", km: "ទាំងអស់" },
  { id: "professional", en: "Professional", km: "អាជីព" },
  { id: "creative", en: "Creative", km: "ច្នៃប្រឌិត" },
  { id: "simple", en: "Simple", km: "សាមញ្ញ" },
];

export const ACCENTS = ["#1f4e79", "#0f766e", "#7c2d12", "#6d28d9", "#be123c", "#334155", "#b45309", "#0e7490", "#4d7c0f", "#db2777"];

export const FONTS: Record<FontId, { en: string; km: string; css: string; heading: string }> = {
  sans: { en: "Clean", km: "ស្អាត", css: "var(--font-kantumruy-pro), 'Khmer OS', system-ui, sans-serif", heading: "var(--font-kantumruy-pro), system-ui, sans-serif" },
  serif: { en: "Elegant", km: "ប្រណិត", css: "Georgia, 'Times New Roman', var(--font-siemreap), serif", heading: "var(--font-playfair), Georgia, var(--font-moul), serif" },
  display: { en: "Bold", km: "ដិត", css: "var(--font-kantumruy-pro), system-ui, sans-serif", heading: "var(--font-space-grotesk), var(--font-kantumruy-pro), sans-serif" },
};

/** Section headings printed on the CV, in the CV's own language (independent of the app language). */
export const HEADINGS: Record<CvLang, Record<string, string>> = {
  en: {
    profile: "Profile", experience: "Experience", education: "Education", skills: "Skills", languages: "Languages",
    certificates: "Certificates", references: "References", contact: "Contact", present: "Present",
  },
  km: {
    profile: "ប្រវត្តិសង្ខេប", experience: "បទពិសោធន៍ការងារ", education: "ការសិក្សា", skills: "ជំនាញ", languages: "ភាសា",
    certificates: "វិញ្ញាបនបត្រ", references: "អ្នកធានា", contact: "ទំនាក់ទំនង", present: "បច្ចុប្បន្ន",
  },
};

/** Sample content for a made-up person, shown on first visit and restored by "Load example". */
export const EXAMPLE: ResumeData = {
  name: "Sok Dara",
  title: "Frontend Developer",
  email: "sok.dara@example.com",
  phone: "+855 12 345 678",
  location: "Phnom Penh, Cambodia",
  website: "",
  photo: "",
  summary:
    "Frontend developer with 4+ years building bilingual Khmer–English web applications. Focused on fast, accessible interfaces and clear communication with clients.",
  experience: [
    {
      id: 1, role: "Frontend Developer", company: "Example Digital Co.", location: "Phnom Penh", start: "2022", end: "",
      details: "Built and maintained customer-facing React applications\nWorked with designers to ship a new bilingual design system\nMentored two junior developers",
    },
    {
      id: 2, role: "Junior Web Developer", company: "Sample Studio", location: "Phnom Penh", start: "2020", end: "2022",
      details: "Developed websites for local businesses\nImproved page speed and mobile layouts",
    },
  ],
  education: [{ id: 1, degree: "Bachelor of Computer Science", school: "Example University", start: "2016", end: "2020", details: "" }],
  skills: "React, TypeScript, Next.js, Tailwind CSS, Git, Figma",
  languages: "Khmer — Native\nEnglish — Fluent",
  certificates: "",
  references: "Available on request",
};

export const BLANK: ResumeData = {
  name: "", title: "", email: "", phone: "", location: "", website: "", photo: "", summary: "",
  experience: [{ id: 1, role: "", company: "", location: "", start: "", end: "", details: "" }],
  education: [{ id: 1, degree: "", school: "", start: "", end: "", details: "" }],
  skills: "", languages: "", certificates: "", references: "",
};

export const DEFAULT_DESIGN: ResumeDesign = { template: "modern", accent: ACCENTS[0], font: "sans", photoShape: "circle", cvLang: "en" };

export const nextId = (items: { id: number }[]) => items.reduce((max, item) => Math.max(max, item.id), 0) + 1;

export const lines = (text: string) => text.split("\n").map((line) => line.replace(/^\s*[-•*]\s*/, "").trim()).filter(Boolean);
export const list = (text: string) => text.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);

/** "2020 – 2022", "2022 – Present", or just one of them. */
export function period(start: string, end: string, present: string, hasEntry = true): string {
  const s = start.trim();
  const e = end.trim() || (s && hasEntry ? present : "");
  return s && e ? `${s} – ${e}` : s || e;
}

/** The earlier builder kept contact details in one line. */
type OldState = { contact?: string };

/** Accepts saved data from this version or the earlier single-template builder. */
export function normalizeResume(raw: unknown): ResumeData {
  if (!raw || typeof raw !== "object") return EXAMPLE;
  const value = raw as Partial<ResumeData>;
  const old = raw as OldState;
  const contact = (old.contact ?? "").split(/[·|]/).map((part) => part.trim()).filter(Boolean);
  const pick = (test: (part: string) => boolean) => contact.find(test) ?? "";
  const email = value.email ?? pick((part) => part.includes("@"));
  const phone = value.phone ?? pick((part) => /^\+?[\d\s()-]{6,}$/.test(part));
  const location = value.location ?? contact.filter((part) => part !== email && part !== phone).join(", ");
  return {
    ...BLANK,
    ...value,
    email,
    phone,
    location,
    experience: ((value.experience ?? []) as (Partial<Experience> & { id: number; desc?: string })[]).map((exp) => ({
      id: exp.id, role: exp.role ?? "", company: exp.company ?? "", location: exp.location ?? "",
      start: exp.start ?? "", end: exp.end ?? "", details: exp.details ?? exp.desc ?? "",
    })),
    education: ((value.education ?? []) as (Partial<Education> & { id: number; year?: string })[]).map((edu) => ({
      id: edu.id, degree: edu.degree ?? "", school: edu.school ?? "", start: edu.start ?? "",
      end: edu.end ?? edu.year ?? "", details: edu.details ?? "",
    })),
  };
}
