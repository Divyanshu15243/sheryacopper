/** Metal colours used to draw each product in its real finish. */
export interface Metal {
  name: string;
  /** Specular highlight → deepest shadow */
  shine: string;
  light: string;
  base: string;
  deep: string;
  dark: string;
}

const METALS = {
  brass: { name: "Brass", shine: "#fff3b0", light: "#f0cf5e", base: "#d4a72c", deep: "#94690f", dark: "#4f3606" },
  paleBrass: { name: "Brass", shine: "#f8f0c4", light: "#dccb84", base: "#b9a354", deep: "#7c6a2c", dark: "#403613" },
  redBrass: { name: "Red Brass", shine: "#ffd9b8", light: "#eba068", base: "#cb7238", deep: "#8a4219", dark: "#4a200a" },
  copper: { name: "Copper", shine: "#ffd8c0", light: "#ea9a70", base: "#c8673a", deep: "#8a3d1c", dark: "#461b0a" },
  cupronickel: { name: "Copper Nickel", shine: "#fbf0ea", light: "#d9c0b4", base: "#b39385", deep: "#775d52", dark: "#3b2c26" },
  siliconBronze: { name: "Silicon Bronze", shine: "#ffe9a8", light: "#dcb352", base: "#b88a2c", deep: "#7a5614", dark: "#402b08" },
  aluminiumBronze: { name: "Aluminium Bronze", shine: "#fff0c0", light: "#e3c27a", base: "#c29a4a", deep: "#846325", dark: "#44310f" },
  phosphorBronze: { name: "Phosphor Bronze", shine: "#ffdcae", light: "#d99c5c", base: "#b0703a", deep: "#73431c", dark: "#3b200b" },
  titanium: { name: "Titanium", shine: "#ffffff", light: "#ced2d4", base: "#9da3a7", deep: "#62686d", dark: "#2c3034" },
  inconel: { name: "Inconel", shine: "#fafcff", light: "#bcc3ca", base: "#87909a", deep: "#525b65", dark: "#242a31" },
  lead: { name: "Lead Clad", shine: "#eef0f3", light: "#a9afb8", base: "#7b828c", deep: "#4c525a", dark: "#23272c" },
  monel: { name: "Monel", shine: "#f7f4ef", light: "#b5b1aa", base: "#84807a", deep: "#524f4a", dark: "#262421" },
} satisfies Record<string, Metal>;

/** First match wins, so the more specific alloys come first. */
const RULES: [RegExp, Metal][] = [
  [/lead-clad/, METALS.lead],
  [/red-brass/, METALS.redBrass],
  [/(admiralty|naval)-brass/, METALS.paleBrass],
  [/silicon-bronze/, METALS.siliconBronze],
  [/aluminium-bronze/, METALS.aluminiumBronze],
  [/phosphor(us)?-bronze/, METALS.phosphorBronze],
  [/brass/, METALS.brass],
  // Brake tubing is supplied with a copper finish
  [/brake-tubing/, METALS.copper],
  [/copper-nickel/, METALS.cupronickel],
  [/titanium/, METALS.titanium],
  [/inconel/, METALS.inconel],
  [/monel/, METALS.monel],
];

export const metalFor = (slug: string): Metal => RULES.find(([re]) => re.test(slug))?.[1] ?? METALS.copper;
