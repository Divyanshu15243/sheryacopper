/**
 * Chemical composition (weight %) for the Spec Sheet tab.
 *
 * Limits were taken from the spec sheets published on multimetals.in (read December 2026), keeping
 * only the rows that agree with the standard named. Typing slips there were corrected (for example
 * Ni "4.80-620" → 4.80–6.20), and rows that did not belong were left out: a "95/5 Brass" row that was
 * really 95/5 copper nickel, and a "BS CZ112" row that was really beryllium copper. Check the current
 * edition of each standard before quoting these limits on an order.
 *
 * Only products that name their grade get a spec sheet.
 */

/** Elements in the order they appear as columns. */
const ELEMENTS = ["Cu", "Ni", "Sn", "Al", "Zn", "Pb", "Fe", "Mn", "P", "As", "Bi", "S", "C", "Si", "Impurities"] as const;
type Element = (typeof ELEMENTS)[number];

export interface CompositionRow {
  standard: string;
  grade: string;
  values: Partial<Record<Element, string>>;
}

export interface Alloy {
  name: string;
  rows: CompositionRow[];
}

const REM = "Rem.";

const ALLOYS = {
  dhp: {
    name: "DHP Copper (C12200 / Cu-DHP)",
    rows: [
      { standard: "ASTM B75 / B68", grade: "C12200", values: { Cu: "99.90 min", P: "0.015–0.040" } },
      { standard: "EN 12451", grade: "Cu-DHP (CW024A)", values: { Cu: "99.90 min", P: "0.015–0.040" } },
      { standard: "JIS H3300", grade: "C1220", values: { Cu: "99.90 min", P: "0.015–0.040" } },
      {
        standard: "BS 2871 Part 3",
        grade: "C106",
        values: { Cu: "99.85 min", Sn: "0.01 max", Pb: "0.01 max", Ni: "0.01 max", Fe: "0.03 max", As: "0.05 max", P: "0.013–0.050", Impurities: "0.06 max" },
      },
    ],
  },
  dlp: {
    name: "DLP Copper (C12000)",
    rows: [{ standard: "ASTM B75", grade: "C12000", values: { Cu: "99.90 min", P: "0.004–0.012" } }],
  },
  etp: {
    name: "ETP Copper (C101 / Cu-ETP)",
    rows: [
      { standard: "BS 2871 Part 2", grade: "C101", values: { Cu: "99.90 min", Pb: "0.005 max", Bi: "0.001 max", Impurities: "0.03 max" } },
      { standard: "IS 613", grade: "ETP Copper", values: { Cu: "99.90 min (incl. Ag)", Pb: "0.005 max", Bi: "0.001 max", Impurities: "0.03 max" } },
    ],
  },
  cuni9010: {
    name: "90/10 Copper Nickel (C70600 / CuNi10Fe1Mn)",
    rows: [
      { standard: "ASTM B111", grade: "C70600", values: { Cu: REM, Ni: "9.0–11.0", Fe: "1.0–1.8", Mn: "1.0 max", Pb: "0.05 max", Zn: "1.0 max" } },
      {
        standard: "EN 12451",
        grade: "CuNi10Fe1Mn",
        values: { Cu: REM, Ni: "9.0–11.0", Fe: "1.0–2.0", Mn: "0.5–1.0", Pb: "0.02 max", Zn: "0.5 max", S: "0.05 max", C: "0.05 max", Impurities: "0.2 max" },
      },
      {
        standard: "BS 2871 Part 3",
        grade: "CN102",
        values: { Cu: REM, Ni: "10.0–11.0", Fe: "1.0–2.0", Mn: "0.5–1.0", Pb: "0.01 max", S: "0.05 max", C: "0.05 max", Impurities: "0.30 max" },
      },
      { standard: "JIS H3300", grade: "C7060", values: { Cu: REM, Ni: "9.0–11.0", Fe: "1.0–1.8", Mn: "0.2–1.0", Pb: "0.05 max", Zn: "0.5 max" } },
      {
        standard: "EEMUA 144",
        grade: "7060X",
        values: { Cu: REM, Ni: "10.0–11.0", Fe: "1.5–2.0", Mn: "0.5–1.0", Pb: "0.01 max", Zn: "0.20 max", S: "0.02 max", C: "0.05 max", Impurities: "0.30 max" },
      },
    ],
  },
  cuni7030: {
    name: "70/30 Copper Nickel (C71500 / CuNi30Mn1Fe)",
    rows: [
      { standard: "ASTM B111", grade: "C71500", values: { Cu: REM, Ni: "29.0–33.0", Fe: "0.4–1.0", Mn: "1.0 max", Pb: "0.05 max", Zn: "1.0 max" } },
      {
        standard: "EN 12451",
        grade: "CuNi30Mn1Fe",
        values: { Cu: REM, Ni: "30.0–32.0", Fe: "0.4–1.0", Mn: "0.5–1.5", Pb: "0.02 max", Zn: "0.5 max", S: "0.05 max", C: "0.05 max", Impurities: "0.20 max" },
      },
      {
        standard: "BS 2871 Part 3",
        grade: "CN107",
        values: { Cu: REM, Ni: "30.0–32.0", Fe: "0.4–1.0", Mn: "0.5–1.5", Pb: "0.01 max", S: "0.08 max", C: "0.06 max", Impurities: "0.30 max" },
      },
      { standard: "JIS H3300", grade: "C7150", values: { Cu: REM, Ni: "29.0–33.0", Fe: "0.4–1.0", Mn: "0.2–1.0", Pb: "0.05 max", Zn: "0.5 max" } },
    ],
  },
  cuni955: {
    name: "95/5 Copper Nickel (C70400)",
    rows: [{ standard: "ASTM B111", grade: "C70400", values: { Cu: REM, Ni: "4.8–6.2", Fe: "1.3–1.7", Mn: "0.3–0.8", Zn: "1.0 max" } }],
  },
  brass9010: {
    name: "90/10 Brass (C22000 / CuZn10)",
    rows: [
      {
        standard: "EN 12449",
        grade: "CuZn10 (CW501L)",
        values: { Cu: "89.0–91.0", Sn: "0.10 max", Al: "0.02 max", Pb: "0.05 max", Ni: "0.30 max", Fe: "0.05 max", Zn: REM, Impurities: "0.10 max" },
      },
      {
        standard: "MIL-B-20292A",
        grade: "C220",
        values: { Cu: "89.0–91.0", Sn: "0.10 max", Al: "0.02 max", Pb: "0.05 max", Ni: "0.30 max", Fe: "0.05 max", Zn: REM, Impurities: "0.10 max" },
      },
    ],
  },
  redBrass: {
    name: "Red Brass 85/15 (C23000)",
    rows: [
      { standard: "ASTM B111 / B43", grade: "C23000", values: { Cu: "84.0–86.0", Pb: "0.05 max", Fe: "0.05 max", Zn: REM } },
    ],
  },
  brass8020: {
    name: "80/20 Brass (C24000)",
    rows: [{ standard: "ASTM B927", grade: "C24000", values: { Cu: "78.5–81.5", Pb: "0.05 max", Fe: "0.05 max", Zn: REM } }],
  },
  brass7030: {
    name: "70/30 Brass (C26000 / CuZn30As)",
    rows: [
      { standard: "ASTM B135", grade: "C26000", values: { Cu: "68.5–71.5", Pb: "0.07 max", Fe: "0.05 max", Zn: REM } },
      { standard: "BS 2871 Part 3", grade: "CZ126", values: { Cu: "69.0–71.0", Pb: "0.07 max", Fe: "0.06 max", As: "0.02–0.06", Zn: REM, Impurities: "0.30 max" } },
      { standard: "JIS H3300", grade: "C2600", values: { Cu: "68.5–71.5", Pb: "0.05 max", Fe: "0.05 max", Zn: REM } },
    ],
  },
  brass6535: {
    name: "65/35 Brass (C27000)",
    rows: [
      { standard: "ASTM B135", grade: "C27000", values: { Cu: "63.0–68.5", Pb: "0.09 max", Fe: "0.07 max", Zn: REM } },
      { standard: "JIS H3300", grade: "C2700", values: { Cu: "63.0–67.0", Pb: "0.05 max", Fe: "0.05 max", Zn: REM } },
    ],
  },
  brass6337: {
    name: "63/37 Brass (C27200 / CuZn37)",
    rows: [
      { standard: "ASTM B135", grade: "C27200", values: { Cu: "62.0–65.0", Pb: "0.07 max", Fe: "0.07 max", Zn: REM } },
      {
        standard: "DIN 17671",
        grade: "CuZn37",
        values: { Cu: "62.0–64.0", Sn: "0.10 max", Al: "0.03 max", Pb: "0.10 max", Ni: "0.30 max", Fe: "0.10 max", Zn: REM, Impurities: "0.10 max" },
      },
    ],
  },
  brass6040: {
    name: "60/40 Brass (C28000 / CuZn40)",
    rows: [{ standard: "ASTM B111", grade: "C28000", values: { Cu: "59.0–63.0", Pb: "0.09 max", Fe: "0.07 max", Zn: REM } }],
  },
  brass955: {
    name: "95/5 Brass (C21000)",
    rows: [{ standard: "ASTM B927", grade: "C21000", values: { Cu: "94.0–96.0", Pb: "0.05 max", Fe: "0.05 max", Zn: REM } }],
  },
  navalBrass: {
    name: "Naval Brass (C46400)",
    rows: [{ standard: "ASTM B21", grade: "C46400", values: { Cu: "59.0–62.0", Sn: "0.50–1.0", Pb: "0.20 max", Fe: "0.10 max", Zn: REM } }],
  },
  admiralty: {
    name: "Admiralty Brass (C44300 / CuZn28Sn1As)",
    rows: [
      { standard: "ASTM B111", grade: "C44300", values: { Cu: "70.0–73.0", Sn: "0.9–1.2", Pb: "0.07 max", Fe: "0.06 max", As: "0.02–0.06", Zn: REM } },
      {
        standard: "EN 12451",
        grade: "CuZn28Sn1As",
        values: { Cu: "70.0–72.5", Sn: "0.9–1.3", Pb: "0.05 max", Ni: "0.10 max", Fe: "0.07 max", Mn: "0.10 max", P: "0.01 max", As: "0.02–0.06", Zn: REM, Impurities: "0.30 max" },
      },
      { standard: "BS 2871 Part 3", grade: "CZ111", values: { Cu: "70.0–73.0", Sn: "1.0–1.5", Pb: "0.07 max", Fe: "0.06 max", As: "0.02–0.06", Zn: REM, Impurities: "0.30 max" } },
      { standard: "JIS H3300", grade: "C4430", values: { Cu: "70.0–73.0", Sn: "0.9–1.2", Pb: "0.05 max", Fe: "0.05 max", As: "0.02–0.06", Zn: REM } },
    ],
  },
  aluminiumBrass: {
    name: "Aluminium Brass (C68700 / CuZn20Al2As)",
    rows: [
      { standard: "ASTM B111", grade: "C68700", values: { Cu: "76.0–79.0", Al: "1.8–2.5", Pb: "0.07 max", Fe: "0.06 max", As: "0.02–0.06", Zn: REM } },
      {
        standard: "EN 12451",
        grade: "CuZn20Al2As",
        values: { Cu: "76.0–79.0", Al: "1.8–2.3", Pb: "0.05 max", Ni: "0.10 max", Fe: "0.07 max", P: "0.01 max", As: "0.02–0.06", Zn: REM, Impurities: "0.30 max" },
      },
      { standard: "BS 2871 Part 3", grade: "CZ110", values: { Cu: "76.0–78.0", Al: "1.8–2.3", Pb: "0.07 max", Fe: "0.06 max", As: "0.02–0.06", Zn: REM, Impurities: "0.30 max" } },
      { standard: "JIS H3300", grade: "C6870", values: { Cu: "76.0–79.0", Al: "1.8–2.5", Pb: "0.05 max", Fe: "0.05 max", As: "0.02–0.06", Zn: REM } },
    ],
  },
  aluminiumBronze: {
    name: "Nickel Aluminium Bronze (C63000 / CA104)",
    rows: [
      {
        standard: "ASTM",
        grade: "C63000",
        values: { Cu: REM, Al: "9.0–11.0", Ni: "4.0–5.5 (incl. Co)", Fe: "2.0–4.0", Mn: "1.5 max", Sn: "0.20 max", Si: "0.25 max", Zn: "0.30 max" },
      },
      {
        standard: "BS 2874",
        grade: "CA104",
        values: { Cu: REM, Al: "8.5–11.0", Ni: "4.0–5.5", Fe: "4.0–5.5", Mn: "0.50 max", Sn: "0.10 max", Pb: "0.05 max", Si: "0.20 max", Zn: "0.40 max", Impurities: "0.20 max" },
      },
    ],
  },
  phosphorBronze: {
    name: "Phosphor Bronze (CuSn5 / CuSn8)",
    rows: [
      {
        standard: "EN 12163",
        grade: "CuSn5 (CW451K)",
        values: { Cu: REM, Sn: "4.5–5.5", P: "0.01–0.40", Pb: "0.02 max", Fe: "0.10 max", Ni: "0.20 max", Zn: "0.20 max", Impurities: "0.20 max" },
      },
      {
        standard: "EN 12163",
        grade: "CuSn8 (CW453K)",
        values: { Cu: REM, Sn: "7.5–8.5", P: "0.01–0.40", Pb: "0.02 max", Fe: "0.10 max", Ni: "0.20 max", Zn: "0.20 max", Impurities: "0.20 max" },
      },
      {
        standard: "BS 2874",
        grade: "PB102",
        values: { Cu: REM, Sn: "4.0–5.5", P: "0.02–0.40", Pb: "0.02 max", Fe: "0.10 max", Ni: "0.30 max", Zn: "0.30 max", Impurities: "0.50 max" },
      },
    ],
  },
} satisfies Record<string, Alloy>;

type AlloyKey = keyof typeof ALLOYS;

/** Which alloys each product is made in, from the grades its own data names. */
const PRODUCT_ALLOYS: Record<string, AlloyKey[]> = {
  // Copper
  "copper-tubes": ["dhp", "dlp"],
  "dhp-copper": ["dhp"],
  "dlp-copper": ["dlp"],
  "etp-copper": ["etp"],
  "copper-rods-sections": ["etp"],
  // Copper nickel
  "copper-nickel-tubes": ["cuni9010", "cuni7030"],
  "copper-nickel-fittings": ["cuni9010", "cuni7030"],
  "copper-nickel-rods": ["cuni9010", "cuni7030"],
  "copper-nickel-sections": ["cuni9010", "cuni7030"],
  "copper-nickel-sheets-plates": ["cuni9010", "cuni7030"],
  "95-5-copper-nickel": ["cuni955"],
  "90-10-copper-nickel": ["cuni9010"],
  "70-30-copper-nickel": ["cuni7030"],
  "90-10-copper-nickel-sheet-fittings": ["cuni9010"],
  "70-30-copper-nickel-sheet-fittings": ["cuni7030"],
  // Brass
  "brass-tubes": ["brass7030", "brass6337"],
  "63-37-brass-tubes": ["brass6337"],
  "70-30-brass-tubes": ["brass7030"],
  "red-brass-tubes": ["redBrass"],
  "admiralty-brass-tubes": ["admiralty"],
  "aluminium-brass-tubes": ["aluminiumBrass"],
  "hollow-brass-tubes": ["brass7030", "brass6337", "admiralty"],
  "brass-rods": ["redBrass", "brass8020", "brass7030", "brass6535", "brass6337", "brass6040", "navalBrass", "brass955"],
  "naval-brass-plates": ["navalBrass"],
  "90-10-brass": ["brass9010"],
  "80-20-brass": ["brass8020"],
  "65-35-brass": ["brass6535"],
  "60-40-brass": ["brass6040"],
  "95-5-brass": ["brass955"],
  // Bronze
  "aluminium-bronze-rods": ["aluminiumBronze"],
  "phosphorus-bronze-rods": ["phosphorBronze"],
  // Medical: EN 13348 and ASTM B819 tube, and the fittings, are Cu-DHP
  "medical-copper-pipes": ["dhp"],
  "astm-b819-type-k": ["dhp"],
  "astm-b819-type-l": ["dhp"],
  "en-13348-medical-copper-tubes": ["dhp"],
  "medical-90-degree-elbow": ["dhp"],
  "medical-45-degree-elbow": ["dhp"],
  "medical-90-degree-street-elbow": ["dhp"],
  "medical-45-degree-street-elbow": ["dhp"],
  "medical-long-radius-elbow": ["dhp"],
  "medical-90-reducing-elbow": ["dhp"],
  "medical-coupling": ["dhp"],
  "medical-slip-coupling": ["dhp"],
  "medical-reducer-coupling": ["dhp"],
  "medical-fitting-reducer": ["dhp"],
  "medical-end-cap": ["dhp"],
};

export interface CompositionTable {
  name: string;
  /** Element columns that have a value in at least one row */
  columns: Element[];
  rows: CompositionRow[];
}

export function compositionFor(slug: string): CompositionTable[] {
  return (PRODUCT_ALLOYS[slug] ?? []).map((key) => {
    const alloy: Alloy = ALLOYS[key];
    return { name: alloy.name, rows: alloy.rows, columns: ELEMENTS.filter((e) => alloy.rows.some((r) => r.values[e])) };
  });
}
