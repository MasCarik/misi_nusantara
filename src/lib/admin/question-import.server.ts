import { readSheet } from "read-excel-file/node";
import type { QuestionType } from "@/lib/game/types";

export interface QuestionImportRow {
  id?: string;
  objective_code: string;
  subject_id: string;
  grade_level: number;
  difficulty: number;
  question_type: QuestionType;
  prompt: string;
  options: { id: string; text: string }[];
  correct_option_id: string | null;
  accepted_answers: string[];
  explanation: string;
  hint: string;
  source_reference: string | null;
  context_ref: string | null;
}

export interface ImportReference {
  objective_code: string;
  objective_description: string;
  subject_id: string;
  subject_name: string;
  grade_level: number;
}

export interface ParsedQuestionImport {
  fileName: string;
  rows: QuestionImportRow[];
  errors: { row: number; message: string }[];
}

const REQUIRED_HEADERS = [
  "objective_code",
  "subject_id",
  "grade_level",
  "difficulty",
  "question_type",
  "prompt",
  "options_json",
  "correct_option_id",
  "accepted_answers_json",
  "explanation",
  "hint",
] as const;

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function parseCsv(text: string, delimiter: "," | "\t"): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = text.charCodeAt(0) === 0xfeff ? 1 : 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"' && cell.length === 0) {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  if (quoted) throw new Error("CSV memiliki tanda kutip yang belum ditutup.");
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function parseJsonCell<T>(value: string, fallback: T, label: string): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    throw new Error(`${label} harus berisi JSON yang valid.`);
  }
}

function normalizeHeaders(row: string[]): string[] {
  return row.map((cell) =>
    cell.trim().toLowerCase().replace(/[\s-]+/g, "_")
  );
}

export async function parseQuestionImportFile(
  file: File,
  references: readonly ImportReference[]
): Promise<ParsedQuestionImport> {
  const fileName = file.name.replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 180) || "impor-bank-soal";
  const extension = fileName.toLowerCase().split(".").pop();
  if (!["xlsx", "csv", "tsv"].includes(extension ?? "")) {
    throw new Error("Format belum didukung. Unggah .xlsx, .csv, atau .tsv.");
  }
  if (file.size === 0 || file.size > 8 * 1024 * 1024) {
    throw new Error("Ukuran berkas harus lebih kecil dari 8 MB.");
  }

  let sheetRows: unknown[][];
  if (extension === "xlsx") {
    sheetRows = await readSheet(
      new Uint8Array(await file.arrayBuffer()),
      1,
      { trim: true, worker: false }
    ) as unknown[][];
  } else {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    sheetRows = parseCsv(text, extension === "tsv" ? "\t" : ",");
  }
  if (sheetRows.length < 2) {
    throw new Error("Berkas harus memiliki baris judul dan sedikitnya satu soal.");
  }
  if (sheetRows.length > 501) {
    throw new Error("Maksimal 500 soal dapat diimpor dalam satu berkas.");
  }

  const headers = normalizeHeaders((sheetRows[0] ?? []).map(cellText));
  const missing = REQUIRED_HEADERS.filter((header) => !headers.includes(header));
  if (missing.length > 0) {
    throw new Error(`Kolom wajib belum ada: ${missing.join(", ")}.`);
  }
  const column = new Map(headers.map((header, index) => [header, index]));
  const referenceByCode = new Map(references.map((item) => [item.objective_code, item]));
  const parsed: QuestionImportRow[] = [];
  const errors: { row: number; message: string }[] = [];
  const seenIds = new Set<string>();

  for (let index = 1; index < sheetRows.length; index += 1) {
    const cells = sheetRows[index] ?? [];
    if (cells.every((value) => cellText(value) === "")) continue;
    const value = (key: string) => cellText(cells[column.get(key) ?? -1]);
    const sheetRow = index + 1;

    try {
      const id = value("id") || undefined;
      if (id && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
        throw new Error("ID hanya boleh memakai huruf kecil, angka, dan tanda hubung.");
      }
      if (id && seenIds.has(id)) throw new Error(`ID ${id} muncul lebih dari sekali.`);
      if (id) seenIds.add(id);

      const objectiveCode = value("objective_code");
      const reference = referenceByCode.get(objectiveCode);
      if (!reference) throw new Error(`Tujuan pembelajaran ${objectiveCode || "(kosong)"} tidak ditemukan.`);
      const subjectId = value("subject_id");
      const grade = Number(value("grade_level"));
      if (subjectId !== reference.subject_id || grade !== reference.grade_level) {
        throw new Error("Mapel atau kelas tidak cocok dengan tujuan pembelajaran.");
      }
      if (!Number.isInteger(grade) || grade < 4 || grade > 9) {
        throw new Error("Jenjang Misi Nusantara yang tersedia adalah kelas 4–9.");
      }

      const difficulty = Number(value("difficulty"));
      if (!Number.isInteger(difficulty) || difficulty < 1 || difficulty > 5) {
        throw new Error("Kesulitan harus berupa angka 1–5.");
      }
      const questionType = value("question_type") as QuestionType;
      if (!["multiple_choice", "true_false", "short_answer"].includes(questionType)) {
        throw new Error("Jenis soal harus multiple_choice, true_false, atau short_answer.");
      }
      const options = parseJsonCell<{ id: string; text: string }[]>(
        value("options_json"),
        [],
        "options_json"
      );
      const acceptedAnswers = parseJsonCell<string[]>(
        value("accepted_answers_json"),
        [],
        "accepted_answers_json"
      );
      const correctOptionId = value("correct_option_id") || null;
      if (!Array.isArray(options) || !Array.isArray(acceptedAnswers)) {
        throw new Error("Opsi dan jawaban yang diterima harus berupa daftar JSON.");
      }
      if (questionType !== "short_answer") {
        if (options.length < 2 || options.length > 6) {
          throw new Error("Soal pilihan harus memiliki 2–6 opsi.");
        }
        const optionIds = new Set<string>();
        const optionTexts = new Set<string>();
        for (const option of options) {
          if (!option || typeof option.id !== "string" || typeof option.text !== "string") {
            throw new Error("Setiap opsi harus memiliki id dan text.");
          }
          const normalizedText = option.text.trim().toLocaleLowerCase("id");
          if (!option.id.trim() || !normalizedText || optionIds.has(option.id) || optionTexts.has(normalizedText)) {
            throw new Error("ID opsi harus unik dan isi pilihan tidak boleh berulang.");
          }
          optionIds.add(option.id);
          optionTexts.add(normalizedText);
        }
        if (!correctOptionId || !optionIds.has(correctOptionId)) {
          throw new Error("correct_option_id harus cocok dengan salah satu ID opsi.");
        }
      } else if (!acceptedAnswers.some((answer) => typeof answer === "string" && answer.trim())) {
        throw new Error("Soal isian membutuhkan minimal satu accepted answer.");
      }

      const prompt = value("prompt");
      const explanation = value("explanation");
      const hint = value("hint");
      if (prompt.length < 10 || prompt.length > 2000) {
        throw new Error("Pertanyaan harus berisi 10–2.000 karakter.");
      }
      if (explanation.length < 20 || explanation.length > 3000) {
        throw new Error("Pembahasan wajib berisi 20–3.000 karakter.");
      }
      if (hint.length < 5 || hint.length > 500) {
        throw new Error("Petunjuk wajib berisi 5–500 karakter.");
      }

      const contextRef = value("context_ref") || null;
      if (contextRef && !/^[a-z]+-[a-z0-9-]+$/.test(contextRef)) {
        throw new Error("context_ref hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
      }
      parsed.push({
        ...(id ? { id } : {}),
        objective_code: objectiveCode,
        subject_id: subjectId,
        grade_level: grade,
        difficulty,
        question_type: questionType,
        prompt,
        options,
        correct_option_id: correctOptionId,
        accepted_answers: acceptedAnswers.map((answer) => String(answer).trim()).filter(Boolean),
        explanation,
        hint,
        source_reference: value("source_reference") || null,
        context_ref: contextRef,
      });
    } catch (error) {
      errors.push({
        row: sheetRow,
        message: error instanceof Error ? error.message : "Baris tidak bisa dibaca.",
      });
    }
  }

  if (parsed.length + errors.length === 0) {
    throw new Error("Tidak ada baris soal yang dapat dibaca.");
  }
  if (parsed.length + errors.length > 500) {
    throw new Error("Maksimal 500 soal dapat diimpor dalam satu berkas.");
  }

  return {
    fileName,
    rows: parsed,
    errors,
  };
}
