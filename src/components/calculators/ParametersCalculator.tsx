import { useState } from "react";
import {
  COPPER_STRESS,
  PSI_PER_BAR,
  PSI_PER_MPA,
  allowablePressure,
  boreFor,
  isThinWall,
  wallFor,
} from "@/lib/calculators";
import { ceilTo, floorTo, positive } from "@/lib/calculatorInput";
import PressureNotes from "./PressureNotes";
import { BigResult, CalculatorLayout, Choice, NumberField, ResultRow, SelectField } from "./parts";

type Find = "wall" | "pressure" | "bore";
type Temper = "annealed" | "HH" | "QH" | "drawn" | "other";
type Units = "metric" | "imperial";

export default function ParametersCalculator() {
  const [find, setFind] = useState<Find>("wall");
  const [units, setUnits] = useState<Units>("metric");
  const [temper, setTemper] = useState<Temper>("annealed");
  const [temp, setTemp] = useState("150");
  const [customStress, setCustomStress] = useState("");
  const [bore, setBore] = useState("20");
  const [wall, setWall] = useState("1");
  const [pressure, setPressure] = useState("20");

  const metric = units === "metric";
  const small = metric ? "mm" : "in";
  const pUnit = metric ? "bar" : "psi";
  const sUnit = metric ? "MPa" : "psi";

  const changeUnits = (next: Units) => {
    if (next === units) return;
    const convert = (value: string, factor: number) => {
      const n = positive(value);
      return n ? String(Number((next === "imperial" ? n * factor : n / factor).toPrecision(6))) : value;
    };
    setBore(convert(bore, 1 / 25.4));
    setWall(convert(wall, 1 / 25.4));
    setPressure(convert(pressure, PSI_PER_BAR));
    setCustomStress(convert(customStress, PSI_PER_MPA));
    setUnits(next);
  };

  // Stress and pressure are both worked in psi; bore and wall stay in the unit shown
  const row = COPPER_STRESS.find((r) => String(r.f) === temp)!;
  const stress =
    temper === "other" ? positive(customStress) * (metric ? PSI_PER_MPA : 1) : temper === "drawn" ? row.drawn : row.annealed;
  const psi = positive(pressure) * (metric ? PSI_PER_BAR : 1);

  let d = positive(bore);
  let t = positive(wall);
  let p = psi;
  let error: string | null = null;
  if (!stress || (find !== "wall" && !t) || (find !== "pressure" && !p) || (find !== "bore" && !d)) {
    error = "Enter a value above zero in every box.";
  } else {
    const tooHigh = "That pressure is too high for this formula. Try a lower pressure, or contact us.";
    const decimals = metric ? 2 : 4;
    if (find === "wall") {
      if (2 * stress <= 1.2 * p) error = tooHigh;
      // Rounded up before checking, so the wall shown is the one that has been checked
      else t = Number(ceilTo(wallFor(stress, d, p), decimals));
    } else if (find === "bore") {
      d = boreFor(stress, t, p);
      if (d <= 0) error = tooHigh;
      else d = Number(floorTo(d, decimals));
    } else {
      p = allowablePressure(stress, d + 2 * t, t);
    }
    if (!error && !isThinWall(d + 2 * t, t)) {
      error = "This formula is only for walls thinner than one sixth of the outside diameter. Please contact us about thicker walls.";
    }
  }

  const showPressure = floorTo(metric ? p / PSI_PER_BAR : p, metric ? 1 : 0);
  const otherPressure = metric ? `${floorTo(p, 0)} psi` : `${floorTo(p / PSI_PER_BAR, 1)} bar`;
  const len = (n: number, round = floorTo) => round(n, metric ? 2 : 4);

  return (
    <CalculatorLayout
      title="Tube Parameters"
      intro="Choose what you want to find, then enter the other two values."
      error={error}
      inputs={
        <>
          <Choice
            label="Find"
            value={find}
            onChange={(v) => setFind(v)}
            options={[
              { value: "wall", label: "Wall thickness" },
              { value: "pressure", label: "Working pressure" },
              { value: "bore", label: "Inside diameter" },
            ]}
          />
          <Choice label="Units" value={units} onChange={changeUnits} options={[{ value: "metric", label: "Metric" }, { value: "imperial", label: "Imperial" }]} />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Material and temper"
              value={temper}
              onChange={(v) => setTemper(v as Temper)}
              options={[
                { value: "annealed", label: "Copper – Soft (S), annealed" },
                { value: "QH", label: "Copper – QH (annealed values)" },
                { value: "HH", label: "Copper – HH (annealed values)" },
                { value: "drawn", label: "Copper – Hard (H)" },
                { value: "other", label: "Other metal" },
              ]}
            />
            {temper === "other" ? (
              <NumberField
                label="Allowable stress"
                unit={sUnit}
                value={customStress}
                onChange={setCustomStress}
                hint="From your design code, at your working temperature."
              />
            ) : (
              <SelectField
                label="Working temperature"
                value={temp}
                onChange={setTemp}
                options={COPPER_STRESS.map((r) => ({ value: String(r.f), label: `Up to ${r.c} °C (${r.f} °F)` }))}
              />
            )}
            {find !== "bore" && <NumberField label="Inside diameter" unit={small} value={bore} onChange={setBore} />}
            {find !== "wall" && <NumberField label="Minimum wall thickness" unit={small} value={wall} onChange={setWall} />}
            {find !== "pressure" && <NumberField label="Working pressure" unit={pUnit} value={pressure} onChange={setPressure} />}
          </div>
        </>
      }
      results={
        <>
          {find === "wall" && <BigResult label="Minimum wall thickness" value={len(t)} unit={small} sub="Add an allowance for wall tolerance" />}
          {find === "pressure" && <BigResult label="Working pressure" value={showPressure} unit={pUnit} sub={otherPressure} />}
          {find === "bore" && <BigResult label="Largest inside diameter" value={len(d)} unit={small} />}
          <ResultRow label="Outside diameter" value={`${len(d + 2 * t, ceilTo)} ${small}`} />
          <ResultRow
            label="Allowable stress used"
            value={metric ? `${floorTo(stress / PSI_PER_MPA, 1)} MPa` : `${floorTo(stress, 0)} psi`}
          />
        </>
      }
      notes={<PressureNotes />}
    />
  );
}
