"use client";

import { Children, cloneElement, isValidElement, ReactNode, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { modeNeedsKhmerDescriptions, useDescriptionsKm } from "@/lib/i18n-descriptions-loader";
import { toKhmerToolTitle } from "@/lib/tool-title-km";
import { StatusPill } from "@/components/ui/StatusPill";
import { useToolPage } from "@/components/ui/ToolPageContext";
import { hasSavedToolState, resetToolState, subscribeToolState } from "@/lib/storage";

/** Localises a shared UI string through the active-language dictionaries. */
function useUiText() {
  const { ui } = useLanguage();
  return (value?: string) => {
    if (!value) return value;
    return ui(value);
  };
}

export function ToolShell({
  title,
  khmerTitle,
  description,
  descriptionKm,
  children,
}: {
  title: string;
  khmerTitle?: string;
  description: string;
  descriptionKm?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <ShellHeader title={title} khmerTitle={khmerTitle} description={description} descriptionKm={descriptionKm} />
      <div className="space-y-5">{children}</div>
    </div>
  );
}

/**
 * Result-first layout for tools with a live preview: on phones the preview comes first (so a change shows without
 * scrolling past every control); from `lg` up the controls sit on the left and the preview stays in view on the right.
 */
export function Workspace({ preview, children, label, labelKm }: { preview: ReactNode; children: ReactNode; label?: string; labelKm?: string }) {
  const { text } = useLanguage();
  return (
    <div className="tool-workspace">
      <section className="tool-workspace-preview" aria-label={text(label ?? "Preview", labelKm ?? "មើលជាមុន")}>
        {preview}
      </section>
      <div className="tool-workspace-controls">{children}</div>
    </div>
  );
}

/**
 * Where the tool's work happens, from the generated network audit (lib/tool-residency.ts).
 * Shown only on tool pages and only for audited tools, so it never claims more than the audit found.
 */
function ResidencyBadge() {
  const { text } = useLanguage();
  const residency = useToolPage()?.residency;
  if (!residency) return null;
  return (
    <div>
      {residency === "network" ? (
        <StatusPill kind="info">{text("Connects to the internet", "ភ្ជាប់អ៊ីនធឺណិត")}</StatusPill>
      ) : (
        <StatusPill kind="ok">{text("Processed on this device", "ដំណើរការលើឧបករណ៍នេះ")}</StatusPill>
      )}
    </div>
  );
}

function ShellHeader({ title, khmerTitle, description, descriptionKm }: { title: string; khmerTitle?: string; description: string; descriptionKm?: string }) {
  const { mode, ui } = useLanguage();
  const resolvedKhmerTitle = khmerTitle ?? toKhmerToolTitle(title);
  const localizedTitle = mode === "km" ? resolvedKhmerTitle : mode === "en" || mode === "bi" ? title : ui(title);
  // The Khmer description dictionary is code-split; it is only requested when this mode shows it.
  const descriptionsKm = useDescriptionsKm(!descriptionKm && modeNeedsKhmerDescriptions(mode));
  const resolvedDescriptionKm = descriptionKm ?? descriptionsKm?.(description);
  const localizedDescription =
    mode === "km"
      ? (resolvedDescriptionKm ?? description)
      : mode === "bi"
        ? (resolvedDescriptionKm ? `${description} / ${resolvedDescriptionKm}` : description)
        : mode === "en"
          ? description
          : ui(description);
  return (
    <header className="mb-4 sm:mb-8">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="font-display text-xl font-semibold text-[var(--ink)] sm:text-2xl">{localizedTitle}</h1>
        {mode === "bi" && resolvedKhmerTitle !== title && (
          <span lang="km" className="font-khmer text-base text-[var(--gold-text)] sm:text-lg">{resolvedKhmerTitle}</span>
        )}
      </div>
      <div aria-hidden className="mt-3 hidden h-[3px] w-10 rounded-full bg-gradient-to-r from-[var(--gold)] to-transparent sm:block" />
      <ShellDescription text={localizedDescription} />
    </header>
  );
}

/**
 * The tool description: in full on wider screens. On phones it is cut to two lines, with "More" sharing a row with
 * the residency badge, so the tool itself starts higher on the screen.
 */
function ShellDescription({ text: description }: { text: string }) {
  const { text } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  return (
    <>
      <p className={`mt-1.5 text-sm leading-relaxed text-[var(--ink-dim)] sm:mt-3 ${expanded ? "" : "max-sm:line-clamp-2"}`}>{description}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 max-sm:mt-1.5 sm:mt-3">
        <button type="button" onClick={() => setExpanded((v) => !v)} aria-expanded={expanded} className="text-xs font-medium text-[var(--gold-text)] sm:hidden">
          {expanded ? text("Less", "បង្រួម") : text("More", "បន្ថែម")}
        </button>
        <ResidencyBadge />
        <SavedNote />
      </div>
    </>
  );
}

/**
 * "Saved on this device · Reset": shown once a tool on the page has kept something in this browser
 * (useToolState), so people know their input survives a reload and can start over in one tap.
 */
function SavedNote() {
  const { text } = useLanguage();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let timer = 0;
    // Tool state is written inside React's state update, so read storage a moment after each change.
    const check = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setSaved(hasSavedToolState()), 50);
    };
    check();
    const unsubscribe = subscribeToolState(check);
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);
  if (!saved) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-faint)]">
      {text("Saved on this device", "បានរក្សាទុកលើឧបករណ៍នេះ")}
      <span aria-hidden>·</span>
      <button
        type="button"
        className="font-medium text-[var(--gold-text)] hover:underline"
        onClick={() => {
          if (window.confirm(text("Clear what this tool saved and start again?", "សម្អាតអ្វីដែលឧបករណ៍នេះបានរក្សាទុក ហើយចាប់ផ្តើមម្តងទៀត?"))) resetToolState();
        }}
      >
        {text("Reset", "កំណត់ឡើងវិញ")}
      </button>
    </span>
  );
}

/**
 * Server-renderable stand-in shown while a tool's code downloads: the same header as ToolShell
 * (so the title is visible immediately and doesn't move when the tool arrives) plus a
 * fixed-height skeleton that reserves space and prevents the page from jumping.
 */
export function ToolShellPlaceholder({ title, khmerTitle, description, descriptionKm }: { title: string; khmerTitle?: string; description: string; descriptionKm?: string }) {
  const { text } = useLanguage();
  return (
    <div className="mx-auto w-full max-w-6xl" aria-busy="true">
      <ShellHeader title={title} khmerTitle={khmerTitle} description={description} descriptionKm={descriptionKm} />
      <div className="min-h-[55vh] space-y-4" role="status">
        <span className="sr-only">{text("Loading the tool…", "កំពុងផ្ទុកឧបករណ៍…")}</span>
        <div className="tool-skeleton h-11 rounded-md" />
        <div className="tool-skeleton h-28 rounded-md" />
        <div className="grid grid-cols-2 gap-3"><div className="tool-skeleton h-11 rounded-md" /><div className="tool-skeleton h-11 rounded-md" /></div>
        <div className="tool-skeleton h-20 rounded-md" />
      </div>
    </div>
  );
}

export function Field({
  label,
  labelKm,
  hint,
  hintKm,
  children,
}: {
  label: string;
  labelKm?: string;
  hint?: string;
  hintKm?: string;
  children: ReactNode;
}) {
  const { text } = useLanguage();
  const ui = useUiText();
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between">
        <span className="ui-label text-[var(--ink-dim)]">
          {labelKm ? text(label, labelKm) : ui(label)}
        </span>
        {hint && <span className="text-xs text-[var(--ink-faint)]">{hintKm ? text(hint, hintKm) : ui(hint)}</span>}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-[var(--ground-line)] bg-[var(--ground-raised)] px-3 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)] focus:border-[var(--focus)] focus:ring-1 focus:ring-[var(--focus)]";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const ui = useUiText();
  return <input {...props} placeholder={ui(props.placeholder)} className={`${inputClass} ${props.className ?? ""}`} />;
}

/** Categories whose text boxes hold code or machine data, where a monospace font helps. */
const MONO_CATEGORIES = new Set(["dev", "network", "security"]);

/** Multi-line input. Monospace only in code tools (or with `mono`); everywhere else it uses the reading font. */
export function TextArea({ mono, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { mono?: boolean }) {
  const ui = useUiText();
  const category = useToolPage()?.category;
  const monospace = mono ?? (category ? MONO_CATEGORIES.has(category) : false);
  return (
    <textarea
      {...props}
      placeholder={ui(props.placeholder)}
      className={`${inputClass} ${monospace ? "font-mono-ui" : ""} resize-y ${props.className ?? ""}`}
    />
  );
}

/**
 * Localises literal <option> text (and <optgroup> labels) so every dropdown in
 * every tool follows the active language without touching each tool file.
 * Dynamic children (expressions, dataset-driven lists) are left untouched.
 */
function localizeOptions(children: ReactNode, ui: (value?: string) => string | undefined): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    if (child.type === "optgroup") {
      const props = child.props as { label?: string; children?: ReactNode };
      return cloneElement(child as React.ReactElement<{ label?: string; children?: ReactNode }>, {
        label: ui(props.label),
        children: localizeOptions(props.children, ui),
      });
    }
    if (child.type !== "option") return child;
    const props = child.props as { children?: ReactNode };
    return typeof props.children === "string"
      ? cloneElement(child as React.ReactElement<{ children?: ReactNode }>, { children: ui(props.children) })
      : child;
  });
}

export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const ui = useUiText();
  return (
    <select {...props} className={`${inputClass} ${props.className ?? ""}`}>
      {localizeOptions(children, ui)}
    </select>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>;
}
