"use client";

import { useSearchStore } from "../store";

/** The green expressway sign: the query input and the Search button. */
export function SearchBox() {
  const query = useSearchStore((s) => s.query);
  const loading = useSearchStore((s) => s.loading);
  const setQuery = useSearchStore((s) => s.setQuery);
  const submit = useSearchStore((s) => s.submit);
  return (
    <search>
      <form
        className="sign shadow-[0_2px_0_var(--sign-deep)]"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(query);
        }}
      >
        <div className="sign-inner overflow-hidden">
          <div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
            <label htmlFor="q" className="sr-only">
              Describe the car you want
            </label>
            <input
              id="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="auto Myvi bawah 40k, low mileage, Selangor"
              className="min-w-0 flex-1 bg-transparent px-1 text-xl font-bold text-sign-ink outline-none placeholder:font-semibold placeholder:text-sign-ink/55 focus-visible:outline-none sm:text-2xl"
              maxLength={300}
              autoComplete="off"
              enterKeyHint="search"
            />
            <button
              type="submit"
              className="rounded-lg bg-sign-ink px-6 py-3 text-base font-bold text-sign hover:bg-sign-ink/90"
            >
              Search
            </button>
          </div>
          <div className={loading ? "lane" : "h-1"} aria-hidden="true" />
        </div>
      </form>
    </search>
  );
}
