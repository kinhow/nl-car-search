import { z } from "zod";

const SourceRefSchema = z.object({ id: z.string(), title: z.string() });

/** One short sentence of an answer, with the sources that it comes from. */
export const AskPointSchema = z.object({ text: z.string(), sources: z.array(SourceRefSchema) });
export type AskPoint = z.infer<typeof AskPointSchema>;

export const AskResponseSchema = z.object({
  grounded: z.boolean(),
  points: z.array(AskPointSchema),
  /** Demo mode only: the guide sections that match the question best. */
  retrieved: z.array(SourceRefSchema.extend({ score: z.number() })),
  demo: z.boolean().optional(),
});
export type AskResponse = z.infer<typeof AskResponseSchema>;
