/** The message of anything that was thrown. */
export const errorMessage = (err: unknown) => (err instanceof Error ? err.message : String(err));
