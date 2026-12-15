// Decision Wheel geometry and fair picking. No imports, so tests/decision-wheel.test.mjs can run it under Node.
//
// Angles are degrees, measured clockwise from 12 o'clock (where the fixed pointer sits). Slice i covers
// [i * slice, (i + 1) * slice) on the wheel. Turning the wheel clockwise by r degrees brings wheel angle
// (-r mod 360) under the pointer.

/** Normalises any angle into [0, 360). */
export function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Index of the slice under the pointer when the wheel has turned `rotation` degrees clockwise. */
export function sliceUnderPointer(rotation: number, count: number): number {
  if (count <= 0) return -1;
  const slice = 360 / count;
  return Math.min(count - 1, Math.floor(norm360(-rotation) / slice));
}

/**
 * Final rotation for a spin that starts at `from`, makes `turns` full turns and stops with slice `index`
 * under the pointer, at `within` (0-1) of the way across that slice. Always turns clockwise (result > from).
 */
export function landingRotation(from: number, turns: number, index: number, count: number, within: number): number {
  const slice = 360 / count;
  const stopAt = norm360(-(index + within) * slice); // rotation (mod 360) that puts that point under the pointer
  return from + turns * 360 + norm360(stopAt - from);
}

/** A uniform random integer in [0, n), from crypto when the browser has it. */
export function randomIndex(n: number, rand: () => number = secureRandom): number {
  return Math.min(n - 1, Math.floor(rand() * n));
}

function secureRandom(): number {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
  return Math.random();
}

/** Slice colours: the palette in order, except that the last slice never repeats the first one's colour. */
export function sliceColors(count: number, palette: readonly string[]): string[] {
  const out = Array.from({ length: count }, (_, i) => palette[i % palette.length]);
  if (count > 1 && out[count - 1] === out[0]) out[count - 1] = palette[(count - 1 + Math.ceil(palette.length / 2)) % palette.length];
  return out;
}

/** SVG path for slice i of `count` in a circle of radius r centred on the origin (y grows downward). */
export function slicePath(i: number, count: number, r: number): string {
  if (count === 1) return `M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r} Z`;
  const slice = 360 / count;
  const p = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${(r * Math.sin(a)).toFixed(3)} ${(-r * Math.cos(a)).toFixed(3)}`;
  };
  const large = slice > 180 ? 1 : 0;
  return `M 0 0 L ${p(i * slice)} A ${r} ${r} 0 ${large} 1 ${p((i + 1) * slice)} Z`;
}

/** Label font size (SVG units) that fits a slice: limited by the slice's width part-way out, between 5 and 13. */
export function labelFontSize(count: number): number {
  if (count <= 1) return 13;
  const arcAt = (2 * Math.PI * 58) / count; // slice width at radius 58
  return Math.max(5, Math.min(13, arcAt * 0.55));
}
