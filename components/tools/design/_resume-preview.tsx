"use client";
// The A4 page for the Resume / CV Builder: thirty layouts sharing the same sections. Rendered at real A4 size
// (794 × 1123 CSS px at 96 dpi) and scaled by the builder; PDF export captures this element. Shared pieces live in
// _resume-parts.tsx; the second set of fifteen layouts is in _resume-layouts-more.tsx.

import type { CSSProperties } from "react";
import { FONTS, HEADINGS, type ResumeData, type ResumeDesign } from "./_resume-data";
import {
  A4_HEIGHT, A4_WIDTH, ContactList, Heading, MAIN_ONLY, NameBlock, ORDER, Photo, SectionBody, Sections, SideColumn,
  activeLinks, darkPalette, has, initials, lightPalette, pageStyle, shade, tint, type Ctx, type SectionKey,
} from "./_resume-parts";
import { MORE_FILLS, MoreLayouts, isMoreLayout, morePageBackground } from "./_resume-layouts-more";
import { displayLink } from "@/lib/social-links";

export { A4_HEIGHT, A4_WIDTH, tint };

export function ResumePage({ data, design, placeholderName }: { data: ResumeData; design: ResumeDesign; placeholderName: string }) {
  const { accent, template } = design;
  const dark = template === "midnight";
  const ctx: Ctx = { data, design, h: HEADINGS[design.cvLang], placeholderName, pal: dark ? darkPalette(accent) : lightPalette(accent) };
  const page: CSSProperties = pageStyle(design);
  const lang = design.cvLang === "km" ? "km" : "en";
  if (isMoreLayout(template)) return <MoreLayouts ctx={ctx} lang={lang} />;

  switch (template) {
    case "modern":
      return (
        <div lang={lang} style={{ ...page, display: "grid", gridTemplateColumns: "250px 1fr" }}>
          <aside style={{ background: accent, color: "#fff", padding: "36px 24px", display: "flex", flexDirection: "column", gap: 22 }}>
            {data.photo && <div style={{ display: "flex", justifyContent: "center" }}><Photo data={data} design={design} size={150} ring="rgba(255,255,255,0.5)" /></div>}
            <SideColumn ctx={ctx} />
          </aside>
          <main style={{ padding: "40px 34px" }}>
            <div data-block style={{ marginBottom: 24 }}><NameBlock ctx={ctx} /></div>
            <Sections ctx={ctx} variant="rule" only={MAIN_ONLY} />
          </main>
        </div>
      );

    case "executive":
      return (
        <div lang={lang} style={page}>
          <header data-block style={{ background: accent, color: "#fff", padding: "34px 44px", display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} color="#fff" titleColor="rgba(255,255,255,0.85)" size={36} />
              <div style={{ marginTop: 14 }}><ContactList data={data} color="rgba(255,255,255,0.92)" /></div>
            </div>
            <Photo data={data} design={design} size={120} ring="rgba(255,255,255,0.6)" />
          </header>
          <div style={{ padding: "30px 44px" }}><Sections ctx={ctx} variant="bar" /></div>
        </div>
      );

    case "timeline":
      return (
        <div lang={lang} style={{ ...page, padding: "40px 46px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 22, paddingBottom: 18, marginBottom: 22, borderBottom: `3px solid ${accent}` }}>
            <Photo data={data} design={design} size={104} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} />
              <div style={{ marginTop: 10 }}><ContactList data={data} color="#4b5563" /></div>
            </div>
          </header>
          <Sections ctx={ctx} variant="plain" experience="timeline" />
        </div>
      );

    case "infographic":
      return (
        <div lang={lang} style={{ ...page, padding: "40px 46px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 26 }}>
            <Photo data={data} design={design} size={110} ring={tint(accent, 0.7)} />
            <div style={{ flex: 1, minWidth: 0 }}><NameBlock ctx={ctx} size={32} /></div>
            <div style={{ maxWidth: 250 }}><ContactList data={data} column boxed={accent} color="#374151" /></div>
          </header>
          <Sections ctx={ctx} variant="icon" experience="badges" chips="solid" gap={20} />
        </div>
      );

    case "bold":
      return (
        <div lang={lang} style={page}>
          <header data-block style={{ background: accent, padding: "44px 46px 40px", display: "flex", alignItems: "flex-end", gap: 24, minHeight: 190, boxSizing: "border-box" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 50, lineHeight: 1, fontWeight: 900, color: "#fff", textTransform: design.cvLang === "en" ? "uppercase" : "none", letterSpacing: "-0.01em" }}>
                {data.name || placeholderName}
              </h1>
              {data.title && <p style={{ margin: "12px 0 0", display: "inline-block", fontSize: 14, fontWeight: 700, color: accent, background: "#fff", padding: "4px 12px", borderRadius: 4 }}>{data.title}</p>}
            </div>
            {data.photo && <div style={{ marginBottom: -84 }}><Photo data={data} design={design} size={160} ring="#fff" /></div>}
          </header>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", gap: 30, padding: "34px 46px" }}>
            <main><Sections ctx={ctx} variant="underline" only={MAIN_ONLY} /></main>
            <aside style={{ paddingTop: data.photo ? 70 : 0, display: "flex", flexDirection: "column", gap: 20, color: "#374151" }}>
              <SideColumn ctx={ctx} variant="underline" chips="soft" />
            </aside>
          </div>
        </div>
      );

    case "split": {
      const panel = "#111827";
      return (
        <div lang={lang} style={{ ...page, display: "grid", gridTemplateColumns: "290px 1fr" }}>
          <aside style={{ background: panel, color: "#e5e7eb", display: "flex", flexDirection: "column" }}>
            {data.photo ? <Photo data={data} design={design} size="100%" square /> : <div style={{ height: 36 }} />}
            <div style={{ padding: "26px 28px 36px", display: "flex", flexDirection: "column", gap: 22 }}>
              <div data-block>
                <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 30, lineHeight: 1.12, fontWeight: 800, color: "#fff" }}>{data.name || placeholderName}</h1>
                {data.title && <p style={{ margin: "8px 0 0", fontSize: 14, fontWeight: 600, color: tint(accent, 0.55) }}>{data.title}</p>}
                <div style={{ width: 40, height: 4, background: accent, marginTop: 14, borderRadius: 2 }} />
              </div>
              <SideColumn ctx={ctx} />
            </div>
          </aside>
          <main style={{ padding: "44px 38px" }}><Sections ctx={ctx} variant="bar" only={MAIN_ONLY} gap={22} /></main>
        </div>
      );
    }

    case "gradient":
      return (
        <div lang={lang} style={page}>
          <header style={{ background: `linear-gradient(135deg, ${accent} 0%, ${tint(accent, 0.35)} 55%, ${tint(accent, 0.7)} 100%)`, height: data.photo ? 170 : 200, padding: data.photo ? 0 : "54px 46px", boxSizing: "border-box", textAlign: "center" }}>
            {!data.photo && <NameBlock ctx={ctx} align="center" color="#fff" titleColor="rgba(255,255,255,0.9)" size={40} />}
          </header>
          <div style={{ padding: "0 52px 40px", textAlign: "center" }}>
            {data.photo && (
              <div data-block style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -80 }}>
                <Photo data={data} design={design} size={160} ring="#fff" />
                <div style={{ marginTop: 14 }}><NameBlock ctx={ctx} align="center" size={36} /></div>
              </div>
            )}
            <div data-block style={{ display: "flex", justifyContent: "center", margin: "14px 0 26px" }}><ContactList data={data} color="#4b5563" /></div>
            <div style={{ textAlign: "left" }}><Sections ctx={ctx} variant="center" /></div>
          </div>
        </div>
      );

    case "cards": {
      const card: CSSProperties = { background: "#fff", borderRadius: 14, padding: "18px 22px", boxShadow: "0 1px 3px rgba(15,23,42,0.08), 0 4px 14px rgba(15,23,42,0.06)", marginBottom: 14 };
      return (
        <div lang={lang} style={{ ...page, background: tint(accent, 0.92), padding: 30 }}>
          <header data-block style={{ ...card, borderTop: `6px solid ${accent}`, display: "flex", alignItems: "center", gap: 22, padding: "24px 26px" }}>
            <Photo data={data} design={design} size={104} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} size={32} />
              <div style={{ marginTop: 10 }}><ContactList data={data} color="#4b5563" /></div>
            </div>
          </header>
          <Sections ctx={ctx} variant="square" wrap={(_, content) => <div style={card}>{content}</div>} />
        </div>
      );
    }

    case "geometric":
      return (
        <div lang={lang} style={{ ...page, padding: "48px 50px" }}>
          <span aria-hidden style={{ position: "absolute", right: -110, top: -110, width: 300, height: 300, borderRadius: "50%", background: tint(accent, 0.85) }} />
          <span aria-hidden style={{ position: "absolute", right: 120, top: 40, width: 46, height: 46, borderRadius: "50%", border: `6px solid ${tint(accent, 0.5)}` }} />
          <span aria-hidden style={{ position: "absolute", left: -60, bottom: -60, width: 180, height: 180, borderRadius: "50%", background: tint(accent, 0.9) }} />
          <span aria-hidden style={{ position: "absolute", left: 40, bottom: 90, width: 18, height: 18, background: accent, transform: "rotate(45deg)" }} />
          <div style={{ position: "relative" }}>
            <header data-block style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 30 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <NameBlock ctx={ctx} size={38} />
                <div style={{ marginTop: 12 }}><ContactList data={data} color="#4b5563" /></div>
              </div>
              <div style={{ padding: 6, borderRadius: design.photoShape === "circle" ? "50%" : 14, background: `linear-gradient(135deg, ${accent}, ${tint(accent, 0.5)})` }}>
                <Photo data={data} design={design} size={128} ring="#fff" />
              </div>
            </header>
            <Sections ctx={ctx} variant="square" chips="soft" gap={20} />
          </div>
        </div>
      );

    case "editorial":
      return (
        <div lang={lang} style={{ ...page, padding: "50px 52px" }}>
          <header data-block style={{ marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 20 }}>
              <h1 style={{ flex: 1, margin: 0, fontFamily: FONTS.serif.heading, fontSize: 56, lineHeight: 1, fontWeight: 700, color: "#111827", letterSpacing: "-0.02em" }}>{data.name || placeholderName}</h1>
              <Photo data={data} design={design} size={96} />
            </div>
            <div style={{ borderTop: "4px solid #111827", borderBottom: `1px solid #111827`, marginTop: 16, padding: "7px 0", display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <span style={{ fontStyle: "italic", fontFamily: FONTS.serif.css, fontSize: 15, color: accent, fontWeight: 600 }}>{data.title}</span>
              <ContactList data={data} color="#374151" />
            </div>
          </header>
          <div style={{ display: "grid", gridTemplateColumns: "190px 1fr", gap: 30 }}>
            <aside style={{ borderRight: "1px solid #e5e7eb", paddingRight: 22 }}>
              <Sections ctx={ctx} variant="label" only={["skills", "languages", "certificates", "interests", "links"]} chips="text" />
            </aside>
            <main>
              {has.profile(data) && (
                <p data-block style={{ margin: "0 0 20px", fontSize: 15.5, lineHeight: 1.6, fontFamily: FONTS.serif.css, color: "#1f2937" }}>
                  <span style={{ float: "left", fontSize: 50, lineHeight: 0.9, fontWeight: 700, color: accent, marginRight: 8, fontFamily: FONTS.serif.heading }}>{[...data.summary.trim()][0]}</span>
                  {[...data.summary.trim()].slice(1).join("")}
                </p>
              )}
              <Sections ctx={ctx} variant="rule" only={["experience", "education", "references"]} />
            </main>
          </div>
        </div>
      );

    case "monogram":
      return (
        <div lang={lang} style={{ ...page, padding: "46px 60px", borderTop: `10px solid ${accent}` }}>
          <header data-block style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", marginBottom: 26 }}>
            {data.photo ? (
              <Photo data={data} design={design} size={112} ring={accent} />
            ) : (
              <span style={{ width: 96, height: 96, borderRadius: "50%", border: `3px solid ${accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONTS.serif.heading, fontSize: 38, color: accent, letterSpacing: "0.05em" }}>
                {initials(data.name || placeholderName)}
              </span>
            )}
            <div style={{ marginTop: 14 }}><NameBlock ctx={ctx} align="center" size={34} weight={700} /></div>
            <div style={{ width: 120, borderTop: `1px solid ${accent}`, borderBottom: `1px solid ${accent}`, height: 3, margin: "14px 0" }} />
            <ContactList data={data} color="#4b5563" />
          </header>
          <Sections ctx={ctx} variant="center" />
        </div>
      );

    case "midnight":
      return (
        <div lang={lang} style={{ ...page, background: "#0f172a", color: "#e2e8f0", padding: "44px 48px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 28, paddingBottom: 22, borderBottom: `2px solid ${shade(accent, 0.1)}` }}>
            <Photo data={data} design={design} size={116} ring={tint(accent, 0.4)} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} size={36} />
              <div style={{ marginTop: 12 }}><ContactList data={data} color="#cbd5e1" /></div>
            </div>
          </header>
          <Sections ctx={ctx} variant="rule" chips="soft" />
        </div>
      );

    case "minimal": {
      const row = (key: SectionKey) =>
        has[key](data) ? (
          <section key={key} style={{ display: "grid", gridTemplateColumns: "140px 1fr", gap: 20, marginBottom: 20 }}>
            <div data-block><Heading ctx={ctx} variant="label">{ctx.h[key]}</Heading></div>
            <div><SectionBody ctx={ctx} section={key} chips="text" /></div>
          </section>
        ) : null;
      return (
        <div lang={lang} style={{ ...page, padding: "54px 56px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, marginBottom: 34 }}>
            <div>
              <NameBlock ctx={ctx} size={38} weight={300} />
              <div style={{ marginTop: 10 }}><ContactList data={data} color="#6b7280" /></div>
            </div>
            <Photo data={data} design={design} size={96} />
          </header>
          {ORDER.map(row)}
        </div>
      );
    }

    case "ats":
      return (
        <div lang={lang} style={{ ...page, padding: "48px 56px", color: "#111827" }}>
          <header data-block style={{ marginBottom: 20 }}>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700 }}>{data.name || placeholderName}</h1>
            {data.title && <p style={{ margin: "2px 0 6px", fontSize: 15 }}>{data.title}</p>}
            <p style={{ margin: 0, fontSize: 12.5 }}>{[data.email, data.phone, data.location, data.website, ...activeLinks(data).map((l) => displayLink(l.url))].filter((v) => v.trim()).join(" | ")}</p>
          </header>
          <Sections ctx={{ ...ctx, pal: { ...ctx.pal, accentText: "#111827" } }} variant="plain" chips="text" only={ORDER.filter((key) => key !== "links")} />
        </div>
      );

    default:
      return (
        <div lang={lang} style={{ ...page, padding: "46px 56px" }}>
          <header data-block style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginBottom: 24, textAlign: "center" }}>
            <Photo data={data} design={design} size={104} />
            <NameBlock ctx={ctx} align="center" />
            <div style={{ display: "flex", justifyContent: "center" }}><ContactList data={data} color="#4b5563" /></div>
          </header>
          <Sections ctx={ctx} variant="rule" />
        </div>
      );
  }
}

/** The page's own background colour, behind PDF slices. */
export function pageBackground(design: ResumeDesign): string {
  return design.template === "midnight" ? "#0f172a" : morePageBackground(design) ?? "#ffffff";
}

/** Background behind a page's top margin on PDF pages after the first, so coloured columns continue. */
export function continuationFill(design: ResumeDesign): { color: string; width: number; x?: number }[] {
  switch (design.template) {
    case "modern": return [{ color: design.accent, width: 250 }];
    case "split": return [{ color: "#111827", width: 290 }];
    case "cards": return [{ color: tint(design.accent, 0.92), width: A4_WIDTH }];
    case "midnight": return [{ color: "#0f172a", width: A4_WIDTH }];
    default: return MORE_FILLS(design);
  }
}

/**
 * Where to start each new page (in CSS px from the top of the page element), choosing gaps between blocks
 * so no entry is cut in half. Used for the preview's page lines and for the PDF.
 */
export function pageCuts(page: HTMLElement): number[] {
  // offsetHeight, not scrollHeight: decorative shapes that poke past the clipped edge are not content.
  const total = page.offsetHeight;
  const top = page.getBoundingClientRect().top;
  const scale = page.getBoundingClientRect().height / page.offsetHeight || 1;
  const bottoms = [...page.querySelectorAll<HTMLElement>("[data-block]")]
    .map((el) => (el.getBoundingClientRect().bottom - top) / scale)
    .sort((a, b) => a - b);
  const cuts: number[] = [];
  let start = 0;
  while (total - start > A4_HEIGHT + 1) {
    const limit = start + A4_HEIGHT - 40;
    // The lowest block end that still fits on this page; fall back to a hard cut for very tall blocks.
    const fit = bottoms.filter((b) => b > start + A4_HEIGHT * 0.5 && b <= limit).pop();
    const cut = Math.ceil((fit ?? limit) + 6);
    cuts.push(cut);
    start = cut;
  }
  return cuts;
}
