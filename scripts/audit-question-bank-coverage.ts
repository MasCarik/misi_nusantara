import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";
import { isSubjectValidForGrade, SUBJECTS, type SubjectId } from "../src/lib/curriculum/framework";

const TARGET_PER_CELL = 400;
const TARGET_DIFFICULTY = { easy: 160, medium: 140, hard: 100 } as const;
const grades = [4, 5, 6, 7, 8, 9] as const;
const counts = new Map<string, { total: number; easy: number; medium: number; hard: number }>();

for (const { question } of BANK_ENTRIES) {
  const key = `${question.subjectId}:${question.grade}`;
  const cell = counts.get(key) ?? { total: 0, easy: 0, medium: 0, hard: 0 };
  cell.total += 1;
  if (question.difficulty <= 2) cell.easy += 1;
  else if (question.difficulty === 3) cell.medium += 1;
  else cell.hard += 1;
  counts.set(key, cell);
}

const cells = SUBJECTS.flatMap((subject) =>
  grades
    .filter((grade) => isSubjectValidForGrade(subject.id as SubjectId, grade))
    .map((grade) => {
      const count = counts.get(`${subject.id}:${grade}`) ?? {
        total: 0,
        easy: 0,
        medium: 0,
        hard: 0,
      };
      const difficultyTarget = {
        easy: Math.max(0, TARGET_DIFFICULTY.easy - count.easy),
        medium: Math.max(0, TARGET_DIFFICULTY.medium - count.medium),
        hard: Math.max(0, TARGET_DIFFICULTY.hard - count.hard),
      };
      return {
        subject: subject.name,
        subjectId: subject.id,
        grade,
        ...count,
        countTo400: Math.max(0, TARGET_PER_CELL - count.total),
        balancedAdditions: difficultyTarget.easy + difficultyTarget.medium + difficultyTarget.hard,
        difficultyToTarget: difficultyTarget,
      };
    })
);

const totals = cells.reduce(
  (result, cell) => ({
    cells: result.cells + 1,
    questions: result.questions + cell.total,
    countTo400: result.countTo400 + cell.countTo400,
    balancedAdditions: result.balancedAdditions + cell.balancedAdditions,
  }),
  { cells: 0, questions: 0, countTo400: 0, balancedAdditions: 0 }
);

process.stdout.write(`${JSON.stringify({ targetPerCell: TARGET_PER_CELL, targetDifficulty: TARGET_DIFFICULTY, totals, cells }, null, 2)}\n`);
