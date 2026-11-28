import { describe, expect, it } from "vitest";
import { DECLINE, groundAnswer } from "@/features/ask/server/ground-answer";

const sources = [
  { id: "listing", title: "2020 Honda City 1.5" },
  { id: "guide:road-tax-petrol", title: "Road tax for petrol and diesel cars" },
];

describe("groundAnswer", () => {
  it("keeps each point with its sources, by title", () => {
    const out = groundAnswer({
      model: {
        grounded: true,
        points: [{ text: "Road tax is RM90 a year.", sources: ["listing", "guide:road-tax-petrol"] }],
      },
      sources,
    });
    expect(out).toEqual({
      grounded: true,
      points: [{ text: "Road tax is RM90 a year.", sources: sources }],
    });
  });

  it("drops a point that cites no source that was sent", () => {
    const out = groundAnswer({
      model: {
        grounded: true,
        points: [
          { text: "Road tax is RM90 a year.", sources: ["guide:road-tax-petrol"] },
          { text: "It has a 5-year warranty.", sources: ["guide:made-up"] },
          { text: "It is a great car.", sources: [] },
        ],
      },
      sources,
    });
    expect(out.points.map((p) => p.text)).toEqual(["Road tax is RM90 a year."]);
  });

  it("declines with the fixed text when no grounded point is left", () => {
    const out = groundAnswer({
      model: { grounded: true, points: [{ text: "It has a 5-year warranty.", sources: [] }] },
      sources,
    });
    expect(out).toEqual({ grounded: false, points: [{ text: DECLINE, sources: [] }] });
  });

  it("keeps the model's own decline as it is, without sources", () => {
    const out = groundAnswer({
      model: { grounded: false, points: [{ text: "Tak dapat pastikan. Tanya penjual.", sources: ["listing"] }] },
      sources,
    });
    expect(out).toEqual({ grounded: false, points: [{ text: "Tak dapat pastikan. Tanya penjual.", sources: [] }] });
  });

  it("keeps at most 4 points and skips empty ones", () => {
    const point = (text: string) => ({ text, sources: ["listing"] });
    const out = groundAnswer({
      model: { grounded: true, points: [point(" "), point("1"), point("2"), point("3"), point("4"), point("5")] },
      sources,
    });
    expect(out.points.map((p) => p.text)).toEqual(["1", "2", "3", "4"]);
  });

  it("lists a source once, even when the model repeats it", () => {
    const out = groundAnswer({
      model: { grounded: true, points: [{ text: "RM90.", sources: ["listing", "listing"] }] },
      sources,
    });
    expect(out.points[0].sources).toEqual([sources[0]]);
  });
});
