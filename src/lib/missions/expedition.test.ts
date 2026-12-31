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
        expect(mission.stages.find((stage) => stage.id === "discover")?.purpose)
          .toBeTruthy();
        expect(mission.stages.find((stage) => stage.id === "reflect")?.purpose)
          .toBeTruthy();
      }
    }
  });

  it("memberi arahan yang sesuai dengan informasi yang benar-benar ada di layar", () => {
    const stop = EXPEDITION_STOPS[0]!;
    const missions = Array.from({ length: 6 }, (_, index) =>
      createExpeditionMission(stop, index + 4)
    );
    const discoveryPrompts = missions.map(
      (mission) => mission.stages.find((stage) => stage.id === "discover")!.purpose
    );
    const reflectionPrompts = missions.map(
      (mission) => mission.stages.find((stage) => stage.id === "reflect")!.purpose
    );

    expect(discoveryPrompts).toEqual([
      "Baca pertanyaan dan cari fakta yang diminta.",
      "Perhatikan kata kunci yang membantu menemukan jawaban.",
      "Hubungkan fakta tentang tempat dengan informasi lain di pertanyaan.",
      "Gunakan informasi yang tertulis di pertanyaan untuk memilih jawaban.",
      "Cocokkan kata kunci pertanyaan dengan setiap pilihan jawaban.",
      "Pilih jawaban yang paling sesuai dengan informasi dalam pertanyaan.",
    ]);
    expect(new Set(reflectionPrompts).size).toBe(6);
    for (const purpose of [...discoveryPrompts, ...reflectionPrompts]) {
      expect(purpose.toLowerCase()).not.toContain("sumber rujukan");
      expect(purpose.toLowerCase()).not.toContain("bukti dalam soal");
      expect(purpose.toLowerCase()).not.toContain("catatan perjalanan");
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
