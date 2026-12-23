export type GradeLevel = 4 | 5 | 6 | 7 | 8 | 9;

export type SubjectSlug =
  | "matematika"
  | "bahasa-indonesia"
  | "ipas"
  | "bahasa-inggris";

export type GameMode =
  | "quick_mission"
  | "random_practice"
  | "academy_exam"
  | "duel_arena";

export type LeaderboardScope = "class" | "organization" | "global";

export type PlatformSurface = "student" | "teacher" | "admin";

export interface PlayerProgressSummary {
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  streakDays: number;
}
