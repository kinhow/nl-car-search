"use client";

import type { ListingCard } from "@/features/listings/schemas";
import { capitalize } from "@/shared/utils/capitalize";
import { formatKm } from "@/shared/utils/format-km";
import { formatRinggit } from "@/shared/utils/format-ringgit";
import { useSearchStore } from "../store";

const BARS = [1, 2, 3, 4, 5];

/** One listing. `match` is 1 to 5 bars when a preference ranks the results, else null. */
export function ResultCard({ listing: l, match }: { listing: ListingCard; match: number | null }) {
  const openAsk = useSearchStore((s) => s.openAsk);
  return (
    <li className="flex flex-col rounded-xl border border-border bg-surface p-5">
      <h2 className="text-lg font-bold leading-snug">{l.title}</h2>
      <p className="mt-2 flex flex-wrap items-baseline gap-x-4">
        <span className="text-2xl font-extrabold">{formatRinggit(l.price)}</span>
        <span className="text-sm text-muted">{formatKm(l.mileage)}</span>
      </p>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
        <dt className="text-muted">Gearbox</dt>
        <dd>{l.transmission === "auto" ? "Automatic" : "Manual"}</dd>
        <dt className="text-muted">Fuel</dt>
        <dd>
          {l.fuel === "ev" ? "Electric" : capitalize(l.fuel)}, {l.seats} seats
        </dd>
        <dt className="text-muted">Location</dt>
        <dd>
          {l.area}, {l.state}
        </dd>
      </dl>
      {match != null && (
        <div className="mt-3 flex items-center gap-2 text-xs text-muted">
          <span className="flex gap-0.5" aria-hidden="true">
            {BARS.map((i) => (
              <span key={i} className={`h-2 w-5 rounded-sm ${i <= match ? "bg-kerb" : "bg-skeleton"}`} />
            ))}
          </span>
          <span>Match {match} of 5</span>
        </div>
      )}
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed">{l.description}</p>
      <button
        type="button"
        onClick={() => openAsk(l)}
        className="mt-4 self-start rounded-md py-1 text-sm font-bold text-accent hover:underline"
      >
        Ask about this car
      </button>
    </li>
  );
}
