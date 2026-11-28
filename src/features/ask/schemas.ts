import { z } from "zod";

export const AskResponseSchema = z.object({
  grounded: z.boolean(),
  answer: z.string(),
  citations: z.array(z.object({ id: z.string(), title: z.string() })),
  retrieved: z.array(z.object({ id: z.string(), title: z.string(), score: z.number() })),
  demo: z.boolean().optional(),
});
export type AskResponse = z.infer<typeof AskResponseSchema>;
