/** A time: "96 ms" under 1 second, else "1.97 s". */
export const formatDuration = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`);
