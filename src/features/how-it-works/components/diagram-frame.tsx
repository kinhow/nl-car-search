import type { ReactNode } from "react";

/** A diagram with a caption. A narrow screen scrolls the diagram sideways, not the page. */
export function DiagramFrame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="mt-6">
      <div className="overflow-x-auto rounded-xl border border-border bg-background p-4">{children}</div>
      <figcaption className="mt-2 text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}
