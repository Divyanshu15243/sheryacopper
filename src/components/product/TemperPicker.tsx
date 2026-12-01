import type { Metal } from "@/data/metals";
import type { TemperOption } from "@/data/productScale";
import { cn } from "@/lib/utils";

interface Props {
  options: TemperOption[];
  value: number;
  onChange: (index: number) => void;
  metal: Metal;
}

/** Temper buttons shown on the graph; each sample piece bends as far as its temper suggests (illustrative). */
export default function TemperPicker({ options, value, onChange, metal }: Props) {
  return (
    <div role="group" aria-label="Temper" className="mb-3 grid grid-cols-4 gap-px border border-beige-line bg-beige-line/60">
      {options.map((option, i) => {
        const active = i === value;
        const bend = `M6 ${12 - option.bend / 2}Q50 ${12 + option.bend * 1.5} 94 ${12 - option.bend / 2}`;
        return (
          <button
            key={option.code}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(i)}
            className={cn(
              "flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 sm:px-2 transition-colors focus-visible:z-10",
              active ? "bg-ink text-white shadow-[inset_0_-3px_0_hsl(var(--copper))]" : "bg-beige-light text-ink hover:bg-beige",
            )}
          >
            <svg viewBox="0 -3 100 34" className="h-6 w-full max-w-[92px]" fill="none" aria-hidden>
              <path d={bend} stroke={metal.dark} strokeWidth={8} />
              <path d={bend} stroke={metal.base} strokeWidth={6.5} />
              <path d={bend} stroke={metal.shine} strokeWidth={1.8} transform="translate(0 -1.2)" />
            </svg>
            <span className="text-center font-mono text-[11px] leading-tight">
              <strong className="font-semibold">{option.code}</strong> <span className="max-sm:block">{option.name}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
