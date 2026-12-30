import { objectivePhrase } from "@/lib/game/objectives";
import { EXPEDITION_STOPS, type ExpeditionStop } from "@/lib/expedition/itinerary";
import { pathwayForGrade, type MissionDefinition } from "./definition";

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
        purpose: stop.focus,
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
        purpose: "Ingat satu hal baru yang kamu pelajari dan satu hal yang ingin kamu cari tahu lagi.",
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
