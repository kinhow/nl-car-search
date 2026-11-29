import type { ReactNode } from "react";

/** The technical detail under a plain explanation. Closed at first, so a non-engineer can skip it. */
export function ForEngineers({ children }: { children: ReactNode }) {
  return (
    <details className="group mt-3 rounded-lg border border-border bg-surface">
      <summary className="cursor-pointer select-none px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-muted marker:text-kerb hover:text-foreground">
        For engineers
      </summary>
      <div className="space-y-2 border-t border-border px-4 py-3 text-sm leading-relaxed text-muted [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-foreground [&_strong]:text-foreground">
        {children}
      </div>
    </details>
  );
}
