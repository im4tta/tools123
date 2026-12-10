// PDF and Word export for the Resume / CV Builder. PDF: html2canvas (MIT) + jsPDF (MIT), cutting pages between
// entries. Word: docx (MIT), a real editable document with the same content and accent colour.

import qrcodeLib from "qrcode-generator";
import { downloadBlob } from "@/lib/download";
import { A4_HEIGHT, A4_WIDTH, continuationFill, pageBackground, pageCuts } from "./_resume-preview";
import { HEADINGS, lines, list, period, withLevel, type ResumeData, type ResumeDesign } from "./_resume-data";
import { displayLink, profileUrl, socialNetwork } from "@/lib/social-links";

export function fileBase(data: ResumeData): string {
  const name = data.name.trim().replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_|_$/g, "");
  return name ? `${name}_CV` : "CV";
}

/** Captures the A4 page element and saves a multi-page PDF. */
export async function exportPdf(page: HTMLElement, data: ResumeData, design: ResumeDesign): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);
  if (document.fonts?.ready) await document.fonts.ready.catch(() => undefined);
  // Capture a full-size copy off screen: the builder shows the page scaled down, which html2canvas can't measure.
  const holder = document.createElement("div");
  holder.style.cssText = `position:fixed;left:-${A4_WIDTH + 100}px;top:0;width:${A4_WIDTH}px;pointer-events:none;`;
  const copy = page.cloneNode(true) as HTMLElement;
  holder.appendChild(copy);
  document.body.appendChild(holder);
  const scale = 2;
  let canvas: HTMLCanvasElement;
  let cuts: number[];
  try {
    cuts = pageCuts(copy);
    canvas = await html2canvas(copy, { scale, backgroundColor: "#ffffff", useCORS: true, logging: false, windowWidth: A4_WIDTH });
  } finally {
    holder.remove();
  }
  const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const mmPerPx = 210 / A4_WIDTH;
  const starts = [0, ...cuts];
  const topMargin = 40; // CSS px of space at the top of pages after the first
  starts.forEach((start, index) => {
    const end = index + 1 < starts.length ? starts[index + 1] : canvas.height / scale;
    const sliceHeight = Math.max(1, end - start);
    const offset = index === 0 ? 0 : topMargin;
    const slice = document.createElement("canvas");
    slice.width = canvas.width;
    slice.height = Math.round(Math.min(A4_HEIGHT, sliceHeight + offset) * scale);
    const ctx = slice.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = pageBackground(design);
    ctx.fillRect(0, 0, slice.width, slice.height);
    if (offset) {
      // Carry coloured columns and page backgrounds through the top margin.
      for (const fill of continuationFill(design)) {
        ctx.fillStyle = fill.color;
        ctx.fillRect((fill.x ?? 0) * scale, 0, fill.width * scale, offset * scale);
      }
    }
    ctx.drawImage(canvas, 0, start * scale, canvas.width, sliceHeight * scale, 0, offset * scale, canvas.width, sliceHeight * scale);
    if (index > 0) pdf.addPage();
    pdf.addImage(slice.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, (slice.height / scale) * mmPerPx);
  });
  pdf.setProperties({ title: `${data.name || "CV"}`, creator: "123 Toolbox" });
  pdf.save(`${fileBase(data)}.pdf`);
}

function dataUrlBytes(dataUrl: string): Uint8Array | null {
  const base64 = dataUrl.split(",")[1];
  if (!base64) return null;
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Builds an editable .docx with the CV's content: name, contact, photo, then each section. */
export async function exportDocx(data: ResumeData, design: ResumeDesign): Promise<void> {
  const { AlignmentType, BorderStyle, Document, ExternalHyperlink, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } = await import("docx");
  const h = HEADINGS[design.cvLang];
  const accent = design.accent.replace("#", "");
  const serif = design.font === "serif";
  const font = { ascii: serif ? "Georgia" : "Calibri", hAnsi: serif ? "Georgia" : "Calibri", cs: "Khmer OS Siemreap", eastAsia: "Khmer OS Siemreap" };
  const text = (value: string, options: { bold?: boolean; size?: number; color?: string; italics?: boolean } = {}) =>
    new TextRun({ text: value, font, size: options.size ?? 21, bold: options.bold, color: options.color, italics: options.italics });
  const heading = (value: string) =>
    new Paragraph({
      spacing: { before: 260, after: 100 },
      border: design.template === "ats" ? undefined : { bottom: { style: BorderStyle.SINGLE, size: 8, color: accent, space: 2 } },
      children: [text(design.cvLang === "en" ? value.toUpperCase() : value, { bold: true, size: 23, color: design.template === "ats" ? "111827" : accent })],
    });
  const bullets = (value: string) => lines(value).map((line) => new Paragraph({ bullet: { level: 0 }, spacing: { after: 40 }, children: [text(line)] }));

  const contact = [data.email, data.phone, data.location, data.website].filter((v) => v.trim()).join("  |  ");
  const links = data.socials.map((link) => ({ ...link, url: profileUrl(link.network, link.handle) })).filter((link) => link.url);
  const nameParas = [
    new Paragraph({ children: [text(data.name || "Your name", { bold: true, size: 44, color: design.template === "ats" ? "111827" : accent })] }),
    ...(data.title ? [new Paragraph({ spacing: { after: 60 }, children: [text(data.title, { bold: true, size: 26 })] })] : []),
    ...(contact ? [new Paragraph({ children: [text(contact, { size: 19, color: "4B5563" })] })] : []),
    ...(links.length
      ? [
          new Paragraph({
            children: links.flatMap((link, i) => [
              ...(i ? [text("  |  ", { size: 19, color: "4B5563" })] : []),
              text(`${socialNetwork(link.network)?.name ?? ""}: `, { size: 19, color: "4B5563" }),
              new ExternalHyperlink({ link: link.url, children: [new TextRun({ text: displayLink(link.url), font, size: 19, color: accent, underline: {} })] }),
            ]),
          }),
        ]
      : []),
  ];
  const photo = design.template !== "ats" && data.photo ? dataUrlBytes(data.photo) : null;
  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const header = photo
    ? [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
          rows: [
            new TableRow({
              children: [
                new TableCell({ width: { size: 78, type: WidthType.PERCENTAGE }, borders: { top: none, bottom: none, left: none, right: none }, children: nameParas }),
                new TableCell({
                  width: { size: 22, type: WidthType.PERCENTAGE },
                  borders: { top: none, bottom: none, left: none, right: none },
                  children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new ImageRun({ type: "jpg", data: photo, transformation: { width: 110, height: 110 } })] })],
                }),
              ],
            }),
          ],
        }),
      ]
    : nameParas;

  const body: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];
  if (data.summary.trim()) body.push(heading(h.profile), new Paragraph({ children: [text(data.summary)] }));
  const jobs = data.experience.filter((e) => e.role || e.company || e.details);
  if (jobs.length) {
    body.push(heading(h.experience));
    for (const exp of jobs) {
      body.push(
        new Paragraph({
          spacing: { before: 120 },
          children: [text(exp.role || exp.company, { bold: true, size: 23 }), text(`    ${period(exp.start, exp.end, h.present)}`, { size: 19, color: "6B7280" })],
        }),
      );
      if (exp.role && (exp.company || exp.location)) body.push(new Paragraph({ children: [text([exp.company, exp.location].filter(Boolean).join(" · "), { color: accent, bold: true })] }));
      body.push(...bullets(exp.details));
    }
  }
  const schools = data.education.filter((e) => e.degree || e.school);
  if (schools.length) {
    body.push(heading(h.education));
    for (const edu of schools) {
      body.push(new Paragraph({ spacing: { before: 100 }, children: [text(edu.degree || edu.school, { bold: true, size: 23 }), text(`    ${period(edu.start, edu.end, h.present, false)}`, { size: 19, color: "6B7280" })] }));
      if (edu.degree && edu.school) body.push(new Paragraph({ children: [text(edu.school, { color: "4B5563" })] }));
      body.push(...bullets(edu.details));
    }
  }
  if (list(data.skills).length) body.push(heading(h.skills), new Paragraph({ children: [text(list(data.skills).map((item) => withLevel(item).name).join(" · "))] }));
  if (lines(data.languages).length) body.push(heading(h.languages), new Paragraph({ children: [text(lines(data.languages).join(" · "))] }));
  if (lines(data.certificates).length) body.push(heading(h.certificates), ...bullets(data.certificates));
  if (list(data.interests).length) body.push(heading(h.interests), new Paragraph({ children: [text(list(data.interests).join(" · "))] }));
  if (data.references.trim()) body.push(heading(h.references), new Paragraph({ children: [text(data.references)] }));
  const qrLinks = design.template === "ats" ? [] : links.filter((link) => link.qr).slice(0, 3);
  if (qrLinks.length) {
    body.push(
      heading(h.links),
      new Paragraph({
        children: qrLinks.flatMap((link, i) => {
          const png = dataUrlBytes(qrPng(link.url));
          return [
            ...(i ? [text("      ")] : []),
            ...(png ? [new ImageRun({ type: "png", data: png, transformation: { width: 90, height: 90 } })] : []),
            text(`  ${socialNetwork(link.network)?.name ?? ""}`, { size: 18, color: "4B5563" }),
          ];
        }),
      }),
    );
  }

  const doc = new Document({
    creator: "123 Toolbox",
    title: data.name || "CV",
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 } } },
        children: [...header, ...body],
      },
    ],
  });
  downloadBlob(await Packer.toBlob(doc), `${fileBase(data)}.docx`);
}

/** A QR code as a PNG data URL (qrcode-generator, MIT), for the Word file. */
function qrPng(value: string): string {
  // Loaded with the rest of the export code; the preview draws its own SVG version.
  const qr = qrcodeLib(0, "M");
  qr.addData(value);
  qr.make();
  const count = qr.getModuleCount();
  const cell = 8;
  const quiet = 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = (count + quiet * 2) * cell;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#111827";
  for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
  return canvas.toDataURL("image/png");
}

/** Reads an uploaded photo, crops it to a centred square and shrinks it so it fits in browser storage. */
export function loadPhoto(file: File, size = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = Math.min(size, side);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("no canvas"));
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 3, side, side, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable image"));
    };
    img.src = url;
  });
}
