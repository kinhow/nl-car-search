/** Warnings about the search: cars the marketplace doesn't have, and changes the guardrails made. */
export function SearchNotes({ unsupported, notes }: { unsupported: string[]; notes: string[] }) {
  const all = [...unsupported.map((u) => `This marketplace doesn't have ${u}.`), ...notes];
  return all.map((n) => (
    <p key={n} className="mt-3 max-w-3xl rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
      {n}
    </p>
  ));
}
