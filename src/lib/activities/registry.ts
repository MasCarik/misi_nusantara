import type { GameModeId } from "@/lib/game/types";

export type ActivityType =
  | "question_session"
  | "discovery"
  | "scavenger_hunt"
  | "investigation"
  | "logic_puzzle"
  | "pattern_recognition"
  | "simulation"
  | "creative_project";

export interface ActivityCapability {
  readonly id: ActivityType;
  readonly availability: "available" | "planned";
  readonly responseMethods: readonly string[];
  readonly assessmentOwner: "server" | "reviewer" | "not_implemented";
  readonly evidenceSource:
    | "completed_game_session"
    | "reviewed_rubric"
    | "none";
}

/** Only available capabilities may be selected by a mission or rendered by UI. */
export const ACTIVITY_REGISTRY: Readonly<Record<ActivityType, ActivityCapability>> = {
  question_session: {
    id: "question_session",
    availability: "available",
    responseMethods: ["multiple_choice", "true_false", "short_answer"],
    assessmentOwner: "server",
    evidenceSource: "completed_game_session",
  },
  discovery: {
    id: "discovery",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  scavenger_hunt: {
    id: "scavenger_hunt",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  investigation: {
    id: "investigation",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  logic_puzzle: {
    id: "logic_puzzle",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  pattern_recognition: {
    id: "pattern_recognition",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  simulation: {
    id: "simulation",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
  creative_project: {
    id: "creative_project",
    availability: "planned",
    responseMethods: [],
    assessmentOwner: "not_implemented",
    evidenceSource: "none",
  },
};

export interface GameModeActivityAdapter {
  readonly mode: GameModeId;
  readonly activityId: "question_session";
  readonly scoring: "existing_server_game_engine";
}

/** Compatibility adapters preserve existing mode IDs, scoring, and URLs. */
export const GAME_MODE_ACTIVITY_ADAPTERS: Readonly<
  Record<GameModeId, GameModeActivityAdapter>
> = {
  quick_mission: {
    mode: "quick_mission",
    activityId: "question_session",
    scoring: "existing_server_game_engine",
  },
  random_practice: {
    mode: "random_practice",
    activityId: "question_session",
    scoring: "existing_server_game_engine",
  },
  academy_exam: {
    mode: "academy_exam",
    activityId: "question_session",
    scoring: "existing_server_game_engine",
  },
  duel_arena: {
    mode: "duel_arena",
    activityId: "question_session",
    scoring: "existing_server_game_engine",
  },
};

export function getGameModeActivityAdapter(
  mode: unknown
): GameModeActivityAdapter | null {
  if (typeof mode !== "string" || !(mode in GAME_MODE_ACTIVITY_ADAPTERS)) {
    return null;
  }
  return GAME_MODE_ACTIVITY_ADAPTERS[mode as GameModeId];
}

export function getAvailableActivityTypes(): ActivityType[] {
  return (Object.keys(ACTIVITY_REGISTRY) as ActivityType[]).filter(
    (id) => ACTIVITY_REGISTRY[id].availability === "available"
  );
}
