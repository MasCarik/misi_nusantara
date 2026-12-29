import {
  isKnownSubjectId,
  JENJANG_MAKSIMUM,
  JENJANG_MINIMUM,
  type SubjectId,
} from "@/lib/curriculum/framework";

export const LEARNING_GOALS = [
  { id: "explore", label: "Menjelajahi budaya dan ilmu Nusantara" },
  { id: "practice", label: "Melatih kemampuan sedikit demi sedikit" },
  { id: "challenge", label: "Menantang diri dengan soal yang lebih sulit" },
] as const;

export type LearningGoal = (typeof LEARNING_GOALS)[number]["id"];

export interface ProfilePreferences {
  preferredGrade: number | null;
  favoriteSubject: SubjectId | null;
  learningGoal: LearningGoal;
}

export function isLearningGoal(value: unknown): value is LearningGoal {
  return LEARNING_GOALS.some((goal) => goal.id === value);
}

export function readProfilePreferences(metadata: unknown): ProfilePreferences {
  const data =
    metadata && typeof metadata === "object"
      ? (metadata as Record<string, unknown>)
      : {};
  const rawGrade = data.preferred_grade;
  const parsedGrade =
    typeof rawGrade === "number"
      ? rawGrade
      : typeof rawGrade === "string" && rawGrade.trim() !== ""
        ? Number(rawGrade)
        : Number.NaN;
  const preferredGrade =
    Number.isInteger(parsedGrade) &&
    parsedGrade >= JENJANG_MINIMUM &&
    parsedGrade <= JENJANG_MAKSIMUM
      ? parsedGrade
      : null;

  return {
    preferredGrade,
    favoriteSubject: isKnownSubjectId(data.favorite_subject)
      ? data.favorite_subject
      : null,
    learningGoal: isLearningGoal(data.learning_goal)
      ? data.learning_goal
      : "explore",
  };
}
