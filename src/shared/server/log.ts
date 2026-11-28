import "server-only";

// Structured logs: one JSON line for each event, so the function logs can be
// searched by event name and by request id.
type Level = "info" | "error";

export function log({
  level = "info",
  event,
  requestId,
  ...fields
}: { level?: Level; event: string; requestId: string } & Record<string, unknown>) {
  const line = JSON.stringify({ level, event, requestId, time: new Date().toISOString(), ...fields });
  if (level === "error") console.error(line);
  else console.log(line);
}

/** An error as plain fields, because JSON.stringify drops the message and stack of an Error. */
export const errorFields = (err: unknown) =>
  err instanceof Error ? { error: err.message, stack: err.stack } : { error: String(err) };

/** The Vercel request id when there is one, so a log line matches the request in the dashboard. */
export const requestIdOf = (req: Request) => req.headers.get("x-vercel-id") ?? crypto.randomUUID();
