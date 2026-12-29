import { describe, expect, it } from "vitest";
import {
  EXPEDITION_CHAPTERS,
  EXPEDITION_STOPS,
  getNextExpeditionStop,
  normalizeCompletedExpeditionStops,
} from "@/lib/expedition/itinerary";

describe("expedition itinerary", () => {
  it("defines 24 unique stops across six chapters in stable order", () => {
    expect(EXPEDITION_CHAPTERS).toHaveLength(6);
    expect(EXPEDITION_STOPS).toHaveLength(24);
    expect(new Set(EXPEDITION_STOPS.map((stop) => stop.id)).size).toBe(24);
    expect(EXPEDITION_STOPS.map((stop) => stop.order)).toEqual(
      Array.from({ length: 24 }, (_, index) => index + 1)
    );
    expect(EXPEDITION_STOPS[0]?.name).toBe("Sabang");
    expect(EXPEDITION_STOPS[23]?.name).toBe("Merauke");
  });

  it("keeps progress contiguous and returns the first uncompleted stop", () => {
    expect(normalizeCompletedExpeditionStops(["sabang", "medan"])).toEqual([
      "sabang",
    ]);
    expect(getNextExpeditionStop(["sabang"])?.id).toBe("banda-aceh");
    expect(getNextExpeditionStop(EXPEDITION_STOPS.map((stop) => stop.id))).toBe(
      undefined
    );
  });
});
