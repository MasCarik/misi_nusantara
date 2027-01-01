/** Bank soal Informatika kelas 7–9 tanpa kunci di payload klien. */
import { susunBank } from "./susun-mapel";
import { INFORMATIKA_FAMILIES } from "./families/informatika";

export const INFORMATIKA_BANK = susunBank(INFORMATIKA_FAMILIES, [7, 8, 9]);
export const INFORMATIKA_QUESTIONS = INFORMATIKA_BANK.questions;
export const INFORMATIKA_BANK_ENTRIES = INFORMATIKA_BANK.entries;
export const INFORMATIKA_EXPLANATIONS = INFORMATIKA_BANK.explanations;
export const INFORMATIKA_COUNT_BY_GRADE = INFORMATIKA_BANK.byGrade;
