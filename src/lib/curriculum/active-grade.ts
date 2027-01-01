import { JENJANG_MAKSIMUM, JENJANG_MINIMUM } from "@/lib/curriculum/framework";

export const ACTIVE_GRADE_COOKIE = "misi-nusantara-grade";

export function parseActiveGrade(value: unknown): number | null {
  const parsed = typeof value === "number"
    ? value
    : typeof value === "string" && value.trim() !== ""
      ? Number(value)
      : Number.NaN;
  return Number.isInteger(parsed) && parsed >= JENJANG_MINIMUM && parsed <= JENJANG_MAKSIMUM
    ? parsed
    : null;
}

/** The first valid value is the active, explicitly preferred grade. */
export function resolveActiveGrade(...candidates: unknown[]): number | null {
  for (const candidate of candidates) {
    const grade = parseActiveGrade(candidate);
    if (grade !== null) return grade;
  }
  return null;
}
