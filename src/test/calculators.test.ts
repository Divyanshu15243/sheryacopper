import { describe, expect, it } from "vitest";
import {
  WATER,
  allowablePressure,
  boreFor,
  flatArea,
  frictionFactor,
  isThinWall,
  pipeFlow,
  rodArea,
  tubeArea,
  wallFor,
  weightPerMetre,
} from "@/lib/calculators";

describe("weight", () => {
  it("matches hand-worked weights", () => {
    expect(weightPerMetre(tubeArea(15, 0.7), 8.94)).toBeCloseTo(0.281, 3);
    expect(weightPerMetre(tubeArea(22, 0.9), 8.94)).toBeCloseTo(0.533, 3);
    expect(weightPerMetre(rodArea(10), 8.94)).toBeCloseTo(0.702, 3);
    expect(weightPerMetre(flatArea(100, 10), 8.94)).toBeCloseTo(8.94, 5);
  });

  it("treats a tube with no bore as a solid rod", () => {
    expect(tubeArea(10, 5)).toBeCloseTo(rodArea(10), 8);
  });
});

describe("pressure", () => {
  it("matches the Copper Development Association ratings for 1/2 in Type M at 100 °F", () => {
    // Nominal 0.625 x 0.028 in, at maximum diameter and minimum wall
    expect(Math.round(allowablePressure(6000, 0.6275, 0.025))).toBe(494);
    expect(Math.round(allowablePressure(10300, 0.626, 0.025))).toBe(850);
  });

  it("gives back the same tube when solved for wall or bore", () => {
    const [id, wall, stress] = [20, 1.2, 35];
    const pressure = allowablePressure(stress, id + 2 * wall, wall);
    expect(wallFor(stress, id, pressure)).toBeCloseTo(wall, 8);
    expect(boreFor(stress, wall, pressure)).toBeCloseTo(id, 8);
  });

  it("only accepts thin walls", () => {
    expect(isThinWall(12, 1.9)).toBe(true);
    expect(isThinWall(12, 2)).toBe(false);
  });
});

describe("pipe sizing", () => {
  it("solves the Colebrook-White equation", () => {
    for (const [re, rough] of [[5000, 1e-4], [1e5, 1e-4], [1e6, 1e-5]]) {
      const f = frictionFactor(re, rough);
      expect(1 / Math.sqrt(f)).toBeCloseTo(-2 * Math.log10(rough / 3.7 + 2.51 / (re * Math.sqrt(f))), 8);
    }
    expect(frictionFactor(1e5, 0)).toBeCloseTo(0.018, 3);
    expect(frictionFactor(1000, 1e-4)).toBe(0.064);
  });

  it("gives the right velocity, and lower loss in a larger tube", () => {
    const small = pipeFlow(20, 20.2, WATER[0]);
    expect(small.velocity).toBeCloseTo(1.04, 2);
    expect(pipeFlow(20, 26.2, WATER[0]).lossPerMetre).toBeLessThan(small.lossPerMetre);
  });

  it("matches the laminar (Hagen-Poiseuille) pressure loss", () => {
    const water = WATER[1];
    const { re, lossPerMetre } = pipeFlow(1, 20, water);
    expect(re).toBeLessThan(2300);
    const expected = (128 * water.viscosity * (1 / 60000)) / (Math.PI * 0.02 ** 4) / 1000;
    expect(lossPerMetre).toBeCloseTo(expected, 8);
  });
});
