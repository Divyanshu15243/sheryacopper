import { Gauge, Ruler, Scale, Waves, type LucideIcon } from "lucide-react";

export type CalculatorId = "weight" | "pressure" | "parameters" | "pipe-size";

export const CALCULATORS: { id: CalculatorId; name: string; short: string; summary: string; icon: LucideIcon }[] = [
  { id: "weight", name: "Weight Calculator", short: "Weight", summary: "Tubes, rods, bars and sheets", icon: Scale },
  { id: "pressure", name: "Working Pressure", short: "Pressure", summary: "Copper tube, by temperature", icon: Gauge },
  { id: "parameters", name: "Tube Parameters", short: "Parameters", summary: "Find wall, pressure or bore", icon: Ruler },
  { id: "pipe-size", name: "Pipe Size", short: "Pipe Size", summary: "Water flow and pressure loss", icon: Waves },
];

export const calculatorPath = (id: CalculatorId) => `/technical-calculators/${id}`;
