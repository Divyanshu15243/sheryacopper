/**
 * Formulas behind the Technical Calculators page. Everything works in metric:
 * millimetres, metres, kilograms, bar, MPa and litres per minute.
 */

export const MM_PER_INCH = 25.4;
export const M_PER_FOOT = 0.3048;
export const LB_PER_KG = 2.2046226218;
export const PSI_PER_BAR = 14.503773773;
export const PSI_PER_MPA = 145.03773773;

/* ---------- Weight ---------- */

/** Typical densities in g/cm³. They vary slightly with composition, so the page lets people change them. */
export const MATERIALS = [
  { name: "Copper (C12200 / DHP)", density: 8.94 },
  { name: "Copper Nickel 90/10", density: 8.94 },
  { name: "Copper Nickel 70/30", density: 8.94 },
  { name: "Brass 63/37", density: 8.44 },
  { name: "Brass 70/30", density: 8.53 },
  { name: "Red Brass 85/15", density: 8.75 },
  { name: "Admiralty Brass", density: 8.53 },
  { name: "Aluminium Brass", density: 8.33 },
  { name: "Phosphor Bronze", density: 8.86 },
  { name: "Titanium", density: 4.51 },
  { name: "Inconel 600", density: 8.47 },
  { name: "Monel 400", density: 8.8 },
] as const;

/** Cross-section areas in mm². */
export const tubeArea = (od: number, wall: number) => Math.PI * (od - wall) * wall;
export const rodArea = (diameter: number) => (Math.PI * diameter ** 2) / 4;
export const flatArea = (width: number, thickness: number) => width * thickness;

/** mm² × g/cm³ → kg per metre */
export const weightPerMetre = (area: number, density: number) => (area * density) / 1000;

/* ---------- Pressure ---------- */

/**
 * Allowable stress (psi) for copper tube at each temperature, as published by the Copper Development
 * Association. Half hard and quarter hard are not listed, so they must use the annealed values.
 */
export const COPPER_STRESS = [
  { f: 100, c: 38, annealed: 6000, drawn: 10300 },
  { f: 150, c: 66, annealed: 5100, drawn: 10300 },
  { f: 200, c: 93, annealed: 4900, drawn: 10300 },
  { f: 250, c: 121, annealed: 4800, drawn: 10300 },
  { f: 300, c: 149, annealed: 4700, drawn: 10000 },
  { f: 350, c: 177, annealed: 4000, drawn: 9700 },
  { f: 400, c: 204, annealed: 3000, drawn: 9400 },
] as const;

/**
 * Allowable pressure, P = 2St / (D − 0.8t): S allowable stress, t minimum wall, D maximum outside
 * diameter. P comes back in the same unit as S; D and t share any one unit.
 */
export const allowablePressure = (stress: number, od: number, wall: number) => (2 * stress * wall) / (od - 0.8 * wall);

/** The formula is for thin walls only, below a sixth of the outside diameter. */
export const isThinWall = (od: number, wall: number) => wall < od / 6;

// The same formula with D = d + 2t, solved for each unknown (d is the inside diameter)
export const wallFor = (stress: number, id: number, pressure: number) => (pressure * id) / (2 * stress - 1.2 * pressure);
export const boreFor = (stress: number, wall: number, pressure: number) => (2 * stress * wall) / pressure - 1.2 * wall;

/* ---------- Pipe sizing ---------- */

/** EN 1057 copper tube: outside diameter × wall, mm. */
export const PIPE_SIZES = [
  [15, 0.7],
  [22, 0.9],
  [28, 0.9],
  [35, 1.2],
  [42, 1.2],
  [54, 1.2],
  [66.7, 1.2],
  [76.1, 1.5],
  [108, 1.5],
] as const;

/**
 * Water density (kg/m³) and dynamic viscosity (Pa·s). `limit` is the usual highest velocity in copper:
 * 8 ft/s cold, 5 ft/s hot up to about 60 °C (140 °F), and 2 ft/s, the cautious end of 2–3 ft/s, above that.
 */
export const WATER = [
  { c: 10, density: 999.7, viscosity: 1.306e-3, limit: 2.4 },
  { c: 20, density: 998.2, viscosity: 1.002e-3, limit: 2.4 },
  { c: 40, density: 992.2, viscosity: 0.653e-3, limit: 1.5 },
  { c: 60, density: 983.2, viscosity: 0.466e-3, limit: 1.5 },
  { c: 80, density: 971.8, viscosity: 0.354e-3, limit: 0.6 },
] as const;

/** Roughness of new drawn copper, mm. */
export const COPPER_ROUGHNESS = 0.0015;

/** Darcy friction factor: laminar below Re 2300, otherwise the Colebrook–White equation. */
export function frictionFactor(re: number, relativeRoughness: number) {
  if (re < 2300) return 64 / re;
  let x = 7; // 1 / √f
  for (let i = 0; i < 50; i++) x = -2 * Math.log10(relativeRoughness / 3.7 + (2.51 * x) / re);
  return 1 / x ** 2;
}

/** Velocity (m/s) and pressure loss (kPa per metre) of water in a tube; fittings are not included. */
export function pipeFlow(litresPerMinute: number, idMm: number, water: { density: number; viscosity: number }) {
  const d = idMm / 1000;
  const velocity = litresPerMinute / 60000 / ((Math.PI * d ** 2) / 4);
  const re = (water.density * velocity * d) / water.viscosity;
  const f = frictionFactor(re, COPPER_ROUGHNESS / idMm);
  return { velocity, re, lossPerMetre: (f * water.density * velocity ** 2) / (2 * d) / 1000 };
}
