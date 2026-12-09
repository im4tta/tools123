"use client";
// The A4 page for the Resume / CV Builder: fifteen layouts sharing the same sections. Rendered at real A4 size
// (794 × 1123 CSS px at 96 dpi) and scaled by the builder; PDF export captures this element. Styles stay within
// what html2canvas draws (no clip-path, blend modes or color-mix).

import type { CSSProperties, ReactNode } from "react";
import { Award, Briefcase, Globe, GraduationCap, Languages, Mail, MapPin, Phone, Sparkles, UserRound, Users, type LucideIcon } from "lucide-react";
import { FONTS, HEADINGS, lines, list, period, type ResumeData, type ResumeDesign } from "./_resume-data";

export const A4_WIDTH = 794;
export const A4_HEIGHT = 1123;

/** Mixes a hex colour with white (amount 0–1). */
export function tint(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const mix = (c: number) => Math.round(c + (255 - c) * amount);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

/** Mixes a hex colour with black (amount 0–1). */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const mix = (c: number) => Math.round(c * (1 - amount));
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

interface Palette { ink: string; body: string; muted: string; accentText: string; chipBg: string; chipText: string; dark: boolean }

const lightPalette = (accent: string): Palette => ({ ink: "#111827", body: "#374151", muted: "#6b7280", accentText: accent, chipBg: tint(accent, 0.88), chipText: accent, dark: false });
const darkPalette = (accent: string): Palette => ({ ink: "#f8fafc", body: "#cbd5e1", muted: "#94a3b8", accentText: tint(accent, 0.55), chipBg: "rgba(255,255,255,0.12)", chipText: "#f8fafc", dark: true });

type SectionKey = "profile" | "experience" | "education" | "skills" | "languages" | "certificates" | "references";
type HeadingVariant = "rule" | "bar" | "plain" | "light" | "label" | "square" | "center" | "icon" | "underline";
type Ctx = { data: ResumeData; design: ResumeDesign; h: Record<string, string>; placeholderName: string; pal: Palette };

const ICONS: Record<SectionKey, LucideIcon> = {
  profile: UserRound, experience: Briefcase, education: GraduationCap, skills: Sparkles, languages: Languages, certificates: Award, references: Users,
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => [...p][0]).join("").toUpperCase() || "CV";
}

function Photo({ data, design, size, ring, square }: { data: ResumeData; design: ResumeDesign; size: number | string; ring?: string; square?: boolean }) {
  if (!data.photo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local data URL; next/image adds nothing here
    <img
      src={data.photo}
      alt=""
      style={{
        width: size, height: typeof size === "number" ? size : "auto", aspectRatio: "1 / 1", objectFit: "cover", flexShrink: 0, display: "block",
        borderRadius: square ? 0 : design.photoShape === "circle" ? "50%" : 10,
        border: ring ? `4px solid ${ring}` : undefined,
      }}
    />
  );
}

function ContactList({ data, color, column, boxed }: { data: ResumeData; color?: string; column?: boolean; boxed?: string }) {
  const items = [
    { icon: Mail, text: data.email },
    { icon: Phone, text: data.phone },
    { icon: MapPin, text: data.location },
    { icon: Globe, text: data.website },
  ].filter((item) => item.text.trim());
  if (!items.length) return null;
  return (
    <div style={{ display: "flex", flexDirection: column ? "column" : "row", flexWrap: "wrap", gap: column ? 8 : "4px 16px", color, fontSize: 12.5 }}>
      {items.map(({ icon: Icon, text }) => (
        <span key={text} style={{ display: "inline-flex", alignItems: "center", gap: 7, overflowWrap: "anywhere" }}>
          {boxed ? (
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: 6, background: boxed, color: "#fff", flexShrink: 0 }}>
              <Icon size={12} aria-hidden />
            </span>
          ) : (
            <Icon size={13} aria-hidden style={{ flexShrink: 0 }} />
          )}
          {text}
        </span>
      ))}
    </div>
  );
}

function Heading({ children, ctx, variant, section }: { children: ReactNode; ctx: Ctx; variant: HeadingVariant; section?: SectionKey }) {
  const { accent, font } = ctx.design;
  const upper = ctx.design.cvLang === "en";
  const base: CSSProperties = { fontFamily: FONTS[font].heading, fontWeight: 700, margin: "0 0 10px", letterSpacing: upper ? "0.08em" : 0, textTransform: upper ? "uppercase" : "none" };
  const color = ctx.pal.accentText;
  switch (variant) {
    case "rule": return <h3 style={{ ...base, fontSize: 13, color, borderBottom: `1.5px solid ${color}`, paddingBottom: 4 }}>{children}</h3>;
    case "bar": return <h3 style={{ ...base, fontSize: 13.5, color, borderLeft: `4px solid ${color}`, paddingLeft: 10 }}>{children}</h3>;
    case "light": return <h3 style={{ ...base, fontSize: 12, color: "rgba(255,255,255,0.92)", borderBottom: "1px solid rgba(255,255,255,0.35)", paddingBottom: 4 }}>{children}</h3>;
    case "label": return <h3 style={{ ...base, fontSize: 11.5, color, margin: 0, paddingTop: 2 }}>{children}</h3>;
    case "underline":
      return (
        <h3 style={{ ...base, fontSize: 15, color: ctx.pal.ink, letterSpacing: upper ? "0.04em" : 0 }}>
          {children}
          <span style={{ display: "block", width: 34, height: 4, borderRadius: 2, background: accent, marginTop: 5 }} />
        </h3>
      );
    case "square":
      return (
        <h3 style={{ ...base, fontSize: 13.5, color: ctx.pal.ink, display: "flex", alignItems: "center", gap: 9 }}>
          <span style={{ width: 10, height: 10, background: accent, transform: "rotate(45deg)", flexShrink: 0 }} />
          {children}
        </h3>
      );
    case "center":
      return (
        <h3 style={{ ...base, fontSize: 12.5, color, display: "flex", alignItems: "center", gap: 12, margin: "0 0 12px" }}>
          <span style={{ flex: 1, height: 1, background: tint(accent, 0.6) }} />
          {children}
          <span style={{ flex: 1, height: 1, background: tint(accent, 0.6) }} />
        </h3>
      );
    case "icon": {
      const Icon = section ? ICONS[section] : Sparkles;
      return (
        <h3 style={{ ...base, fontSize: 14, color: ctx.pal.ink, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 30, height: 30, borderRadius: "50%", background: accent, color: "#fff", flexShrink: 0 }}>
            <Icon size={15} aria-hidden />
          </span>
          {children}
          <span style={{ flex: 1, height: 2, background: tint(accent, 0.8) }} />
        </h3>
      );
    }
    default: return <h3 style={{ ...base, fontSize: 13, color: ctx.pal.ink }}>{children}</h3>;
  }
}

function Bullets({ text, color }: { text: string; color?: string }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <ul style={{ margin: "6px 0 0", paddingLeft: 18, listStyle: "disc", color }}>
      {items.map((item, i) => <li key={i} style={{ marginBottom: 3 }}>{item}</li>)}
    </ul>
  );
}

function ExperienceItems({ ctx, style = "plain" }: { ctx: Ctx; style?: "plain" | "timeline" | "badges" }) {
  const { pal, design } = ctx;
  const items = ctx.data.experience.filter((e) => e.role || e.company || e.details);
  return (
    <>
      {items.map((exp, index) => {
        const dates = period(exp.start, exp.end, ctx.h.present);
        const body = (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
              <strong style={{ fontSize: 14.5, color: pal.ink }}>{exp.role || exp.company}</strong>
              {style !== "badges" && <span style={{ fontSize: 12, color: pal.muted, whiteSpace: "nowrap" }}>{dates}</span>}
            </div>
            {exp.role && (exp.company || exp.location) && (
              <div style={{ fontSize: 13, color: design.template === "ats" ? pal.body : pal.accentText, fontWeight: 600 }}>
                {[exp.company, exp.location].filter(Boolean).join(" · ")}
              </div>
            )}
            <Bullets text={exp.details} color={pal.body} />
          </>
        );
        if (style === "timeline") {
          return (
            <div key={exp.id} data-block style={{ position: "relative", paddingLeft: 22, paddingBottom: index === items.length - 1 ? 0 : 14, borderLeft: `2px solid ${tint(design.accent, 0.75)}`, marginLeft: 5 }}>
              <span style={{ position: "absolute", left: -7, top: 3, width: 12, height: 12, borderRadius: "50%", background: design.accent, border: "2px solid #fff" }} />
              {body}
            </div>
          );
        }
        if (style === "badges") {
          return (
            <div key={exp.id} data-block style={{ display: "grid", gridTemplateColumns: "104px 1fr", gap: 14, marginBottom: 14 }}>
              <div>
                {dates && <span style={{ display: "inline-block", fontSize: 11.5, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: design.accent, color: "#fff" }}>{dates}</span>}
              </div>
              <div>{body}</div>
            </div>
          );
        }
        return <div key={exp.id} data-block style={{ marginBottom: 14 }}>{body}</div>;
      })}
    </>
  );
}

function EducationItems({ ctx }: { ctx: Ctx }) {
  const { pal } = ctx;
  return (
    <>
      {ctx.data.education.filter((e) => e.degree || e.school).map((edu) => (
        <div key={edu.id} data-block style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
            <strong style={{ fontSize: 14, color: pal.ink }}>{edu.degree || edu.school}</strong>
            <span style={{ fontSize: 12, color: pal.muted, whiteSpace: "nowrap" }}>{period(edu.start, edu.end, ctx.h.present, false)}</span>
          </div>
          {edu.degree && edu.school && <div style={{ fontSize: 13, color: pal.body }}>{edu.school}</div>}
          <Bullets text={edu.details} color={pal.body} />
        </div>
      ))}
    </>
  );
}

function Chips({ items, ctx, light, solid }: { items: string[]; ctx: Ctx; light?: boolean; solid?: boolean }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {items.map((item) => (
        <span
          key={item}
          style={{
            fontSize: 12, padding: "3px 10px", borderRadius: 999, fontWeight: 600,
            background: light ? "rgba(255,255,255,0.16)" : solid ? ctx.design.accent : ctx.pal.chipBg,
            color: light || solid ? "#fff" : ctx.pal.chipText,
          }}
        >
          {item}
        </span>
      ))}
    </div>
  );
}

const has: Record<SectionKey, (d: ResumeData) => boolean> = {
  profile: (d) => d.summary.trim() !== "",
  experience: (d) => d.experience.some((e) => e.role || e.company || e.details),
  education: (d) => d.education.some((e) => e.degree || e.school),
  skills: (d) => list(d.skills).length > 0,
  languages: (d) => lines(d.languages).length > 0,
  certificates: (d) => lines(d.certificates).length > 0,
  references: (d) => d.references.trim() !== "",
};

const ORDER: SectionKey[] = ["profile", "experience", "education", "skills", "languages", "certificates", "references"];

/** The body of one section, styled for the layout. */
function SectionBody({ ctx, section, experience = "plain", chips = "soft" }: { ctx: Ctx; section: SectionKey; experience?: "plain" | "timeline" | "badges"; chips?: "soft" | "solid" | "text" | "light" }) {
  const { data, pal } = ctx;
  switch (section) {
    case "profile": return <p data-block style={{ margin: 0, color: pal.body }}>{data.summary}</p>;
    case "experience": return <ExperienceItems ctx={ctx} style={experience} />;
    case "education": return <EducationItems ctx={ctx} />;
    case "skills":
      return chips === "text"
        ? <p data-block style={{ margin: 0, color: pal.body }}>{list(data.skills).join(", ")}</p>
        : <div data-block><Chips items={list(data.skills)} ctx={ctx} solid={chips === "solid"} light={chips === "light"} /></div>;
    case "languages": return <p data-block style={{ margin: 0, color: pal.body }}>{lines(data.languages).join(" · ")}</p>;
    case "certificates": return <div data-block><Bullets text={data.certificates} color={pal.body} /></div>;
    case "references": return <p data-block style={{ margin: 0, color: pal.body, whiteSpace: "pre-wrap" }}>{data.references}</p>;
  }
}

/** Sections in reading order for single-column layouts. */
function Sections({ ctx, variant, only = ORDER, experience, chips, gap = 18, wrap }: {
  ctx: Ctx; variant: HeadingVariant; only?: SectionKey[]; experience?: "plain" | "timeline" | "badges"; chips?: "soft" | "solid" | "text" | "light"; gap?: number;
  wrap?: (key: SectionKey, content: ReactNode) => ReactNode;
}) {
  return (
    <>
      {only.filter((key) => has[key](ctx.data)).map((key) => {
        const content = (
          <>
            <div data-block><Heading ctx={ctx} variant={variant} section={key}>{ctx.h[key]}</Heading></div>
            <SectionBody ctx={ctx} section={key} experience={experience} chips={chips} />
          </>
        );
        return wrap ? <div key={key}>{wrap(key, content)}</div> : <section key={key} style={{ marginBottom: gap }}>{content}</section>;
      })}
    </>
  );
}

/** Contact, skills, languages and certificates for a coloured side column. */
function SideColumn({ ctx, variant = "light", chips = "light" }: { ctx: Ctx; variant?: HeadingVariant; chips?: "soft" | "solid" | "text" | "light" }) {
  const { data } = ctx;
  return (
    <>
      <section data-block>
        <Heading ctx={ctx} variant={variant}>{ctx.h.contact}</Heading>
        <ContactList data={data} column />
      </section>
      {has.skills(data) && <section data-block><Heading ctx={ctx} variant={variant}>{ctx.h.skills}</Heading><SectionBody ctx={ctx} section="skills" chips={chips} /></section>}
      {has.languages(data) && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.languages}</Heading>
          {lines(data.languages).map((item) => <div key={item} style={{ fontSize: 12.5 }}>{item}</div>)}
        </section>
      )}
      {has.certificates(data) && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.certificates}</Heading>
          {lines(data.certificates).map((item) => <div key={item} style={{ fontSize: 12.5, marginBottom: 4 }}>{item}</div>)}
        </section>
      )}
    </>
  );
}

const MAIN_ONLY: SectionKey[] = ["profile", "experience", "education", "references"];

function NameBlock({ ctx, align = "left", color, titleColor, size = 34, weight = 800 }: { ctx: Ctx; align?: "left" | "center"; color?: string; titleColor?: string; size?: number; weight?: number }) {
  const { data, design } = ctx;
  return (
    <div style={{ textAlign: align }}>
      <h1 style={{ margin: 0, fontFamily: FONTS[design.font].heading, fontSize: size, lineHeight: 1.12, fontWeight: weight, color: color ?? ctx.pal.ink }}>
        {data.name || ctx.placeholderName}
      </h1>
      {data.title && <p style={{ margin: "5px 0 0", fontSize: 16, fontWeight: 600, color: titleColor ?? ctx.pal.accentText }}>{data.title}</p>}
    </div>
  );
}

export function ResumePage({ data, design, placeholderName }: { data: ResumeData; design: ResumeDesign; placeholderName: string }) {
  const { accent, template } = design;
  const dark = template === "midnight";
  const ctx: Ctx = { data, design, h: HEADINGS[design.cvLang], placeholderName, pal: dark ? darkPalette(accent) : lightPalette(accent) };
  const page: CSSProperties = {
    width: A4_WIDTH, minHeight: A4_HEIGHT, background: "#fff", color: "#1f2937", fontFamily: FONTS[design.font].css,
    fontSize: 13.5, lineHeight: 1.55, boxSizing: "border-box", textAlign: "left", position: "relative", overflow: "hidden",
  };
  const lang = design.cvLang === "km" ? "km" : "en";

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
              <Sections ctx={ctx} variant="label" only={["skills", "languages", "certificates"]} chips="text" />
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
            <p style={{ margin: 0, fontSize: 12.5 }}>{[data.email, data.phone, data.location, data.website].filter((v) => v.trim()).join(" | ")}</p>
          </header>
          <Sections ctx={{ ...ctx, pal: { ...ctx.pal, accentText: "#111827" } }} variant="plain" chips="text" />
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

/** Background behind a page's top margin on PDF pages after the first, so coloured columns continue. */
export function continuationFill(design: ResumeDesign): { color: string; width: number }[] {
  switch (design.template) {
    case "modern": return [{ color: design.accent, width: 250 }];
    case "split": return [{ color: "#111827", width: 290 }];
    case "cards": return [{ color: tint(design.accent, 0.92), width: A4_WIDTH }];
    case "midnight": return [{ color: "#0f172a", width: A4_WIDTH }];
    default: return [];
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
