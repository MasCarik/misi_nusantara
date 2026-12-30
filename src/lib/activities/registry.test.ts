import { describe, expect, it } from "vitest";
import {
  ACTIVITY_REGISTRY,
  GAME_MODE_ACTIVITY_ADAPTERS,
  getAvailableActivityTypes,
  getGameModeActivityAdapter,
} from "./registry";

describe("registry aktivitas dan adapter mode lama", () => {
  it("memetakan semua mode permainan aktif ke evaluator server yang sama", () => {
    expect(Object.keys(GAME_MODE_ACTIVITY_ADAPTERS).sort()).toEqual([
      "academy_exam",
      "duel_arena",
      "quick_mission",
      "random_practice",
    ]);
    for (const adapter of Object.values(GAME_MODE_ACTIVITY_ADAPTERS)) {
      expect(adapter.activityId).toBe("question_session");
      expect(adapter.scoring).toBe("existing_server_game_engine");
    }
  });

  it("tidak menandai aktivitas yang belum dibangun sebagai tersedia", () => {
    expect(getAvailableActivityTypes()).toEqual(["question_session"]);
    expect(ACTIVITY_REGISTRY.simulation.availability).toBe("planned");
    expect(ACTIVITY_REGISTRY.creative_project.evidenceSource).toBe("none");
  });

  it("menolak mode yang tidak terdaftar saat runtime", () => {
    expect(getGameModeActivityAdapter("new_unreviewed_mode")).toBeNull();
    expect(getGameModeActivityAdapter(null)).toBeNull();
  });
});
