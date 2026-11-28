"use client";

import type { ReactNode } from "react";
import { AskDialog } from "@/features/ask/components/ask-dialog";
import { useSearchStore } from "../store";
import { ExampleQueries } from "./example-queries";
import { SearchBox } from "./search-box";
import { SearchError } from "./search-error";
import { SearchResults } from "./search-results";
import { SearchStatus } from "./search-status";
import { SkeletonResults } from "./skeleton-results";

/** The search page. `intro` shows before the first search. */
export function SearchApp({ intro }: { intro: ReactNode }) {
  const hasResult = useSearchStore((s) => s.result !== null);
  const loading = useSearchStore((s) => s.loading);
  const asking = useSearchStore((s) => s.asking);
  return (
    <div>
      <SearchBox />
      <ExampleQueries />
      <SearchStatus />
      <SearchError />
      {!hasResult && !loading && intro}
      {!hasResult && loading && <SkeletonResults />}
      <SearchResults />
      {/* The key resets the dialog's state for each listing. */}
      {asking && <AskDialog key={asking.id} listing={asking} />}
    </div>
  );
}
