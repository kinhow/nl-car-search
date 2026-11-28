import type { z } from "zod";
import { ApiErrorSchema } from "@/shared/api-error";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Reads an API response. The body is outside data, so it is parsed before the page uses it. */
export async function readApi<T>({ res, schema }: { res: Response; schema: z.ZodType<T> }): Promise<ApiResult<T>> {
  // A gateway error page (a timeout, for example) is not JSON, so the body can be null.
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const err = ApiErrorSchema.safeParse(body);
    return {
      ok: false,
      error: err.success ? err.data.error : `The server returned an error (${res.status}). Try again.`,
    };
  }
  const parsed = schema.safeParse(body);
  return parsed.success
    ? { ok: true, data: parsed.data }
    : { ok: false, error: "The server sent an answer that the page cannot read. Reload the page and try again." };
}
