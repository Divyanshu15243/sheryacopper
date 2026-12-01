import { useState } from "react";
import { LB_PER_KG, MATERIALS, MM_PER_INCH, M_PER_FOOT, flatArea, rodArea, tubeArea, weightPerMetre } from "@/lib/calculators";
import { formatNumber, positive } from "@/lib/calculatorInput";
import { BigResult, CalculatorLayout, Choice, NumberField, ResultRow, SelectField } from "./parts";

type Shape = "tube" | "rod" | "flat";
type Units = "metric" | "imperial";

export default function WeightCalculator() {
  const [units, setUnits] = useState<Units>("metric");
  const [shape, setShape] = useState<Shape>("tube");
  const [material, setMaterial] = useState<string>(MATERIALS[0].name);
  const [density, setDensity] = useState(String(MATERIALS[0].density));
  const [size, setSize] = useState("15");
  const [thickness, setThickness] = useState("0.7");
  const [length, setLength] = useState("3");
  const [quantity, setQuantity] = useState("1");

  const metric = units === "metric";
  const small = metric ? "mm" : "in";
  const long = metric ? "m" : "ft";

  /** Converts what has been typed, so switching units keeps the same tube. */
  const changeUnits = (next: Units) => {
    if (next === units) return;
    const convert = (value: string, factor: number) => {
      const n = positive(value);
      return n ? String(Number((next === "imperial" ? n / factor : n * factor).toPrecision(6))) : value;
    };
    setSize(convert(size, MM_PER_INCH));
    setThickness(convert(thickness, MM_PER_INCH));
    setLength(convert(length, M_PER_FOOT));
    setUnits(next);
  };

  const toMm = metric ? 1 : MM_PER_INCH;
  const a = positive(size) * toMm;
  const t = positive(thickness) * toMm;
  const metres = positive(length) * (metric ? 1 : M_PER_FOOT);
  const rho = positive(density);
  const count = positive(quantity);

  let error: string | null = null;
  if (!a || (shape !== "rod" && !t) || !metres || !rho || !count) error = "Enter a value above zero in every box.";
  else if (shape === "tube" && t > a / 2) error = "The wall can't be thicker than half the outside diameter.";

  const area = shape === "tube" ? tubeArea(a, t) : shape === "rod" ? rodArea(a) : flatArea(a, t);
  const perMetre = weightPerMetre(area, rho);
  const piece = perMetre * metres;
  const total = piece * count;

  return (
    <CalculatorLayout
      title="Weight Calculator"
      intro="Work out the weight of tubes, rods, bars and sheets from their size and material."
      error={error}
      inputs={
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Choice label="Units" value={units} onChange={changeUnits} options={[{ value: "metric", label: "Metric" }, { value: "imperial", label: "Imperial" }]} />
            <Choice
              label="Shape"
              value={shape}
              onChange={(v) => setShape(v)}
              options={[
                { value: "tube", label: "Tube" },
                { value: "rod", label: "Rod" },
                { value: "flat", label: "Flat" },
              ]}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Material"
              value={material}
              onChange={(name) => {
                setMaterial(name);
                const found = MATERIALS.find((m) => m.name === name);
                if (found) setDensity(String(found.density));
              }}
              options={[...MATERIALS.map((m) => ({ value: m.name, label: m.name })), { value: "Other", label: "Other" }]}
            />
            <NumberField
              label="Density"
              unit="g/cm³"
              value={density}
              onChange={(v) => {
                setDensity(v);
                setMaterial("Other");
              }}
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <NumberField
              label={shape === "tube" ? "Outside diameter" : shape === "rod" ? "Diameter" : "Width"}
              unit={small}
              value={size}
              onChange={setSize}
            />
            {shape !== "rod" && (
              <NumberField label={shape === "tube" ? "Wall thickness" : "Thickness"} unit={small} value={thickness} onChange={setThickness} />
            )}
            <NumberField label="Length of one piece" unit={long} value={length} onChange={setLength} />
            <NumberField label="Number of pieces" value={quantity} onChange={setQuantity} />
          </div>
        </>
      }
      results={
        <>
          <BigResult label="Total weight" value={formatNumber(total)} unit="kg" sub={`${formatNumber(total * LB_PER_KG)} lb`} />
          <ResultRow label="Weight per metre" value={`${formatNumber(perMetre)} kg/m`} />
          <ResultRow label="Weight per foot" value={`${formatNumber(perMetre * M_PER_FOOT * LB_PER_KG)} lb/ft`} />
          <ResultRow label="Weight per piece" value={`${formatNumber(piece)} kg · ${formatNumber(piece * LB_PER_KG)} lb`} />
        </>
      }
      notes="These are theoretical weights based on nominal sizes. Actual weight varies with tolerances and alloy composition. Densities are typical values; change the density if you have a figure for your grade."
    />
  );
}
