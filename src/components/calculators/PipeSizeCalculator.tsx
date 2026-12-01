import { useState } from "react";
import { PIPE_SIZES, WATER, pipeFlow } from "@/lib/calculators";
import { formatNumber, positive } from "@/lib/calculatorInput";
import { cn } from "@/lib/utils";
import { BigResult, CalculatorLayout, NumberField, SelectField, TD, TH } from "./parts";

const FLOW_UNITS = [
  { value: "1", label: "Litres per minute" },
  { value: "60", label: "Litres per second" },
  { value: String(1000 / 60), label: "Cubic metres per hour" },
];

export default function PipeSizeCalculator() {
  const [flow, setFlow] = useState("20");
  const [flowUnit, setFlowUnit] = useState(FLOW_UNITS[0].value);
  const [temp, setTemp] = useState("20");
  const [length, setLength] = useState("10");
  const [maxVelocity, setMaxVelocity] = useState("");
  const [maxLoss, setMaxLoss] = useState("");

  const water = WATER.find((w) => String(w.c) === temp)!;
  const litres = positive(flow) * Number(flowUnit);
  const metres = positive(length);
  const velocityLimit = positive(maxVelocity) || water.limit;
  const lossLimit = positive(maxLoss) || Infinity;

  const badLimit = [maxVelocity, maxLoss].some((v) => v.trim() !== "" && !positive(v));
  let error: string | null = null;
  if (!litres || !metres) error = "Enter a flow rate and a pipe length above zero.";
  else if (badLimit) error = "Limits must be above zero, or left empty.";

  const rows = PIPE_SIZES.map(([od, wall]) => {
    const { velocity, lossPerMetre } = pipeFlow(litres, od - 2 * wall, water);
    const loss = lossPerMetre * metres;
    return { od, wall, velocity, loss, ok: velocity <= velocityLimit && loss <= lossLimit };
  });
  const best = rows.find((r) => r.ok);

  return (
    <CalculatorLayout
      title="Pipe Size"
      intro="Find the smallest copper pipe that carries your water flow within the limits you set."
      error={error}
      inputs={
        <div className="grid gap-5 sm:grid-cols-2">
          <NumberField label="Flow rate" value={flow} onChange={setFlow} />
          <SelectField label="Flow unit" value={flowUnit} onChange={setFlowUnit} options={FLOW_UNITS} />
          <SelectField
            label="Water temperature"
            value={temp}
            onChange={setTemp}
            options={WATER.map((w) => ({ value: String(w.c), label: `${w.c} °C` }))}
          />
          <NumberField label="Pipe length" unit="m" value={length} onChange={setLength} />
          <NumberField
            label="Maximum velocity (optional)"
            unit="m/s"
            value={maxVelocity}
            onChange={setMaxVelocity}
            hint={`Leave empty to use ${water.limit} m/s, based on the temperature.`}
          />
          <NumberField
            label="Maximum pressure loss (optional)"
            unit="kPa"
            value={maxLoss}
            onChange={setMaxLoss}
            hint="For the whole pipe length. 100 kPa = 1 bar."
          />
        </div>
      }
      results={
        <>
          {best ? (
            <BigResult
              label="Suggested pipe size"
              value={`${best.od} × ${best.wall}`}
              unit="mm"
              sub={`${formatNumber(best.velocity)} m/s · ${formatNumber(best.loss)} kPa over ${formatNumber(metres)} m`}
            />
          ) : (
            <p className="border-b border-white/15 pb-5 text-[16px] leading-relaxed">
              None of these sizes stays within your limits. Contact us for a larger size.
            </p>
          )}
          <table className="mt-3 w-full">
            <caption className="sr-only">Velocity and pressure loss for each pipe size</caption>
            <thead>
              <tr className="border-b border-white/25">
                <th scope="col" className={TH}>Size mm</th>
                <th scope="col" className={TH}>m/s</th>
                <th scope="col" className={TH}>kPa</th>
                <th scope="col" className={TH}>Fits</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.od} className={cn("border-b border-white/15", r === best ? "bg-white/15 font-semibold text-white" : r.ok ? "text-white" : "text-white/75")}>
                  <th scope="row" className={cn(TD, "font-medium")}>
                    {r.od} × {r.wall}
                  </th>
                  <td className={TD}>{formatNumber(r.velocity)}</td>
                  <td className={TD}>{formatNumber(r.loss)}</td>
                  <td className={TD}>{r === best ? "Best" : r.ok ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      }
      notes={
        <>
          <strong className="font-semibold text-ink">For guidance only.</strong> Covers clean water in new, straight copper
          pipe. Pressure loss uses the Colebrook-White equation with a roughness of 0.0015 mm. It doesn't include fittings,
          valves or height changes. The sizes are common EN 1057 sizes; ask us what we can supply. Default velocity limits
          are 2.4 m/s for cold water, 1.5 m/s for hot water up to 60 °C and 0.6 m/s at 80 °C. Check the final design against
          the rules that apply to your project.
        </>
      }
    />
  );
}
