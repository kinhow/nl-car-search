import type { AskResponse } from "./schemas";

export interface AskState {
  question: string;
  answer: AskResponse | null;
  loading: boolean;
  error: string | null;
}

export type AskAction =
  | { type: "typed"; question: string }
  | { type: "asked"; question: string }
  | { type: "answered"; answer: AskResponse }
  | { type: "failed"; error: string };

export const INITIAL_ASK: AskState = { question: "", answer: null, loading: false, error: null };

/** The steps of one ask in the Ask dialog. The state resets when the dialog closes. */
export function askReducer(state: AskState, action: AskAction): AskState {
  switch (action.type) {
    case "typed":
      return { ...state, question: action.question };
    case "asked":
      return { ...state, question: action.question, loading: true, error: null };
    case "answered":
      return { ...state, answer: action.answer, loading: false };
    case "failed":
      return { ...state, error: action.error, loading: false };
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
