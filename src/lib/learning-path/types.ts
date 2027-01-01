export type LearningStageKey = "temukan" | "pahami" | "jelajahi" | "nalar" | "terapkan" | "refleksikan";

export interface LearningStudyCard {
  prompt: string;
  reveal: string;
}

interface LearningActivityBase {
  question: string;
}

export interface ChoiceLearningActivity extends LearningActivityBase {
  type?: "choice";
  options: { id: string; text: string }[];
}

export interface SequenceLearningActivity extends LearningActivityBase {
  type: "sequence";
  items: { id: string; text: string }[];
}

export interface CategorizeLearningActivity extends LearningActivityBase {
  type: "categorize";
  items: { id: string; text: string }[];
  categories: { id: string; label: string }[];
}

export type LearningActivityView =
  | ChoiceLearningActivity
  | SequenceLearningActivity
  | CategorizeLearningActivity;

export interface LearningStageView {
  key: LearningStageKey;
  title: string;
  content: string;
  cards?: LearningStudyCard[];
  activity?: LearningActivityView;
}
