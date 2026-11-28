import { describe, expect, it } from "vitest";
import { matchBars } from "@/features/search/utils/match-bars";

const scores = [0.2, 0.3, 0.4, 0.5, 0.6];

describe("matchBars", () => {
  it("gives 5 bars to the best car on the page", () => {
    expect(matchBars({ score: 0.6, scores })).toBe(5);
  });
  it("gives 1 bar to the weakest car on the page", () => {
    expect(matchBars({ score: 0.2, scores })).toBe(1);
  });
  it("gives 3 bars to a car in the middle", () => {
    expect(matchBars({ score: 0.4, scores })).toBe(3);
  });
  it("gives 5 bars when all cars have the same score", () => {
    expect(matchBars({ score: 0.5, scores: [0.5, 0.5] })).toBe(5);
  });
});
