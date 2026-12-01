import type { Profile } from "@/data/productScale";

export const OUTLINE_CENTRE = 120;

/** Closed outline of a tube profile, centred on (OUTLINE_CENTRE, OUTLINE_CENTRE); a and b are its half-width and half-height. */
export function outline(profile: Profile, a: number, b: number) {
  if (profile === "round" || profile === "oval") {
    return `M${OUTLINE_CENTRE - a} ${OUTLINE_CENTRE}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
  }
  if (profile === "square" || profile === "rect") return `M${OUTLINE_CENTRE - a} ${OUTLINE_CENTRE - b}h${2 * a}v${2 * b}h${-2 * a}Z`;
  const n = profile === "hex" ? 6 : 8;
  const r = a / Math.cos(Math.PI / n);
  // Flat sides left and right, so the width is the across-flats size
  const pts = Array.from({ length: n }, (_, i) => {
    const t = Math.PI / n + (i * 2 * Math.PI) / n;
    return `${(OUTLINE_CENTRE + r * Math.cos(t)).toFixed(2)} ${(OUTLINE_CENTRE + r * Math.sin(t)).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
}
