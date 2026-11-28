const CHIP_WIDTHS = [96, 128, 80];
const CARDS = ["a", "b", "c", "d", "e", "f"];

/** Grey shapes in place of the chips and cards while the first search runs. */
export function SkeletonResults() {
  return (
    <div className="mt-8" aria-hidden="true">
      <div className="flex gap-2">
        {CHIP_WIDTHS.map((w) => (
          <div key={w} className="skeleton h-8" style={{ width: w }} />
        ))}
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map((id) => (
          <li key={id} className="rounded-xl border border-border bg-surface p-5">
            <div className="skeleton h-5 w-3/4" />
            <div className="skeleton mt-3 h-7 w-1/2" />
            <div className="skeleton mt-4 h-3 w-2/3" />
            <div className="skeleton mt-2 h-3 w-1/2" />
            <div className="skeleton mt-5 h-12 w-full" />
          </li>
        ))}
      </ul>
    </div>
  );
}
