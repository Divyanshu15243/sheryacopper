import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import TemperPicker from "@/components/product/TemperPicker";
import WallFrontView from "@/components/product/WallFrontView";
import { OUTLINE_CENTRE, outline } from "@/lib/profileOutline";
import { cn } from "@/lib/utils";
import type { Metal } from "@/data/metals";
import type { Profile, ScaleConfig, ScaleItem, ScaleRange, Surface, TemperOption } from "@/data/productScale";

interface Props {
  config: ScaleConfig;
  title?: string;
  eyebrow?: string;
}

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const nearest = (stops: number[], v: number) =>
  stops.reduce((best, s, i) => (Math.abs(s - v) < Math.abs(stops[best] - v) ? i : best), 0);

/** Position of a value between the smallest and largest size, 0–1. */
const frac = (r: ScaleRange | undefined, v: number) => {
  if (!r) return 0.5;
  if (r.stops) return nearest(r.stops, v) / (r.stops.length - 1);
  return (v - r.min) / (r.max - r.min);
};

/** Lengths are stored in mm but read better in metres. */
const inMetres = (it: ScaleItem) => it.key === "length";
const unitOf = (it: ScaleItem) => (inMetres(it) ? "m" : (it.range?.unit ?? ""));
const show = (it: ScaleItem, v: number) =>
  inMetres(it)
    ? (v / 1000).toFixed(2)
    : // Standard sizes read as written: 1.5, 35, 12.7
      it.range?.stops
      ? String(Number(v.toFixed(it.range.decimals)))
      : v.toFixed(it.range?.decimals ?? 0);

/** Round tick values inside [from, to]. */
function niceTicks(from: number, to: number, count: number) {
  const raw = (to - from) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const ticks: number[] = [];
  for (let i = Math.ceil(from / step - 1e-6); i * step <= to + step * 1e-6; i++) ticks.push(Number((i * step).toPrecision(8)));
  return ticks;
}

export default function SpecScalePreview({ config, title = "Size Range", eyebrow = "Dimensions" }: Props) {
  const baseId = useId();
  const [picked, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(config.items.map((i) => [i.key, i.range?.initial ?? 0])),
  );

  // The bore is never picked directly: it is whatever the diameter and wall leave
  const values: Record<string, number> = { ...picked, bore: picked.size - 2 * picked.wall };

  const xItem = config.items.find((i) => i.key === config.x)!;
  const yItem = config.items.find((i) => i.key === config.y)!;
  const zItem = config.items.find((i) => i.key === config.z);
  const axes = [xItem, yItem, ...(zItem ? [zItem] : [])];
  const ranged = config.items.filter((i) => i.range);
  const notes = config.items.filter((i) => !i.range);
  const temperItem = config.items.find((i) => i.tempers);
  const tempers = temperItem?.tempers;
  const [temperIndex, setTemperIndex] = useState(() =>
    Math.max(0, tempers?.findIndex((t) => t.code === temperItem?.initialTemper) ?? 0),
  );
  const temper = tempers?.[temperIndex];

  /** Keep the size physically possible: a wall can't be thicker than the tube allows. */
  const settle = (next: Record<string, number>, changed: string) => {
    const wall = config.items.find((i) => i.key === "wall")?.range;
    const size = config.items.find((i) => i.key === "size")?.range;
    if (!wall || !size) return next;
    const share = config.profile === "rect" || config.profile === "oval" ? 0.22 : 0.4;
    if (next.wall <= next.size * share) return next;
    if (changed === "wall") {
      const needed = next.wall / share;
      const fit = size.stops ? (size.stops.find((s) => s >= needed) ?? size.max) : Math.ceil(needed / size.step) * size.step;
      return { ...next, size: clamp(Number(fit.toFixed(size.decimals)), size.min, size.max) };
    }
    const fit = Math.floor((next.size * share) / wall.step) * wall.step;
    return { ...next, wall: clamp(Number(fit.toFixed(wall.decimals)), wall.min, wall.max) };
  };

  const setValue = (key: string, v: number) => setValues((prev) => settle({ ...prev, [key]: v }, key));
  // While dragging, the size follows the pointer and the wall gives way
  const setPoint = (x: number, y: number) =>
    setValues((prev) => settle({ ...prev, [config.x]: x, ...(!yItem.derived && { [config.y]: y }) }, "size"));

  const { metal } = config;
  const sizeRange = config.items.find((i) => i.key === "size")?.range;
  const wallRange = config.items.find((i) => i.key === "wall")?.range;
  const hollow = sizeRange && wallRange;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <div>
          <p className="eyebrow mb-1">{eyebrow}</p>
          <h2 className="text-2xl font-bold text-ink sm:text-3xl">{title}</h2>
        </div>
        <p className="text-[14px] leading-relaxed text-ink/70">
          {zItem
            ? `Drag the point, slide the diamond for ${zItem.label.toLowerCase()}, or use the sliders.`
            : "Drag the point on the graph, or use the sliders, to see the size range."}
        </p>
      </div>

      <div
        className={cn(
          "grid border border-beige-line bg-beige-light lg:grid-cols-12",
          hollow && "xl:grid-cols-[300px_minmax(0,1fr)_250px]",
        )}
      >
        {/* Graph */}
        <div className={cn("min-w-0 p-2 sm:p-4 lg:order-2 lg:col-span-8", hollow && "xl:col-span-1")}>
          {tempers && <TemperPicker options={tempers} value={temperIndex} onChange={setTemperIndex} metal={metal} />}
          <Graph
            config={config}
            temper={temper}
            values={values}
            xItem={xItem}
            yItem={yItem}
            zItem={zItem}
            onMove={setPoint}
            onDepth={(z) => zItem && setValue(zItem.key, z)}
          />
        </div>

        {/* Front view of the wall */}
        {hollow && (
          <div className="min-w-0 border-t border-beige-line lg:order-3 lg:col-span-12 xl:col-span-1 xl:border-l xl:border-t-0">
            <WallFrontView config={config} size={values.size} wall={values.wall} sizeRange={sizeRange} wallRange={wallRange} />
          </div>
        )}

        {/* Controls */}
        <div
          className={cn(
            "flex flex-col border-t border-beige-line lg:order-1 lg:col-span-4 lg:border-r lg:border-t-0",
            hollow && "xl:col-span-1",
          )}
        >
          <div className="flex items-center gap-3 border-b border-beige-line px-5 py-3.5 sm:px-6">
            <span
              className="h-5 w-12 shrink-0"
              style={{ background: `linear-gradient(180deg, ${metal.light}, ${metal.shine} 28%, ${metal.base} 60%, ${metal.deep})` }}
              aria-hidden
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink/75">{metal.name} finish</span>
          </div>

          <ul className="flex flex-1 flex-col divide-y divide-beige-line">
            {ranged.map((it) => {
              const r = it.range!;
              const v = values[it.key];
              const pct = frac(r, v) * 100;
              const idx = r.stops ? nearest(r.stops, v) : 0;
              const id = `${baseId}-${it.key}`;
              const axis = ["X", "Y", "Z"][axes.indexOf(it)];
              if (it.derived) {
                return (
                  <li key={it.key} className="px-5 py-4 sm:px-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-heading text-[15px] font-semibold text-ink">
                        {it.label}
                        {axis && <span className="ml-2 font-mono text-[11px] font-medium text-copper-dark">{axis} axis</span>}
                      </span>
                      <span className="whitespace-nowrap font-mono text-[17px] font-medium text-ink">
                        {show(it, v)} <span className="text-[12px] text-ink/65">{unitOf(it)}</span>
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink/70">{it.description}</p>
                  </li>
                );
              }
              return (
                <li key={it.key} className="flex flex-1 flex-col justify-center px-5 py-3.5 sm:px-6">
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor={id} className="font-heading text-[15px] font-semibold text-ink">
                      {it.heading}
                    </label>
                    <span className="whitespace-nowrap font-mono text-[13px] font-semibold text-copper-dark">{it.headline}</span>
                  </div>
                  <p className="font-mono text-[11px] text-ink/65">
                    {[it.label !== it.heading && it.label, axis && `${axis} axis`].filter(Boolean).join(" · ")}
                  </p>
                  <div className="relative flex h-9 items-center">
                    <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-beige-line/70">
                      <div
                        className="h-full"
                        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${metal.deep}, ${metal.base})` }}
                      />
                    </div>
                    <input
                      id={id}
                      type="range"
                      min={r.stops ? 0 : r.min}
                      max={r.stops ? r.stops.length - 1 : r.max}
                      step={r.stops ? 1 : r.step}
                      value={r.stops ? idx : v}
                      aria-valuetext={`${show(it, v)} ${unitOf(it)}`}
                      onChange={(e) => {
                        const n = Number(e.target.value);
                        setValue(it.key, r.stops ? r.stops[n] : n);
                      }}
                      className="peer relative z-20 h-9 w-full cursor-pointer opacity-0"
                    />
                    <span
                      className="pointer-events-none absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-beige-light peer-focus-visible:ring-2 peer-focus-visible:ring-ink"
                      style={{ left: `${pct}%`, background: metal.deep }}
                      aria-hidden
                    />
                  </div>
                  <div className="flex items-baseline justify-between font-mono text-[11px] text-ink/65">
                    <span>Selected</span>
                    <span className="text-[13px] font-semibold text-ink">
                      {show(it, v)} {unitOf(it)}
                      {r.stopLabels && r.stopLabels[idx] !== show(it, v) && ` · ${r.stopLabels[idx]}`}
                    </span>
                  </div>
                </li>
              );
            })}
            {notes.map((it) => (
              <li key={it.key} className="px-5 py-4 sm:px-6">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-heading text-[15px] font-semibold text-ink">{it.label}</span>
                  <span className="font-mono text-[13px] text-copper-dark">{it.tempers && temper ? `${temper.code} · ${temper.name}` : it.headline}</span>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-ink/70">{it.tempers && temper ? temper.description : it.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---------- Graph ---------- */

interface GraphProps {
  config: ScaleConfig;
  temper?: TemperOption;
  values: Record<string, number>;
  xItem: ScaleItem;
  yItem: ScaleItem;
  /** Depth axis. Without one the graph is drawn flat. */
  zItem?: ScaleItem;
  onMove: (x: number, y: number) => void;
  onDepth: (z: number) => void;
}

/**
 * Oblique 3D graph: X runs right, Y runs up and Z runs back into the page (up and to the right).
 * X and Y are read on the front edges; Z is read on the right-hand edge of the floor.
 * The product stays at the front. A plate runs back to its length; a tube's wall is drawn on the tube
 * itself and as a solid bar, to scale, along Z.
 */
function Graph({ config, temper, values, xItem, yItem, zItem, onMove, onDepth }: GraphProps) {
  const uid = useId().replace(/:/g, "");
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<"point" | "depth" | null>(null);
  const [W, setW] = useState(760);

  // Drawn in real pixels (not a scaled viewBox) so the axis text stays readable on phones
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(260, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const small = W < 520;
  const { drawing, profile, metal, surface } = config;
  const xr = xItem.range!;
  const yr = yItem.range!;
  const zr = zItem?.range;
  const xv = values[xItem.key];
  const yv = values[yItem.key];
  const zv = zItem ? values[zItem.key] : 0;

  const H = small ? (zr ? 370 : 330) : 420;
  const left = small ? 48 : 60;
  const right = W - 10;
  const top = 14;
  const bottom = H - 54;

  // Full depth of the box on screen
  const Dx = zr ? (small ? 62 : 150) : 0;
  const Dy = zr ? (small ? 38 : 88) : 0;

  /**
   * "Lying" products (tubes, rods, plates) start at the origin and are measured by the axes themselves,
   * so those axes start at zero. The others are drawn around the plotted point and need room on every side.
   */
  const lying = drawing === "tube" || drawing === "rod" || drawing === "plate";
  const glyph = zr ? (small ? 32 : 54) : small ? 46 : 76;

  // Front face of the box
  const xEnd = zr ? right - Dx - (small ? 46 : 56) : right;
  const yEnd = zr ? top + Dy + (small ? 28 : 42) : top;
  const xA = lying ? left : left + glyph + 8;
  const xB = lying ? (zr ? xEnd : right - (small ? 56 : 110)) : xEnd - glyph * (zr ? 0.6 : 1) - 8;
  const yA = lying ? bottom : bottom - glyph - 8;
  const yB = lying ? (zr ? yEnd : top + (small ? 56 : 84)) : yEnd + glyph * (zr ? 0.6 : 1) + 8;

  const x0 = lying ? 0 : xr.min;
  const y0 = lying ? 0 : yr.min;
  const toX = (v: number) => xA + (xr.stops ? frac(xr, v) : (v - x0) / (xr.max - x0)) * (xB - xA);
  const toY = (v: number) => yA - (yr.stops ? frac(yr, v) : (v - y0) / (yr.max - y0)) * (yA - yB);
  /** Depth of a Z value, 0 (front) to 1 (back) */
  const toZ = (v: number) => (zr ? v / zr.max : 0);

  const px = toX(xv);
  const py = toY(yv);
  const d = toZ(zv);
  // Where the selected Z value meets its scale
  const zx = xEnd + d * Dx;
  const zy = bottom - d * Dy;

  const snapTo = (r: ScaleRange, v: number) =>
    clamp(Number((r.min + Math.round((v - r.min) / r.step) * r.step).toFixed(r.decimals)), r.min, r.max);

  const moveTo = (e: PointerEvent) => {
    const box = svgRef.current!.getBoundingClientRect();
    const mx = e.clientX - box.left;
    const my = e.clientY - box.top;
    if (dragging.current === "depth" && zr) {
      const t = ((mx - xEnd) * Dx + (bottom - my) * Dy) / (Dx * Dx + Dy * Dy);
      onDepth(snapTo(zr, t * zr.max));
      return;
    }
    const tx = (mx - xA) / (xB - xA);
    const ty = (yA - my) / (yA - yB);
    const x = xr.stops
      ? xr.stops[clamp(Math.round(tx * (xr.stops.length - 1)), 0, xr.stops.length - 1)]
      : snapTo(xr, x0 + tx * (xr.max - x0));
    const y = yr.stops
      ? yr.stops[clamp(Math.round(ty * (yr.stops.length - 1)), 0, yr.stops.length - 1)]
      : snapTo(yr, y0 + ty * (yr.max - y0));
    onMove(x, y);
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    // On touch only a handle starts a drag, so the page can still be scrolled over the graph
    const handle = (e.target as Element).getAttribute("data-handle");
    if (e.button !== 0 || (e.pointerType !== "mouse" && !handle)) return;
    e.preventDefault();
    dragging.current = handle === "depth" ? "depth" : "point";
    e.currentTarget.setPointerCapture(e.pointerId);
    // Grabbing a handle shouldn't nudge it; clicking elsewhere jumps to that spot
    if (!handle) moveTo(e);
  };
  const stop = () => {
    dragging.current = null;
  };

  const xTicks = xr.stops
    ? xr.stops.map((s, i) => ({ v: s, label: xr.stopLabels?.[i] ?? String(s) }))
    : niceTicks(x0, xr.max, small ? 4 : 7).map((v) => ({ v, label: inMetres(xItem) ? String(v / 1000) : String(v) }));
  const yTicks = yr.stops ?? niceTicks(y0, yr.max, small ? 4 : 6);
  const zTicks = zr ? niceTicks(0, zr.max, small ? 2 : 4) : [];

  const fs = small ? 10 : 12;
  // Standard sizes are evenly spaced, so label only as many as fit side by side
  const xEvery = xr.stops ? Math.ceil((5.5 * fs * 0.6) / ((xB - xA) / (xr.stops.length - 1))) : 1;

  const xText = `${show(xItem, xv)} ${unitOf(xItem)}`;
  const yText = show(yItem, yv);
  const zText = zItem ? show(zItem, zv) : "";
  const chipW = (t: string) => t.length * (small ? 6.1 : 7.3) + 12;
  const xChip = chipW(xText);
  const yChip = chipW(yText);
  const zChip = chipW(zText);
  const xChipX = clamp(px - xChip / 2, left, xEnd - xChip);

  const grid = small ? 18 : 24;
  const sizeRange = config.items.find((i) => i.key === "size")?.range;
  const sizeF = frac(sizeRange, values.size);
  const wallRange = config.items.find((i) => i.key === "wall")?.range;
  // True proportion of the size, but never thinner than can be seen: a 3 mm wall on a 159 mm tube would be a hairline
  const narrow = profile === "rect" || profile === "oval";
  const wallShare = wallRange ? Math.max(values.wall / values.size, 0.03 + frac(wallRange, values.wall) * (narrow ? 0.12 : 0.17)) : 0;
  const other = (key: string) => config.items.find((i) => i.key === key)?.range;

  // Wall callout: points at the wall on the tube, or at a magnified end where the tube is too small to show it
  const h = bottom - py;
  const lens = wallRange && (drawing === "coil" || drawing === "u-bend" || drawing === "fitting" || (drawing === "tube" && h < 70));
  const lensR = small ? 21 : 32;
  const ringR = glyph * (0.45 + 0.55 * sizeF);
  const wallLabel = wallRange ? `${small ? "" : "Wall "}${zText}${small ? "" : " mm"}` : "";
  const wallW = chipW(wallLabel);
  const tip = lying ? px + wallPoint(profile, h, wallShare).x : px + (drawing === "ring" ? ringR * (1 - wallShare) : glyph * 0.8);
  const tipY = lying ? bottom - wallPoint(profile, h, wallShare).y : py;
  const lensX = Math.min(tip + lensR + 22, W - lensR - 4);
  // Kept above the Z value so the two never overlap
  const calloutY = lens ? Math.min(tipY, zy - lensR - 18) : Math.min(tipY, zy - 26);
  const labelX = lens ? clamp(lensX - wallW / 2, left, W - wallW - 2) : Math.min(tip + 34, W - wallW - 2);
  const labelY = lens ? calloutY - lensR - 13 : calloutY;

  const backX = left + Dx;
  const backY = bottom - Dy;
  const line = "hsl(var(--beige-line))";
  const ink = "hsl(var(--ink))";

  return (
    <div ref={wrapRef} className="w-full overflow-hidden">
      <svg
        ref={svgRef}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={
          `${zItem ? "3D graph" : "Graph"} of ${[xItem, yItem, zItem].flatMap((i) => (i ? [i.label.toLowerCase()] : [])).join(", ")}. ` +
          `Selected: ${xText} by ${yText} ${unitOf(yItem)}${zItem ? ` by ${zText} ${unitOf(zItem)}` : ""}.`
        }
        className="block cursor-crosshair select-none"
        onPointerDown={onDown}
        onPointerMove={(e) => dragging.current && moveTo(e)}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <defs>
          <pattern id={`${uid}grid`} x={backX} y={backY} width={grid} height={grid} patternUnits="userSpaceOnUse">
            <path d={`M${grid} 0H0V${grid}`} fill="none" stroke={line} strokeOpacity={0.3} />
          </pattern>
          <clipPath id={`${uid}plot`}>
            {/* Nothing is drawn below the floor or left of the side wall */}
            <rect x={left} y={0} width={W - left} height={bottom} />
          </clipPath>
          <linearGradient id={`${uid}body`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={metal.deep} />
            <stop offset="0.1" stopColor={metal.base} />
            <stop offset="0.26" stopColor={metal.light} />
            <stop offset="0.34" stopColor={metal.shine} />
            <stop offset="0.44" stopColor={metal.light} />
            <stop offset="0.66" stopColor={metal.base} />
            <stop offset="0.9" stopColor={metal.deep} />
            <stop offset="1" stopColor={metal.dark} />
          </linearGradient>
          <linearGradient id={`${uid}face`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={metal.shine} />
            <stop offset="0.45" stopColor={metal.light} />
            <stop offset="1" stopColor={metal.base} />
          </linearGradient>
          <linearGradient id={`${uid}bore`} x1="0" y1="0" x2="1" y2="0.6">
            <stop offset="0" stopColor={metal.dark} />
            <stop offset="0.6" stopColor={metal.deep} />
            <stop offset="1" stopColor={metal.base} />
          </linearGradient>
          <pattern id={`${uid}mesh`} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="skewX(-48)">
            <rect width={7} height={7} fill={metal.dark} fillOpacity={0.55} />
            <path d="M0 1.5H7M1.5 0V7" stroke={metal.light} strokeWidth={1.6} />
          </pattern>
          <linearGradient id={`${uid}sheet`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={metal.base} />
            <stop offset="0.4" stopColor={metal.light} />
            <stop offset="0.55" stopColor={metal.shine} />
            <stop offset="0.7" stopColor={metal.light} />
            <stop offset="1" stopColor={metal.base} />
          </linearGradient>
        </defs>

        {/* Back wall, side wall and floor */}
        <rect x={backX} y={yEnd - Dy} width={xEnd - left} height={bottom - yEnd} fill={`url(#${uid}grid)`} />
        {zr && (
          <g stroke={line}>
            <path d={poly([[left, bottom], [backX, backY], [backX, yEnd - Dy], [left, yEnd]])} fill="hsl(var(--beige))" fillOpacity={0.45} />
            <path d={poly([[left, bottom], [xEnd, bottom], [xEnd + Dx, backY], [backX, backY]])} fill="hsl(var(--beige))" fillOpacity={0.85} />
            <path d={`M${backX} ${yEnd - Dy}H${xEnd + Dx}V${backY}`} fill="none" />
          </g>
        )}
        <g stroke={line} strokeOpacity={0.75} fill="none">
          {xTicks.map((t) => (
            <path key={t.v} d={`M${toX(t.v)} ${bottom}l${Dx} ${-Dy}V${yEnd - Dy}`} />
          ))}
          {yTicks.map((t) => (
            <path key={t} d={`M${left} ${toY(t)}l${Dx} ${-Dy}H${xEnd + Dx}`} />
          ))}
          {zTicks.map((t) => (
            <path key={t} d={`M${left + toZ(t) * Dx} ${yEnd - toZ(t) * Dy}V${bottom - toZ(t) * Dy}H${xEnd + toZ(t) * Dx}`} />
          ))}
        </g>
        {zr && <path d={`M${left} ${bottom}L${backX} ${backY}`} stroke={ink} strokeWidth={1.5} />}

        {/* Available sizes */}
        <g stroke={metal.deep} strokeOpacity={0.6} strokeDasharray="5 4">
          {yItem.derived ? (
            // Bore follows from the diameter and wall, so it is a line rather than an area
            <path
              d={`M${(xr.stops ?? [xr.min, xr.max]).map((s) => `${toX(s).toFixed(1)} ${toY(Math.max(yr.min, s - 2 * values.wall)).toFixed(1)}`).join("L")}`}
              fill="none"
              strokeOpacity={1}
              strokeWidth={1.5}
            />
          ) : (
            <>
              <rect
                x={toX(xr.min)}
                y={toY(yr.max)}
                width={toX(xr.max) - toX(xr.min)}
                height={toY(yr.min) - toY(yr.max)}
                fill={metal.light}
                fillOpacity={0.16}
              />
              <text
                x={toX(xr.max) - 6}
                y={lying ? toY(yr.max) + (zr ? 15 : -7) : toY(yr.min) - 7}
                textAnchor="end"
                fontFamily={MONO}
                fontSize={small ? 9 : 11}
                fill="hsl(var(--copper-dark))"
                stroke="none"
              >
                Available range
              </text>
            </>
          )}
        </g>

        {/* Z value carried across the floor; for a wall, the strip it covers */}
        {zr && (
          <>
            {wallRange && (
              <path d={poly([[left, bottom], [xEnd, bottom], [zx, zy], [left + d * Dx, zy]])} fill={metal.base} fillOpacity={0.3} />
            )}
            <path d={`M${left + d * Dx} ${zy}H${zx}`} fill="none" stroke={ink} strokeOpacity={0.7} strokeDasharray="4 4" />
          </>
        )}

        {/* Product */}
        <g clipPath={`url(#${uid}plot)`}>
          {(drawing === "tube" || drawing === "rod") && (
            <LyingTube
              uid={uid}
              metal={metal}
              profile={profile}
              surface={surface}
              x0={left}
              x1={px}
              y0={bottom}
              h={h}
              wall={drawing === "rod" ? null : wallShare}
              marking={config.marking}
            />
          )}
          {drawing === "plate" && (
            <Plate
              uid={uid}
              metal={metal}
              x0={left}
              x1={px}
              y0={bottom}
              y1={py}
              dx={zr ? d * Dx : small ? 32 : 64}
              dy={zr ? d * Dy : small ? 19 : 38}
              mesh={surface === "mesh"}
            />
          )}
          {!lying && (
            <path d={`M${left} ${py}H${px}V${bottom}`} fill="none" stroke={ink} strokeOpacity={0.6} strokeDasharray="4 4" />
          )}
          {drawing === "ring" && <Ring uid={uid} metal={metal} cx={px} cy={py} r={ringR} wall={wallShare} />}
          {drawing === "coil" && (
            <Coil
              metal={metal}
              cx={px}
              cy={py}
              R={glyph * (other("coil-length") ? 0.55 + 0.45 * frac(other("coil-length"), values["coil-length"]) : 1)}
              r0={glyph * 0.3}
              tube={glyph * (0.04 + 0.1 * sizeF)}
            />
          )}
          {drawing === "fitting" && <Elbow metal={metal} cx={px} cy={py} s={glyph} tube={glyph * (0.14 + 0.3 * sizeF)} />}
          {drawing === "lug" && (
            <Lug
              uid={uid}
              metal={metal}
              cx={px}
              cy={py}
              s={glyph * 1.35}
              barrel={frac(other("cable"), values.cable)}
              hole={frac(other("stud"), values.stud)}
            />
          )}
          {drawing === "u-bend" && (
            <UBend metal={metal} cx={px} cy={py} s={glyph} tube={glyph * (0.1 + 0.4 * sizeF)} leg={frac(other("length"), values.length)} />
          )}
        </g>

        {/* Guides from the plotted corner of the product */}
        {lying && (
          <path
            d={`M${left} ${py}H${px}V${bottom}`}
            fill="none"
            stroke={ink}
            strokeOpacity={0.7}
            strokeDasharray="4 4"
            pointerEvents="none"
          />
        )}

        {/* Wall callout, with a magnified end when the product is too small to show its wall */}
        {wallRange && (
          <g pointerEvents="none">
            <path
              d={lens ? `M${tip} ${tipY}L${lensX} ${calloutY}` : `M${tip} ${tipY}L${labelX} ${labelY}`}
              stroke={ink}
              strokeWidth={1.5}
            />
            <circle cx={tip} cy={tipY} r={2.5} fill={ink} />
            {lens && (
              <>
                <circle cx={lensX} cy={calloutY} r={lensR} fill="hsl(var(--beige-light))" stroke={ink} strokeWidth={1.75} />
                <path
                  transform={`translate(${lensX} ${calloutY}) scale(${(lensR * 0.8) / 100}) translate(${-OUTLINE_CENTRE} ${-OUTLINE_CENTRE})`}
                  d={endPath(profile, wallShare)}
                  fill={`url(#${uid}face)`}
                  fillRule="evenodd"
                  stroke={metal.deep}
                  strokeWidth={3}
                />
              </>
            )}
            <rect x={labelX} y={labelY - 10} width={wallW} height={20} fill={metal.dark} />
            <text x={labelX + wallW / 2} y={labelY + 4} textAnchor="middle" fontFamily={MONO} fontSize={fs} fontWeight={600} fill="#fff">
              {wallLabel}
            </text>
          </g>
        )}

        {/* Axes */}
        <g stroke={ink} strokeWidth={1.75} fill="none">
          <path d={`M${left} ${(zr ? yEnd : top) - 4}V${bottom}H${xEnd + 2}`} />
          <path d={`M${left - 4} ${(zr ? yEnd : top) + 4}L${left} ${(zr ? yEnd : top) - 4}l4 8`} />
          {zr ? (
            <>
              <path d={`M${xEnd} ${bottom}l${Dx} ${-Dy}`} />
              <path d={`M${xEnd + Dx - 9} ${backY + 0.5}L${xEnd + Dx} ${backY}l-5 7.5`} />
            </>
          ) : (
            <path d={`M${right - 6} ${bottom - 4}L${right + 2} ${bottom}l-8 4`} />
          )}
        </g>
        <g fontFamily={MONO} fontSize={fs} fill={ink} fillOpacity={0.75}>
          {xTicks.map((t, i) => {
            const x = toX(t.v);
            const half = (t.label.length * fs * 0.6) / 2 + 3;
            const crowded = i % xEvery !== 0;
            const covered = crowded || (x + half > xChipX && x - half < xChipX + xChip);
            return (
              <g key={t.v}>
                <path d={`M${x} ${bottom}v5`} stroke={ink} />
                {!covered && (
                  <text x={x} y={bottom + 19} textAnchor="middle">
                    {t.label}
                  </text>
                )}
              </g>
            );
          })}
          {yTicks.map((t) => (
            <g key={t}>
              <path d={`M${left} ${toY(t)}h-5`} stroke={ink} />
              {Math.abs(toY(t) - py) > 16 && (
                <text x={left - 9} y={toY(t) + 4} textAnchor="end">
                  {yr.stops ? (yr.stopLabels?.[yr.stops.indexOf(t)] ?? t) : zr && inMetres(yItem) ? t / 1000 : t}
                </text>
              )}
            </g>
          ))}
          {zTicks.map((t) => {
            const x = xEnd + toZ(t) * Dx;
            const y = bottom - toZ(t) * Dy;
            return (
              <g key={t}>
                <path d={`M${x} ${y}h5`} stroke={ink} />
                {/* The zero would sit on top of the X scale */}
                {t > 0 && Math.abs(y - zy) > 16 && (
                  <text x={x + 9} y={y + 4}>
                    {zItem && inMetres(zItem) ? t / 1000 : t}
                  </text>
                )}
              </g>
            );
          })}
        </g>
        <g fontFamily={MONO} fontSize={fs} fontWeight={600} fill="hsl(var(--copper-dark))">
          <text x={zr ? 4 : left + 12} y={zr ? top : top + 10}>
            ↑ Y · {yItem.label} ({unitOf(yItem)})
          </text>
          <text x={zItem ? 4 : right} y={H - 8} textAnchor={zItem ? "start" : "end"}>
            X · {small && zItem ? xItem.label.replace("Outside Diameter", "O.D.") : xItem.label} ({xr.stopLabels?.[0]?.includes("″") ? "inch" : unitOf(xItem)}) →
          </text>
          {zItem && (
            <text x={right} y={H - 8} textAnchor="end">
              Z · {zItem.label} ({unitOf(zItem)}) ↗
            </text>
          )}
        </g>

        {wallRange && (
          <text x={right} y={top} textAnchor="end" fontFamily={MONO} fontSize={small ? 9 : 11} fill={ink} fillOpacity={0.7}>
            Wall enlarged · not to scale
          </text>
        )}
        {temper && (
          <text x={right} y={top + (small ? 13 : 17)} textAnchor="end" fontFamily={MONO} fontSize={small ? 10 : 12} fontWeight={600} fill="hsl(var(--copper-dark))">
            Temper · {temper.code} {temper.name}
          </text>
        )}

        {/* The wall itself: a solid bar, to scale on the Z axis */}
        {wallRange && (
          <Plate uid={uid} metal={metal} x0={xEnd - (small ? 8 : 12)} x1={xEnd} y0={bottom} y1={bottom - (small ? 8 : 12)} dx={d * Dx} dy={d * Dy} />
        )}

        {/* Selected values, on the axes */}
        <g fontFamily={MONO} fontSize={fs} fontWeight={600} fill="#fff" pointerEvents="none">
          <rect x={xChipX} y={bottom + 5} width={xChip} height={20} fill={ink} />
          <text x={xChipX + xChip / 2} y={bottom + 19} textAnchor="middle">
            {xText}
          </text>
          <rect x={left - 5 - yChip} y={py - 10} width={yChip} height={20} fill={ink} />
          <text x={left - 5 - yChip / 2} y={py + 4} textAnchor="middle">
            {yText}
          </text>
          {zr && (
            <>
              <rect x={zx + 10} y={zy - 10} width={zChip} height={20} fill={ink} />
              <text x={zx + 10 + zChip / 2} y={zy + 4} textAnchor="middle">
                {zText}
              </text>
            </>
          )}
        </g>

        {/* Drag handles: the point moves X and Y, the diamond slides along Z */}
        <circle cx={px} cy={py} r={7} fill="#fff" stroke={ink} strokeWidth={2.5} pointerEvents="none" />
        <circle cx={px} cy={py} r={2.5} fill={ink} pointerEvents="none" />
        {zr && (
          <>
            <rect
              x={zx - 5.5}
              y={zy - 5.5}
              width={11}
              height={11}
              transform={`rotate(45 ${zx} ${zy})`}
              fill="#fff"
              stroke={ink}
              strokeWidth={2.5}
              pointerEvents="none"
            />
            <rect data-handle="depth" x={zx - 20} y={zy - 20} width={40 + zChip} height={40} fill="transparent" className="cursor-nesw-resize touch-none" />
          </>
        )}
        <circle data-handle="point" cx={px} cy={py} r={24} fill="transparent" className="cursor-grab touch-none active:cursor-grabbing" />
      </svg>
    </div>
  );
}

/* ---------- Product drawings ---------- */

type Pt = [number, number];
const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

/** How far the open end is turned towards the viewer. Solid bar has no wall to show, so it stays side-on. */
const FACE = { round: 0.55, oval: 0.34, polygon: 0.55, boxX: 0.4, boxY: 0.235 };

/** Middle of the wall on the open end, measured from the bottom of that end: right and up. */
function wallPoint(profile: Profile, h: number, wall: number) {
  if (profile === "square" || profile === "rect") {
    const ratio = profile === "rect" ? 0.55 : 1;
    const u = 1 - wall / ratio / 2;
    return { x: u * h * FACE.boxX * ratio, y: h * 0.7 + u * h * FACE.boxY * ratio };
  }
  const a = h / 2;
  if (profile === "hex" || profile === "oct") {
    // Middle of the upper right-hand flat
    const t = profile === "hex" ? Math.PI / 6 : Math.PI / 4;
    const r = a * (1 - wall);
    return { x: r * Math.cos(t) * FACE.polygon, y: a + r * Math.sin(t) };
  }
  const k = profile === "oval" ? FACE.oval : FACE.round;
  const across = profile === "oval" ? 1 - 1.8 * wall : 1 - wall;
  return { x: a * k * across * Math.SQRT1_2, y: a + a * (1 - wall) * Math.SQRT1_2 };
}

/** Tube end seen straight on, 100 units from centre to edge. */
function endPath(profile: Profile, wall: number) {
  const b = profile === "rect" || profile === "oval" ? 55 : 100;
  const t = wall * 200;
  return outline(profile, 100, b) + outline(profile, 100 - t, b - t);
}

interface LyingTubeProps {
  uid: string;
  metal: Metal;
  profile: Profile;
  surface: Surface;
  x0: number;
  x1: number;
  /** Height of the X axis; the product rests on it */
  y0: number;
  h: number;
  /** Wall as a share of the size, or null for solid bar */
  wall: number | null;
  marking: string;
}

/** A tube or bar lying along the X axis: its length is read on X and its size on Y. */
function LyingTube({ uid, metal, profile, surface, x0, x1, y0, h, wall, marking }: LyingTubeProps) {
  const top = y0 - h;
  const cy = y0 - h / 2;
  const a = h / 2;
  const w = x1 - x0;
  const curved = profile === "round" || profile === "oval";
  const boxy = profile === "square" || profile === "rect";
  // Shrinks to fit the tube, and is left off once it would be too small to read
  const fontSize = Math.min(h * 0.13, 15, (w - h * 0.28 - 24) / (marking.length * 0.73));
  const fits = fontSize >= 7.5;

  let body;
  let end;

  if (curved) {
    const k = wall === null ? 0.32 : profile === "oval" ? FACE.oval : FACE.round;
    const inner = wall === null ? 0 : 1 - 2 * wall;
    // The wall follows the shorter axis of an oval too, so it needs a larger share there
    const innerX = wall === null ? 0 : profile === "oval" ? Math.max(0.08, 1 - 3.6 * wall) : inner;
    body = <rect x={x0} y={top} width={w} height={h} fill={`url(#${uid}body)`} />;
    end = (
      <>
        <ellipse cx={x1} cy={cy} rx={a * k} ry={a} fill={`url(#${uid}face)`} stroke={metal.deep} strokeWidth={0.8} />
        {wall !== null && <ellipse cx={x1} cy={cy} rx={a * k * innerX} ry={a * inner} fill={`url(#${uid}bore)`} />}
      </>
    );
  } else if (boxy) {
    const ratio = profile === "rect" ? 0.55 : 1;
    const dx = h * FACE.boxX * ratio;
    const dy = h * FACE.boxY * ratio;
    // Point on the end face: u across the depth, v up the height (both 0–1)
    const at = (u: number, v: number): Pt => [x1 + u * dx, y0 - v * h - u * dy];
    body = (
      <>
        <path d={poly([[x0, top], [x0, top - dy], [x1 + dx, top - dy], [x1, top]])} fill={metal.light} stroke={metal.shine} strokeWidth={0.6} />
        <rect x={x0} y={top} width={w} height={h} fill={`url(#${uid}sheet)`} stroke={metal.deep} strokeWidth={0.6} />
      </>
    );
    const tu = Math.min(0.46, (wall ?? 0) / ratio);
    const tv = wall ?? 0;
    end = (
      <>
        <path d={poly([at(0, 0), at(1, 0), at(1, 1), at(0, 1)])} fill={metal.base} stroke={metal.deep} strokeWidth={0.8} />
        {wall !== null && <path d={poly([at(tu, tv), at(1 - tu, tv), at(1 - tu, 1 - tv), at(tu, 1 - tv)])} fill={`url(#${uid}bore)`} />}
      </>
    );
  } else {
    const n = profile === "hex" ? 6 : 8;
    const R = a / Math.cos(Math.PI / n);
    const k = FACE.polygon;
    // Flat side up, so the height is the across-flats size
    const ring = (r: number): Pt[] =>
      Array.from({ length: n }, (_, i) => {
        const t = (n === 6 ? 0 : Math.PI / 8) + (i * 2 * Math.PI) / n;
        return [x1 + r * Math.cos(t) * k, cy - r * Math.sin(t)];
      });
    const outer = ring(R);
    // The left-hand corners, top to bottom, are where the visible flats meet the end face
    const edge = outer.filter(([x]) => x < x1 - 0.01).sort((p, q) => p[1] - q[1]);
    const shades = n === 6 ? [metal.light, metal.deep] : [metal.light, metal.base, metal.deep];
    body = edge.slice(0, -1).map((p, i) => {
      const q = edge[i + 1];
      return <path key={i} d={poly([[x0, p[1]], p, q, [x0, q[1]]])} fill={shades[i]} stroke={metal.shine} strokeOpacity={0.5} strokeWidth={0.8} />;
    });
    end = (
      <>
        <path d={poly(outer)} fill={`url(#${uid}face)`} stroke={metal.deep} strokeWidth={0.8} />
        {wall !== null && <path d={poly(ring(R * (1 - 2 * wall)))} fill={`url(#${uid}bore)`} />}
      </>
    );
  }

  return (
    <g>
      <g>{body}</g>
      {surface !== "plain" && <SurfaceLines uid={uid} metal={metal} surface={surface} x={x0} y={top} w={w} h={h} />}
      {end}
      {fits && surface === "plain" && (
        <text
          x={x0 + (w - h * 0.28) / 2}
          y={cy + fontSize * 0.35}
          textAnchor="middle"
          fontFamily={MONO}
          fontSize={fontSize}
          fontWeight={600}
          letterSpacing="0.12em"
          fill={metal.dark}
          fillOpacity={0.8}
        >
          {marking.toUpperCase()}
        </text>
      )}
    </g>
  );
}

function SurfaceLines({ uid, metal, surface, x, y, w, h }: { uid: string; metal: Metal; surface: Surface; x: number; y: number; w: number; h: number }) {
  const lines: string[] = [];
  if (surface === "fluted") {
    // Evenly spaced around the tube, so they bunch up towards its edges
    for (let i = 1; i < 14; i++) lines.push(`M${x} ${(y + (h / 2) * (1 - Math.cos((i * Math.PI) / 14))).toFixed(1)}h${w}`);
  } else if (surface === "twisted") {
    const pitch = Math.max(8, h * 0.42);
    for (let s = x - pitch * 2; s < x + w; s += pitch) lines.push(`M${s} ${y + h}C${s + pitch * 0.3} ${y + h * 0.6} ${s + pitch * 0.9} ${y + h * 0.4} ${s + pitch * 1.2} ${y}`);
  } else {
    for (let s = x + 6; s < x + w - 4; s += 6) lines.push(`M${s} ${y}q-${(h * 0.1).toFixed(1)} ${h / 2} 0 ${h}`);
  }
  const thick = surface === "twisted" ? clamp(h * 0.05, 1, 7) : surface === "finned" ? 2.4 : 1.4;
  const d = lines.join("");
  return (
    <g fill="none" clipPath={`url(#${uid}body-clip)`}>
      <clipPath id={`${uid}body-clip`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <path d={d} stroke={metal.dark} strokeOpacity={0.55} strokeWidth={thick} />
      <path d={d} stroke={metal.shine} strokeOpacity={0.6} strokeWidth={thick * 0.5} transform={surface === "fluted" ? `translate(0 ${thick})` : `translate(${thick} 0)`} />
    </g>
  );
}

/** A plate, sheet or bar: front face is width × thickness on the axes, running back (dx, dy) to its length. */
function Plate({
  uid,
  metal,
  x0,
  x1,
  y0,
  y1,
  dx,
  dy,
  mesh = false,
}: {
  uid: string;
  metal: Metal;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  dx: number;
  dy: number;
  /** Woven wire on the top face */
  mesh?: boolean;
}) {
  const top = poly([[x0, y1], [x0 + dx, y1 - dy], [x1 + dx, y1 - dy], [x1, y1]]);
  return (
    <g stroke={metal.deep} strokeWidth={0.6}>
      <path d={top} fill={`url(#${uid}sheet)`} />
      {mesh && <path d={top} fill={`url(#${uid}mesh)`} />}
      <path d={poly([[x1, y1], [x1 + dx, y1 - dy], [x1 + dx, y0 - dy], [x1, y0]])} fill={metal.deep} />
      <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} fill={metal.base} />
    </g>
  );
}

/** Tube cross-section with its wall in true proportion to the diameter. */
function Ring({ uid, metal, cx, cy, r, wall }: { uid: string; metal: Metal; cx: number; cy: number; r: number; wall: number }) {
  const ri = r * (1 - 2 * wall);
  return (
    <path
      d={`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0ZM${cx - ri} ${cy}a${ri} ${ri} 0 1 0 ${2 * ri} 0a${ri} ${ri} 0 1 0 ${-2 * ri} 0Z`}
      fill={`url(#${uid}face)`}
      fillRule="evenodd"
      stroke={metal.deep}
    />
  );
}

/** One path stroked several times, dark to light, so it reads as a round tube. */
function TubePath({ d, tube, metal }: { d: string; tube: number; metal: Metal }) {
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke={metal.dark} strokeWidth={tube + 1.4} />
      <path d={d} stroke={metal.base} strokeWidth={tube} />
      <path d={d} stroke={metal.light} strokeWidth={tube * 0.5} transform={`translate(${-tube * 0.08} ${-tube * 0.08})`} />
      <path d={d} stroke={metal.shine} strokeWidth={tube * 0.16} transform={`translate(${-tube * 0.14} ${-tube * 0.14})`} />
    </g>
  );
}

/** Coil seen from above: thicker tube for a larger O.D., more turns for a longer coil. */
function Coil({ metal, cx, cy, R, r0, tube }: { metal: Metal; cx: number; cy: number; R: number; r0: number; tube: number }) {
  const pitch = tube + 1.2;
  const turns = Math.max(1.2, (R - tube / 2 - r0) / pitch);
  const end = turns * 2 * Math.PI;
  const pts: string[] = [];
  for (let t = 0; t <= end; t += 0.12) {
    const r = r0 + (pitch * t) / (2 * Math.PI);
    pts.push(`${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`);
  }
  return <TubePath d={`M${pts.join("L")}`} tube={tube} metal={metal} />;
}

/** Hairpin tube: thickness follows the O.D., leg length follows the length slider. */
function UBend({ metal, cx, cy, s, tube, leg }: { metal: Metal; cx: number; cy: number; s: number; tube: number; leg: number }) {
  const r = s * 0.42;
  const start = cx + s * 0.35 - s * (0.4 + 0.9 * leg);
  return <TubePath d={`M${start} ${cy - r}H${cx + s * 0.35}a${r} ${r} 0 0 1 0 ${2 * r}H${start}`} tube={tube} metal={metal} />;
}

/** Pipe elbow: tube thickness follows the size. */
function Elbow({ metal, cx, cy, s, tube }: { metal: Metal; cx: number; cy: number; s: number; tube: number }) {
  const r = s * 0.5;
  return <TubePath d={`M${cx - s * 0.75} ${cy - r * 0.6}H${cx - s * 0.15}a${r} ${r} 0 0 1 ${r} ${r}V${cy + s * 0.75}`} tube={tube} metal={metal} />;
}

/** Crimp cable lug: the barrel grows with the cable size and the palm hole with the stud size. */
function Lug({ uid, metal, cx, cy, s, barrel, hole }: { uid: string; metal: Metal; cx: number; cy: number; s: number; barrel: number; hole: number }) {
  const rb = s * (0.13 + 0.17 * barrel);
  const rh = s * (0.07 + 0.11 * hole);
  const pr = Math.max(rh + s * 0.1, rb * 0.95);
  const px = cx + s * 0.4;
  const neck = cx - s * 0.05;
  return (
    <g stroke={metal.deep} strokeWidth={0.8}>
      <path
        d={`M${neck} ${cy - rb * 0.55}L${px} ${cy - pr}A${pr} ${pr} 0 0 1 ${px} ${cy + pr}L${neck} ${cy + rb * 0.55}Z`}
        fill={`url(#${uid}face)`}
      />
      <rect x={cx - s * 0.9} y={cy - rb} width={s * 0.88} height={rb * 2} fill={`url(#${uid}body)`} />
      <ellipse cx={cx - s * 0.9} cy={cy} rx={rb * 0.35} ry={rb} fill={metal.light} />
      <ellipse cx={cx - s * 0.9} cy={cy} rx={rb * 0.22} ry={rb * 0.65} fill={metal.dark} />
      <circle cx={px} cy={cy} r={rh} fill="hsl(var(--beige-light))" />
    </g>
  );
}
