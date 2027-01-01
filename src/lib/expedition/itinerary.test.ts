import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  EXPEDITION_CHAPTERS,
  EXPEDITION_MAP_BOUNDS,
  EXPEDITION_STOPS,
  getCompletedExpeditionRouteSegments,
  getExpeditionStop,
  getExpeditionTravelerStop,
  getFollowingExpeditionStop,
  getNextExpeditionStop,
  normalizeCompletedExpeditionStops,
  projectExpeditionStop,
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

  it("projects all stops inside the georeferenced map extent", () => {
    const points = EXPEDITION_STOPS.map(projectExpeditionStop);

    expect(points).toHaveLength(24);
    for (const point of points) {
      expect(point.x).toBeGreaterThanOrEqual(0);
      expect(point.x).toBeLessThanOrEqual(EXPEDITION_MAP_BOUNDS.width);
      expect(point.y).toBeGreaterThanOrEqual(0);
      expect(point.y).toBeLessThanOrEqual(EXPEDITION_MAP_BOUNDS.height);
    }

    const sabang = points[0]!;
    expect(sabang.x).toBeCloseTo(48, 0);
    expect(sabang.y).toBeCloseTo(31, 0);
  });

  it("places Jakarta east and south of Palembang and uses it as the next stop", () => {
    const palembang = getExpeditionStop("palembang");
    const jakarta = getExpeditionStop("jakarta");
    expect(palembang).toBeDefined();
    expect(jakarta).toBeDefined();
    expect(getFollowingExpeditionStop(palembang!)?.id).toBe("jakarta");

    const palembangPoint = projectExpeditionStop(palembang!);
    const jakartaPoint = projectExpeditionStop(jakarta!);
    expect(jakartaPoint.x).toBeGreaterThan(palembangPoint.x);
    expect(jakartaPoint.y).toBeGreaterThan(palembangPoint.y);
    expect(jakartaPoint.x).toBeGreaterThan(300);
  });

  it("keeps the explorer at the last completed stop, beginning at Sabang", () => {
    expect(getExpeditionTravelerStop(0).id).toBe("sabang");
    expect(getExpeditionTravelerStop(4).id).toBe("palembang");
    expect(getExpeditionTravelerStop(24).id).toBe("merauke");
  });

  it("draws completed route only through the last completed stop", () => {
    expect(getCompletedExpeditionRouteSegments(0)).toHaveLength(0);
    expect(getCompletedExpeditionRouteSegments(4).map(({ to }) => to.id)).toEqual([
      "banda-aceh",
      "medan",
      "palembang",
    ]);
    expect(getCompletedExpeditionRouteSegments(4).at(-1)?.to.id).toBe(
      "palembang"
    );
    expect(getCompletedExpeditionRouteSegments(24)).toHaveLength(23);
  });

  it("keeps every stop coordinate consistent with its itinerary order", () => {
    expect(
      EXPEDITION_STOPS.every(
        ({ coordinates }) =>
          coordinates.latitude >= EXPEDITION_MAP_BOUNDS.south &&
          coordinates.latitude <= EXPEDITION_MAP_BOUNDS.north &&
          coordinates.longitude >= EXPEDITION_MAP_BOUNDS.west &&
          coordinates.longitude <= EXPEDITION_MAP_BOUNDS.east
      )
    ).toBe(true);

    expect(
      getNextExpeditionStop([
        "sabang",
        "banda-aceh",
        "medan",
        "palembang",
      ])?.id
    ).toBe("jakarta");
  });

  it("keeps the TypeScript itinerary order in sync with the database stop sequence", () => {
    const migration = readFileSync(
      join(
        process.cwd(),
        "supabase/migrations/20261229080234_place_based_expedition.sql"
      ),
      "utf8"
    );
    const insert = migration.match(
      /insert into public\.expedition_stops \(stop_id, sequence_number\) values([\s\S]*?);/
    )?.[1];
    const databaseStops = Array.from(
      insert?.matchAll(/\('([^']+)',\s*(\d+)\)/g) ?? []
    ).map((match) => [match[1], Number(match[2])]);

    expect(databaseStops).toEqual(
      EXPEDITION_STOPS.map((stop) => [stop.id, stop.order])
    );
  });
});
