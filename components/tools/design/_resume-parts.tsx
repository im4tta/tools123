"use client";
// Building blocks shared by every Resume / CV Builder layout: photo, contact list, headings, sections, skill
// meters, social links and QR codes. Styles stay within what html2canvas draws (no clip-path, blend modes,
// conic gradients or color-mix).

import type { CSSProperties, ReactNode } from "react";
import qrcode from "qrcode-generator";
import {
  Award, Briefcase, Globe, GraduationCap, Heart, Languages, Mail, MapPin, Phone, QrCode, Sparkles, UserRound, Users, type LucideIcon,
} from "lucide-react";
import { displayLink, profileUrl, socialNetwork } from "@/lib/social-links";
import { FONTS, lines, list, period, withLevel, type ResumeData, type ResumeDesign, type SocialLink } from "./_resume-data";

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
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const mix = (c: number) => Math.round(c * (1 - amount));
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(mix);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export interface Palette { ink: string; body: string; muted: string; accentText: string; chipBg: string; chipText: string; dark: boolean }

export const lightPalette = (accent: string): Palette => ({ ink: "#111827", body: "#374151", muted: "#6b7280", accentText: accent, chipBg: tint(accent, 0.88), chipText: accent, dark: false });
export const darkPalette = (accent: string): Palette => ({ ink: "#f8fafc", body: "#cbd5e1", muted: "#94a3b8", accentText: tint(accent, 0.55), chipBg: "rgba(255,255,255,0.12)", chipText: "#f8fafc", dark: true });

export type SectionKey = "profile" | "experience" | "education" | "skills" | "languages" | "certificates" | "references" | "interests" | "links";
export type HeadingVariant = "rule" | "bar" | "plain" | "light" | "label" | "square" | "center" | "icon" | "underline";
export type ChipStyle = "soft" | "solid" | "text" | "light" | "bars" | "dots";
export type Ctx = { data: ResumeData; design: ResumeDesign; h: Record<string, string>; placeholderName: string; pal: Palette };

export const ICONS: Record<SectionKey, LucideIcon> = {
  profile: UserRound, experience: Briefcase, education: GraduationCap, skills: Sparkles, languages: Languages, certificates: Award,
  references: Users, interests: Heart, links: QrCode,
};

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => [...p][0]).join("").toUpperCase() || "CV";
}

export function Photo({ data, design, size, ring, square, radius }: { data: ResumeData; design: ResumeDesign; size: number | string; ring?: string; square?: boolean; radius?: string | number }) {
  if (!data.photo) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a local data URL; next/image adds nothing here
    <img
      src={data.photo}
      alt=""
      style={{
        width: size, height: typeof size === "number" ? size : "auto", aspectRatio: "1 / 1", objectFit: "cover", flexShrink: 0, display: "block",
        borderRadius: radius ?? (square ? 0 : design.photoShape === "circle" ? "50%" : 10),
        border: ring ? `4px solid ${ring}` : undefined,
      }}
    />
  );
}

/** A brand icon from lib/social-links, drawn in the given colour. */
export function BrandIcon({ network, size = 13, color = "currentColor" }: { network: string; size?: number; color?: string }) {
  const net = socialNetwork(network);
  if (!net) return <Globe size={size} aria-hidden style={{ flexShrink: 0 }} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flexShrink: 0, display: "block" }}>
      <path d={net.path} fill={color} />
    </svg>
  );
}

/** Social links that have something typed in. */
export const activeLinks = (data: ResumeData): (SocialLink & { url: string })[] =>
  data.socials.map((link) => ({ ...link, url: profileUrl(link.network, link.handle) })).filter((link) => link.url);

export function ContactList({ data, color, column, boxed }: { data: ResumeData; color?: string; column?: boolean; boxed?: string }) {
  const items: { key: string; icon: ReactNode; text: string; brand?: string }[] = [
    { key: "email", icon: <Mail size={boxed ? 12 : 13} aria-hidden style={{ flexShrink: 0 }} />, text: data.email },
    { key: "phone", icon: <Phone size={boxed ? 12 : 13} aria-hidden style={{ flexShrink: 0 }} />, text: data.phone },
    { key: "location", icon: <MapPin size={boxed ? 12 : 13} aria-hidden style={{ flexShrink: 0 }} />, text: data.location },
    { key: "website", icon: <Globe size={boxed ? 12 : 13} aria-hidden style={{ flexShrink: 0 }} />, text: data.website },
    ...activeLinks(data).map((link) => ({
      key: `social-${link.id}`, icon: <BrandIcon network={link.network} size={boxed ? 12 : 13} />, text: displayLink(link.url), brand: socialNetwork(link.network)?.color,
    })),
  ].filter((item) => item.text.trim());
  if (!items.length) return null;
  return (
    <div style={{ display: "flex", flexDirection: column ? "column" : "row", flexWrap: "wrap", gap: column ? 8 : "4px 16px", color, fontSize: 12.5 }}>
      {items.map(({ key, icon, text, brand }) => (
        <span key={key} style={{ display: "inline-flex", alignItems: "center", gap: 7, overflowWrap: "anywhere" }}>
          {boxed ? (
            <span style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 22, height: 22, borderRadius: 6, background: brand ?? boxed, color: "#fff", flexShrink: 0 }}>
              {icon}
            </span>
          ) : (
            icon
          )}
          {text}
        </span>
      ))}
    </div>
  );
}

/** A QR code drawn as one SVG path (qrcode-generator, MIT), dark on white so phones can scan it. */
export function QrImage({ value, size }: { value: string; size: number }) {
  const qr = qrcode(0, "M");
  qr.addData(value);
  qr.make();
  const count = qr.getModuleCount();
  const quiet = 2;
  let d = "";
  for (let r = 0; r < count; r++) for (let c = 0; c < count; c++) if (qr.isDark(r, c)) d += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  const box = count + quiet * 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} shapeRendering="crispEdges" aria-hidden style={{ display: "block", background: "#fff" }}>
      <path d={d} fill="#111827" />
    </svg>
  );
}

/** QR codes for the links marked "QR", at most three, each with its network name. */
export function QrRow({ ctx, size = 66, light, center }: { ctx: Ctx; size?: number; light?: boolean; center?: boolean }) {
  const links = activeLinks(ctx.data).filter((link) => link.qr).slice(0, 3);
  if (!links.length) return null;
  return (
    <div data-block style={{ display: "flex", flexWrap: "wrap", gap: 14, justifyContent: center ? "center" : "flex-start" }}>
      {links.map((link) => (
        <div key={link.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5, width: size + 12 }}>
          <div style={{ background: "#fff", padding: 6, borderRadius: 8, border: light ? "none" : "1px solid #e5e7eb" }}>
            <QrImage value={link.url} size={size} />
          </div>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600, color: light ? "rgba(255,255,255,0.92)" : ctx.pal.body }}>
            <BrandIcon network={link.network} size={11} />
            {socialNetwork(link.network)?.name}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Heading({ children, ctx, variant, section }: { children: ReactNode; ctx: Ctx; variant: HeadingVariant; section?: SectionKey }) {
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

export function Bullets({ text, color }: { text: string; color?: string }) {
  const items = lines(text);
  if (!items.length) return null;
  return (
    <ul style={{ margin: "6px 0 0", paddingLeft: 18, listStyle: "disc", color }}>
      {items.map((item, i) => <li key={i} style={{ marginBottom: 3 }}>{item}</li>)}
    </ul>
  );
}

export type ExperienceStyle = "plain" | "timeline" | "badges" | "margin";

export function ExperienceItems({ ctx, style = "plain" }: { ctx: Ctx; style?: ExperienceStyle }) {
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
              {style !== "badges" && style !== "margin" && <span style={{ fontSize: 12, color: pal.muted, whiteSpace: "nowrap" }}>{dates}</span>}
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
        if (style === "badges" || style === "margin") {
          return (
            <div key={exp.id} data-block style={{ display: "grid", gridTemplateColumns: style === "margin" ? "96px 1fr" : "104px 1fr", gap: 14, marginBottom: 14 }}>
              <div>
                {dates && (style === "badges"
                  ? <span style={{ display: "inline-block", fontSize: 11.5, fontWeight: 700, padding: "3px 8px", borderRadius: 999, background: design.accent, color: "#fff" }}>{dates}</span>
                  : <span style={{ fontSize: 12, fontWeight: 600, color: pal.muted }}>{dates}</span>)}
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

export function EducationItems({ ctx, margin }: { ctx: Ctx; margin?: boolean }) {
  const { pal } = ctx;
  return (
    <>
      {ctx.data.education.filter((e) => e.degree || e.school).map((edu) => {
        const dates = period(edu.start, edu.end, ctx.h.present, false);
        const body = (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
              <strong style={{ fontSize: 14, color: pal.ink }}>{edu.degree || edu.school}</strong>
              {!margin && <span style={{ fontSize: 12, color: pal.muted, whiteSpace: "nowrap" }}>{dates}</span>}
            </div>
            {edu.degree && edu.school && <div style={{ fontSize: 13, color: pal.body }}>{edu.school}</div>}
            <Bullets text={edu.details} color={pal.body} />
          </>
        );
        return margin ? (
          <div key={edu.id} data-block style={{ display: "grid", gridTemplateColumns: "96px 1fr", gap: 14, marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: pal.muted }}>{dates}</span>
            <div>{body}</div>
          </div>
        ) : (
          <div key={edu.id} data-block style={{ marginBottom: 12 }}>{body}</div>
        );
      })}
    </>
  );
}

/** Skill names without any typed level. */
export const skillNames = (data: ResumeData) => list(data.skills).map((item) => withLevel(item).name);

export function Chips({ items, ctx, light, solid }: { items: string[]; ctx: Ctx; light?: boolean; solid?: boolean }) {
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

/**
 * Skills as bars or dots when the person typed levels ("Excel 80%"), otherwise as chips. Levels are only ever
 * the person's own numbers.
 */
export function SkillMeters({ items, ctx, kind = "bars", light, track, fill }: { items: string[]; ctx: Ctx; kind?: "bars" | "dots"; light?: boolean; track?: string; fill?: string }) {
  const parsed = items.map(withLevel);
  if (!parsed.some((item) => item.level !== undefined)) return <Chips items={parsed.map((p) => p.name)} ctx={ctx} light={light} />;
  const on = fill ?? (light ? "#fff" : ctx.design.accent);
  const off = track ?? (light ? "rgba(255,255,255,0.25)" : tint(ctx.design.accent, 0.82));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {parsed.map(({ name, level }) => (
        <div key={name} style={{ display: "grid", gridTemplateColumns: kind === "dots" ? "1fr auto" : "1fr", gap: kind === "dots" ? 10 : 3, alignItems: "center", fontSize: 12.5 }}>
          <span style={{ color: light ? "inherit" : ctx.pal.body }}>{name}</span>
          {level === undefined ? null : kind === "dots" ? (
            <span style={{ display: "inline-flex", gap: 4 }}>
              {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ width: 9, height: 9, borderRadius: "50%", background: i < Math.round(level * 5) ? on : off }} />)}
            </span>
          ) : (
            <span style={{ display: "block", height: 5, borderRadius: 3, background: off }}>
              <span style={{ display: "block", height: 5, borderRadius: 3, width: `${Math.round(level * 100)}%`, background: on }} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** Languages as rings when levels were typed ("English 80%"), otherwise as a list. */
export function LanguageRings({ ctx, color, track, textColor }: { ctx: Ctx; color?: string; track?: string; textColor?: string }) {
  const parsed = lines(ctx.data.languages).map(withLevel);
  if (!parsed.some((item) => item.level !== undefined)) {
    return <div data-block>{parsed.map((p) => <div key={p.name} style={{ fontSize: 12.5, color: textColor }}>{p.name}</div>)}</div>;
  }
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div data-block style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
      {parsed.map(({ name, level }) => (
        <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, width: 66 }}>
          <div style={{ position: "relative", width: 62, height: 62 }}>
            <svg width={62} height={62} viewBox="0 0 62 62" aria-hidden style={{ display: "block" }}>
              <circle cx={31} cy={31} r={r} fill="none" stroke={track ?? tint(ctx.design.accent, 0.8)} strokeWidth={6} />
              {level !== undefined && (
                <circle cx={31} cy={31} r={r} fill="none" stroke={color ?? ctx.design.accent} strokeWidth={6} strokeLinecap="round"
                  strokeDasharray={`${(c * level).toFixed(1)} ${c.toFixed(1)}`} transform="rotate(-90 31 31)" />
              )}
            </svg>
            {level !== undefined && (
              <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: textColor ?? ctx.pal.ink }}>
                {Math.round(level * 100)}%
              </span>
            )}
          </div>
          <span style={{ fontSize: 11.5, fontWeight: 600, textAlign: "center", color: textColor ?? ctx.pal.body }}>{name}</span>
        </div>
      ))}
    </div>
  );
}

export const has: Record<SectionKey, (d: ResumeData) => boolean> = {
  profile: (d) => d.summary.trim() !== "",
  experience: (d) => d.experience.some((e) => e.role || e.company || e.details),
  education: (d) => d.education.some((e) => e.degree || e.school),
  skills: (d) => list(d.skills).length > 0,
  languages: (d) => lines(d.languages).length > 0,
  certificates: (d) => lines(d.certificates).length > 0,
  references: (d) => d.references.trim() !== "",
  interests: (d) => list(d.interests).length > 0,
  links: (d) => activeLinks(d).some((link) => link.qr),
};

export const ORDER: SectionKey[] = ["profile", "experience", "education", "skills", "languages", "certificates", "interests", "references", "links"];

/** The body of one section, styled for the layout. */
export function SectionBody({ ctx, section, experience = "plain", chips = "soft" }: { ctx: Ctx; section: SectionKey; experience?: ExperienceStyle; chips?: ChipStyle }) {
  const { data, pal } = ctx;
  switch (section) {
    case "profile": return <p data-block style={{ margin: 0, color: pal.body }}>{data.summary}</p>;
    case "experience": return <ExperienceItems ctx={ctx} style={experience} />;
    case "education": return <EducationItems ctx={ctx} margin={experience === "margin"} />;
    case "skills":
      if (chips === "text") return <p data-block style={{ margin: 0, color: pal.body }}>{skillNames(data).join(", ")}</p>;
      if (chips === "bars" || chips === "dots") return <div data-block><SkillMeters items={list(data.skills)} ctx={ctx} kind={chips} /></div>;
      return <div data-block><Chips items={skillNames(data)} ctx={ctx} solid={chips === "solid"} light={chips === "light"} /></div>;
    case "languages": return <p data-block style={{ margin: 0, color: pal.body }}>{lines(data.languages).map((l) => withLevel(l).name).join(" · ")}</p>;
    case "certificates": return <div data-block><Bullets text={data.certificates} color={pal.body} /></div>;
    case "references": return <p data-block style={{ margin: 0, color: pal.body, whiteSpace: "pre-wrap" }}>{data.references}</p>;
    case "interests":
      return chips === "text" || chips === "bars" || chips === "dots"
        ? <p data-block style={{ margin: 0, color: pal.body }}>{list(data.interests).join(" · ")}</p>
        : <div data-block><Chips items={list(data.interests)} ctx={ctx} light={chips === "light"} /></div>;
    case "links": return <QrRow ctx={ctx} light={chips === "light"} />;
  }
}

/** Sections in reading order for single-column layouts. */
export function Sections({ ctx, variant, only = ORDER, experience, chips, gap = 18, wrap }: {
  ctx: Ctx; variant: HeadingVariant; only?: SectionKey[]; experience?: ExperienceStyle; chips?: ChipStyle; gap?: number;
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

/** Contact, skills, languages, certificates, interests and QR codes for a side column. */
export function SideColumn({ ctx, variant = "light", chips = "light", contact = true }: { ctx: Ctx; variant?: HeadingVariant; chips?: ChipStyle; contact?: boolean }) {
  const { data } = ctx;
  const light = chips === "light";
  return (
    <>
      {contact && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.contact}</Heading>
          <ContactList data={data} column />
        </section>
      )}
      {has.skills(data) && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.skills}</Heading>
          {chips === "bars" || chips === "dots" || light
            ? <SkillMeters items={list(data.skills)} ctx={ctx} kind={chips === "dots" ? "dots" : "bars"} light={light} />
            : <SectionBody ctx={ctx} section="skills" chips={chips} />}
        </section>
      )}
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
      {has.interests(data) && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.interests}</Heading>
          <div style={{ fontSize: 12.5 }}>{list(data.interests).join(" · ")}</div>
        </section>
      )}
      {has.links(data) && (
        <section data-block>
          <Heading ctx={ctx} variant={variant}>{ctx.h.links}</Heading>
          <QrRow ctx={ctx} size={64} light={light} />
        </section>
      )}
    </>
  );
}

export const MAIN_ONLY: SectionKey[] = ["profile", "experience", "education", "references"];

export function NameBlock({ ctx, align = "left", color, titleColor, size = 34, weight = 800 }: { ctx: Ctx; align?: "left" | "center"; color?: string; titleColor?: string; size?: number; weight?: number }) {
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

export const pageStyle = (design: ResumeDesign): CSSProperties => ({
  width: A4_WIDTH, minHeight: A4_HEIGHT, background: "#fff", color: "#1f2937", fontFamily: FONTS[design.font].css,
  fontSize: 13.5, lineHeight: 1.55, boxSizing: "border-box", textAlign: "left", position: "relative", overflow: "hidden",
});
