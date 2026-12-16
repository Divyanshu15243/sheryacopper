/**
 * Spec-sheet rows added to products that have no technical data of their own.
 *
 * Standard and grade designations are public names from each standard. The size ranges (outside
 * diameter, wall and rod diameter) were taken from a manufacturer's published product pages
 * (multimetals.in, read December 2026) and describe that manufacturer's range, not Shreya
 * Coppers' own. Confirm or replace every size before the site goes live.
 *
 * Rows are only added where the product has no row with the same label, so a product's own data
 * always wins. "Outer Diameter", "Wall Thickness" and "Diameter" also set the size graph.
 */
type Row = { label: string; value: string };

const row = (label: string, value: string): Row => ({ label, value });

const tubeSize = (od: string, wall: string) => [row("Outer Diameter", od), row("Wall Thickness", wall)];
const rodSize = (diameter: string) => row("Rod Diameter", diameter);
const billet = row("Billets", "120mm to 290mm diameter, cast and machined");

export const SPEC_SHEETS: Record<string, Row[]> = {
  /* ---------- Copper grades ---------- */
  "etp-copper": [
    row("ASTM", "C11000"),
    row("BS", "C101"),
    row("IS", "Cu-ETP"),
    row("Tube Outer Diameter", "4.76mm to 170mm"),
    row("Tube Wall Thickness", "0.5mm to 12mm"),
    rodSize("10mm to 120mm"),
  ],
  "frtp-copper": [
    row("IS", "Cu-FRTP-1, Cu-FRTP-2"),
    row("BS", "C102"),
    row("Tube Outer Diameter", "4.76mm to 170mm"),
    row("Tube Wall Thickness", "0.5mm to 12mm"),
    row("Diameter", "10mm to 120mm"),
  ],
  "dhp-copper": [
    row("ASTM / ASME", "C12200"),
    row("EN", "Cu-DHP (CW024A)"),
    row("BS", "C106"),
    row("IS", "Cu-DHP"),
    row("JIS", "C12200"),
    row("DIN", "SF-Cu F25"),
    row("Defence", "DEF STAN Cu-DHP, NES Cu-DHP, JSS Grade 1, MIL C12200"),
    ...tubeSize("4.76mm to 170mm", "0.5mm to 12mm"),
    billet,
  ],
  "dlp-copper": [
    row("ASME", "C12000"),
    row("JIS", "C1201T"),
    row("IS", "Cu-DLP"),
    ...tubeSize("4.76mm to 170mm", "0.5mm to 12mm"),
  ],
  "copper-rods-sections": [
    row("Grades", "ETP (C11000 / C101), FRTP (C102), DPA (C14200 / C107), Tellurium copper (C14500 / C109)"),
    rodSize("10mm to 120mm"),
  ],

  /* ---------- Copper nickel ---------- */
  "95-5-copper-nickel": [
    row("ASTM", "C70400"),
    row("GOST", "CuNi 95/5"),
    ...tubeSize("4.76mm to 220mm", "0.5mm to 8mm"),
    billet,
  ],
  "90-10-copper-nickel": [
    row("ASTM / ASME", "C70600, C70620"),
    row("EN", "CuNi10Fe1Mn"),
    row("BS", "CN102"),
    row("IS", "CuNi10Fe1"),
    row("JIS", "C7060T, C7060TS"),
    row("DIN", "CuNi10Fe1.6Mn"),
    row("EEMUA", "7060X (EEMUA 234)"),
    row("Defence", "DEF STAN CN102, NES CN102, MIL C70600"),
    ...tubeSize("4.76mm to 220mm", "0.5mm to 8mm"),
    rodSize("10mm to 120mm"),
    billet,
  ],
  "70-30-copper-nickel": [
    row("ASTM / ASME", "C71500, C71520"),
    row("EN", "CuNi30Mn1Fe (CW354H)"),
    row("BS", "CN107"),
    row("IS", "CuNi30Mn1Fe"),
    row("GOST", "CuNi30Fe1Mn"),
    row("Defence", "DEF STAN 70/30, NES 70/30, MIL C71500"),
    ...tubeSize("6.35mm to 73mm", "0.7mm to 8mm"),
    rodSize("10mm to 100mm"),
    billet,
  ],
  "copper-nickel-rods": [row("Grades", "90/10 (C70600), 70/30 (C71500)"), row("Diameter", "10mm to 120mm (70/30: up to 100mm)")],

  /* ---------- Brass grades ---------- */
  "90-10-brass": [
    row("ASTM", "C22000"),
    row("EN", "CuZn10 (CW501L)"),
    row("Defence", "JSS Gilding Metal Gr-II, MIL CuZn10"),
    ...tubeSize("10mm to 175mm", "0.8mm to 12mm"),
  ],
  "80-20-brass": [
    row("ASTM", "C24000"),
    row("EN", "CuZn20 (CW503L)"),
    row("IS", "CuZn20"),
    ...tubeSize("10mm to 175mm", "0.8mm to 12mm"),
    rodSize("10mm to 120mm"),
  ],
  "65-35-brass": [
    row("ASTM", "C27000"),
    row("JIS", "C2700"),
    ...tubeSize("10mm to 170mm", "0.8mm to 12mm"),
    rodSize("10mm to 120mm"),
  ],
  "60-40-brass": [
    row("ASTM", "C28000, C28500"),
    row("ASME", "C28000"),
    row("EN", "CuZn40 (CW509L)"),
    row("IS", "60/40 Brass"),
    row("Tube Outer Diameter", "10mm to 170mm"),
    row("Tube Wall Thickness", "1mm to 12mm"),
    row("Diameter", "10mm to 120mm"),
  ],
  "95-5-brass": [
    row("ASTM", "C21000"),
    row("EN", "CuZn5 (CW500L)"),
    ...tubeSize("10mm to 175mm", "0.8mm to 12mm"),
    rodSize("10mm to 120mm"),
  ],

  /* ---------- Brass tubes, rods and hollows ---------- */
  "63-37-brass-tubes": [
    row("ASTM", "C27200"),
    row("EN", "CuZn37 (CW508L)"),
    row("BS", "CZ108"),
    row("IS", "CuZn37"),
    ...tubeSize("10mm to 120mm", "0.8mm to 5mm"),
  ],
  "70-30-brass-tubes": [
    row("ASTM", "C26000"),
    row("EN", "CuZn30As (CW707R)"),
    row("BS", "CZ126"),
    row("IS", "CuZn30As"),
    row("Defence", "JSS 70/30 Brass"),
    ...tubeSize("10mm to 120mm", "0.8mm to 5mm"),
  ],
  "red-brass-tubes": [row("ASTM", "C23000"), row("EN", "CuZn15 (CW502L)"), ...tubeSize("10mm to 175mm", "0.8mm to 12mm")],
  "admiralty-brass-tubes": [
    row("ASTM / ASME", "C44300"),
    row("EN", "CuZn28Sn1As (CW706R)"),
    row("BS", "CZ111"),
    row("IS", "CuZn28Sn1As"),
    row("DIN", "CuZn28Sn1"),
    ...tubeSize("8mm to 80mm", "0.8mm to 5mm"),
  ],
  "aluminium-brass-tubes": [
    row("ASTM / ASME", "C68700"),
    row("EN", "CuZn20Al2As (CW702R)"),
    row("BS", "CZ110"),
    row("IS", "CuZn20Al2As"),
    row("DIN", "CuZn20Al2"),
    row("JIS", "C6870, C6872"),
    row("NF", "CuZn22Al2"),
    ...tubeSize("8mm to 80mm", "0.8mm to 5mm"),
  ],
  "naval-brass-plates": [row("ASTM", "C46400"), row("EN", "CuZn39Sn1 (CW719R)"), row("BS", "CZ112")],
  "hollow-brass-tubes": [
    row("Grades", "70/30 (C26000), 63/37 (C27200), Admiralty (C44300)"),
    ...tubeSize("30mm to 170mm", "4mm to 12mm"),
  ],
  "brass-rods": [
    row(
      "Grades",
      "85/15 (C23000), 80/20 (C24000), 70/30 (C26000), 65/35 (C27000), 63/37 (C27200), 60/40 (C28000), Naval (C46400), 95/5 (C21000)",
    ),
    row("Diameter", "10mm to 120mm"),
  ],

  /* ---------- Speciality tubes ---------- */
  "finned-tubes": [row("Standard", "ASTM B359")],
  "copper-u-bend-tubes": [row("Standard", "ASTM B395")],
  "copper-nickel-u-bend-tubes": [row("Standard", "ASTM B395")],

  /* ---------- Bronze rods ---------- */
  "aluminium-bronze-rods": [
    row("AMS", "C62300"),
    row("EN", "CW307G"),
    row("BS", "CA103, CA104"),
    row("IS", "CuAl10Fe5Ni5"),
    row("Diameter", "16mm to 120mm (extruded and drawn up to 80mm)"),
    row("Cast and Machined", "120mm to 290mm diameter"),
  ],
  "phosphorus-bronze-rods": [
    row("ASTM", "C51000, C52100"),
    row("EN", "CuSn5 (CW451K), CuSn8 (CW453K)"),
    row("BS", "PB102, PB104"),
    row("IS", "CuSn5, CuSn8"),
    row("Diameter", "20mm to 100mm"),
  ],
};
