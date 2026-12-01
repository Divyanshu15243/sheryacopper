/** Shared by the two calculators that use the pressure formula. */
export default function PressureNotes() {
  return (
    <>
      <p>
        <strong className="font-semibold text-ink">For guidance only.</strong> Ratings are for the plain tube. Joints and
        fittings can have a lower limit. Use the soft (S) values for brazed or welded joints, because the heat softens the
        tube. Have a qualified engineer check the final design against the standard that applies to your project.
      </p>
      <p className="mt-2">
        Formula: P = 2St ÷ (D − 0.8t), where S is the allowable stress, t the minimum wall and D the maximum outside
        diameter. Copper stress values are from the{" "}
        <a
          href="https://copper.org/applications/plumbing/overview/cu_alloy_tube_pipe.php"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-copper-dark underline underline-offset-2"
        >
          Copper Development Association
        </a>
        , which lists annealed (soft, S) and hard-drawn (H) tube only, so half hard (HH) and quarter hard (QH) use the soft values.
        Don't use these copper values for other metals.
      </p>
    </>
  );
}
