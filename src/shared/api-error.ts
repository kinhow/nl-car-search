import { z } from "zod";

/** The body of every 4xx and 5xx response from the API routes. */
export const ApiErrorSchema = z.object({ error: z.string() });
