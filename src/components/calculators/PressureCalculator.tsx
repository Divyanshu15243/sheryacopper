import { useState } from "react";
import { COPPER_STRESS, PSI_PER_BAR, allowablePressure, isThinWall } from "@/lib/calculators";
import { floorTo, positive } from "@/lib/calculatorInput";
import PressureNotes from "./PressureNotes";
import { CalculatorLayout, Choice, NumberField, TD, TH } from "./parts";

type Units = "mm" | "in";

export default function PressureCalculator() {
  const [units, setUnits] = useState<Units>("mm");
  const [od, setOd] = useState("15");
  const [wall, setWall] = useState("0.7");

  const changeUnits = (next: Units) => {
    if (next === units) return;
    const convert = (value: string) => {
      const n = positive(value);
      return n ? String(Number((next === "in" ? n / 25.4 : n * 25.4).toPrecision(6))) : value;
    };
    setOd(convert(od));
    setWall(convert(wall));
    setUnits(next);
  };

  const D = positive(od);
  const t = positive(wall);
  let error: string | null = null;
  if (!D || !t) error = "Enter a value above zero in both boxes.";
  else if (!isThinWall(D, t)) error = "This formula is only for walls thinner than one sixth of the outside diameter. Please contact us about thicker walls.";

  const rating = (stress: number) => {
    const psi = allowablePressure(stress, D, t);
    return { bar: floorTo(psi / PSI_PER_BAR, 1), psi: floorTo(psi, 0) };
  };

  return (
    <CalculatorLayout
      title="Working Pressure"
      intro="Find the calculated working pressure of plain copper tube at different temperatures."
      error={error}
      inputs={
        <>
          <Choice label="Units" value={units} onChange={changeUnits} options={[{ value: "mm", label: "Millimetres" }, { value: "in", label: "Inches" }]} />
          <NumberField
            label="Maximum outside diameter"
            unit={units}
            value={od}
            onChange={setOd}
            hint="Use the nominal size plus its tolerance."
          />
          <NumberField
            label="Minimum wall thickness"
            unit={units}
            value={wall}
            onChange={setWall}
            hint="Use the nominal wall minus its tolerance."
          />
        </>
      }
      results={
        <table className="w-full">
          <caption className="sr-only">Calculated working pressure by temperature and temper</caption>
          <thead>
            <tr className="border-b border-white/25">
              <th scope="col" className={TH}>Temp.</th>
              <th scope="col" className={TH}>S, QH, HH</th>
              <th scope="col" className={TH}>Hard (H)</th>
            </tr>
          </thead>
          <tbody>
            {COPPER_STRESS.map((row) => {
              const soft = rating(row.annealed);
              const hard = rating(row.drawn);
              return (
                <tr key={row.f} className="border-b border-white/15">
                  <th scope="row" className={`${TD} font-normal text-white`}>
                    {row.c} °C <span className="block text-[11px] text-white/85">{row.f} °F</span>
                  </th>
                  {[soft, hard].map((p, i) => (
                    <td key={i} className={TD}>
                      <span className="text-[15px] font-medium text-white">{p.bar} bar</span>
                      <span className="block text-[11px] text-white/85">{p.psi} psi</span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      }
      notes={<PressureNotes />}
    />
  );
}
