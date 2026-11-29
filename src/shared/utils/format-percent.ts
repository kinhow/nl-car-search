/** A share as a percent with 1 decimal place: 0.9784 → "97.8%", 1 → "100%". */
export const formatPercent = (share: number) => `${Math.round(share * 1000) / 10}%`;
