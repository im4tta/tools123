"use client";
// The second set of fifteen Resume / CV Builder layouts (Arch to Mono). Original designs for 123 Toolbox that use
// common CV conventions: side panels, rounded panels with tab headings, skill meters, language rings, QR codes.
// Same rules as _resume-preview.tsx: real A4 size, styles that html2canvas can draw.

import type { CSSProperties, ReactNode } from "react";
import { Globe, Mail, MapPin, Phone } from "lucide-react";
import { displayLink } from "@/lib/social-links";
import { FONTS, list, type ResumeDesign, type TemplateId } from "./_resume-data";
import {
  A4_WIDTH, BrandIcon, ContactList, Heading, ICONS, LanguageRings, MAIN_ONLY, NameBlock, ORDER, Photo, QrRow, SectionBody,
  Sections, SideColumn, SkillMeters, activeLinks, has, initials, pageStyle, shade, tint, type ChipStyle, type Ctx,
  type ExperienceStyle, type SectionKey,
} from "./_resume-parts";

const MORE: TemplateId[] = ["arch", "corporate", "ledger", "compact", "elegant", "capsule", "duotone", "ribbon", "pastel", "code", "angle", "swiss", "tiles", "academic", "mono"];
export const isMoreLayout = (id: TemplateId) => MORE.includes(id);

const MONO_FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', var(--font-kantumruy-pro), monospace";
const CODE_BG = "#0d1117";
const SIDE = { arch: 270, corporate: 250, duotone: 290 } as const;

/** A second colour for two-colour layouts: the accent's hue turned half way round, kept mid-tone. */
function complement(hex: string): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let hue = 0;
  if (d) hue = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 540) % 360;
  const s = Math.max(0.45, d / (1 - Math.abs(max + min - 1) || 1));
  const l = 0.5;
  const c = (1 - Math.abs(2 * l - 1)) * Math.min(s, 0.7);
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  const [rr, gg, bb] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[rr, gg, bb].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** Background colours to carry through the top margin of later PDF pages. */
export function MORE_FILLS(design: ResumeDesign): { color: string; width: number; x?: number }[] {
  const { accent } = design;
  switch (design.template) {
    case "arch": return [{ color: shade(accent, 0.62), width: SIDE.arch }];
    case "corporate": return [{ color: "#f3f4f6", width: SIDE.corporate, x: A4_WIDTH - SIDE.corporate }];
    case "duotone": return [{ color: accent, width: SIDE.duotone }];
    case "pastel": return [{ color: tint(accent, 0.96), width: A4_WIDTH }];
    case "code": return [{ color: CODE_BG, width: A4_WIDTH }];
    default: return [];
  }
}

/** Sections with a layout's own heading. */
function CustomSections({ ctx, only = ORDER, heading, experience, chips, gap = 20, indent = 0 }: {
  ctx: Ctx; only?: SectionKey[]; heading: (key: SectionKey, index: number) => ReactNode; experience?: ExperienceStyle; chips?: ChipStyle; gap?: number; indent?: number;
}) {
  return (
    <>
      {only.filter((key) => has[key](ctx.data)).map((key, index) => (
        <section key={key} style={{ marginBottom: gap }}>
          <div data-block>{heading(key, index)}</div>
          <div style={{ paddingLeft: indent }}><SectionBody ctx={ctx} section={key} experience={experience} chips={chips} /></div>
        </section>
      ))}
    </>
  );
}

/** Contact details and links as equal tiles. */
function ContactTiles({ ctx }: { ctx: Ctx }) {
  const { data, design } = ctx;
  const items: { key: string; icon: ReactNode; text: string }[] = [
    { key: "email", icon: <Mail size={16} aria-hidden />, text: data.email },
    { key: "phone", icon: <Phone size={16} aria-hidden />, text: data.phone },
    { key: "location", icon: <MapPin size={16} aria-hidden />, text: data.location },
    { key: "website", icon: <Globe size={16} aria-hidden />, text: data.website },
    ...activeLinks(data).map((link) => ({ key: `s${link.id}`, icon: <BrandIcon network={link.network} size={16} />, text: displayLink(link.url) })),
  ].filter((item) => item.text.trim());
  if (!items.length) return null;
  return (
    <div data-block style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(4, items.length)}, 1fr)`, gap: 8 }}>
      {items.map((item, i) => (
        <div key={item.key} style={{ background: i % 2 ? tint(design.accent, 0.88) : design.accent, color: i % 2 ? design.accent : "#fff", borderRadius: 10, padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
          {item.icon}
          <span style={{ fontSize: 11.5, fontWeight: 600, overflowWrap: "anywhere", lineHeight: 1.35 }}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

function InterestCircles({ ctx, color }: { ctx: Ctx; color: string }) {
  return (
    <div data-block style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
      {list(ctx.data.interests).map((item) => (
        <span key={item} style={{ width: 80, height: 80, borderRadius: "50%", border: `2px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 10, fontWeight: 700, color: ctx.pal.ink, padding: 4, boxSizing: "border-box", lineHeight: 1.2 }}>
          {item}
        </span>
      ))}
    </div>
  );
}

function InitialsBadge({ ctx, size, bg, color }: { ctx: Ctx; size: number; bg: string; color: string }) {
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.36, fontWeight: 800, fontFamily: FONTS[ctx.design.font].heading, flexShrink: 0 }}>
      {initials(ctx.data.name || ctx.placeholderName)}
    </span>
  );
}

export function MoreLayouts({ ctx: base, lang }: { ctx: Ctx; lang: string }) {
  const { data, design } = base;
  const { accent } = design;
  const page: CSSProperties = pageStyle(design);
  const upper = design.cvLang === "en";
  const caps = (size: number): CSSProperties => ({ fontSize: size, letterSpacing: upper ? "0.12em" : 0, textTransform: upper ? "uppercase" : "none", fontWeight: 700 });
  const ctx = base;

  switch (design.template) {
    case "arch": {
      const side = shade(accent, 0.62);
      return (
        <div lang={lang} style={{ ...page, display: "grid", gridTemplateColumns: `${SIDE.arch}px 1fr` }}>
          <aside style={{ background: side, color: "#e5e7eb", padding: "38px 26px", display: "flex", flexDirection: "column", gap: 22 }}>
            <div data-block style={{ textAlign: "center" }}>
              <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 28, lineHeight: 1.1, fontWeight: 800, color: "#fff", ...(upper ? { textTransform: "uppercase" } : {}) }}>{data.name || ctx.placeholderName}</h1>
              {data.title && <p style={{ margin: "6px 0 0", ...caps(11), color: tint(accent, 0.6) }}>{data.title}</p>}
            </div>
            <div data-block style={{ alignSelf: "center", background: tint(accent, 0.82), padding: 10, borderRadius: "120px 120px 28px 28px" }}>
              {data.photo ? <Photo data={data} design={design} size={180} radius="50%" ring="#fff" /> : <InitialsBadge ctx={ctx} size={180} bg="#fff" color={side} />}
            </div>
            <SideColumn ctx={ctx} variant="light" chips="light" />
          </aside>
          <main style={{ padding: "44px 36px" }}>
            <Sections ctx={ctx} variant="icon" only={MAIN_ONLY} gap={22} />
          </main>
        </div>
      );
    }

    case "corporate":
      return (
        <div lang={lang} style={{ ...page, borderTop: `10px solid ${accent}`, display: "grid", gridTemplateColumns: `1fr ${SIDE.corporate}px` }}>
          <main style={{ padding: "38px 36px" }}>
            <header data-block style={{ marginBottom: 26, paddingBottom: 18, borderBottom: "1px solid #e5e7eb" }}>
              <NameBlock ctx={ctx} size={36} />
            </header>
            <Sections ctx={ctx} variant="bar" only={MAIN_ONLY} gap={22} />
          </main>
          <aside style={{ background: "#f3f4f6", padding: "38px 24px", display: "flex", flexDirection: "column", gap: 22, color: "#374151" }}>
            {data.photo && <div data-block style={{ display: "flex", justifyContent: "center" }}><Photo data={data} design={design} size={150} ring="#fff" /></div>}
            <SideColumn ctx={ctx} variant="rule" chips="bars" />
          </aside>
        </div>
      );

    case "ledger":
      return (
        <div lang={lang} style={{ ...page, padding: "40px 50px" }}>
          <header data-block style={{ display: "flex", alignItems: "flex-end", gap: 20, paddingBottom: 14, borderBottom: `3px solid ${ctx.pal.ink}` }}>
            <Photo data={data} design={design} size={92} />
            <div style={{ flex: 1, minWidth: 0 }}><NameBlock ctx={ctx} size={34} /></div>
            <div style={{ maxWidth: 250 }}><ContactList data={data} column color="#374151" /></div>
          </header>
          <div style={{ borderTop: `1px solid ${ctx.pal.ink}`, marginTop: 3, marginBottom: 20 }} />
          <CustomSections
            ctx={ctx}
            gap={14}
            experience="margin"
            chips="text"
            heading={(key) => (
              <h3 style={{ margin: "0 0 10px", fontFamily: FONTS[design.font].heading, ...caps(12.5), color: accent, display: "grid", gridTemplateColumns: "96px 1fr", gap: 14, alignItems: "center" }}>
                <span style={{ height: 2, background: accent }} />
                {ctx.h[key]}
              </h3>
            )}
          />
        </div>
      );

    case "compact":
      return (
        <div lang={lang} style={{ ...page, fontSize: 12.5, lineHeight: 1.45, padding: "34px 40px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 18, borderLeft: `6px solid ${accent}`, paddingLeft: 16, marginBottom: 18 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} size={28} />
              <div style={{ marginTop: 8 }}><ContactList data={data} color="#4b5563" /></div>
            </div>
            <Photo data={data} design={design} size={84} />
          </header>
          {has.profile(data) && <p data-block style={{ margin: "0 0 16px", color: ctx.pal.body }}>{data.summary}</p>}
          <div style={{ display: "grid", gridTemplateColumns: "1.45fr 1fr", gap: 26 }}>
            <main><Sections ctx={ctx} variant="rule" only={["experience", "education", "references"]} gap={14} /></main>
            <aside><Sections ctx={ctx} variant="rule" only={["skills", "languages", "certificates", "interests", "links"]} chips="bars" gap={14} /></aside>
          </div>
        </div>
      );

    case "elegant": {
      const serif = FONTS.serif.heading;
      return (
        <div lang={lang} style={{ ...page, padding: 22 }}>
          <div style={{ border: `1px solid ${accent}`, padding: 5, minHeight: 1123 - 44, boxSizing: "border-box" }}>
            <div style={{ border: `2px solid ${accent}`, padding: "30px 42px", minHeight: 1123 - 44 - 12, boxSizing: "border-box" }}>
              <header data-block style={{ textAlign: "center", marginBottom: 18, position: "relative", padding: has.links(data) ? "0 80px" : 0 }}>
                <div style={{ position: "absolute", right: 0, top: 0 }}><QrRow ctx={ctx} size={56} /></div>
                {data.photo && <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}><Photo data={data} design={design} size={88} ring={tint(accent, 0.6)} /></div>}
                <h1 style={{ margin: 0, fontFamily: serif, fontSize: 36, fontWeight: 600, letterSpacing: upper ? "0.08em" : 0, color: ctx.pal.ink, textTransform: upper ? "uppercase" : "none" }}>{data.name || ctx.placeholderName}</h1>
                {data.title && <p style={{ margin: "6px 0 0", fontFamily: FONTS.serif.css, fontStyle: "italic", fontSize: 16, color: accent }}>{data.title}</p>}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, margin: "14px 0" }}>
                  <span style={{ width: 60, height: 1, background: accent }} />
                  <span style={{ width: 8, height: 8, background: accent, transform: "rotate(45deg)" }} />
                  <span style={{ width: 60, height: 1, background: accent }} />
                </div>
                <div style={{ display: "flex", justifyContent: "center" }}><ContactList data={data} color="#4b5563" /></div>
              </header>
              <Sections ctx={ctx} variant="center" gap={14} only={ORDER.filter((key) => key !== "links")} />
            </div>
          </div>
        </div>
      );
    }

    case "capsule": {
      const deep = shade(accent, 0.35);
      const panel = tint(accent, 0.9);
      const pill = (key: SectionKey) => {
        const Icon = ICONS[key];
        return (
          <span style={{ position: "absolute", top: -16, left: 22, display: "inline-flex", alignItems: "center", gap: 8, background: deep, color: "#fff", borderRadius: 999, padding: "6px 18px", fontFamily: FONTS[design.font].heading, ...caps(12) }}>
            <Icon size={14} aria-hidden /> {ctx.h[key]}
          </span>
        );
      };
      const main: SectionKey[] = ["experience", "education", "languages", "certificates", "interests", "references", "links"];
      return (
        <div lang={lang} style={{ ...page, padding: "34px 34px 34px 30px" }}>
          <span aria-hidden style={{ position: "absolute", left: 0, top: 0, width: 150, height: 760, background: deep, borderBottomRightRadius: 120 }} />
          <span aria-hidden style={{ position: "absolute", right: -70, top: -70, width: 200, height: 200, borderRadius: "50%", border: `3px solid ${tint(accent, 0.6)}` }} />
          <span aria-hidden style={{ position: "absolute", right: -40, top: -40, width: 140, height: 140, borderRadius: "50%", border: `3px solid ${tint(accent, 0.6)}` }} />
          <span aria-hidden style={{ position: "absolute", right: -60, bottom: -60, width: 170, height: 170, borderRadius: "50%", background: tint(accent, 0.5) }} />
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "250px 1fr", gap: 30 }}>
            <aside style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div data-block style={{ background: tint(accent, 0.25), color: "#fff", borderRadius: 125, padding: "20px 20px 46px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                {data.photo ? <Photo data={data} design={design} size={196} radius="50%" ring="#fff" /> : <InitialsBadge ctx={ctx} size={150} bg="#fff" color={deep} />}
                {has.profile(data) && (
                  <>
                    <h3 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 15, fontWeight: 700 }}>{ctx.h.profile}</h3>
                    <span style={{ width: 50, height: 1, background: "rgba(255,255,255,0.6)" }} />
                    <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5 }}>{data.summary}</p>
                  </>
                )}
              </div>
              {has.skills(data) && (
                <div data-block style={{ background: tint(accent, 0.25), color: "#fff", borderRadius: 26, padding: "18px 20px" }}>
                  <h3 style={{ margin: "0 0 12px", textAlign: "center", fontFamily: FONTS[design.font].heading, fontSize: 15, fontWeight: 700 }}>{ctx.h.skills}</h3>
                  <SkillMeters items={list(data.skills)} ctx={ctx} kind="dots" light fill={deep} track="rgba(255,255,255,0.6)" />
                </div>
              )}
              <div data-block style={{ background: panel, borderRadius: 22, padding: "16px 18px" }}>
                <ContactList data={data} column color="#1f2937" boxed={deep} />
              </div>
            </aside>
            <main>
              <header data-block style={{ marginBottom: 26 }}>
                <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 46, lineHeight: 1.02, fontWeight: 800, color: deep }}>{data.name || ctx.placeholderName}</h1>
                {data.title && <span style={{ display: "inline-block", marginTop: 14, background: tint(accent, 0.25), color: "#fff", borderRadius: 999, padding: "6px 18px", ...caps(12), letterSpacing: upper ? "0.25em" : 0 }}>{data.title}</span>}
              </header>
              {main.filter((key) => has[key](data)).map((key) => (
                <section key={key} data-block style={{ position: "relative", background: panel, borderRadius: 26, padding: "26px 22px 12px", marginBottom: 26 }}>
                  {pill(key)}
                  <SectionBody ctx={ctx} section={key} chips="soft" />
                </section>
              ))}
            </main>
          </div>
        </div>
      );
    }

    case "duotone": {
      const second = complement(accent);
      const words = (data.name || ctx.placeholderName).trim().split(/\s+/);
      const white: Ctx = { ...ctx, pal: { ...ctx.pal, ink: "#fff", body: "rgba(255,255,255,0.88)", muted: "rgba(255,255,255,0.7)", accentText: tint(second, 0.45) } };
      const lightHead = (key: SectionKey) => (
        <h3 style={{ margin: "0 0 10px", fontFamily: FONTS[design.font].heading, ...caps(14), color: "#fff", borderBottom: "1px solid rgba(255,255,255,0.4)", paddingBottom: 5 }}>{ctx.h[key]}</h3>
      );
      const darkHead = (key: SectionKey) => (
        <h3 style={{ margin: "0 0 10px", fontFamily: FONTS[design.font].heading, ...caps(14), color: accent, borderBottom: `2px solid ${accent}`, paddingBottom: 5 }}>{ctx.h[key]}</h3>
      );
      return (
        <div lang={lang} style={{ ...page, display: "flex", flexDirection: "column" }}>
          <div data-block style={{ display: "grid", gridTemplateColumns: data.photo ? "1fr 210px" : "1fr", minHeight: 210 }}>
            <div style={{ padding: "40px 0 22px 44px", display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 14 }}>
              <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 40, lineHeight: 1.05, fontWeight: 900, color: accent, ...(upper ? { textTransform: "uppercase" } : {}) }}>
                {words[0]} <span style={{ color: ctx.pal.ink, fontWeight: 500 }}>{words.slice(1).join(" ")}</span>
              </h1>
              {data.title && <span style={{ alignSelf: "flex-start", background: second, color: "#fff", borderRadius: 999, padding: "5px 20px", ...caps(11.5), letterSpacing: upper ? "0.22em" : 0 }}>{data.title}</span>}
            </div>
            {data.photo && <Photo data={data} design={design} size={210} radius="0 0 0 70px" />}
          </div>
          {has.profile(data) && (
            <p data-block style={{ margin: "0 60px 0 0", background: accent, color: "#fff", padding: "18px 40px 18px 44px", borderRadius: "0 70px 70px 0", fontSize: 13 }}>{data.summary}</p>
          )}
          <div data-block style={{ display: "grid", gridTemplateColumns: has.skills(data) ? `${SIDE.duotone - 44}px 1fr` : "1fr", gap: 26, padding: "18px 0 18px 44px", alignItems: "center" }}>
            <ContactList data={data} column color="#1f2937" boxed={accent} />
            {has.skills(data) && (
              <div style={{ background: second, color: "#fff", borderRadius: "60px 0 0 60px", padding: "18px 40px 18px 36px" }}>
                <h3 style={{ margin: "0 0 10px", fontFamily: FONTS[design.font].heading, ...caps(14) }}>{ctx.h.skills}</h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 22px" }}>
                  {[0, 1].map((col) => (
                    <SkillMeters key={col} items={list(data.skills).filter((_, i) => i % 2 === col)} ctx={ctx} light />
                  ))}
                </div>
              </div>
            )}
          </div>
          <div style={{ flex: 1, display: "grid", gridTemplateColumns: `${SIDE.duotone}px 1fr` }}>
            <aside style={{ background: accent, color: "#fff", padding: "24px 26px 24px 44px" }}>
              <CustomSections ctx={white} only={["education", "certificates", "references"]} heading={lightHead} gap={22} />
              {has.languages(data) && (
                <section style={{ marginBottom: 22 }}>
                  <div data-block>{lightHead("languages")}</div>
                  <LanguageRings ctx={white} color={second} track="rgba(255,255,255,0.25)" textColor="#fff" />
                </section>
              )}
              {has.links(data) && (
                <section>
                  <div data-block>{lightHead("links")}</div>
                  <QrRow ctx={white} size={64} light />
                </section>
              )}
            </aside>
            <main style={{ padding: "24px 40px 24px 32px" }}>
              <CustomSections ctx={ctx} only={["experience"]} heading={darkHead} experience="timeline" gap={16} />
              {has.interests(data) && (
                <section style={{ marginBottom: 16 }}>
                  <div data-block>{darkHead("interests")}</div>
                  <InterestCircles ctx={ctx} color={second} />
                </section>
              )}
            </main>
          </div>
        </div>
      );
    }

    case "ribbon":
      return (
        <div lang={lang} style={{ ...page, padding: "38px 50px 36px 0" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 22, paddingLeft: 50, marginBottom: 20 }}>
            <Photo data={data} design={design} size={112} ring={tint(accent, 0.7)} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} size={36} />
              <div style={{ marginTop: 10 }}><ContactList data={data} color="#4b5563" /></div>
            </div>
            <QrRow ctx={ctx} size={64} />
          </header>
          <CustomSections
            ctx={ctx}
            only={ORDER.filter((key) => key !== "links")}
            indent={50}
            gap={15}
            chips="solid"
            heading={(key) => (
              <h3 style={{ display: "inline-block", margin: "0 0 10px", background: accent, color: "#fff", padding: "5px 22px 5px 50px", borderRadius: "0 999px 999px 0", fontFamily: FONTS[design.font].heading, ...caps(12.5) }}>
                {ctx.h[key]}
              </h3>
            )}
          />
        </div>
      );

    case "pastel": {
      const second = complement(accent);
      const card: CSSProperties = { background: "#fff", borderRadius: 22, padding: "16px 18px", boxShadow: "0 2px 10px rgba(15,23,42,0.06)" };
      return (
        <div lang={lang} style={{ ...page, background: tint(accent, 0.96), padding: "40px 40px" }}>
          <span aria-hidden style={{ position: "absolute", left: -90, top: -80, width: 300, height: 260, borderRadius: "50%", background: tint(accent, 0.8) }} />
          <span aria-hidden style={{ position: "absolute", right: -70, top: 120, width: 160, height: 160, borderRadius: "50%", background: tint(second, 0.82) }} />
          <span aria-hidden style={{ position: "absolute", right: 60, bottom: -90, width: 260, height: 200, borderRadius: "50%", background: tint(second, 0.85) }} />
          <div style={{ position: "relative" }}>
            <header data-block style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 12, marginBottom: 26 }}>
              {data.photo && <Photo data={data} design={design} size={130} ring="#fff" />}
              <NameBlock ctx={ctx} align="center" size={36} />
              <div style={{ display: "flex", justifyContent: "center" }}><ContactList data={data} color="#4b5563" /></div>
            </header>
            <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", gap: 24 }}>
              <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {(["skills", "languages", "certificates", "interests", "links"] as SectionKey[]).filter((key) => has[key](data)).map((key) => (
                  <section key={key} data-block style={card}>
                    <Heading ctx={ctx} variant="underline" section={key}>{ctx.h[key]}</Heading>
                    {key === "skills" ? <SkillMeters items={list(data.skills)} ctx={ctx} kind="dots" fill={accent} track={tint(second, 0.75)} /> : <SectionBody ctx={ctx} section={key} chips="soft" />}
                  </section>
                ))}
              </aside>
              <main style={{ ...card, padding: "22px 24px" }}>
                <Sections ctx={ctx} variant="underline" only={MAIN_ONLY} gap={18} />
              </main>
            </div>
          </div>
        </div>
      );
    }

    case "code": {
      const green = "#7ee787";
      const code: Ctx = {
        ...ctx,
        pal: { ink: "#e6edf3", body: "#c9d1d9", muted: "#8b949e", accentText: tint(accent, 0.5), chipBg: "rgba(255,255,255,0.08)", chipText: "#e6edf3", dark: true },
      };
      const fields = [["email", data.email], ["phone", data.phone], ["location", data.location], ["website", data.website], ...activeLinks(data).map((l) => [l.network, displayLink(l.url)])].filter(([, v]) => v.trim());
      return (
        <div lang={lang} style={{ ...page, background: CODE_BG, color: "#c9d1d9", padding: "30px 40px 40px" }}>
          <header data-block style={{ border: "1px solid #30363d", borderRadius: 10, overflow: "hidden", marginBottom: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "9px 14px", background: "#161b22", borderBottom: "1px solid #30363d" }}>
              {["#ff5f56", "#ffbd2e", "#27c93f"].map((c) => <span key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c }} />)}
              <span style={{ marginLeft: 10, fontFamily: MONO_FONT, fontSize: 11.5, color: "#8b949e" }}>{(data.name || "cv").trim().toLowerCase().replace(/\s+/g, "-")}.json</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 22px" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                {data.title && <div style={{ fontFamily: MONO_FONT, fontSize: 13, color: "#8b949e" }}>{"// "}{data.title}</div>}
                <h1 style={{ margin: "4px 0 12px", fontFamily: FONTS[design.font].heading, fontSize: 36, lineHeight: 1.1, fontWeight: 800, color: "#fff" }}>{data.name || ctx.placeholderName}</h1>
                <div style={{ fontFamily: MONO_FONT, fontSize: 12, lineHeight: 1.7 }}>
                  {fields.map(([key, value]) => (
                    <div key={key} style={{ overflowWrap: "anywhere" }}>
                      <span style={{ color: tint(accent, 0.45) }}>{key}</span><span style={{ color: "#8b949e" }}>: </span><span style={{ color: "#a5d6ff" }}>&quot;{value}&quot;</span>
                    </div>
                  ))}
                </div>
              </div>
              {data.photo && <Photo data={data} design={design} size={130} ring="#30363d" />}
              <QrRow ctx={code} size={64} light />
            </div>
          </header>
          <CustomSections
            ctx={code}
            only={ORDER.filter((key) => key !== "links")}
            gap={15}
            heading={(key) => (
              <h3 style={{ margin: "0 0 10px", fontFamily: MONO_FONT, fontSize: 14, fontWeight: 700, color: green }}>
                <span style={{ color: tint(accent, 0.45) }}>## </span>{upper ? ctx.h[key].toLowerCase() : ctx.h[key]}
              </h3>
            )}
          />
        </div>
      );
    }

    case "angle":
      return (
        <div lang={lang} style={page}>
          <span aria-hidden style={{ position: "absolute", left: -60, top: -110, width: A4_WIDTH + 120, height: 330, background: accent, transform: "skewY(-5deg)" }} />
          <span aria-hidden style={{ position: "absolute", left: -60, top: -90, width: A4_WIDTH + 120, height: 330, borderBottom: `6px solid ${tint(accent, 0.55)}`, transform: "skewY(-5deg)" }} />
          <span aria-hidden style={{ position: "absolute", left: -60, bottom: -70, width: A4_WIDTH + 120, height: 90, background: tint(accent, 0.85), transform: "skewY(-5deg)" }} />
          <header data-block style={{ position: "relative", display: "flex", alignItems: "center", gap: 26, padding: "40px 46px 0", minHeight: 190, boxSizing: "border-box" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <NameBlock ctx={ctx} color="#fff" titleColor="rgba(255,255,255,0.85)" size={40} />
              <div style={{ marginTop: 12 }}><ContactList data={data} color="rgba(255,255,255,0.92)" /></div>
            </div>
            <Photo data={data} design={design} size={150} ring="#fff" />
          </header>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 220px", gap: 30, padding: "86px 46px 40px" }}>
            <main><Sections ctx={ctx} variant="bar" only={MAIN_ONLY} /></main>
            <aside style={{ display: "flex", flexDirection: "column", gap: 20 }}><SideColumn ctx={ctx} variant="underline" chips="bars" contact={false} /></aside>
          </div>
        </div>
      );

    case "swiss":
      return (
        <div lang={lang} style={{ ...page, padding: "50px 52px" }}>
          <header data-block style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 24, marginBottom: 30 }}>
            <div style={{ background: accent, aspectRatio: "1 / 1", display: "flex", alignItems: "flex-end", justifyContent: "flex-start", overflow: "hidden" }}>
              {data.photo ? <Photo data={data} design={design} size={170} square /> : <span style={{ color: "#fff", fontSize: 54, fontWeight: 900, padding: 12, lineHeight: 1, fontFamily: FONTS[design.font].heading }}>{initials(data.name || ctx.placeholderName)}</span>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
              <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 58, lineHeight: 0.95, fontWeight: 900, letterSpacing: "-0.03em", color: ctx.pal.ink }}>{data.name || ctx.placeholderName}</h1>
              {data.title && <p style={{ margin: "10px 0 0", fontSize: 18, fontWeight: 700, color: accent }}>{data.title}</p>}
              <div style={{ marginTop: 12 }}><ContactList data={data} color="#374151" /></div>
            </div>
          </header>
          {ORDER.filter((key) => has[key](data)).map((key) => (
            <section key={key} style={{ display: "grid", gridTemplateColumns: "170px 1fr", gap: 24, borderTop: `2px solid ${ctx.pal.ink}`, paddingTop: 10, marginBottom: 18 }}>
              <h3 data-block style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 16, fontWeight: 800, color: ctx.pal.ink }}>{ctx.h[key]}</h3>
              <div><SectionBody ctx={ctx} section={key} chips="text" /></div>
            </section>
          ))}
        </div>
      );

    case "tiles":
      return (
        <div lang={lang} style={{ ...page, padding: "40px 42px" }}>
          <header data-block style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 16 }}>
            <div style={{ flex: 1, minWidth: 0 }}><NameBlock ctx={ctx} size={38} /></div>
            <Photo data={data} design={design} size={120} />
          </header>
          <div style={{ marginBottom: 24 }}><ContactTiles ctx={ctx} /></div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 240px", gap: 28 }}>
            <main><Sections ctx={ctx} variant="square" only={MAIN_ONLY} gap={20} /></main>
            <aside style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {has.skills(data) && (
                <section data-block style={{ background: tint(accent, 0.92), borderRadius: 12, padding: "14px 16px" }}>
                  <Heading ctx={ctx} variant="square">{ctx.h.skills}</Heading>
                  <SkillMeters items={list(data.skills)} ctx={ctx} />
                </section>
              )}
              {has.languages(data) && (
                <section>
                  <div data-block><Heading ctx={ctx} variant="square">{ctx.h.languages}</Heading></div>
                  <LanguageRings ctx={ctx} />
                </section>
              )}
              <Sections ctx={ctx} variant="square" only={["certificates", "interests", "links"]} gap={18} />
            </aside>
          </div>
        </div>
      );

    case "academic": {
      const order: SectionKey[] = ["profile", "education", "experience", "certificates", "skills", "languages", "interests", "references"];
      return (
        <div lang={lang} style={{ ...page, fontFamily: FONTS.serif.css, padding: "46px 62px" }}>
          <header data-block style={{ textAlign: "center", marginBottom: 18, position: "relative", padding: has.links(data) ? "0 84px" : 0 }}>
            <div style={{ position: "absolute", right: 0, top: 0 }}><QrRow ctx={ctx} size={56} /></div>
            <h1 style={{ margin: 0, fontFamily: FONTS.serif.heading, fontSize: 30, fontWeight: 700, letterSpacing: upper ? "0.06em" : 0, color: ctx.pal.ink }}>{data.name || ctx.placeholderName}</h1>
            {data.title && <p style={{ margin: "4px 0 8px", fontSize: 15, fontStyle: "italic", color: "#374151" }}>{data.title}</p>}
            <p style={{ margin: 0, fontSize: 12.5, color: "#374151" }}>
              {[data.email, data.phone, data.location, data.website, ...activeLinks(data).map((l) => displayLink(l.url))].filter((v) => v.trim()).join("  ·  ")}
            </p>
            <div style={{ borderTop: "1px solid #111827", marginTop: 14 }} />
          </header>
          <CustomSections
            ctx={ctx}
            only={order}
            chips="text"
            gap={13}
            heading={(key, i) => (
              <h3 style={{ margin: "0 0 8px", fontFamily: FONTS.serif.heading, fontSize: 15.5, fontWeight: 700, color: ctx.pal.ink, borderBottom: "1px solid #d1d5db", paddingBottom: 3 }}>
                <span style={{ color: accent, marginRight: 8 }}>{i + 1}.</span>{ctx.h[key]}
              </h3>
            )}
          />
        </div>
      );
    }

    case "mono": {
      const ink = "#111111";
      const mono: Ctx = { ...ctx, design: { ...design, accent: ink }, pal: { ink, body: "#262626", muted: "#525252", accentText: ink, chipBg: "#ececec", chipText: ink, dark: false } };
      const tag = (text: string) => (
        <h3 style={{ display: "inline-block", margin: "0 0 10px", background: ink, color: "#fff", padding: "3px 10px", fontFamily: FONTS[design.font].heading, ...caps(12) }}>{text}</h3>
      );
      const label = (key: SectionKey) => tag(ctx.h[key]);
      return (
        <div lang={lang} style={{ ...page, color: ink }}>
          <header data-block style={{ background: ink, color: "#fff", padding: "38px 46px", display: "flex", alignItems: "center", gap: 26 }}>
            {data.photo && <Photo data={data} design={design} size={120} square ring="#fff" />}
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: 44, lineHeight: 1, fontWeight: 900, letterSpacing: "-0.01em", ...(upper ? { textTransform: "uppercase" } : {}) }}>{data.name || ctx.placeholderName}</h1>
              {data.title && <p style={{ margin: "10px 0 0", ...caps(13), color: "#d4d4d4" }}>{data.title}</p>}
            </div>
          </header>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 230px", gap: 0, padding: "30px 46px" }}>
            <main style={{ paddingRight: 28 }}><CustomSections ctx={mono} only={MAIN_ONLY} heading={label} /></main>
            <aside style={{ borderLeft: `2px solid ${ink}`, paddingLeft: 24 }}>
              <section style={{ marginBottom: 20 }}>
                <div data-block>{tag(ctx.h.contact)}</div>
                <div data-block><ContactList data={data} column color="#262626" /></div>
              </section>
              <CustomSections ctx={mono} only={["skills", "languages", "certificates", "interests", "links"]} heading={label} chips="bars" />
            </aside>
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}

/** Page background for layouts with a dark page, used behind PDF slices. */
export const morePageBackground = (design: ResumeDesign) => (design.template === "code" ? CODE_BG : design.template === "pastel" ? tint(design.accent, 0.96) : null);
