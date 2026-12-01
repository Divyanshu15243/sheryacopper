/**
 * Size ranges for the interactive "Size Range" section on product pages.
 *
 * Ranges come from a product's own `specifications` (Outer Diameter / Wall Thickness / Length) when present;
 * everything else uses the TYPICAL ranges below. These are indicative industry ranges — edit any value here
 * to match what Shreya Coppers actually supplies. Products that are not listed get no section.
 */
import { metalFor, type Metal } from "./metals";
import type { ProductItem } from "./products";

export type Profile = "round" | "square" | "rect" | "hex" | "oct" | "oval";
/** How the product is drawn on the graph. */
export type Drawing = "tube" | "rod" | "plate" | "ring" | "u-bend" | "coil";
/** Surface texture: on the tube body, or inside the bore for "grooved". */
export type Surface = "plain" | "fluted" | "twisted" | "finned" | "grooved";

export interface ScaleRange {
  min: number;
  max: number;
  step: number;
  initial: number;
  unit: string;
  suffix: string;
  decimals: number;
  /** Discrete sizes the slider snaps to (e.g. standard ACR sizes), with optional tick labels */
  stops?: number[];
  stopLabels?: string[];
}

export interface TemperOption {
  code: string;
  name: string;
  description: string;
  /** How far the sample tube bends in the drawing, 0 = straight */
  bend: number;
}

export interface ScaleItem {
  key: string;
  /** Heading in the size list, e.g. "Size Range" */
  heading: string;
  /** The exact dimension, e.g. "Outside Diameter" */
  label: string;
  /** Full range as text, e.g. "3 – 350 mm" or "Up to 12 m" */
  headline: string;
  description: string;
  range?: ScaleRange;
  /** Worked out from other sizes, so it is shown but can't be set */
  derived?: boolean;
  /** Tempers to choose between on the graph */
  tempers?: TemperOption[];
  /** Code of the temper shown first; otherwise the first in the list */
  initialTemper?: string;
}

export interface ScaleConfig {
  profile: Profile;
  marking: string;
  metal: Metal;
  drawing: Drawing;
  surface: Surface;
  /** Keys of the items plotted on each axis (no z = flat graph); any other item is a separate slider or note */
  x: string;
  y: string;
  z?: string;
  items: ScaleItem[];
}

type BaseConfig = Omit<ScaleConfig, "marking" | "metal">;

type R = [number, number];

const decimalsFor = (step: number) => (step >= 1 ? 0 : step >= 0.1 ? 1 : 2);
const snap = (v: number, step: number) => Math.round(v / step) * step;

function range(r: R, step: number, unit: string, suffix: string, at = 0.45): ScaleRange {
  const [min, max] = r;
  const decimals = decimalsFor(step);
  return { min, max, step, unit, suffix, decimals, initial: Number(snap(min + (max - min) * at, step).toFixed(decimals)) };
}

/** Headings used for the same kind of size on every product. */
const HEADINGS: Record<string, string> = {
  size: "Size Range",
  width: "Size Range",
  length: "Standard Length",
  "coil-length": "Standard Length",
};

/** "0.3 – 10 mm"; straight lengths are stored in mm but shown in metres */
const fmtRange = (key: string, r: ScaleRange) =>
  key === "length" ? `${r.min / 1000} – ${r.max / 1000} m` : `${r.min} – ${r.max} ${r.unit}`;

function item(key: string, label: string, description: string, r?: ScaleRange, headline?: string): ScaleItem {
  return { key, heading: HEADINGS[key] ?? label, label, description, range: r, headline: headline ?? (r ? fmtRange(key, r) : label) };
}

const sizeStep = (r: R) => (r[1] <= 15 || r.some((v) => v % 1 !== 0) ? 0.1 : 1);
const wallStep = (r: R) => (r[1] <= 2 ? 0.01 : 0.05);
const lengthStep = (r: R) => (r[1] <= 3000 ? 50 : 100);

const SIZE_LABEL: Record<Profile, string> = {
  round: "Outside Diameter",
  oval: "Major Axis",
  square: "Size Across",
  rect: "Width",
  hex: "Across Flats",
  oct: "Across Flats",
};

const lengthItem = (r: R) =>
  item("length", "Length", "Supplied in straight lengths. Cut-to-size lengths are available on request.", range(r, lengthStep(r), "mm", "Length", 0.65));

/** Every product is offered in these tempers. */
const TEMPERS: TemperOption[] = [
  { code: "H", name: "Hard", bend: 0, description: "Rigid. Best where no bending is needed." },
  { code: "HH", name: "Half Hard", bend: 5, description: "Holds its shape but allows gentle bends." },
  { code: "QH", name: "Quarter Hard", bend: 10, description: "Bends more easily than half hard." },
  { code: "S", name: "Soft", bend: 16, description: "Annealed. The easiest to bend and form." },
];

const temperItem: ScaleItem = {
  ...item("temper", "Temper", "Chosen by how much the product needs to bend.", undefined, TEMPERS.map((t) => t.code).join(" · ")),
  tempers: TEMPERS,
};

function tube(o: { size: R; wall: R; length?: R; profile?: Profile; surface?: Surface }): BaseConfig {
  const profile = o.profile ?? "round";
  const items = [
    item("size", SIZE_LABEL[profile], "The full size range, from smallest to largest.", range(o.size, sizeStep(o.size), "mm", profile === "round" ? "O.D." : "Size")),
    item("wall", "Wall Thickness", "Lighter walls for standard duty; heavier walls for long runs and high-pressure service.", range(o.wall, wallStep(o.wall), "mm", "Wall", 0.3)),
  ];
  if (o.length) items.push(lengthItem(o.length));
  const surface = o.surface ?? "plain";
  // Straight tubes lie along the length axis; tubes with no length plot diameter against bore
  return o.length
    ? { profile, surface, drawing: "tube", x: "length", y: "size", z: "wall", items }
    : { profile, surface, drawing: "ring", x: "size", y: "bore", z: "wall", items };
}

function rod(o: { size: R; length: R; profile?: Profile }): BaseConfig {
  const profile = o.profile ?? "round";
  return {
    profile,
    surface: "plain",
    drawing: "rod",
    x: "length",
    y: "size",
    items: [
      item("size", profile === "round" ? "Diameter" : SIZE_LABEL[profile], "Solid bar in the full size range.", range(o.size, sizeStep(o.size), "mm", profile === "round" ? "Dia." : "Size")),
      lengthItem(o.length),
    ],
  };
}

function flat(o: { thickness: R; width: R; length?: R }): BaseConfig {
  const items = [
    item("width", "Width", "Widths available — slit or cut to your drawing on request.", range(o.width, o.width[1] <= 100 ? 1 : 5, "mm", "Width", 0.6)),
    item("thickness", "Thickness", "Thickness range available, from light gauge to heavy section.", range(o.thickness, o.thickness[1] <= 1 ? 0.01 : o.thickness[1] <= 10 ? 0.1 : 0.5, "mm", "Thickness", 0.15)),
  ];
  if (o.length) items.push(lengthItem(o.length));
  return { profile: "rect", surface: "plain", drawing: "plate", x: "width", y: "thickness", z: o.length && "length", items };
}

/* ---------- Coils (pancake / level wound) ---------- */

/** Standard ACR sizes, 3/16" to 7/8" */
const ACR_STOPS = [4.76, 6.35, 7.94, 9.53, 12.7, 15.88, 19.05, 22.23];
const ACR_LABELS = ["3/16″", "1/4″", "5/16″", "3/8″", "1/2″", "5/8″", "3/4″", "7/8″"];

function coil(o: { stops?: number[]; labels?: string[]; wall: R; length?: { range: R; initial: number } }): BaseConfig {
  const stops = o.stops ?? ACR_STOPS;
  const labels = o.labels ?? ACR_LABELS;
  const size: ScaleRange = {
    min: stops[0],
    max: stops[stops.length - 1],
    step: 0.01,
    initial: stops[3] ?? stops[0],
    unit: "mm",
    suffix: "O.D.",
    decimals: 2,
    stops,
    stopLabels: labels,
  };
  const items = [
    item(
      "size",
      "Outside Diameter",
      `${labels[0]} to ${labels[labels.length - 1]} outer diameter — the standard split AC, refrigeration and industrial connection sizes.`,
      size,
    ),
    item(
      "wall",
      "Wall Thickness",
      "Lighter walls for split AC unit connections; heavier walls for long runs and high-pressure refrigerants.",
      range(o.wall, 0.01, "mm", "Wall", 0.3),
    ),
  ];
  if (o.length) {
    const r = { ...range(o.length.range, 0.01, "m", "Coil Length"), initial: o.length.initial };
    items.push(
      item("coil-length", "Coil Length", "Standard coil length is 15.24 m (50 ft). Custom lengths are available on request.", r),
    );
  }
  return { profile: "round", surface: "plain", drawing: "coil", x: "size", y: o.length ? "coil-length" : "bore", z: "wall", items };
}

/* ---------- Typical ranges (edit to match actual supply) ---------- */

const condenser = tube({ size: [6, 50.8], wall: [0.5, 3], length: [300, 12000] });
const uBend: BaseConfig = { ...condenser, drawing: "u-bend" };
const twisted: BaseConfig = { ...condenser, surface: "twisted" };
const brassRound = tube({ size: [3, 150], wall: [0.3, 10], length: [300, 6000] });
const shaped = (profile: Profile, size: R = [6, 100]) => tube({ size, wall: [0.5, 5], length: [300, 6000], profile });
const capillary = tube({ size: [0.8, 6], wall: [0.2, 1.5], length: [300, 6000] });
const pancake = coil({ wall: [0.4, 1.2], length: { range: [3, 16], initial: 15.24 } });
const levelWound = coil({ wall: [0.3, 1.0] });

const TYPICAL: Record<string, BaseConfig> = {
  // Brass
  "brass-tubes": brassRound,
  "63-37-brass-tubes": brassRound,
  "70-30-brass-tubes": condenser,
  "red-brass-tubes": brassRound,
  "admiralty-brass-tubes": condenser,
  "aluminium-brass-tubes": condenser,
  "hollow-brass-tubes": brassRound,
  "brass-fluted-tubes": { ...brassRound, surface: "fluted" },
  "twisted-corrugated-brass-tubes": twisted,
  "brass-square-tubes": shaped("square"),
  "brass-hexagonal-tubes": shaped("hex", [6, 60]),
  "brass-octagonal-tubes": shaped("oct", [6, 80]),
  "rectangular-brass-tubes": shaped("rect", [10, 150]),
  "brass-oval-elliptical-tubes": shaped("oval", [10, 100]),
  "brass-radiator-tubes": tube({ size: [10, 60], wall: [0.1, 0.5], length: [300, 3000], profile: "oval" }),
  "brass-capillary-tubes": capillary,
  "brass-rods": rod({ size: [3, 150], length: [300, 6000] }),
  "brass-sheets": flat({ thickness: [0.1, 6], width: [100, 1250], length: [500, 2500] }),
  "naval-brass-plates": flat({ thickness: [3, 100], width: [300, 1500], length: [500, 3000] }),

  // Copper
  "copper-tubes": tube({ size: [6, 300], wall: [0.5, 8], length: [300, 12000] }),
  "copper-square-tubes": shaped("square"),
  "copper-rectangular-tubes": shaped("rect", [10, 150]),
  "copper-oval-tubes": shaped("oval", [10, 100]),
  "copper-capillary-tubes": capillary,
  "copper-u-bend-tubes": uBend,
  "hollow-conductor-tubes": tube({ size: [6, 40], wall: [1, 6], length: [300, 6000], profile: "square" }),
  "copper-rods-sections": flat({ thickness: [1, 50], width: [5, 300], length: [300, 6000] }),
  "copper-bars-rectangular": flat({ thickness: [2, 50], width: [10, 300], length: [300, 6000] }),
  "copper-bus-bar": flat({ thickness: [2, 30], width: [10, 300], length: [300, 6000] }),
  "level-wound-copper-coil": levelWound,
  "lwc-acr-plain": levelWound,
  "lwc-acr-inner-grooved": { ...levelWound, surface: "grooved" },
  "pancake-coil": pancake,
  "copper-sheets": flat({ thickness: [0.1, 6], width: [100, 1250], length: [500, 2500] }),
  "copper-foils": flat({ thickness: [0.01, 0.2], width: [10, 650] }),

  // Copper alloys
  "copper-nickel-tubes": condenser,
  "copper-nickel-u-bend-tubes": uBend,
  "copper-nickel-twisted-tubes": twisted,
  "finned-tubes": tube({ size: [9.5, 50.8], wall: [0.5, 2.5], length: [300, 12000], surface: "finned" }),
  "copper-nickel-brake-tubing": tube({ size: [3.2, 12.7], wall: [0.6, 1] }),
  "copper-nickel-rods": rod({ size: [3, 150], length: [300, 6000] }),
  "copper-nickel-sections": flat({ thickness: [3, 50], width: [10, 150], length: [300, 6000] }),
  "copper-nickel-strips": flat({ thickness: [0.1, 3], width: [5, 600] }),
  "copper-nickel-sheets-plates": flat({ thickness: [0.5, 50], width: [300, 1500], length: [500, 3000] }),

  // Bronze
  "silicon-bronze-rods": rod({ size: [6, 200], length: [300, 3000] }),
  "aluminium-bronze-rods": rod({ size: [6, 200], length: [300, 3000] }),
  "phosphorus-bronze-rods": rod({ size: [6, 200], length: [300, 3000] }),
  "silicon-bronze-sheets": flat({ thickness: [0.1, 6], width: [100, 600] }),
  "aluminium-bronze-sheets": flat({ thickness: [0.1, 6], width: [100, 600] }),
  "phosphor-bronze-sheets": flat({ thickness: [0.1, 6], width: [100, 600] }),

  // Titanium / nickel alloys
  "titanium-tubes-product": tube({ size: [6, 114], wall: [0.5, 5], length: [300, 12000] }),
  "inconel-seamless-tubes-product": tube({ size: [6, 114], wall: [0.5, 5], length: [300, 12000] }),
  "monel-seamless-tubes-product": tube({ size: [6, 114], wall: [0.5, 5], length: [300, 12000] }),

  // Medical
  "medical-copper-pipes": tube({ size: [6, 108], wall: [0.6, 2.5], length: [300, 6000] }),
  "en-13348-medical-copper-tubes": tube({ size: [6, 108], wall: [0.6, 2.5], length: [300, 6000] }),
  "astm-b819-type-k": tube({ size: [9.5, 130], wall: [0.89, 4.6], length: [300, 6000] }),
  "astm-b819-type-l": tube({ size: [9.5, 130], wall: [0.76, 3.8], length: [300, 6000] }),
};

/** "6mm to 300mm" → [6, 300]; "Up to 12 meters" → [300, 12000] */
function parseRange(value: string | undefined, isLength = false): R | undefined {
  if (!value) return undefined;
  const v = value.toLowerCase();
  const nums = (v.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  const toMm = (n: number) => (/\bm(?:eter|etre)?s?\b/.test(v) && !/mm/.test(v) ? n * 1000 : n);
  if (nums.length >= 2) return [toMm(nums[0]), toMm(nums[1])];
  if (isLength && nums.length === 1 && v.includes("up to")) return [300, toMm(nums[0])];
  return undefined;
}

export function getScaleConfig(product: ProductItem): ScaleConfig | null {
  const base = TYPICAL[product.slug];
  if (!base) return null;

  const spec = (label: string) => product.specifications?.find((s) => s.label.toLowerCase() === label)?.value;
  const own = {
    size: parseRange(spec("outer diameter")),
    wall: parseRange(spec("wall thickness")),
    length: parseRange(spec("length"), true),
  };

  const items = base.items.map((it) => {
    const r = own[it.key as keyof typeof own];
    if (!r || !it.range) return it;
    const step = it.key === "size" ? sizeStep(r) : it.key === "wall" ? wallStep(r) : lengthStep(r);
    const next = range(r, step, it.range.unit, it.range.suffix, it.key === "wall" ? 0.3 : it.key === "length" ? 0.65 : 0.45);
    // "Up to 12 meters" gives no minimum, so none is claimed
    const upTo = it.key === "length" && /up to/i.test(spec("length") ?? "");
    return { ...it, range: next, headline: upTo ? `Up to ${next.max / 1000} m` : fmtRange(it.key, next) };
  });

  // Coils are normally supplied soft
  items.push(base.drawing === "coil" ? { ...temperItem, initialTemper: "S" } : temperItem);

  const size = items.find((i) => i.key === "size")?.range;
  const wall = items.find((i) => i.key === "wall")?.range;
  if (base.y === "bore" && size && wall) {
    items.push({
      ...item("bore", "Inside Diameter", "Outside diameter minus twice the wall.", {
        ...size,
        min: 0,
        max: size.max - 2 * wall.min,
        decimals: 2,
        stops: undefined,
        stopLabels: undefined,
      }),
      derived: true,
    });
  }

  return { ...base, items, metal: metalFor(product.slug), marking: `Shreya Coppers · ${product.name}` };
}
