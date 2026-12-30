/**
 * Evaluasi kompetensi dari bukti asesmen, terpisah dari XP dan progres game.
 *
 * Ambang pada modul ini adalah kriteria operasional awal untuk pilot. Ambang
 * tidak boleh dipakai sebagai klaim rapor formal sebelum ditinjau pendidik.
 */

export type MasteryState =
  | "NOT_STARTED"
  | "LEARNING"
  | "DEVELOPING"
  | "PROFICIENT"
  | "ADVANCED";

export interface CompetencyEvidence {
  readonly objectiveId: string;
  readonly sessionId: string;
  readonly questionId: string;
  readonly difficulty: number;
  readonly isCorrect: boolean;
  readonly grade: number;
  readonly subjectId: string;
}

export interface CompetencyProgress {
  readonly objectiveId: string;
  readonly grade: number;
  readonly subjectId: string;
  readonly totalEvidence: number;
  readonly correctEvidence: number;
  readonly accuracy: number;
  readonly completedSessions: number;
  readonly difficultyLevels: number;
  readonly state: MasteryState;
}

const PROFICIENT_CRITERIA = {
  evidence: 6,
  sessions: 2,
  difficultyLevels: 2,
  accuracy: 0.75,
} as const;

const ADVANCED_CRITERIA = {
  evidence: 10,
  sessions: 3,
  difficultyLevels: 3,
  accuracy: 0.9,
} as const;

export function deriveMasteryState(evidence: {
  total: number;
  sessions: number;
  difficultyLevels: number;
  accuracy: number;
}): MasteryState {
  if (evidence.total === 0) return "NOT_STARTED";

  if (
    evidence.total >= ADVANCED_CRITERIA.evidence &&
    evidence.sessions >= ADVANCED_CRITERIA.sessions &&
    evidence.difficultyLevels >= ADVANCED_CRITERIA.difficultyLevels &&
    evidence.accuracy >= ADVANCED_CRITERIA.accuracy
  ) {
    return "ADVANCED";
  }

  if (
    evidence.total >= PROFICIENT_CRITERIA.evidence &&
    evidence.sessions >= PROFICIENT_CRITERIA.sessions &&
    evidence.difficultyLevels >= PROFICIENT_CRITERIA.difficultyLevels &&
    evidence.accuracy >= PROFICIENT_CRITERIA.accuracy
  ) {
    return "PROFICIENT";
  }

  return evidence.total < 4 ? "LEARNING" : "DEVELOPING";
}

/**
 * Membuat status untuk setiap tujuan yang memiliki evidence.
 *
 * Data yang diterima harus berasal dari sesi selesai. Satu jawaban untuk soal
 * yang sama di sesi yang sama dihitung satu kali, agar retry/pengulangan
 * transport tidak menggandakan bukti.
 */
export function buildCompetencyProgress(
  evidence: readonly CompetencyEvidence[]
): readonly CompetencyProgress[] {
  const uniqueEvidence = new Map<string, CompetencyEvidence>();

  for (const item of evidence) {
    if (
      !item.objectiveId ||
      !item.sessionId ||
      !item.questionId ||
      !Number.isInteger(item.difficulty) ||
      item.difficulty < 1 ||
      item.difficulty > 5 ||
      !Number.isInteger(item.grade) ||
      item.grade < 4 ||
      item.grade > 9
    ) {
      continue;
    }

    const key = `${item.sessionId}\u0000${item.questionId}`;
    if (!uniqueEvidence.has(key)) uniqueEvidence.set(key, item);
  }

  const grouped = new Map<string, CompetencyEvidence[]>();
  for (const item of uniqueEvidence.values()) {
    const list = grouped.get(item.objectiveId) ?? [];
    list.push(item);
    grouped.set(item.objectiveId, list);
  }

  return [...grouped.entries()]
    .map(([objectiveId, items]) => {
      const first = items[0]!;
      const correctEvidence = items.filter((item) => item.isCorrect).length;
      const accuracy = correctEvidence / items.length;
      const completedSessions = new Set(items.map((item) => item.sessionId)).size;
      const difficultyLevels = new Set(items.map((item) => item.difficulty)).size;

      return {
        objectiveId,
        grade: first.grade,
        subjectId: first.subjectId,
        totalEvidence: items.length,
        correctEvidence,
        accuracy,
        completedSessions,
        difficultyLevels,
        state: deriveMasteryState({
          total: items.length,
          sessions: completedSessions,
          difficultyLevels,
          accuracy,
        }),
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy || a.objectiveId.localeCompare(b.objectiveId));
}

export function masteryStateLabel(state: MasteryState): string {
  switch (state) {
    case "NOT_STARTED":
      return "Belum dimulai";
    case "LEARNING":
      return "Sedang dipelajari";
    case "DEVELOPING":
      return "Berkembang";
    case "PROFICIENT":
      return "Cakap";
    case "ADVANCED":
      return "Mahir";
  }
}
