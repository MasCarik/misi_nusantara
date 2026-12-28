/**
 * KOMPATIBILITAS KUNCI BANK — HANYA UNTUK SERVER.
 *
 * Sumber resmi seluruh mapel ada di `catalog.server.ts`. Ekspor ini menjaga
 * nama lama tetap berfungsi sambil memastikan daftar kunci tidak dirakit
 * ulang secara terpisah.
 * JANGAN IMPOR MODUL INI DARI KOMPONEN KLIEN.
 */

export {
  MATEMATIKA_ANSWER_KEYS,
  MATEMATIKA_K4_ANSWER_KEYS,
  BAHASA_INDONESIA_ANSWER_KEYS,
  BAHASA_INGGRIS_ANSWER_KEYS,
  IPA_IPAS_ANSWER_KEYS,
  IPS_ANSWER_KEYS,
  PENDIDIKAN_PANCASILA_ANSWER_KEYS,
  MAPEL_LAIN_ANSWER_KEYS,
  SEMUA_KUNCI_BANK,
  BANK_ANSWER_KEYS,
  findBankAnswerKey as bankAnswerKey,
} from "./catalog.server";

import type { AnswerKey } from "@/lib/game/types";

/** Menggabungkan peta kunci lama dengan sumber katalog. */
export function mergeAnswerKeys(
  ...sources: readonly Readonly<Record<string, AnswerKey>>[]
): Readonly<Record<string, AnswerKey>> {
  return Object.assign({}, ...sources);
}
