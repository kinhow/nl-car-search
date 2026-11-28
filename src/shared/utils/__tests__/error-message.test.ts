import { describe, expect, it } from "vitest";
import { errorMessage } from "@/shared/utils/error-message";

describe("errorMessage", () => {
  it("gives the message of an Error", () => {
    expect(errorMessage(new Error("timed out"))).toBe("timed out");
  });
  it("gives the text of a value that is not an Error", () => {
    expect(errorMessage("offline")).toBe("offline");
  });
});
