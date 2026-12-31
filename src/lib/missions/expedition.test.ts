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

  it("menaikkan tuntutan berpikir secara bertahap di setiap jenjang", () => {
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
      "Kenali satu fakta penting dari soal sebelum memilih jawaban.",
      "Bandingkan dua petunjuk sederhana di soal untuk menemukan jawaban.",
      "Hubungkan petunjuk tentang tempat dengan kehidupan sehari-hari masyarakat.",
      "Jelaskan hubungan kondisi wilayah dengan kehidupan masyarakat berdasarkan soal.",
      "Bandingkan beberapa informasi di soal, lalu pilih yang paling mendukung jawaban.",
      "Uji kesimpulan dengan bukti dalam soal; bedakan fakta dari dugaan.",
    ]);
    expect(new Set(reflectionPrompts).size).toBe(6);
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
