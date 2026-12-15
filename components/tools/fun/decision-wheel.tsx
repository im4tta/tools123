"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Pencil, Plus, RotateCw, Trash2, X } from "lucide-react";
import { ToolShell, TextArea, TextInput } from "@/components/ui/Shell";
import { Button } from "@/components/ui/Output";
import { useToolState } from "@/lib/storage";
import { useLanguage } from "@/components/LanguageProvider";
import { khmerClusters } from "@/lib/khmer-clusters";
import { toKhmerDigits } from "@/lib/khmer-date";
import { labelFontSize, landingRotation, norm360, randomIndex, sliceColors, slicePath, sliceUnderPointer } from "@/lib/decision-wheel";

// Calm, theme-aware wheel: soft tints of a few muted hues mixed into the page colour (so it suits light and dark
// themes), upright labels that stay level while the wheel turns, a fixed pointer, and the centre hub as the spin button.

const HUES = ["#8fcfae", "#5fae8c", "#a9cbe0", "#e3d9a6", "#9cc4b1", "#e0b39c", "#b9addc", "#86c3c0"];
const R = 92; // slice radius in the -100..100 SVG box
const HUB_R = 30; // the spin button covers this
const UPRIGHT_MAX = 8; // up to this many options, labels sit level in the middle of each slice; beyond, they run along the radius
const LABEL_R = (HUB_R + R) / 2 + 4; // where level labels sit
const RADIAL_END = R - 7;
const RADIAL_SPAN = R - HUB_R - 12;

const tint = (hex: string) => `color-mix(in oklab, ${hex} 46%, var(--ground-raised))`;
const pad2 = (n: number) => String(n).padStart(2, "0");

const KHMER = /[\u1780-\u17FF]/;
/** Rough rendered width of one cluster, in ems: Khmer clusters are about twice as wide as Latin letters. */
const clusterEm = (c: string) => (KHMER.test(c) ? 1 : c === " " ? 0.3 : /[A-Z0-9]/.test(c) ? 0.68 : 0.58);

/** Cuts a label to about `maxWidth` SVG units at `fontSize` (bold), never splitting a Khmer cluster. */
function fitLabel(label: string, fontSize: number, maxWidth: number): string {
  const clusters = khmerClusters(label);
  const ellipsis = 0.9 * fontSize;
  let width = 0;
  for (let i = 0; i < clusters.length; i++) {
    width += clusterEm(clusters[i]) * fontSize;
    if (width > maxWidth) {
      // Drop clusters until the ellipsis fits too.
      let keep = i;
      while (keep > 1 && clusters.slice(0, keep).reduce((w, c) => w + clusterEm(c) * fontSize, 0) + ellipsis > maxWidth) keep--;
      return clusters.slice(0, keep).join("").trimEnd() + "…";
    }
  }
  return label;
}

export default function DecisionWheel() {
  const { text: t } = useLanguage();
  const [items, setItems] = useToolState("wheel:items", "Coffee\nTea\nWater\nJuice\nSoda");
  const [picked, setPicked] = useState<{ index: number; label: string } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rest, setRest] = useState(0); // rotation between spins; during a spin the face is moved directly
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const faceRef = useRef<SVGGElement>(null);
  const labelRefs = useRef<(SVGGElement | null)[]>([]);
  const pointerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const list = useMemo(() => items.split("\n").map((s) => s.trim()).filter(Boolean), [items]);
  const count = list.length;
  const colors = useMemo(() => sliceColors(count, HUES), [count]);
  const upright = count <= UPRIGHT_MAX;
  const slice = count ? 360 / count : 0;
  const num = (n: number) => t(pad2(n), toKhmerDigits(pad2(n)));

  // Level labels: font and width from the slice's chord where the label sits; radial labels: the shared size.
  const fontSize = upright ? (count <= 4 ? 12 : count <= 6 ? 11 : 9.5) : Math.min(10, labelFontSize(count));
  const labelWidth = upright ? (count === 1 ? 110 : Math.min(84, 2 * LABEL_R * Math.sin(((slice / 2) * Math.PI) / 180) * 0.8)) : RADIAL_SPAN;
  const labels = useMemo(() => list.map((l) => fitLabel(l, fontSize, labelWidth)), [list, fontSize, labelWidth]);

  useEffect(() => () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); }, []);

  const setList = (next: string[]) => {
    setItems(next.join("\n"));
    setPicked(null);
  };

  const spin = () => {
    if (count === 0 || spinning) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const index = randomIndex(count);
    const within = 0.15 + (randomIndex(1000) / 1000) * 0.7; // stop well inside the slice, never on a divider
    const from = rest;
    const target = landingRotation(from, reduced ? 1 : 6, index, count, within);
    const dur = reduced ? 600 : 4200;
    const label = list[index];
    const start = performance.now();
    const ease = (x: number) => 1 - Math.pow(1 - x, 4);
    let lastSlice = sliceUnderPointer(from, count);
    setSpinning(true);
    setPicked(null);
    setEditing(false);

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const r = from + (target - from) * ease(p);
      faceRef.current?.setAttribute("transform", `rotate(${r})`);
      if (upright) labelRefs.current.forEach((el) => el?.setAttribute("transform", `rotate(${-r})`));
      const s = sliceUnderPointer(r, count);
      if (s !== lastSlice && !reduced) {
        lastSlice = s;
        pointerRef.current?.animate([{ transform: "rotate(-14deg)" }, { transform: "rotate(0deg)" }], { duration: 140, easing: "ease-out" });
      }
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      rafRef.current = null;
      setRest(target);
      setSpinning(false);
      setPicked({ index, label });
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const addDraft = () => {
    const v = draft.trim();
    if (!v) return;
    setList([...list, v]);
    setDraft("");
  };

  const removeAt = (i: number) => setList(list.filter((_, j) => j !== i));

  const winner = picked !== null && !spinning ? picked.index : -1;

  return (
    <ToolShell
      title="Decision Wheel"
      khmerTitle="កង់សម្រេចចិត្ត"
      description="Spin the wheel to randomly pick from your list of options."
      descriptionKm="បង្វិលកង់ ដើម្បីជ្រើសរើសចៃដន្យពីបញ្ជីជម្រើសរបស់អ្នក។"
    >
      {/* Wheel */}
      <div className="relative mx-auto mt-2 aspect-square w-[min(22rem,88vw)]">
        <svg
          viewBox="-100 -100 200 200"
          className="h-full w-full drop-shadow-[0_10px_22px_rgba(0,0,0,0.14)]"
          role="img"
          aria-label={count ? t(`Wheel with ${count} options: ${list.join(", ")}`, `កង់មានជម្រើស ${toKhmerDigits(count)}៖ ${list.join(", ")}`) : t("Empty wheel", "កង់ទទេ")}
        >
          <defs>
            <radialGradient id="dw-depth" cx="0" cy="0" r={R} gradientUnits="userSpaceOnUse">
              <stop offset="0.7" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity="0.1" />
            </radialGradient>
            <linearGradient id="dw-sheen" x1="0" y1="-1" x2="0" y2="1" gradientUnits="objectBoundingBox">
              <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle r={R + 3.5} style={{ fill: "var(--ground-raised)", stroke: "var(--ground-line-strong)", strokeOpacity: 0.35 }} strokeWidth="0.8" />

          <g ref={faceRef} transform={`rotate(${rest})`}>
            {count === 0 ? (
              <circle r={R} style={{ fill: "var(--ground-raised-hi)" }} />
            ) : (
              list.map((label, i) => {
                const mid = (i + 0.5) * slice;
                const isWinner = winner === i;
                const dim = winner !== -1 && !isWinner;
                const a = (mid * Math.PI) / 180;
                const flip = norm360(mid + rest) > 180;
                return (
                  <g key={i}>
                    <path d={slicePath(i, count, R)} className="transition-[fill,opacity] duration-300" style={{ fill: isWinner ? "var(--gold)" : tint(colors[i]), opacity: dim ? 0.55 : 1, stroke: "var(--ground)" }} strokeWidth={count > 1 ? 1.6 : 0} strokeLinejoin="round" />
                    {upright ? (
                      <g transform={`translate(${(LABEL_R * Math.sin(a)).toFixed(2)} ${(-LABEL_R * Math.cos(a)).toFixed(2)})`}>
                        <g ref={(el) => { labelRefs.current[i] = el; }} transform={`rotate(${-rest})`}>
                          <text textAnchor="middle" dominantBaseline="central" fontSize={fontSize} fontWeight="700" className="font-khmer" style={{ fill: isWinner ? "var(--on-gold)" : "var(--ink)", opacity: dim ? 0.6 : 1 }}>
                            <title>{label}</title>
                            {labels[i]}
                          </text>
                        </g>
                      </g>
                    ) : (
                      <g transform={`rotate(${flip ? mid + 90 : mid - 90})`}>
                        <text x={flip ? -RADIAL_END : RADIAL_END} y="0" textAnchor={flip ? "start" : "end"} dominantBaseline="central" fontSize={fontSize} fontWeight="700" className="font-khmer" style={{ fill: isWinner ? "var(--on-gold)" : "var(--ink)", opacity: dim ? 0.6 : 1 }}>
                          <title>{label}</title>
                          {labels[i]}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })
            )}
          </g>

          {/* Fixed light over the turning face: a soft edge and a faint top sheen. */}
          <circle r={R} fill="url(#dw-depth)" pointerEvents="none" />
          <circle r={R} fill="url(#dw-sheen)" pointerEvents="none" />
          <circle r={HUB_R + 4} style={{ fill: "var(--ground)" }} />
        </svg>

        {/* Pointer: fixed at 12 o'clock; it flicks as each divider passes. */}
        <div className="pointer-events-none absolute left-1/2 top-0 w-[7.5%] -translate-x-1/2 -translate-y-[38%]" aria-hidden>
          <div ref={pointerRef} className="origin-[50%_30%]">
            <svg viewBox="0 0 24 34" className="block w-full drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]">
              <path d="M12 33 L3 17 V8 a9 9 0 0 1 18 0 V17 Z" style={{ fill: "var(--gold)" }} />
            </svg>
          </div>
        </div>

        {/* Hub: the spin button. */}
        <button
          type="button"
          onClick={spin}
          disabled={count === 0 || spinning}
          className="ui-touch absolute left-1/2 top-1/2 flex aspect-square w-[30%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--gold)] font-khmer text-base font-bold text-[var(--on-gold)] shadow-[0_6px_16px_rgba(0,0,0,0.18)] transition hover:bg-[var(--gold-hover)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 sm:text-lg"
        >
          {spinning ? <RotateCw size={22} className="motion-safe:animate-spin" aria-label={t("Spinning…", "កំពុងបង្វិល…")} /> : t("Spin", "បង្វិល")}
        </button>
      </div>

      {count === 0 && <p className="text-center text-sm text-[var(--ink-dim)]">{t("Add at least one option below to spin the wheel.", "បញ្ចូលជម្រើសយ៉ាងហោចណាស់មួយខាងក្រោម ដើម្បីបង្វិលកង់។")}</p>}

      {/* Result */}
      <div role="status" aria-live="polite">
        {picked && !spinning && (
          <div className="rounded-xl border border-[var(--gold)]/40 bg-[var(--gold)]/10 p-4 text-center">
            <div className="text-xs font-medium uppercase tracking-wide text-[var(--ink-dim)]">{t("Result", "លទ្ធផល")}</div>
            <div className="mt-1 break-words font-display text-2xl font-semibold text-[var(--ink)]">{picked.label}</div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Button type="button" onClick={spin} className="flex items-center gap-1.5"><RotateCw size={15} />{t("Spin again", "បង្វិលម្ដងទៀត")}</Button>
              <button type="button" onClick={() => removeAt(picked.index)} className="ui-touch flex items-center gap-1.5 rounded-md border border-[var(--ground-line-strong)] px-4 py-2 text-sm text-[var(--ink)] hover:bg-[var(--ground-raised-hi)]">
                <X size={15} />{t("Remove from wheel", "ដកចេញពីកង់")}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-khmer text-lg font-bold text-[var(--ink)]">
          {t("Your options", "ជម្រើសរបស់អ្នក")} <span className="text-sm font-normal text-[var(--ink-dim)]">({t(String(count), toKhmerDigits(count))})</span>
        </h2>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          disabled={spinning}
          className="ui-touch flex items-center gap-1.5 rounded-lg bg-[var(--gold)]/12 px-4 py-2 text-sm font-medium text-[var(--gold-text)] hover:bg-[var(--gold)]/20 disabled:opacity-50"
        >
          {editing ? <><Check size={15} />{t("Done", "រួចរាល់")}</> : <><Pencil size={15} />{t("Edit options", "កែជម្រើស")}</>}
        </button>
      </div>

      {editing ? (
        <div className="space-y-1.5">
          <TextArea rows={Math.min(12, Math.max(5, count + 1))} value={items} onChange={(e) => { setItems(e.target.value); setPicked(null); }} aria-label={t("Options, one per line", "ជម្រើស មួយក្នុងមួយបន្ទាត់")} />
          <p className="text-xs text-[var(--ink-dim)]">{t("One option per line. Blank lines are ignored.", "ជម្រើសមួយក្នុងមួយបន្ទាត់។ បន្ទាត់ទទេមិនត្រូវបានរាប់ទេ។")}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--ground-line)] bg-[var(--ground-raised)]">
          {count > 0 && (
            <ul className="divide-y divide-[var(--ground-line)]">
              {list.map((label, i) => (
                <li key={i} className={`flex items-center gap-3 px-4 py-2.5 transition-colors ${winner === i ? "bg-[var(--gold)]/12" : ""}`}>
                  <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border border-black/10" style={{ background: winner === i ? "var(--gold)" : tint(colors[i]) }} />
                  <span className="min-w-0 flex-1 break-words text-[var(--ink)]">{label}</span>
                  <span className="text-xs tabular-nums text-[var(--ink-faint)]">{num(i + 1)}</span>
                  <button type="button" onClick={() => removeAt(i)} disabled={spinning} className="ui-touch -mr-2 rounded p-1.5 text-[var(--ink-faint)] hover:text-[var(--danger)] disabled:opacity-40" aria-label={t(`Remove ${label}`, `ដក ${label} ចេញ`)}>
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); addDraft(); }}
            className={`flex items-center gap-2 p-2 ${count > 0 ? "border-t border-[var(--ground-line)]" : ""}`}
          >
            <TextInput value={draft} onChange={(e) => setDraft(e.target.value)} disabled={spinning} placeholder={t("Add an option…", "បន្ថែមជម្រើស…")} aria-label={t("New option", "ជម្រើសថ្មី")} className="flex-1" />
            <Button type="submit" disabled={spinning || !draft.trim()} className="flex shrink-0 items-center gap-1"><Plus size={15} />{t("Add", "បន្ថែម")}</Button>
          </form>
        </div>
      )}
    </ToolShell>
  );
}
