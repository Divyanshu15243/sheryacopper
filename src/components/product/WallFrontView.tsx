import { useId } from "react";
import type { ScaleConfig, ScaleRange } from "@/data/productScale";
import { OUTLINE_CENTRE as C, outline } from "@/lib/profileOutline";

interface Props {
  config: ScaleConfig;
  size: number;
  wall: number;
  sizeRange: ScaleRange;
  wallRange: ScaleRange;
}

/** Outer half-width of the front view drawing. */
const A = 92;

/** Circle with small teeth cut inwards, for fluted outsides and grooved bores. */
function toothed(r: number, depth: number, teeth: number) {
  const pts = Array.from({ length: teeth * 4 }, (_, i) => {
    const t = (i * Math.PI) / (teeth * 2);
    const radius = i % 4 < 2 ? r : r - depth;
    return `${(C + radius * Math.cos(t)).toFixed(2)} ${(C + radius * Math.sin(t)).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
}

/**
 * The tube seen end-on, with the wall in true proportion to its size, and a close-up of the wall
 * drawn at one fixed scale so different thicknesses can be compared.
 */
export default function WallFrontView({ config, size, wall, sizeRange, wallRange }: Props) {
  const uid = useId().replace(/:/g, "");
  const { metal, profile, surface } = config;
  const round = profile === "round";
  const curved = round || profile === "oval";

  const b = profile === "rect" || profile === "oval" ? A * 0.55 : A;
  const t = (wall / size) * 2 * A;
  const innerEdge = C + A - t;
  const outer = surface === "fluted" ? toothed(A, Math.min(3, t * 0.4), 40) : outline(profile, A, b);
  const bore = surface === "grooved" ? toothed(A - t, Math.min(3.5, (A - t) * 0.1), 44) : outline(profile, A - t, b - t);

  const wallText = `${wall.toFixed(wallRange.decimals)} mm`;
  const inside = (size - 2 * wall).toFixed(Math.max(sizeRange.decimals, wallRange.decimals));

  // Close-up: the outer face stays put and the wall grows inwards
  const face = 196;
  const full = 150;
  const cut = face - (wall / wallRange.max) * full;
  const bow = curved ? 12 : 0;
  const edge = (x: number) => `${x} 46q${bow * 2} 46 0 92`;
  const mid = (cut + face) / 2;

  const ink = "hsl(var(--ink))";
  const accent = "hsl(var(--copper-dark))";
  const mono = '"IBM Plex Mono", ui-monospace, monospace';

  return (
    <div className="flex h-full flex-col">
      <p className="border-b border-beige-line px-5 py-3.5 font-mono text-[11px] uppercase leading-5 tracking-[0.16em] text-ink/75">
        Front view · Wall
      </p>
      <div className="grid flex-1 grid-cols-2 items-center gap-2 p-3 xl:grid-cols-1 xl:gap-0">
        <figure className="min-w-0">
          <svg
            viewBox="0 0 240 240"
            role="img"
            aria-label={`Front view of the tube: ${size.toFixed(sizeRange.decimals)} mm outside, ${wallText} wall, ${inside} mm inside.`}
            className="mx-auto block w-full max-w-[210px] xl:max-w-[176px]"
          >
            <defs>
              <linearGradient id={`${uid}metal`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={metal.light} />
                <stop offset="0.3" stopColor={metal.base} />
                <stop offset="0.5" stopColor={metal.light} />
                <stop offset="0.75" stopColor={metal.base} />
                <stop offset="1" stopColor={metal.deep} />
              </linearGradient>
            </defs>
            <path d={`${outer}${bore}`} fill={`url(#${uid}metal)`} fillRule="evenodd" stroke={metal.dark} strokeWidth={1} strokeLinejoin="round" />
            <path
              d={`M${C} 6V234M6 ${C}H${C + 10}`}
              stroke={accent}
              strokeOpacity={0.5}
              strokeDasharray="12 4 2 4"
              fill="none"
            />
            {/* Arrows either side of the wall, pointing at its two faces */}
            <g stroke={ink} strokeWidth={1.8} fill="none">
              <path d={`M${C + A + 24} ${C}H${C + A + 1}m6 -4l-6 4l6 4`} />
              <path d={`M${innerEdge - 24} ${C}H${innerEdge - 1}m-6 -4l6 4l-6 4`} />
            </g>
          </svg>
          <figcaption className="mt-1 flex flex-wrap justify-center gap-x-3 font-mono text-[11px] text-ink/75">
            <span>
              {round ? "O.D." : "Outside"} {size.toFixed(sizeRange.decimals)}
            </span>
            <span>
              {round ? "I.D." : "Inside"} {inside}
            </span>
          </figcaption>
        </figure>

        <figure className="min-w-0">
          <svg viewBox="0 0 240 160" role="img" aria-label={`Close-up of the wall: ${wallText}.`} className="mx-auto block w-full max-w-[220px] xl:max-w-[200px]">
            <defs>
              <pattern id={`${uid}hatch`} width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <path d="M0 0V9" stroke={metal.dark} strokeOpacity={0.4} strokeWidth={1.6} />
              </pattern>
            </defs>
            {/* Thickest wall available, for comparison */}
            <path d={`M${edge(face - full)}`} fill="none" stroke={metal.deep} strokeOpacity={0.8} strokeDasharray="5 4" />
            {[`url(#${uid}metal)`, `url(#${uid}hatch)`].map((fill) => (
              <path
                key={fill}
                d={`M${edge(cut)}H${face}q${bow * 2} -46 0 -92Z`}
                fill={fill}
                stroke={metal.dark}
                strokeWidth={1.2}
              />
            ))}
            <g stroke={ink} strokeWidth={1.6} fill="none">
              <path d={`M${cut} 42V24M${face} 42V24M${cut} 31H${face}`} />
            </g>
            <text x={Math.min(mid, 178)} y={17} textAnchor="middle" fontFamily={mono} fontSize={17} fontWeight={600} fill={ink}>
              {wallText}
            </text>
          </svg>
          <figcaption className="text-center font-mono text-[11px] text-ink/75">Dashed = max {wallRange.max} mm</figcaption>
        </figure>
      </div>
    </div>
  );
}
