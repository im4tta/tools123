"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { ToolShell, TextArea, Field } from "@/components/ui/Shell";
import { Button } from "@/components/ui/Output";
import { useToolState } from "@/lib/storage";
import { useLanguage } from "@/components/LanguageProvider";
import { khmerClusters } from "@/lib/khmer-clusters";
import { toKhmerDigits } from "@/lib/khmer-date";
import { labelFontSize, landingRotation, norm360, randomIndex, sliceColors, slicePath, sliceUnderPointer } from "@/lib/decision-wheel";

// Faux-3D wheel: an SVG face that spins inside a CSS 3D stage (tilted, with a stacked rim for thickness).
// The light (edge shading, gloss) and the pointer stay still while the face turns, which is what sells the depth.

const PALETTE = ["#e8a840", "#62a0c9", "#c97eb8", "#7bc96f", "#d96a6a", "#8a7fd9", "#5db8b0", "#d98a5f"];
const FACE_R = 88; // slice radius in the -100..100 SVG box; the gold rim sits outside it
const RIM_LAYERS = 10; // stacked discs behind the face that form the wheel's edge
const BULBS = 24;
const LABEL_END = 80; // labels end just inside the pegs
const LABEL_SPAN = 56; // room for a label between the hub and LABEL_END

/** Cuts a label to fit its slice, never splitting a Khmer cluster. */
function fitLabel(label: string, fontSize: number): string {
  const clusters = khmerClusters(label);
  const max = Math.max(2, Math.floor(LABEL_SPAN / (fontSize * 0.62)));
  return clusters.length <= max ? label : clusters.slice(0, max - 1).join("") + "…";
}

export default function DecisionWheel() {
  const { text: t } = useLanguage();
  const [items, setItems] = useToolState("wheel:items", "Coffee\nTea\nWater\nJuice\nSoda");
  const [picked, setPicked] = useState<{ index: number; label: string } | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rest, setRest] = useState(0); // rotation between spins; during a spin the face is moved directly
  const faceRef = useRef<SVGGElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const list = useMemo(() => items.split("\n").map((s) => s.trim()).filter(Boolean), [items]);
  const count = list.length;
  const colors = useMemo(() => sliceColors(count, PALETTE), [count]);
  const fontSize = labelFontSize(count);
  const labels = useMemo(() => list.map((l) => fitLabel(l, fontSize)), [list, fontSize]);

  useEffect(() => () => { if (rafRef.current !== null) cancelAnimationFrame(rafRef.current); }, []);

  const spin = () => {
    if (count === 0 || spinning) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const index = randomIndex(count);
    const within = 0.15 + randomIndex(1000) / 1000 * 0.7; // stop well inside the slice, never on a peg
    const from = rest;
    const target = landingRotation(from, reduced ? 1 : 6, index, count, within);
    const dur = reduced ? 600 : 4200;
    const label = list[index];
    const start = performance.now();
    const ease = (x: number) => 1 - Math.pow(1 - x, 4);
    let lastSlice = sliceUnderPointer(from, count);
    setSpinning(true);
    setPicked(null);

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const r = from + (target - from) * ease(p);
      faceRef.current?.setAttribute("transform", `rotate(${r})`);
      const s = sliceUnderPointer(r, count);
      if (s !== lastSlice && !reduced) {
        lastSlice = s;
        pointerRef.current?.animate([{ transform: "rotate(-16deg)" }, { transform: "rotate(0deg)" }], { duration: 140, easing: "ease-out" });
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

  const slice = count ? 360 / count : 0;

  return (
    <ToolShell
      title="Decision Wheel"
      khmerTitle="កង់សម្រេចចិត្ត"
      description="Spin the wheel to randomly pick from your list of options."
      descriptionKm="បង្វិលកង់ ដើម្បីជ្រើសរើសចៃដន្យពីបញ្ជីជម្រើសរបស់អ្នក។"
    >
      <Field label={t("Options (one per line)", "ជម្រើស (មួយក្នុងមួយបន្ទាត់)")}>
        <TextArea rows={5} value={items} disabled={spinning} onChange={(e) => { setItems(e.target.value); setPicked(null); }} />
      </Field>

      <div className="dw-stage mx-auto w-[min(20rem,86vw)] pb-6 pt-2">
        <div className="dw-tilt relative aspect-square w-full">
          {/* Edge: stacked discs behind the face give the wheel real thickness under the tilt. */}
          {Array.from({ length: RIM_LAYERS }, (_, i) => (
            <div key={i} aria-hidden className="absolute inset-0 rounded-full" style={{ transform: `translateZ(${-(i + 1) * 2.4}px)`, background: i === RIM_LAYERS - 1 ? "#3b2a10" : "linear-gradient(180deg, #8a6420, #5a3f12)" }} />
          ))}

          <svg viewBox="-100 -100 200 200" className="dw-face absolute inset-0 h-full w-full" role="img" aria-label={count ? t(`Wheel with ${count} options: ${list.join(", ")}`, `កង់មានជម្រើស ${toKhmerDigits(count)}៖ ${list.join(", ")}`) : t("Empty wheel", "កង់ទទេ")}>
            <defs>
              <linearGradient id="dw-rim" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f6dc8c" />
                <stop offset="0.45" stopColor="#c9a24b" />
                <stop offset="0.55" stopColor="#a67c2c" />
                <stop offset="1" stopColor="#e9c46a" />
              </linearGradient>
              <radialGradient id="dw-shade" cx="0" cy="0" r={FACE_R} gradientUnits="userSpaceOnUse">
                <stop offset="0.55" stopColor="#000" stopOpacity="0" />
                <stop offset="0.92" stopColor="#000" stopOpacity="0.18" />
                <stop offset="1" stopColor="#000" stopOpacity="0.38" />
              </radialGradient>
              <radialGradient id="dw-gloss" cx="-35" cy="-55" r="95" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
                <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="dw-hub" cx="-6" cy="-7" r="22" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#fff6d6" />
                <stop offset="0.35" stopColor="#e3bd62" />
                <stop offset="0.8" stopColor="#9c7428" />
                <stop offset="1" stopColor="#6b4c16" />
              </radialGradient>
              <radialGradient id="dw-bulb" cx="0.35" cy="0.35" r="0.7">
                <stop offset="0" stopColor="#fffbe8" />
                <stop offset="0.6" stopColor="#ffd970" />
                <stop offset="1" stopColor="#c98f1c" />
              </radialGradient>
            </defs>

            {/* Gold rim with marquee bulbs (fixed). */}
            <circle r="99" fill="url(#dw-rim)" />
            <circle r="99" fill="none" stroke="#5a3f12" strokeWidth="0.8" />
            <circle r={FACE_R + 1.2} fill="#3b2a10" />
            {Array.from({ length: BULBS }, (_, i) => {
              const a = (i / BULBS) * 2 * Math.PI;
              return <circle key={i} className={spinning ? (i % 2 ? "dw-bulb-a" : "dw-bulb-b") : undefined} cx={(94 * Math.sin(a)).toFixed(2)} cy={(-94 * Math.cos(a)).toFixed(2)} r="2.3" fill="url(#dw-bulb)" stroke="#7a5516" strokeWidth="0.4" />;
            })}

            {/* The turning face: slices, labels and pegs. */}
            <g ref={faceRef} transform={`rotate(${rest})`}>
              {count === 0 ? (
                <circle r={FACE_R} fill="#4a4538" />
              ) : (
                list.map((label, i) => {
                  const mid = (i + 0.5) * slice;
                  const dim = picked !== null && !spinning && picked.index !== i;
                  // On the left half of the screen (where the wheel last stopped), turn the label over so it never reads upside down.
                  const flip = norm360(mid + rest) > 180;
                  return (
                    <g key={i}>
                      <path d={slicePath(i, count, FACE_R)} fill={colors[i]} stroke="#fff8e6" strokeOpacity="0.55" strokeWidth={count > 1 ? 0.6 : 0} />
                      {dim && <path d={slicePath(i, count, FACE_R)} fill="#000" opacity="0.45" />}
                      <g transform={`rotate(${flip ? mid + 90 : mid - 90})`}>
                        <text x={flip ? -LABEL_END : LABEL_END} y="0" textAnchor={flip ? "start" : "end"} dominantBaseline="central" fontSize={fontSize} fontWeight="700" fill="#1f1a14" className="font-khmer" style={{ paintOrder: "stroke" }} stroke="#fff6dc" strokeOpacity="0.35" strokeWidth={fontSize * 0.12}>
                          <title>{label}</title>
                          {labels[i]}
                        </text>
                      </g>
                    </g>
                  );
                })
              )}
              {count > 1 && list.map((_, i) => {
                const a = (i * slice * Math.PI) / 180;
                return <circle key={i} cx={(84.5 * Math.sin(a)).toFixed(2)} cy={(-84.5 * Math.cos(a)).toFixed(2)} r="1.9" fill="#f3d27a" stroke="#6b4c16" strokeWidth="0.5" />;
              })}
            </g>

            {/* Fixed light: edge shading, gloss, hub. */}
            <circle r={FACE_R} fill="url(#dw-shade)" pointerEvents="none" />
            <ellipse cx="-18" cy="-40" rx="70" ry="48" fill="url(#dw-gloss)" pointerEvents="none" />
            <circle r="17" fill="#3b2a10" opacity="0.5" transform="translate(1.5 2.5)" />
            <circle r="16" fill="url(#dw-hub)" stroke="#6b4c16" strokeWidth="0.8" />
            <circle r="9" fill="none" stroke="#fff3c4" strokeOpacity="0.5" strokeWidth="0.8" />
            <ellipse cx="-5" cy="-7" rx="6" ry="3.2" fill="#fff" opacity="0.55" transform="rotate(-25 -5 -7)" />
          </svg>

          {/* Pointer: fixed at 12 o'clock, raised above the face; it flicks as each peg passes. */}
          <div className="dw-pointer-mount absolute left-1/2 top-0 w-[13%]" aria-hidden>
            <div ref={pointerRef} className="dw-pointer origin-[50%_22%]">
              <svg viewBox="0 0 40 56" className="block w-full drop-shadow-[0_3px_3px_rgba(0,0,0,0.45)]">
                <defs>
                  <linearGradient id="dw-ptr" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#8a6420" />
                    <stop offset="0.35" stopColor="#f6dc8c" />
                    <stop offset="0.6" stopColor="#d1a948" />
                    <stop offset="1" stopColor="#7a5516" />
                  </linearGradient>
                  <radialGradient id="dw-gem" cx="0.35" cy="0.3" r="0.75">
                    <stop offset="0" stopColor="#ffd2cc" />
                    <stop offset="0.45" stopColor="#e0463a" />
                    <stop offset="1" stopColor="#7d1410" />
                  </radialGradient>
                </defs>
                <path d="M20 54 L4 18 A17 17 0 1 1 36 18 Z" fill="url(#dw-ptr)" stroke="#5a3f12" strokeWidth="1.2" strokeLinejoin="round" />
                <circle cx="20" cy="13" r="7" fill="url(#dw-gem)" stroke="#5a3f12" strokeWidth="0.8" />
              </svg>
            </div>
          </div>
        </div>
        <div aria-hidden className="dw-ground mx-auto -mt-3 h-6 w-4/5 rounded-[50%]" />
      </div>

      <Button type="button" onClick={spin} disabled={count === 0 || spinning} className="w-full">
        {spinning ? t("Spinning…", "កំពុងបង្វិល…") : t("Spin", "បង្វិល")}
      </Button>

      {count === 0 && <p className="text-center text-sm text-[var(--ink-dim)]">{t("Add at least one option above to spin the wheel.", "បញ្ចូលជម្រើសយ៉ាងហោចណាស់មួយខាងលើ ដើម្បីបង្វិលកង់។")}</p>}

      <div role="status" aria-live="polite">
        {picked && (
          <div className="rounded-md border border-[var(--gold)]/40 bg-[var(--gold)]/10 p-4 text-center">
            <div className="text-xs font-medium uppercase tracking-wide text-[var(--ink-dim)]">{t("Result", "លទ្ធផល")}</div>
            <div className="mt-1 break-words font-display text-2xl font-semibold text-[var(--ink)]">{picked.label}</div>
          </div>
        )}
      </div>

      <style>{`
        .dw-stage { perspective: 900px; }
        .dw-tilt { transform-style: preserve-3d; transform: rotateX(16deg); }
        .dw-face { transform: translateZ(0); border-radius: 9999px; }
        .dw-pointer-mount { transform: translate(-50%, -38%) translateZ(14px); }
        .dw-ground { background: radial-gradient(closest-side, rgba(0,0,0,0.45), rgba(0,0,0,0)); }
        .dw-bulb-a { animation: dw-twinkle 0.36s steps(2, jump-none) infinite; }
        .dw-bulb-b { animation: dw-twinkle 0.36s steps(2, jump-none) infinite reverse; }
        @keyframes dw-twinkle { from { opacity: 1; } to { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) { .dw-bulb-a, .dw-bulb-b { animation: none; } }
      `}</style>
    </ToolShell>
  );
}
