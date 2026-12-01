/** A typed number, or 0 if it is empty, invalid or not above zero. */
export function positive(value: string) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Four significant figures for small numbers, whole numbers with separators for large ones. */
export function formatNumber(n: number) {
  if (!Number.isFinite(n)) return "–";
  return n >= 1000
    ? Math.round(n).toLocaleString("en-IN")
    : n.toLocaleString("en-IN", { maximumSignificantDigits: 4 });
}

/** Rounded down, so a pressure rating is never overstated. */
export const floorTo = (n: number, decimals: number) => (Math.floor(n * 10 ** decimals + 1e-9) / 10 ** decimals).toFixed(decimals);

/** Rounded up, so a required wall is never understated. */
export const ceilTo = (n: number, decimals: number) => (Math.ceil(n * 10 ** decimals - 1e-9) / 10 ** decimals).toFixed(decimals);
