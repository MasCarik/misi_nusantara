/**
 * KATALOG RESMI BANK SOAL — HANYA UNTUK SERVER.
 *
 * Setiap mata pelajaran didaftarkan tepat satu kali di `SOURCES`. Dari daftar
 * ini diturunkan kumpulan soal, kunci, dan pembahasan aplikasi. Keluarga soal
 * tetap ditulis pada modul mapelnya; penambahan mapel wajib masuk ke katalog
 * ini sehingga ketiga data selalu ikut terdaftar bersama.
 *
 * Jangan mengimpor modul ini dari komponen klien. Katalog memuat kunci dan
 * pembahasan; soal yang dikirim ke browser tetap melalui `toPlayable`.
 */

import { ANSWER_KEYS, SEED_EXPLANATIONS } from "@/lib/game/legacy-answers.server";
import { SEED_QUESTIONS } from "@/lib/game/content";
import type { AnswerKey, Question } from "@/lib/game/types";
import type { BankEntry } from "./types";
import {
  MATEMATIKA_BANK_ENTRIES,
  MATEMATIKA_QUESTIONS,
} from "./matematika";
import {
  BAHASA_INDONESIA_BANK_ENTRIES,
  BAHASA_INDONESIA_QUESTIONS,
} from "./bahasa-indonesia";
import {
  BAHASA_INGGRIS_BANK_ENTRIES,
  BAHASA_INGGRIS_QUESTIONS,
} from "./bahasa-inggris";
import { INFORMATIKA_BANK_ENTRIES, INFORMATIKA_QUESTIONS } from "./informatika";
import { IPA_IPAS_BANK_ENTRIES, IPA_IPAS_QUESTIONS } from "./ipa-ipas";
import { IPS_BANK_ENTRIES, IPS_QUESTIONS } from "./ips";
import {
  PENDIDIKAN_PANCASILA_BANK_ENTRIES,
  PENDIDIKAN_PANCASILA_QUESTIONS,
} from "./pendidikan-pancasila";
import { MAPEL_LAIN_BANK_ENTRIES, MAPEL_LAIN_QUESTIONS } from "./mapel-lain";
import {
  EXPEDITION_BANK_ENTRIES,
  EXPEDITION_QUESTIONS,
} from "./expedition.server";

export interface BankSource {
  readonly subjectId: string;
  readonly questions: readonly Question[];
  readonly entries: readonly BankEntry[];
}

const EXPEDITION_IPAS_ENTRIES = EXPEDITION_BANK_ENTRIES.filter(
  (entry) => entry.question.subjectId === "ipas"
);
const EXPEDITION_IPS_ENTRIES = EXPEDITION_BANK_ENTRIES.filter(
  (entry) => entry.question.subjectId === "ips"
);

/** Daftar tunggal mata pelajaran aktif beserta semua bagian banknya. */
export const SOURCES: readonly BankSource[] = [
  { subjectId: "matematika", questions: MATEMATIKA_QUESTIONS, entries: MATEMATIKA_BANK_ENTRIES },
  { subjectId: "bahasa-indonesia", questions: BAHASA_INDONESIA_QUESTIONS, entries: BAHASA_INDONESIA_BANK_ENTRIES },
  { subjectId: "bahasa-inggris", questions: BAHASA_INGGRIS_QUESTIONS, entries: BAHASA_INGGRIS_BANK_ENTRIES },
  { subjectId: "informatika", questions: INFORMATIKA_QUESTIONS, entries: INFORMATIKA_BANK_ENTRIES },
  {
    subjectId: "ipa-ipas",
    questions: [
      ...IPA_IPAS_QUESTIONS,
      ...EXPEDITION_QUESTIONS.filter((question) => question.subjectId === "ipas"),
    ],
    entries: [...IPA_IPAS_BANK_ENTRIES, ...EXPEDITION_IPAS_ENTRIES],
  },
  {
    subjectId: "ips",
    questions: [...IPS_QUESTIONS, ...EXPEDITION_QUESTIONS.filter((question) => question.subjectId === "ips")],
    entries: [...IPS_BANK_ENTRIES, ...EXPEDITION_IPS_ENTRIES],
  },
  { subjectId: "pendidikan-pancasila", questions: PENDIDIKAN_PANCASILA_QUESTIONS, entries: PENDIDIKAN_PANCASILA_BANK_ENTRIES },
  { subjectId: "mapel-lain", questions: MAPEL_LAIN_QUESTIONS, entries: MAPEL_LAIN_BANK_ENTRIES },
];

export const BANK_ENTRIES: readonly BankEntry[] = SOURCES.flatMap(
  (source) => source.entries
);

/** Soal publik untuk sesi; kunci dan pembahasan tidak ikut ke browser. */
export const BUILT_IN_QUESTIONS: readonly Question[] = [
  ...SEED_QUESTIONS,
  ...SOURCES.flatMap((source) => source.questions),
];

export const BANK_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> =
  Object.fromEntries(
    BANK_ENTRIES.map((entry) => [entry.question.id, entry.key])
  );

export const BUILT_IN_ANSWER_KEYS: Readonly<Record<string, AnswerKey>> = {
  ...Object.fromEntries(ANSWER_KEYS.map((key) => [key.questionId, key])),
  ...BANK_ANSWER_KEYS,
};

export const BUILT_IN_EXPLANATIONS: Readonly<
  Record<string, { explanation: string; hint: string }>
> = {
  ...Object.fromEntries(
    BANK_ENTRIES.map((entry) => [
      entry.question.id,
      {
        explanation: entry.question.explanation,
        hint: entry.question.hint,
      },
    ])
  ),
  ...SEED_EXPLANATIONS,
};

function keysFor(subjectId: string): Readonly<Record<string, AnswerKey>> {
  const source = SOURCES.find((item) => item.subjectId === subjectId);
  return Object.fromEntries(
    (source?.entries ?? []).map((entry) => [entry.question.id, entry.key])
  );
}

export const MATEMATIKA_ANSWER_KEYS = keysFor("matematika");
/** Alias lama; historisnya berisi seluruh jenjang Matematika. */
export const MATEMATIKA_K4_ANSWER_KEYS = MATEMATIKA_ANSWER_KEYS;
export const BAHASA_INDONESIA_ANSWER_KEYS = keysFor("bahasa-indonesia");
export const BAHASA_INGGRIS_ANSWER_KEYS = keysFor("bahasa-inggris");
export const IPA_IPAS_ANSWER_KEYS = keysFor("ipa-ipas");
export const IPS_ANSWER_KEYS = keysFor("ips");
export const PENDIDIKAN_PANCASILA_ANSWER_KEYS = keysFor("pendidikan-pancasila");
export const MAPEL_LAIN_ANSWER_KEYS = keysFor("mapel-lain");
/** Nama lama dipertahankan untuk pemanggil yang belum dipindah. */
export const SEMUA_KUNCI_BANK = BANK_ANSWER_KEYS;

export function findAnswerKey(questionId: string): AnswerKey | undefined {
  return BUILT_IN_ANSWER_KEYS[questionId];
}

export function findBankAnswerKey(questionId: string): AnswerKey | undefined {
  return BANK_ANSWER_KEYS[questionId];
}

export function findCorrectAnswerText(questionId: string): string | null {
  const question = BUILT_IN_QUESTIONS.find((item) => item.id === questionId);
  const key = findAnswerKey(questionId);
  if (!question || !key) return null;

  if (key.correctOptionId !== null) {
    return question.options.find((option) => option.id === key.correctOptionId)?.text ?? null;
  }
  return key.acceptedAnswers?.[0] ?? null;
}
