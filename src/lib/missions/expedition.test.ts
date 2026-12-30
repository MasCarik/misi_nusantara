import { describe, expect, it } from "vitest";
import { EXPEDITION_STOPS } from "@/lib/expedition/itinerary";
import { createExpeditionMission } from "./expedition";
import { validateMissionDefinition } from "./definition";

describe("misi ekspedisi pilot", () => {
  it("menghasilkan definisi valid untuk seluruh pos dan kelas 4–9", () => {
    for (const stop of EXPEDITION_STOPS) {
      for (let grade = 4; grade <= 9; grade += 1) {
        const mission = createExpeditionMission(stop, grade);
        expect(validateMissionDefinition(mission), `${stop.id}, kelas ${grade}`).toEqual([]);
        expect(mission.pathway).toBe(grade <= 6 ? "sd_mi" : "smp_mts");
        expect(mission.subjectId).toBe(grade <= 6 ? "ipas" : "ips");
        expect(mission.assessmentCriteria[0]?.minimumEvidence).toBe(5);
        expect(mission.completion.requiredActivityIds).toEqual([
          `question-session-${stop.id}`,
        ]);
      }
    }
  });

  it("menautkan prasyarat ke pos sebelumnya tanpa mengunci pos pertama", () => {
    const first = createExpeditionMission(EXPEDITION_STOPS[0]!, 5);
    const second = createExpeditionMission(EXPEDITION_STOPS[1]!, 5);
    const last = createExpeditionMission(EXPEDITION_STOPS.at(-1)!, 9);

    expect(first.prerequisiteMissionIds).toEqual([]);
    expect(second.prerequisiteMissionIds).toEqual([`expedition-${EXPEDITION_STOPS[0]!.id}`]);
    expect(last.prerequisiteMissionIds).toEqual([
      `expedition-${EXPEDITION_STOPS.at(-2)!.id}`,
    ]);
  });
});
