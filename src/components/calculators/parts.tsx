import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit?: string;
  hint?: string;
}

/** Number box. Keeps what was typed as text, so it can be cleared and retyped freely. */
export function NumberField({ label, value, onChange, unit, hint }: FieldProps) {
  const id = useId();
  const invalid = value.trim() !== "" && !(Number(value) > 0);
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={cn("field border-beige-line font-mono", unit && "pr-20")}
        />
        {unit && (
          <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center font-mono text-[12px] text-ink/65">
            {unit}
          </span>
        )}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[12px] leading-relaxed text-ink/70">
          {hint}
        </p>
      )}
    </div>
  );
}

export function SelectField({ label, value, onChange, options }: FieldProps & { options: { value: string; label: string }[] }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="field border-beige-line">
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** A row of buttons where one is always chosen. */
export function Choice<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="field-label">{label}</p>
      <div className="flex gap-px border border-beige-line bg-beige-line">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className={cn(
              "min-h-[46px] flex-1 px-2 py-2 font-heading text-[13px] font-semibold transition-colors focus-visible:z-10",
              o.value === value ? "bg-copper-panel text-white" : "bg-white text-ink hover:bg-beige",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Inputs on beige paper beside a copper results panel. */
export function CalculatorLayout({
  title,
  intro,
  inputs,
  results,
  error,
  notes,
}: {
  title: string;
  intro: string;
  inputs: ReactNode;
  results: ReactNode;
  /** Shown instead of the results when the inputs can't be used */
  error?: string | null;
  notes: ReactNode;
}) {
  return (
    <>
      <div className="grid lg:grid-cols-12">
        <div className="min-w-0 p-5 sm:p-8 lg:col-span-6 lg:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-ink/75">{intro}</p>
          <div className="mt-7 space-y-5">{inputs}</div>
        </div>
        <div
          role="status"
          className="relative isolate flex min-w-0 flex-col justify-center overflow-hidden bg-copper-panel p-5 text-white sm:p-8 lg:col-span-6 lg:p-10"
        >
          <div className="absolute inset-y-0 left-1/3 -z-10 w-px bg-white/10" aria-hidden />
          <div className="absolute inset-y-0 right-1/3 -z-10 w-px bg-white/10" aria-hidden />
          <div className="absolute -right-32 -top-32 -z-10 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden />
          <p className="eyebrow mb-6 text-beige">Result</p>
          {error ? <p className="text-[16px] leading-relaxed text-white">{error}</p> : results}
        </div>
      </div>
      <div className="border-t border-beige-line px-5 py-5 text-[13px] leading-relaxed text-ink/75 sm:px-8 lg:px-10">{notes}</div>
    </>
  );
}

export function BigResult({ label, value, unit, sub }: { label: string; value: string; unit: string; sub?: string }) {
  return (
    <div className="border-b border-white/20 pb-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-white/85">{label}</p>
      <p className="mt-2 break-words font-mono text-4xl font-medium leading-none sm:text-5xl">
        {value} <span className="text-lg text-beige">{unit}</span>
      </p>
      {sub && <p className="mt-2 font-mono text-[13px] text-white/85">{sub}</p>}
    </div>
  );
}

export function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-white/20 py-3.5">
      <span className="text-[14px] text-white/90">{label}</span>
      <span className="font-mono text-[15px] font-medium text-white">{value}</span>
    </div>
  );
}

export const TH = "px-2 py-3 text-right font-mono text-[11px] font-medium uppercase tracking-wider text-white/85 first:pl-0 first:text-left last:pr-0";
export const TD = "px-2 py-3 text-right font-mono text-[13px] first:pl-0 first:text-left last:pr-0 sm:text-[14px]";
