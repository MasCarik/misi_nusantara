import { objectivePhrase } from "@/lib/game/objectives";
import { EXPEDITION_STOPS, type ExpeditionStop } from "@/lib/expedition/itinerary";
import { pathwayForGrade, type MissionDefinition } from "./definition";

const GRADE_SCAFFOLDING = {
  4: {
    discover: "Baca pertanyaan dan cari fakta yang diminta.",
    reflect: "Baca pembahasan untuk mengingat fakta yang baru kamu pelajari.",
  },
  5: {
    discover: "Perhatikan kata kunci yang membantu menemukan jawaban.",
    reflect: "Perhatikan kata kunci yang membuat jawaban itu tepat.",
  },
  6: {
    discover: "Hubungkan fakta tentang tempat dengan informasi lain di pertanyaan.",
    reflect: "Pikirkan hubungan antara fakta dan konteks yang kamu temukan.",
  },
  7: {
    discover: "Gunakan informasi yang tertulis di pertanyaan untuk memilih jawaban.",
    reflect: "Periksa alasan pada pembahasan dan bandingkan dengan pilihanmu.",
  },
  8: {
    discover: "Cocokkan kata kunci pertanyaan dengan setiap pilihan jawaban.",
    reflect: "Tinjau alasan pada pembahasan untuk melihat hubungan informasinya.",
  },
  9: {
    discover: "Pilih jawaban yang paling sesuai dengan informasi dalam pertanyaan.",
    reflect: "Gunakan pembahasan untuk menilai alasan di balik jawabanmu.",
  },
} as const;

/** Build the honest pilot definition for one existing five-question expedition stop. */
export function createExpeditionMission(
  stop: ExpeditionStop,
  grade: number
): MissionDefinition {
  const pathway = pathwayForGrade(grade);
  if (!pathway) throw new Error("Jenjang ekspedisi harus berada pada kelas 4–9.");

  const objectiveId = `expedition-${grade}-jelajah-wilayah`;
  const outcome = objectivePhrase(objectiveId);
  if (!outcome) throw new Error(`Objective ekspedisi ${objectiveId} belum memiliki deskripsi.`);

  const activityId = `question-session-${stop.id}`;
  const previousStop = stop.order > 1 ? EXPEDITION_STOPS[stop.order - 2] : undefined;
  const prerequisiteMissionIds = previousStop
    ? [`expedition-${previousStop.id}`]
    : [];

  return {
    id: `expedition-${stop.id}`,
    title: `Pos ${stop.order} · ${stop.name}`,
    grade,
    pathway,
    subjectId: grade <= 6 ? "ipas" : "ips",
    learningDomain: "geography",
    topic: `${stop.name}, ${stop.province}: ruang wilayah dan kehidupan masyarakat`,
    objectiveIds: [objectiveId],
    outcomes: [`Kamu akan ${outcome}.`],
    prerequisiteMissionIds,
    stages: [
      {
        id: "discover",
        title: "Temukan",
        purpose: GRADE_SCAFFOLDING[grade as keyof typeof GRADE_SCAFFOLDING].discover,
        activityIds: [],
      },
      {
        id: "explore",
        title: "Jelajahi",
        purpose: "Jawab lima soal tentang lokasi, lingkungan, sejarah, atau kehidupan di pos ini.",
        activityIds: [activityId],
      },
      {
        id: "reflect",
        title: "Refleksikan",
        purpose: GRADE_SCAFFOLDING[grade as keyof typeof GRADE_SCAFFOLDING].reflect,
        activityIds: [],
      },
    ],
    activities: [
      {
        id: activityId,
        type: "question_session",
        objectiveIds: [objectiveId],
        gradeAdaptation: {
          pathway,
          guidance: pathway === "sd_mi" ? "guided" : "independent",
        },
      },
    ],
    assessmentCriteria: [
      {
        id: "five-server-scored-responses",
        description: "Lima jawaban unik dinilai oleh server dan seluruh sesi harus selesai.",
        evidenceType: "server_scored_response",
        minimumEvidence: 5,
      },
    ],
    completion: {
      kind: "all_required_activities",
      requiredActivityIds: [activityId],
    },
    rewards: {
      xp: { kind: "session_engine" },
      coins: 0,
      artifactIds: [],
    },
  };
}
