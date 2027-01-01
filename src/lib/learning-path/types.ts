export type LearningStageKey = "temukan" | "pahami" | "jelajahi" | "nalar" | "terapkan" | "refleksikan";

export interface LearningStageView {
  key: LearningStageKey;
  title: string;
  content: string;
  activity?: {
    question: string;
    options: { id: string; text: string }[];
  };
}
