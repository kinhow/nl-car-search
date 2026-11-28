"use client";

import { useReducer } from "react";
import type { ListingCard } from "@/features/listings/schemas";
import { useSearchStore } from "@/features/search/store";
import { errorMessage } from "@/shared/utils/error-message";
import { formatKm } from "@/shared/utils/format-km";
import { formatRinggit } from "@/shared/utils/format-ringgit";
import { readApi } from "@/shared/utils/read-api";
import { askReducer, INITIAL_ASK } from "../ask-reducer";
import { AskResponseSchema } from "../schemas";
import { AnswerCard } from "./answer-card";

const SUGGESTED = [
  "How much is the road tax?",
  "Can I use this for e-hailing?",
  "Is the mileage normal for its age?",
  "Has it been in a flood?",
];

/** Ask about one listing. A native <dialog>: the browser gives the focus trap, Escape and the backdrop.
 *  The browser puts the focus on the first button, Close. */
export function AskDialog({ listing }: { listing: ListingCard }) {
  const closeAsk = useSearchStore((s) => s.closeAsk);
  const [state, dispatch] = useReducer(askReducer, INITIAL_ASK);

  async function ask(question: string) {
    if (!question.trim()) return;
    dispatch({ type: "asked", question });
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ listingId: listing.id, question }),
      });
      const out = await readApi({ res, schema: AskResponseSchema });
      dispatch(out.ok ? { type: "answered", answer: out.data } : { type: "failed", error: out.error });
    } catch (e) {
      dispatch({
        type: "failed",
        error: `The question did not reach the server (${errorMessage(e)}). Check your connection and try again.`,
      });
    }
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the click is on the backdrop only. On a keyboard, Escape closes a modal dialog.
    <dialog
      // Open as a modal when the element mounts. The browser then moves the focus into the dialog.
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onClose={closeAsk}
      // A click outside the dialog closes it. Browsers without "closedby" use the click handler.
      closedby="any"
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      aria-label={`Ask about ${listing.title}`}
      className="m-0 mt-auto max-h-[90vh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-surface p-0 text-foreground backdrop:bg-black/50 sm:m-auto sm:max-w-lg sm:rounded-2xl"
    >
      {/* The padding is on this inner box, so a click on it is not a click outside the dialog. */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">{listing.title}</h2>
            <p className="text-sm text-muted">
              {formatRinggit(listing.price)}, {formatKm(listing.mileage)}, {listing.area}
            </p>
          </div>
          {/* A form with method="dialog" closes the dialog without script. */}
          <form method="dialog">
            <button
              type="submit"
              aria-label="Close"
              className="rounded px-2 text-2xl leading-none text-muted hover:text-foreground"
            >
              ×
            </button>
          </form>
        </div>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void ask(state.question);
          }}
        >
          <input
            value={state.question}
            onChange={(e) => dispatch({ type: "typed", question: e.target.value })}
            placeholder="Ask anything about this car"
            aria-label="Your question"
            maxLength={300}
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2"
          />
          <button
            type="submit"
            disabled={state.loading}
            className="rounded-lg bg-sign px-4 py-2 font-bold text-sign-ink disabled:opacity-60"
          >
            {state.loading ? "Asking" : "Ask"}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap gap-2">
          {SUGGESTED.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void ask(s)}
              className="rounded-md border border-border px-3 py-1 text-xs text-muted hover:border-kerb hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
        {state.error && (
          <p role="alert" className="mt-4 text-sm text-warn">
            {state.error}
          </p>
        )}
        {state.loading && !state.answer && (
          <div className="mt-5 space-y-2" aria-hidden="true">
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-5/6" />
            <div className="skeleton h-3 w-2/3" />
          </div>
        )}
        {state.answer && <AnswerCard answer={state.answer} stale={state.loading} />}
      </div>
    </dialog>
  );
}
