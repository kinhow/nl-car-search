export interface KeyFigure {
  value: string;
  label: string;
}

/** The headline numbers of the last eval run, on a road-sign panel. */
export function KeyFigures({ figures, note }: { figures: KeyFigure[]; note: string }) {
  return (
    <div className="sign mt-8">
      <div className="sign-inner p-5">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
          {figures.map((f) => (
            // The label comes first for a screen reader, and under the number on screen.
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm leading-snug text-sign-ink/80">{f.label}</dt>
              <dd className="text-3xl font-extrabold">{f.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 border-t border-sign-ink/20 pt-3 font-mono text-xs text-sign-ink/75">{note}</p>
      </div>
    </div>
  );
}
