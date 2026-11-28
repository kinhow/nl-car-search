import "server-only";
import { z } from "zod";
import type { AskPoint } from "../schemas";

/** What Claude returns. Each point names the ids of the sources that it comes from. */
export const ModelAnswerSchema = z.object({
  grounded: z.boolean(),
  points: z.array(z.object({ text: z.string(), sources: z.array(z.string()) })),
});
export type ModelAnswer = z.infer<typeof ModelAnswerSchema>;

export const DECLINE = "The listing and the buyer's guide don't answer this. Ask the seller.";
const MAX_POINTS = 4;

/**
 * The rules between Claude and the buyer (see "Grounded answer" in GLOSSARY.md):
 * - A grounded answer keeps only the points that cite a source that was sent.
 *   If no point is left, the buyer gets the fixed decline.
 * - A decline makes no claim, so its points show as they are, without sources.
 */
export function groundAnswer({ model, sources }: { model: ModelAnswer; sources: { id: string; title: string }[] }): {
  grounded: boolean;
  points: AskPoint[];
} {
  const byId = new Map(sources.map((s) => [s.id, s]));
  const written = model.points.map((p) => ({ ...p, text: p.text.trim() })).filter((p) => p.text);

  if (!model.grounded) {
    const points = written.slice(0, MAX_POINTS).map((p) => ({ text: p.text, sources: [] }));
    return { grounded: false, points: points.length ? points : [{ text: DECLINE, sources: [] }] };
  }

  const points = written
    .map((p) => ({
      text: p.text,
      sources: [...new Set(p.sources)].flatMap((id) => {
        const source = byId.get(id);
        return source ? [{ id: source.id, title: source.title }] : [];
      }),
    }))
    .filter((p) => p.sources.length > 0)
    .slice(0, MAX_POINTS);
  return points.length ? { grounded: true, points } : { grounded: false, points: [{ text: DECLINE, sources: [] }] };
}
