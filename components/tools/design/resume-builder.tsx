"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Camera, CopyPlus, Eraser, FileDown, FileText, Palette, Plus, Printer, QrCode, RotateCcw, Trash2, X } from "lucide-react";
import { ToolShell, Field, TextInput, TextArea, Select } from "@/components/ui/Shell";
import { Button } from "@/components/ui/Output";
import { STORAGE_KEYS, useLocalStorage, useToolState } from "@/lib/storage";
import { useLanguage } from "@/components/LanguageProvider";
import { toast } from "@/lib/toast";
import { recordExport } from "@/lib/export";
import { SOCIAL_NETWORKS, type SocialNetworkId } from "@/lib/social-links";
import { toolHref } from "@/lib/toolRoutes";
import {
  ACCENTS, BLANK, DEFAULT_DESIGN, EXAMPLE, FONTS, TEMPLATE_GROUPS, TEMPLATES, nextId, normalizeResume,
  type Education, type Experience, type FontId, type ResumeData, type ResumeDesign, type SocialLink, type TemplateGroup,
} from "./_resume-data";
import { A4_HEIGHT, A4_WIDTH, ResumePage, pageCuts } from "./_resume-preview";
import { BrandIcon } from "./_resume-parts";

const chip = (active: boolean) =>
  `ui-touch inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
    active ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--on-gold)]" : "border-[var(--ground-line)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
  }`;
const ghostBtn =
  "ui-touch inline-flex items-center gap-1.5 rounded-md border border-[var(--ground-line)] px-3 py-2 text-sm text-[var(--ink-dim)] transition hover:text-[var(--ink)] disabled:opacity-50";
/** A CV kept in "My CVs": the editor works on one copy at a time (resume-builder:state / :design). */
type SavedCv = { id: string; label: string; data: ResumeData; design: ResumeDesign; savedAt: string };
const MAX_SAVED_CVS = 8;
// Photos are stored as data URLs, so the list is capped well below the browser's ~5 MB storage limit.
const MAX_LIBRARY_CHARS = 3_500_000;

const iconBtn =
  "ui-touch flex items-center justify-center rounded-md p-2 text-[var(--ink-dim)] transition hover:bg-[var(--ground)] hover:text-[var(--ink)] disabled:opacity-30";

function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="space-y-4 rounded-xl border border-[var(--ground-line)] bg-[var(--ground-raised)] p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-sm font-semibold text-[var(--on-gold)]">{n}</span>
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-[var(--ink)]">{title}</h3>
          {hint && <p className="text-xs text-[var(--ink-dim)]">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

/** The A4 page scaled to its container, with dashed lines where PDF pages will break. */
function ScaledPage({ data, design, placeholderName, pageRef, label, cutsLabel }: {
  data: ResumeData; design: ResumeDesign; placeholderName: string; pageRef?: React.RefObject<HTMLDivElement | null>;
  label: string; cutsLabel?: (page: number) => string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(A4_WIDTH);
  const [height, setHeight] = useState(A4_HEIGHT);
  const [cuts, setCuts] = useState<number[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const scale = Math.min(1, width / A4_WIDTH);
  useLayoutEffect(() => {
    const page = innerRef.current?.firstElementChild as HTMLElement | null;
    if (!page) return;
    setHeight(page.offsetHeight);
    if (cutsLabel) setCuts(pageCuts(page));
  }, [data, design, scale, cutsLabel]);

  return (
    <div ref={boxRef} className="w-full" aria-label={label} role="img">
      <div className="relative overflow-hidden rounded-md shadow-[var(--shadow-elev)] ring-1 ring-black/5" style={{ height: height * scale }}>
        <div ref={(node) => { innerRef.current = node; if (pageRef) pageRef.current = node?.firstElementChild as HTMLDivElement | null; }} data-resume-scale style={{ width: A4_WIDTH, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <ResumePage data={data} design={design} placeholderName={placeholderName} />
        </div>
        {cutsLabel && cuts.map((cut, index) => (
          <div key={cut} className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-[var(--danger)]/60" style={{ top: cut * scale }}>
            <span className="absolute right-2 top-1 rounded bg-[var(--danger)] px-1.5 py-0.5 text-[10px] font-semibold text-white">{cutsLabel(index + 2)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ResumeBuilder() {
  const { text: t } = useLanguage();
  const [saved, setSaved] = useToolState<ResumeData>("resume-builder:state", EXAMPLE);
  const [design, setDesign] = useToolState<ResumeDesign>("resume-builder:design", DEFAULT_DESIGN);
  // Not a useToolState: the page's "Reset" clears the open CV, never the whole list of saved ones.
  const { value: library, setValue: setLibrary } = useLocalStorage<SavedCv[]>(STORAGE_KEYS.toolState("resume-builder:library"), []);
  const [activeCv, setActiveCv] = useToolState<string>("resume-builder:active", "");
  const data = useMemo(() => normalizeResume(saved), [saved]);
  const setData = (update: (d: ResumeData) => ResumeData) => setSaved((current) => update(normalizeResume(current)));
  const patch = (p: Partial<ResumeData>) => setData((d) => ({ ...d, ...p }));
  const patchDesign = (p: Partial<ResumeDesign>) => setDesign((d) => ({ ...DEFAULT_DESIGN, ...d, ...p }));
  const fullDesign = { ...DEFAULT_DESIGN, ...design };
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [group, setGroup] = useState<TemplateGroup | "all">("all");
  const [busy, setBusy] = useState<"" | "pdf" | "docx">("");
  const pageRef = useRef<HTMLDivElement | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const placeholderName = t("Your name", "ឈ្មោះរបស់អ្នក");
  const pageLabel = useMemo(() => (page: number) => t(`Page ${page}`, `ទំព័រ ${page}`), [t]);
  const thumbData = data.name.trim() || data.experience.some((e) => e.role) ? data : EXAMPLE;

  // "My CVs": the working copy is the truth for the open CV; it is written back to the list when you save,
  // switch to another CV or make a copy.
  const cvLabel = (d: ResumeData, taken: string[]) => {
    const base = d.name.trim() || t("Untitled CV", "CV គ្មានចំណងជើង");
    let label = base;
    for (let n = 2; taken.includes(label); n++) label = `${base} (${n})`;
    return label;
  };
  const writeLibrary = (next: SavedCv[]) => {
    if (JSON.stringify(next).length > MAX_LIBRARY_CHARS) {
      toast(t("Not enough room on this device. Delete a saved CV or use a smaller photo.", "ទំហំផ្ទុកលើឧបករណ៍នេះមិនគ្រប់គ្រាន់។ សូមលុប CV ដែលបានរក្សាទុក ឬប្រើរូបថតតូចជាងនេះ។"), "error");
      return false;
    }
    setLibrary(next);
    return true;
  };
  const withCurrent = (list: SavedCv[]) =>
    list.map((cv) => (cv.id === activeCv ? { ...cv, data, design: fullDesign, savedAt: new Date().toISOString() } : cv));
  const saveCopy = () => {
    if (library.length >= MAX_SAVED_CVS) {
      toast(t(`You can keep up to ${MAX_SAVED_CVS} CVs. Delete one first.`, `អ្នកអាចរក្សាទុក CV បានរហូតដល់ ${MAX_SAVED_CVS}។ សូមលុបមួយជាមុនសិន។`), "error");
      return;
    }
    const id = `cv-${Date.now().toString(36)}`;
    const entry: SavedCv = { id, label: cvLabel(data, library.map((cv) => cv.label)), data, design: fullDesign, savedAt: new Date().toISOString() };
    if (writeLibrary([...withCurrent(library), entry])) {
      setActiveCv(id);
      toast(t(`Saved as “${entry.label}”`, `បានរក្សាទុកជា «${entry.label}»`), "success");
    }
  };
  const openCv = (id: string) => {
    const target = library.find((cv) => cv.id === id);
    if (!target || id === activeCv) return;
    if (activeCv && !writeLibrary(withCurrent(library))) return;
    setSaved(target.data);
    setDesign(target.design);
    setActiveCv(id);
  };
  const deleteCv = () => {
    const target = library.find((cv) => cv.id === activeCv);
    if (!target) return;
    if (!window.confirm(t(`Delete “${target.label}” from this device?`, `លុប «${target.label}» ចេញពីឧបករណ៍នេះ?`))) return;
    setLibrary(library.filter((cv) => cv.id !== activeCv));
    setActiveCv("");
  };
  const activeEntry = library.find((cv) => cv.id === activeCv);
  /** Starting over keeps the open CV in the list as it was, then works on a new unsaved one. */
  const startFresh = (next: ResumeData) => {
    if (activeEntry && !writeLibrary(withCurrent(library))) return;
    setActiveCv("");
    setSaved(next);
  };

  const updateExp = (id: number, p: Partial<Experience>) => setData((d) => ({ ...d, experience: d.experience.map((e) => (e.id === id ? { ...e, ...p } : e)) }));
  const updateLink = (id: number, p: Partial<SocialLink>) => setData((d) => ({ ...d, socials: d.socials.map((l) => (l.id === id ? { ...l, ...p } : l)) }));
  const qrCount = data.socials.filter((l) => l.qr && l.handle.trim()).length;
  const updateEdu = (id: number, p: Partial<Education>) => setData((d) => ({ ...d, education: d.education.map((e) => (e.id === id ? { ...e, ...p } : e)) }));
  function move<T>(items: T[], index: number, by: number): T[] {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    return next;
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    try {
      const { loadPhoto } = await import("./_resume-export");
      patch({ photo: await loadPhoto(file) });
    } catch {
      toast(t("That image couldn't be read. Try a JPG or PNG photo.", "មិនអាចអានរូបភាពនោះបានទេ។ សូមសាករូបថត JPG ឬ PNG។"), "error");
    }
  }

  async function download(kind: "pdf" | "docx") {
    setBusy(kind);
    try {
      const mod = await import("./_resume-export");
      if (kind === "pdf") {
        if (!pageRef.current) throw new Error("no page");
        await mod.exportPdf(pageRef.current, data, fullDesign);
      } else {
        await mod.exportDocx(data, fullDesign);
      }
      recordExport();
    } catch (error) {
      console.error("CV export failed", error);
      toast(t("Export failed. Please try again.", "ការនាំចេញបរាជ័យ។ សូមព្យាយាមម្តងទៀត។"), "error");
    } finally {
      setBusy("");
    }
  }

  const actions = (
    <div className="flex flex-wrap gap-2">
      <Button type="button" className="inline-flex items-center gap-1.5" disabled={busy !== ""} onClick={() => download("pdf")}>
        <FileDown size={16} aria-hidden /> {busy === "pdf" ? t("Making PDF…", "កំពុងបង្កើត PDF…") : t("Download PDF", "ទាញយក PDF")}
      </Button>
      <button type="button" className={ghostBtn} disabled={busy !== ""} onClick={() => download("docx")}>
        <FileText size={16} aria-hidden /> {busy === "docx" ? t("Making Word file…", "កំពុងបង្កើតឯកសារ Word…") : t("Download Word", "ទាញយក Word")}
      </button>
      <button type="button" className={ghostBtn} onClick={() => window.print()}>
        <Printer size={16} aria-hidden /> {t("Print", "បោះពុម្ព")}
      </button>
    </div>
  );

  return (
    <ToolShell
      title="Resume / CV Builder"
      khmerTitle="បង្កើត CV"
      description="Pick a template, add your photo and details, and watch your A4 CV update live. Download it as PDF or Word."
      descriptionKm="ជ្រើសរើសគំរូ បន្ថែមរូបថត និងព័ត៌មានរបស់អ្នក ហើយមើល CV ទំហំ A4 ប្តូរភ្លាមៗ។ ទាញយកជា PDF ឬ Word។"
    >
      <style>{`
        @media print {
          @page { size: A4; margin: 0; }
          body * { visibility: hidden; }
          #resume-print, #resume-print * { visibility: visible; }
          #resume-print { position: absolute; left: 0; top: 0; }
          #resume-print [data-resume-scale] { transform: none !important; }
          #resume-print > div { box-shadow: none !important; height: auto !important; overflow: visible !important; }
          #resume-print .border-dashed { display: none; }
        }
      `}</style>

      {/* Templates */}
      <section className="print:hidden" aria-labelledby="cv-templates">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 id="cv-templates" className="text-sm font-semibold text-[var(--ink)]">
            {t(`Choose a template (${TEMPLATES.length})`, `ជ្រើសរើសគំរូ (${TEMPLATES.length})`)}
          </h3>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Template style", "រចនាបថគំរូ")}>
            {TEMPLATE_GROUPS.map((g) => (
              <button key={g.id} type="button" className={chip(group === g.id)} aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
                {t(g.en, g.km)}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2 lg:flex-wrap lg:overflow-visible">
          {TEMPLATES.filter((tpl) => group === "all" || tpl.group === group).map((tpl) => {
            const active = fullDesign.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => patchDesign({ template: tpl.id })}
                aria-pressed={active}
                className={`w-[8.5rem] shrink-0 snap-start rounded-lg border-2 p-1.5 text-left transition ${active ? "border-[var(--gold)]" : "border-transparent hover:border-[var(--ground-line)]"}`}
              >
                <div className="pointer-events-none overflow-hidden rounded bg-white ring-1 ring-black/10" style={{ height: A4_HEIGHT * 0.155 }} aria-hidden>
                  <div style={{ width: A4_WIDTH, transform: "scale(0.155)", transformOrigin: "top left" }}>
                    <ResumePage data={thumbData} design={{ ...fullDesign, template: tpl.id }} placeholderName={placeholderName} />
                  </div>
                </div>
                <span className="mt-1.5 block text-sm font-semibold text-[var(--ink)]">{t(tpl.en, tpl.km)}</span>
                <span className="block text-[11px] leading-snug text-[var(--ink-dim)]">{t(tpl.noteEn, tpl.noteKm)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Design */}
      <section className="flex flex-wrap items-center gap-x-6 gap-y-3 print:hidden" aria-label={t("Design", "ការរចនា")}>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[var(--ink-dim)]">{t("Colour", "ពណ៌")}</span>
          {ACCENTS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => patchDesign({ accent: color })}
              aria-label={t(`Colour ${color}`, `ពណ៌ ${color}`)}
              aria-pressed={fullDesign.accent === color}
              className={`h-7 w-7 rounded-full ring-offset-2 ring-offset-[var(--ground)] transition ${fullDesign.accent === color ? "ring-2 ring-[var(--ink)]" : ""}`}
              style={{ background: color }}
            />
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--ink-dim)]">{t("Font", "ពុម្ពអក្សរ")}</span>
          {(Object.keys(FONTS) as FontId[]).map((font) => (
            <button key={font} type="button" className={chip(fullDesign.font === font)} aria-pressed={fullDesign.font === font} onClick={() => patchDesign({ font })}>
              {t(FONTS[font].en, FONTS[font].km)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[var(--ink-dim)]">{t("CV language", "ភាសា CV")}</span>
          <button type="button" className={chip(fullDesign.cvLang === "en")} aria-pressed={fullDesign.cvLang === "en"} onClick={() => patchDesign({ cvLang: "en" })}>English</button>
          <button type="button" className={chip(fullDesign.cvLang === "km")} aria-pressed={fullDesign.cvLang === "km"} onClick={() => patchDesign({ cvLang: "km" })}>ខ្មែរ</button>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        {/* On phones the download buttons sit with the preview instead. */}
        <div className="hidden lg:block">{actions}</div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-medium text-[var(--ink-dim)]">
            {t("My CVs", "CV របស់ខ្ញុំ")}
            <Select className="!w-auto min-w-[10rem]" value={activeEntry ? activeCv : ""} onChange={(e) => openCv(e.target.value)} aria-label={t("Open a saved CV", "បើក CV ដែលបានរក្សាទុក")}>
              {!activeEntry && <option value="">{t("Not saved yet", "មិនទាន់រក្សាទុក")}</option>}
              {library.map((cv) => (
                <option key={cv.id} value={cv.id}>{cv.label}</option>
              ))}
            </Select>
          </label>
          <button type="button" className={ghostBtn} onClick={saveCopy}>
            <CopyPlus size={16} aria-hidden /> {activeEntry ? t("Save a copy", "រក្សាទុកច្បាប់ចម្លង") : t("Save this CV", "រក្សាទុក CV នេះ")}
          </button>
          {activeEntry && (
            <button type="button" className={`${ghostBtn} hover:!text-[var(--danger)]`} onClick={deleteCv} aria-label={t(`Delete “${activeEntry.label}”`, `លុប «${activeEntry.label}»`)}>
              <Trash2 size={16} aria-hidden />
            </button>
          )}
          <button type="button" className={ghostBtn} onClick={() => startFresh(BLANK)}>
            <Eraser size={16} aria-hidden /> {t("Start blank", "ចាប់ផ្តើមទទេ")}
          </button>
          <button type="button" className={ghostBtn} onClick={() => startFresh(EXAMPLE)}>
            <RotateCcw size={16} aria-hidden /> {t("Load example", "ផ្ទុកឧទាហរណ៍")}
          </button>
        </div>
      </div>

      {/* Phones: switch between the form and the page. */}
      <div ref={tabsRef} role="tablist" aria-label={t("View", "មើល")} className="sticky top-16 scroll-mt-16 z-10 grid grid-cols-2 gap-1 rounded-full border border-[var(--ground-line)] bg-[var(--ground)] p-1 lg:hidden print:hidden">
        {(["edit", "preview"] as const).map((v) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} onClick={() => { setView(v); tabsRef.current?.scrollIntoView({ block: "start" }); }} className={`rounded-full py-2 text-sm font-semibold transition ${view === v ? "bg-[var(--gold)] text-[var(--on-gold)]" : "text-[var(--ink-dim)]"}`}>
            {v === "edit" ? t("Edit", "កែសម្រួល") : t("Preview", "មើលជាមុន")}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
        <div className={`min-w-0 space-y-4 print:hidden ${view === "preview" ? "hidden lg:block" : ""}`}>
          <Step n={1} title={t("Personal details", "ព័ត៌មានផ្ទាល់ខ្លួន")}>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => photoInput.current?.click()}
                className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[var(--ground-line)] text-[var(--ink-dim)] hover:text-[var(--ink)]"
                aria-label={data.photo ? t("Change photo", "ប្តូររូបថត") : t("Add photo", "បន្ថែមរូបថត")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                {data.photo ? <img src={data.photo} alt="" className="h-full w-full object-cover" /> : <Camera size={24} aria-hidden />}
              </button>
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={ghostBtn} onClick={() => photoInput.current?.click()}>
                    <Camera size={16} aria-hidden /> {data.photo ? t("Change photo", "ប្តូររូបថត") : t("Add photo", "បន្ថែមរូបថត")}
                  </button>
                  {data.photo && (
                    <button type="button" className={ghostBtn} onClick={() => patch({ photo: "" })}>
                      <X size={16} aria-hidden /> {t("Remove", "លុប")}
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  {(["circle", "square"] as const).map((shape) => (
                    <button key={shape} type="button" className={chip(fullDesign.photoShape === shape)} aria-pressed={fullDesign.photoShape === shape} onClick={() => patchDesign({ photoShape: shape })}>
                      {shape === "circle" ? t("Round", "មូល") : t("Square", "ការ៉េ")}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-[var(--ink-dim)]">{t("Your photo stays on this device.", "រូបថតរបស់អ្នកនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។")}</p>
              </div>
              <input ref={photoInput} type="file" accept="image/*" className="hidden" onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" labelKm="ឈ្មោះពេញ"><TextInput value={data.name} onChange={(e) => patch({ name: e.target.value })} placeholder={t("e.g. Sok Dara", "ឧ. សុខ ដារា")} autoComplete="name" /></Field>
              <Field label="Job title" labelKm="តំណែងការងារ"><TextInput value={data.title} onChange={(e) => patch({ title: e.target.value })} placeholder={t("e.g. Accountant", "ឧ. គណនេយ្យករ")} /></Field>
              <Field label="Email" labelKm="អ៊ីមែល"><TextInput type="email" value={data.email} onChange={(e) => patch({ email: e.target.value })} autoComplete="email" /></Field>
              <Field label="Phone" labelKm="ទូរស័ព្ទ"><TextInput type="tel" value={data.phone} onChange={(e) => patch({ phone: e.target.value })} autoComplete="tel" /></Field>
              <Field label="City / address" labelKm="ទីក្រុង / អាសយដ្ឋាន"><TextInput value={data.location} onChange={(e) => patch({ location: e.target.value })} /></Field>
              <Field label="Website or LinkedIn" labelKm="គេហទំព័រ ឬ LinkedIn"><TextInput value={data.website} onChange={(e) => patch({ website: e.target.value })} placeholder={t("Optional", "មិនចាំបាច់")} /></Field>
            </div>
          </Step>

          <Step
            n={2}
            title={t("Social links and QR codes", "តំណបណ្តាញសង្គម និងកូដ QR")}
            hint={t("Links show with their icons. Turn on QR to print a code employers can scan (up to 3).", "តំណបង្ហាញជាមួយរូបតំណាង។ បើក QR ដើម្បីបោះពុម្ពកូដដែលនិយោជកអាចស្កេនបាន (រហូតដល់ 3)។")}
          >
            {data.socials.map((link) => (
              <div key={link.id} className="space-y-2 rounded-lg border border-[var(--ground-line)] bg-[var(--ground)] p-3">
                <div className="grid gap-2 sm:grid-cols-[11rem_minmax(0,1fr)]">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--ink-dim)]"><BrandIcon network={link.network} size={18} /></span>
                    <Select aria-label={t("Network", "បណ្តាញ")} value={link.network} onChange={(e) => updateLink(link.id, { network: e.target.value as SocialNetworkId })}>
                      {SOCIAL_NETWORKS.map((n) => <option key={n.id} value={n.id}>{t(n.name, n.km)}</option>)}
                    </Select>
                  </div>
                  <TextInput
                    aria-label={t("Username or link", "ឈ្មោះអ្នកប្រើ ឬតំណ")}
                    value={link.handle}
                    onChange={(e) => updateLink(link.id, { handle: e.target.value })}
                    placeholder={t("Username or full link", "ឈ្មោះអ្នកប្រើ ឬតំណពេញ")}
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className={chip(link.qr)}
                    aria-pressed={link.qr}
                    disabled={!link.qr && qrCount >= 3}
                    onClick={() => updateLink(link.id, { qr: !link.qr })}
                  >
                    <QrCode size={14} aria-hidden /> {t("QR code", "កូដ QR")}
                  </button>
                  {link.handle.trim() && (
                    <Link className={ghostBtn} href={`${toolHref("qr-generator")}?social=${link.network}&handle=${encodeURIComponent(link.handle.trim())}`} target="_blank">
                      <Palette size={14} aria-hidden /> {t("Style this QR", "រចនា QR នេះ")}
                    </Link>
                  )}
                  <button type="button" className={`${iconBtn} ml-auto hover:text-[var(--danger)]`} onClick={() => setData((d) => ({ ...d, socials: d.socials.filter((l) => l.id !== link.id) }))} aria-label={t("Remove this link", "លុបតំណនេះ")}>
                    <Trash2 size={16} aria-hidden />
                  </button>
                </div>
              </div>
            ))}
            <button type="button" className={ghostBtn} onClick={() => setData((d) => ({ ...d, socials: [...d.socials, { id: nextId(d.socials), network: d.socials.length ? "facebook" : "linkedin", handle: "", qr: false }] }))}>
              <Plus size={16} aria-hidden /> {t("Add a link", "បន្ថែមតំណ")}
            </button>
          </Step>

          <Step n={3} title={t("Profile", "ប្រវត្តិសង្ខេប")} hint={t("Two or three sentences: who you are and what you're good at.", "ពីរ ឬបីប្រយោគ៖ អ្នកជានរណា និងពូកែអ្វី។")}>
            <TextArea rows={4} value={data.summary} onChange={(e) => patch({ summary: e.target.value })} />
          </Step>

          <Step n={4} title={t("Work experience", "បទពិសោធន៍ការងារ")} hint={t("Newest first. Leave End empty if you still work there.", "ថ្មីបំផុតមុន។ ទុក «បញ្ចប់» ទទេ ប្រសិនបើអ្នកនៅធ្វើការនៅទីនោះ។")}>
            {data.experience.map((exp, i) => (
              <div key={exp.id} className="space-y-3 rounded-lg border border-[var(--ground-line)] bg-[var(--ground)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-semibold text-[var(--ink)]">{exp.role || exp.company || t(`Job ${i + 1}`, `ការងារទី ${i + 1}`)}</span>
                  <div className="flex shrink-0">
                    <button type="button" className={iconBtn} disabled={i === 0} onClick={() => setData((d) => ({ ...d, experience: move(d.experience, i, -1) }))} aria-label={t("Move up", "ផ្លាស់ឡើងលើ")}><ArrowUp size={16} aria-hidden /></button>
                    <button type="button" className={iconBtn} disabled={i === data.experience.length - 1} onClick={() => setData((d) => ({ ...d, experience: move(d.experience, i, 1) }))} aria-label={t("Move down", "ផ្លាស់ចុះក្រោម")}><ArrowDown size={16} aria-hidden /></button>
                    <button type="button" className={`${iconBtn} hover:text-[var(--danger)]`} onClick={() => setData((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== exp.id) }))} aria-label={t("Remove this job", "លុបការងារនេះ")}><Trash2 size={16} aria-hidden /></button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Job title" labelKm="តំណែង"><TextInput value={exp.role} onChange={(e) => updateExp(exp.id, { role: e.target.value })} /></Field>
                  <Field label="Company" labelKm="ក្រុមហ៊ុន"><TextInput value={exp.company} onChange={(e) => updateExp(exp.id, { company: e.target.value })} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <Field label="Start" labelKm="ចាប់ផ្តើម"><TextInput value={exp.start} onChange={(e) => updateExp(exp.id, { start: e.target.value })} placeholder={t("e.g. 2022", "ឧ. 2022")} /></Field>
                  <Field label="End" labelKm="បញ្ចប់"><TextInput value={exp.end} onChange={(e) => updateExp(exp.id, { end: e.target.value })} placeholder={t("Present", "បច្ចុប្បន្ន")} /></Field>
                  <div className="col-span-2 sm:col-span-1">
                    <Field label="City" labelKm="ទីក្រុង"><TextInput value={exp.location} onChange={(e) => updateExp(exp.id, { location: e.target.value })} placeholder={t("Optional", "មិនចាំបាច់")} /></Field>
                  </div>
                </div>
                <Field label="What you did" labelKm="អ្វីដែលអ្នកបានធ្វើ" hint="one point per line" hintKm="មួយចំណុចក្នុងមួយបន្ទាត់">
                  <TextArea rows={3} value={exp.details} onChange={(e) => updateExp(exp.id, { details: e.target.value })} placeholder={t("Main tasks and results", "ភារកិច្ចសំខាន់ៗ និងលទ្ធផល")} />
                </Field>
              </div>
            ))}
            <button type="button" className={ghostBtn} onClick={() => setData((d) => ({ ...d, experience: [...d.experience, { id: nextId(d.experience), role: "", company: "", location: "", start: "", end: "", details: "" }] }))}>
              <Plus size={16} aria-hidden /> {t("Add a job", "បន្ថែមការងារ")}
            </button>
          </Step>

          <Step n={5} title={t("Education", "ការសិក្សា")}>
            {data.education.map((edu, i) => (
              <div key={edu.id} className="space-y-3 rounded-lg border border-[var(--ground-line)] bg-[var(--ground)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-semibold text-[var(--ink)]">{edu.degree || edu.school || t(`School ${i + 1}`, `សាលាទី ${i + 1}`)}</span>
                  <div className="flex shrink-0">
                    <button type="button" className={iconBtn} disabled={i === 0} onClick={() => setData((d) => ({ ...d, education: move(d.education, i, -1) }))} aria-label={t("Move up", "ផ្លាស់ឡើងលើ")}><ArrowUp size={16} aria-hidden /></button>
                    <button type="button" className={iconBtn} disabled={i === data.education.length - 1} onClick={() => setData((d) => ({ ...d, education: move(d.education, i, 1) }))} aria-label={t("Move down", "ផ្លាស់ចុះក្រោម")}><ArrowDown size={16} aria-hidden /></button>
                    <button type="button" className={`${iconBtn} hover:text-[var(--danger)]`} onClick={() => setData((d) => ({ ...d, education: d.education.filter((e) => e.id !== edu.id) }))} aria-label={t("Remove this school", "លុបសាលានេះ")}><Trash2 size={16} aria-hidden /></button>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Degree or course" labelKm="សញ្ញាបត្រ ឬវគ្គសិក្សា"><TextInput value={edu.degree} onChange={(e) => updateEdu(edu.id, { degree: e.target.value })} /></Field>
                  <Field label="School" labelKm="សាលារៀន"><TextInput value={edu.school} onChange={(e) => updateEdu(edu.id, { school: e.target.value })} /></Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start" labelKm="ចាប់ផ្តើម"><TextInput value={edu.start} onChange={(e) => updateEdu(edu.id, { start: e.target.value })} /></Field>
                  <Field label="End" labelKm="បញ្ចប់"><TextInput value={edu.end} onChange={(e) => updateEdu(edu.id, { end: e.target.value })} /></Field>
                </div>
                <Field label="Notes" labelKm="កំណត់ចំណាំ" hint="optional" hintKm="មិនចាំបាច់">
                  <TextArea rows={2} value={edu.details} onChange={(e) => updateEdu(edu.id, { details: e.target.value })} placeholder={t("e.g. Graduated with honours", "ឧ. បញ្ចប់ការសិក្សាដោយកិត្តិយស")} />
                </Field>
              </div>
            ))}
            <button type="button" className={ghostBtn} onClick={() => setData((d) => ({ ...d, education: [...d.education, { id: nextId(d.education), degree: "", school: "", start: "", end: "", details: "" }] }))}>
              <Plus size={16} aria-hidden /> {t("Add a school", "បន្ថែមសាលា")}
            </button>
          </Step>

          <Step n={6} title={t("Skills and more", "ជំនាញ និងផ្សេងៗ")}>
            <Field label="Skills" labelKm="ជំនាញ" hint="separate with commas; add a level like 80% or 4/5 for bars" hintKm="បំបែកដោយសញ្ញាក្បៀស; បន្ថែមកម្រិតដូចជា 80% ឬ 4/5 ដើម្បីបង្ហាញរបារ">
              <TextArea rows={2} value={data.skills} onChange={(e) => patch({ skills: e.target.value })} placeholder={t("e.g. Excel, Customer service, Accounting", "ឧ. Excel, សេវាអតិថិជន, គណនេយ្យ")} />
            </Field>
            <Field label="Languages" labelKm="ភាសា" hint="one per line" hintKm="មួយក្នុងមួយបន្ទាត់">
              <TextArea rows={2} value={data.languages} onChange={(e) => patch({ languages: e.target.value })} placeholder={t("e.g. Khmer — Native, or English 80%", "ឧ. ខ្មែរ — ភាសាកំណើត ឬ អង់គ្លេស 80%")} />
            </Field>
            <Field label="Certificates" labelKm="វិញ្ញាបនបត្រ" hint="one per line" hintKm="មួយក្នុងមួយបន្ទាត់">
              <TextArea rows={2} value={data.certificates} onChange={(e) => patch({ certificates: e.target.value })} />
            </Field>
            <Field label="Interests" labelKm="ចំណូលចិត្ត" hint="separate with commas" hintKm="បំបែកដោយសញ្ញាក្បៀស">
              <TextInput value={data.interests} onChange={(e) => patch({ interests: e.target.value })} placeholder={t("e.g. Reading, Football, Travel", "ឧ. អានសៀវភៅ, បាល់ទាត់, ធ្វើដំណើរ")} />
            </Field>
            <Field label="References" labelKm="អ្នកធានា">
              <TextArea rows={2} value={data.references} onChange={(e) => patch({ references: e.target.value })} placeholder={t("e.g. Available on request", "ឧ. អាចផ្តល់ជូនតាមការស្នើសុំ")} />
            </Field>
          </Step>
        </div>

        <div className={`min-w-0 space-y-3 lg:sticky lg:top-20 ${view === "edit" ? "hidden lg:block" : ""} print:block`}>
          <div className="flex items-center justify-between gap-2 print:hidden">
            <h3 className="text-sm font-semibold text-[var(--ink)]">{t("Live preview (A4)", "មើលជាមុនផ្ទាល់ (A4)")}</h3>
            <span className="text-xs text-[var(--ink-dim)]">{t("Dashed lines show page breaks", "បន្ទាត់ដាច់ៗបង្ហាញការបំបែកទំព័រ")}</span>
          </div>
          <div className="lg:hidden print:hidden">{actions}</div>
          <div id="resume-print">
            <ScaledPage
              data={data}
              design={fullDesign}
              placeholderName={placeholderName}
              pageRef={pageRef}
              label={t("Your CV", "CV របស់អ្នក")}
              cutsLabel={pageLabel}
            />
          </div>
          <p className="text-xs leading-relaxed text-[var(--ink-dim)] print:hidden">
            {t(
              "PDF keeps the exact look. Word gives an editable file with the same content; it uses the fonts installed on the computer that opens it.",
              "PDF រក្សារូបរាងដដែល។ Word ផ្តល់ឯកសារដែលអាចកែបាន មានខ្លឹមសារដូចគ្នា ហើយប្រើពុម្ពអក្សរដែលបានដំឡើងលើកុំព្យូទ័រដែលបើកវា។",
            )}
          </p>
        </div>
      </div>

      <div className="space-y-1 border-t border-[var(--ground-line)] pt-4 text-xs text-[var(--ink-dim)] print:hidden">
        <p className="font-semibold text-[var(--ink)]">{t("Source & credits", "ប្រភព និងការទទួលស្គាល់")}</p>
        <p>{t("Layouts are original to 123 Toolbox. PDF: html2canvas (MIT) and jsPDF (MIT). Word: docx (MIT). QR codes: qrcode-generator (MIT). Social icons: Simple Icons (CC0); brand names and logos belong to their owners. Everything runs in your browser; nothing is uploaded.", "ប្លង់ជាការរចនាដើមរបស់ 123 Toolbox។ PDF៖ html2canvas (MIT) និង jsPDF (MIT)។ Word៖ docx (MIT)។ កូដ QR៖ qrcode-generator (MIT)។ រូបតំណាងបណ្តាញសង្គម៖ Simple Icons (CC0); ឈ្មោះ និងនិមិត្តសញ្ញាម៉ាកជាកម្មសិទ្ធិរបស់ម្ចាស់។ អ្វីៗទាំងអស់ដំណើរការក្នុងកម្មវិធីរុករករបស់អ្នក គ្មានអ្វីត្រូវបានផ្ទុកឡើងទេ។")}</p>
      </div>
    </ToolShell>
  );
}
