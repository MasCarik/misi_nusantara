export type GradeLevel = 4 | 5 | 6 | 7 | 8 | 9;

/**
 * Kode mata pelajaran untuk pemetaan cepat di antarmuka.
 *
 * PENTING: daftar ini adalah kode tampilan, bukan sumber kebenaran kurikulum.
 * Sebelum memakai mata pelajaran pada jenjang tertentu, validasi dengan
 * `isSubjectValidForGrade()` dari "@/lib/curriculum/framework".
 *
 * Secara khusus: "ipas" adalah mata pelajaran gabungan IPA+IPS yang HANYA
 * berlaku di SD (Fase B-C, kelas 3-6). Untuk kelas 7-9 gunakan "ipa"/"ips".
 */
export type SubjectSlug =
  | "matematika"
  | "bahasa-indonesia"
  | "bahasa-inggris"
  | "ipas"
  | "ipa"
  | "ips";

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
