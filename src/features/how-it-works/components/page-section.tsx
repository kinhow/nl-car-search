import type { ReactNode } from "react";

/** One numbered part of the page, with a kerb-yellow number like a road-sign tab. */
export function PageSection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mt-16 scroll-mt-8">
      <h2 id={id} className="flex items-baseline gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
        <span className="rounded-md bg-kerb px-2 py-0.5 font-mono text-base text-kerb-ink">{number}</span>
        {title}
      </h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed [&>p]:max-w-2xl">{children}</div>
    </section>
  );
}
