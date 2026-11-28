/** How well a car matches the preference, in 1 to 5 bars, relative to the cars on the page. The best car gets 5. */
export function matchBars({ score, scores }: { score: number; scores: number[] }) {
  const hi = Math.max(...scores);
  const lo = Math.min(...scores);
  return hi === lo ? 5 : 1 + Math.round(((score - lo) / (hi - lo)) * 4);
}
