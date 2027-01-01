export type LearningStageKey = "temukan" | "pahami" | "jelajahi" | "nalar" | "terapkan" | "refleksikan";

export interface LearningStudyCard {
  prompt: string;
  reveal: string;
}

export type LearningLabView =
  | {
      type: "fraction_model";
      title: string;
      focus: "parts" | "equivalence" | "comparison" | "operations" | "conversion" | "signed_operations";
      numerator_a: number;
      denominator_a: number;
      numerator_b: number;
      denominator_b: number;
      sign_a: -1 | 1;
      sign_b: -1 | 1;
    }
  | { type: "place_value"; title: string; initial: number }
  | { type: "water_cycle"; title: string }
  | { type: "balance_equation"; title: string; coefficient: number; constant: number; result: number }
  | { type: "source_check"; title: string; claim: string }
  | {
      type: "solid_geometry";
      title: string;
      initial_shape: "cube" | "cuboid";
      length_cm: number;
      width_cm: number;
      height_cm: number;
    }
  | { type: "area_grid"; title: string; length_cm: number; width_cm: number }
  | { type: "pythagoras"; title: string; leg_a: number; leg_b: number }
  | { type: "quadratic_graph"; title: string; coefficient_a: number; coefficient_b: number; constant: number }
  | { type: "electric_circuit"; title: string; voltage_v: number; resistance_ohm: number }
  | { type: "kpk_fpb"; title: string; period_a: number; period_b: number; group_a: number; group_b: number }
  | {
      type: "data_investigation";
      title: string;
      dataset: "book_loans" | "class_labels" | "temperature" | "formula_values" | "score_spread";
      focus: "compare" | "labels" | "chart_choice" | "formula" | "spread";
    }
  | { type: "ratio_double_line"; title: string; focus: "equivalent" | "unit_rate"; value_a: number; value_b: number; target_b: number }
  | { type: "food_web"; title: string; complexity: "simple" | "extended" }
  | { type: "algorithm_tracer"; title: string; focus: "sequence" | "repeat" | "debug" | "test_cases" };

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
  lab?: LearningLabView;
  activity?: LearningActivityView;
}
