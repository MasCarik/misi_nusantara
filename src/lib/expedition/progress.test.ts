import { describe, expect, it } from "vitest";
import { parseCompletionSignal } from "@/lib/expedition/progress";

describe("expedition completion signals", () => {
  it("accepts a known stop and rejects unknown or legacy-shaped signals", () => {
    expect(
      parseCompletionSignal(
        JSON.stringify({
          id: "session-1",
          sessionId: "session-1",
          expeditionStopId: "sabang",
        })
      )?.expeditionStopId
    ).toBe("sabang");

    expect(
      parseCompletionSignal(
        JSON.stringify({
          id: "forged",
          sessionId: null,
          expeditionStopId: "not-a-stop",
        })
      )
    ).toBeNull();
    expect(
      parseCompletionSignal(
        JSON.stringify({ id: "legacy", sessionId: null })
      )
    ).toBeNull();
  });
});
