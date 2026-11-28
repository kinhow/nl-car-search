/** A price in Malaysian ringgit: 38900 → "RM38,900". */
export const formatRinggit = (n: number) => `RM${n.toLocaleString("en-MY")}`;
