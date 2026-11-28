import "server-only";

/** Demo mode: no Claude calls. On when DEMO_MODE=1 or when no API key is set. */
export const isDemo = () => process.env.DEMO_MODE === "1" || !process.env.ANTHROPIC_API_KEY;
