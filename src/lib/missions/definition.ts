import {
  ACTIVITY_REGISTRY,
  type ActivityType,
} from "@/lib/activities/registry";

export type LearningStageId =
  | "discover"
  | "understand"
  | "explore"
  | "think"
  | "apply"
  | "reflect";

export type LearningPathway = "sd_mi" | "smp_mts";

export interface MissionStage {
  readonly id: LearningStageId;
  readonly title: string;
  readonly purpose: string;
  readonly activityIds: readonly string[];
}

export interface MissionActivityUse {
  readonly id: string;
  readonly type: ActivityType;
  readonly objectiveIds: readonly string[];
  readonly gradeAdaptation: Readonly<{
    readonly pathway: LearningPathway;
    readonly guidance: "guided" | "independent";
  }>;
}

export interface MissionAssessmentCriterion {
  readonly id: string;
  readonly description: string;
  readonly evidenceType: "server_scored_response" | "reviewed_rubric";
  readonly minimumEvidence: number;
}

export interface MissionDefinition {
  readonly id: string;
  readonly title: string;
  readonly grade: number;
  readonly pathway: LearningPathway;
  readonly subjectId: string;
  readonly learningDomain: string;
  readonly topic: string;
  readonly objectiveIds: readonly string[];
  readonly outcomes: readonly string[];
  readonly prerequisiteMissionIds: readonly string[];
  readonly stages: readonly MissionStage[];
  readonly activities: readonly MissionActivityUse[];
  readonly assessmentCriteria: readonly MissionAssessmentCriterion[];
  readonly completion: Readonly<{
    readonly kind: "all_required_activities";
    readonly requiredActivityIds: readonly string[];
  }>;
  /** Game rewards are deliberately separate from competency evaluation. */
  readonly rewards: Readonly<{
    readonly xp: Readonly<{ readonly kind: "session_engine" }> | Readonly<{
      readonly kind: "fixed";
      readonly amount: number;
    }>;
    readonly coins: number;
    readonly artifactIds: readonly string[];
  }>;
}

export function pathwayForGrade(grade: number): LearningPathway | null {
  if (grade >= 4 && grade <= 6) return "sd_mi";
  if (grade >= 7 && grade <= 9) return "smp_mts";
  return null;
}

/** Return actionable validation errors so authoring tools can report all gaps. */
export function validateMissionDefinition(
  mission: MissionDefinition
): string[] {
  const errors: string[] = [];
  const expectedPathway = pathwayForGrade(mission.grade);

  if (!mission.id.trim()) errors.push("Mission ID wajib diisi.");
  if (!mission.title.trim()) errors.push("Judul misi wajib diisi.");
  if (!mission.subjectId.trim()) errors.push("Mapel wajib ditentukan.");
  if (!mission.learningDomain.trim()) errors.push("Domain belajar wajib ditentukan.");
  if (!mission.topic.trim()) errors.push("Topik wajib ditentukan.");
  if (!expectedPathway) errors.push("Kelas misi harus berada pada rentang 4–9.");
  else if (mission.pathway !== expectedPathway) {
    errors.push("Jalur pedagogis tidak sesuai dengan jenjang kelas.");
  }
  if (mission.objectiveIds.length === 0) errors.push("Misi harus memiliki tujuan belajar.");
  if (mission.objectiveIds.some((id) => !id.trim())) {
    errors.push("ID tujuan belajar tidak boleh kosong.");
  }
  if (mission.outcomes.length === 0) errors.push("Misi harus memiliki hasil belajar terukur.");
  if (mission.outcomes.some((outcome) => !outcome.trim())) {
    errors.push("Hasil belajar tidak boleh kosong.");
  }
  if (mission.stages.length === 0) errors.push("Misi harus memiliki tahap belajar.");
  if (mission.activities.length === 0) errors.push("Misi harus memiliki aktivitas.");
  if (mission.assessmentCriteria.length === 0) {
    errors.push("Misi harus memiliki kriteria asesmen.");
  }
  if ((mission.rewards.xp.kind === "fixed" && mission.rewards.xp.amount < 0) ||
      mission.rewards.coins < 0) {
    errors.push("Reward permainan tidak boleh negatif.");
  }
  if ("mastery" in mission.rewards) {
    errors.push("Reward permainan tidak boleh menetapkan mastery.");
  }

  const objectiveSet = new Set(mission.objectiveIds);
  const activityIds = new Set(mission.activities.map((activity) => activity.id));
  const stageIds = new Set(mission.stages.map((stage) => stage.id));
  if (objectiveSet.size !== mission.objectiveIds.length) {
    errors.push("ID tujuan belajar tidak boleh berulang.");
  }
  if (activityIds.size !== mission.activities.length) {
    errors.push("ID aktivitas tidak boleh berulang.");
  }
  if (stageIds.size !== mission.stages.length) {
    errors.push("Tahap misi tidak boleh berulang.");
  }
  for (const activity of mission.activities) {
    if (!activity.id.trim()) errors.push("ID aktivitas wajib diisi.");
    if (ACTIVITY_REGISTRY[activity.type].availability !== "available") {
      errors.push(`Aktivitas ${activity.type} belum tersedia untuk dimainkan.`);
    }
    if (activity.objectiveIds.length === 0 ||
        activity.objectiveIds.some((id) => !objectiveSet.has(id))) {
      errors.push(`Aktivitas ${activity.id} harus merujuk tujuan misi yang tersedia.`);
    }
    if (activity.gradeAdaptation.pathway !== mission.pathway) {
      errors.push(`Adaptasi jenjang aktivitas ${activity.id} tidak cocok dengan misi.`);
    }
  }
  for (const stage of mission.stages) {
    if (!stage.title.trim() || !stage.purpose.trim()) {
      errors.push(`Tahap ${stage.id} harus menjelaskan tujuan belajar.`);
    }
    if (stage.activityIds.some((id) => !activityIds.has(id))) {
      errors.push(`Tahap ${stage.id} merujuk aktivitas yang tidak terdaftar.`);
    }
  }
  if (mission.completion.requiredActivityIds.length === 0 ||
      mission.completion.requiredActivityIds.some((id) => !activityIds.has(id))) {
    errors.push("Kondisi selesai harus menunjuk aktivitas wajib yang terdaftar.");
  }
  for (const criterion of mission.assessmentCriteria) {
    if (!criterion.id.trim() || !criterion.description.trim() ||
        !Number.isInteger(criterion.minimumEvidence) || criterion.minimumEvidence < 1) {
      errors.push("Setiap kriteria asesmen harus memiliki deskripsi dan bukti minimum yang valid.");
    }
    if (criterion.evidenceType === "reviewed_rubric" &&
        !mission.activities.some((activity) => ACTIVITY_REGISTRY[activity.type].assessmentOwner === "reviewer")) {
      errors.push("Rubrik reviewer hanya dapat dipakai oleh aktivitas yang mendukung review manusia.");
    }
  }

  return errors;
}

export function defineMission(mission: MissionDefinition): MissionDefinition {
  const errors = validateMissionDefinition(mission);
  if (errors.length > 0) throw new Error(errors.join(" "));
  return mission;
}
