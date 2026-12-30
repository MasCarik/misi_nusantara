import { describe, expect, it } from "vitest";
import {
  defineMission,
  pathwayForGrade,
  validateMissionDefinition,
  type MissionDefinition,
} from "./definition";

const mission: MissionDefinition = {
  id: "sabang-lokasi",
  title: "Membaca Letak Sabang",
  grade: 5,
  pathway: "sd_mi",
  subjectId: "ipas",
  learningDomain: "geography",
  topic: "Letak wilayah dan pulau",
  objectiveIds: ["expedition-5-jelajah-wilayah"],
  outcomes: ["Menentukan letak Sabang dan menghubungkannya dengan Pulau Weh."],
  prerequisiteMissionIds: [],
  stages: [{
    id: "explore",
    title: "Jelajahi peta",
    purpose: "Amati posisi kota dan pulau di sekitarnya.",
    activityIds: ["peta-dan-soal"],
  }],
  activities: [{
    id: "peta-dan-soal",
    type: "question_session",
    objectiveIds: ["expedition-5-jelajah-wilayah"],
    gradeAdaptation: { pathway: "sd_mi", guidance: "guided" },
  }],
  assessmentCriteria: [{
    id: "lokasi-akurat",
    description: "Jawaban pada sesi selesai sesuai kunci lokasi yang diuji.",
    evidenceType: "server_scored_response",
    minimumEvidence: 1,
  }],
  completion: { kind: "all_required_activities", requiredActivityIds: ["peta-dan-soal"] },
  rewards: { xp: { kind: "session_engine" }, coins: 0, artifactIds: [] },
};

describe("kontrak definisi misi", () => {
  it("memetakan kelas ke dua jalur pedagogis", () => {
    expect(pathwayForGrade(4)).toBe("sd_mi");
    expect(pathwayForGrade(6)).toBe("sd_mi");
    expect(pathwayForGrade(7)).toBe("smp_mts");
    expect(pathwayForGrade(9)).toBe("smp_mts");
    expect(pathwayForGrade(3)).toBeNull();
    expect(pathwayForGrade(10)).toBeNull();
  });

  it("menerima misi yang punya objective, outcome, asesmen, aktivitas, dan completion", () => {
    expect(validateMissionDefinition(mission)).toEqual([]);
    expect(defineMission(mission)).toBe(mission);
  });

  it("menolak misi tanpa tujuan yang bisa diukur", () => {
    const invalid = { ...mission, objectiveIds: [], outcomes: [], assessmentCriteria: [] };
    expect(validateMissionDefinition(invalid)).toEqual(expect.arrayContaining([
      "Misi harus memiliki tujuan belajar.",
      "Misi harus memiliki hasil belajar terukur.",
      "Misi harus memiliki kriteria asesmen.",
    ]));
  });

  it("menolak aktivitas belum tersedia dan mismatch adaptasi usia", () => {
    const invalid: MissionDefinition = {
      ...mission,
      activities: [{
        ...mission.activities[0]!,
        type: "simulation",
        gradeAdaptation: { pathway: "smp_mts", guidance: "independent" },
      }],
    };
    expect(validateMissionDefinition(invalid)).toEqual(expect.arrayContaining([
      "Aktivitas simulation belum tersedia untuk dimainkan.",
      "Adaptasi jenjang aktivitas peta-dan-soal tidak cocok dengan misi.",
    ]));
  });

  it("menolak kriteria rubrik manusia pada activity yang belum mendukung reviewer", () => {
    const invalid: MissionDefinition = {
      ...mission,
      assessmentCriteria: [{
        ...mission.assessmentCriteria[0]!,
        evidenceType: "reviewed_rubric",
      }],
    };
    expect(validateMissionDefinition(invalid)).toContain(
      "Rubrik reviewer hanya dapat dipakai oleh aktivitas yang mendukung review manusia."
    );
  });
});
