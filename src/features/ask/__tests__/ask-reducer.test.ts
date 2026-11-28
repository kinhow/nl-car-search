import { describe, expect, it } from "vitest";
import { askReducer, INITIAL_ASK } from "@/features/ask/ask-reducer";
import type { AskResponse } from "@/features/ask/schemas";

const answer: AskResponse = { grounded: true, points: [{ text: "RM90 a year.", sources: [] }], retrieved: [] };

describe("askReducer", () => {
  it("keeps the question as the buyer types it", () => {
    expect(askReducer(INITIAL_ASK, { type: "typed", question: "Road tax?" }).question).toBe("Road tax?");
  });
  it("starts an ask: shows the question, sets loading and clears an old error", () => {
    const state = askReducer({ ...INITIAL_ASK, error: "offline" }, { type: "asked", question: "Road tax?" });
    expect(state).toMatchObject({ question: "Road tax?", loading: true, error: null });
  });
  it("shows the answer and stops loading", () => {
    const state = askReducer({ ...INITIAL_ASK, loading: true }, { type: "answered", answer });
    expect(state).toMatchObject({ answer, loading: false });
  });
  it("shows the error, keeps the last answer and stops loading", () => {
    const state = askReducer({ ...INITIAL_ASK, answer, loading: true }, { type: "failed", error: "offline" });
    expect(state).toMatchObject({ answer, error: "offline", loading: false });
  });
});
