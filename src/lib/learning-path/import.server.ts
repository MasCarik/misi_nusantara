import { readSheet } from "read-excel-file/node";

export interface LearningStage {
  key: "temukan" | "pahami" | "jelajahi" | "nalar" | "terapkan" | "refleksikan";
  title: string;
  content: string;
  cards?: { prompt: string; reveal: string }[];
  lab?: LearningLabConfig;
  activity?: LearningPostActivity;
}

export type LearningLabConfig =
  | {
      type: "fraction_model";
      title: string;
      focus: "parts" | "equivalence" | "comparison" | "operations" | "conversion" | "signed_operations";
      numerator_a: number;
      denominator_a: number;
      numerator_b: number;
      denominator_b: number;
      sign_a: -1 | 1;
      sign_b: -1 | 1;
    }
  | { type: "place_value"; title: string; initial: number }
  | { type: "water_cycle"; title: string }
  | { type: "balance_equation"; title: string; coefficient: number; constant: number; result: number }
  | { type: "source_check"; title: string; claim: string }
  | {
      type: "solid_geometry";
      title: string;
      initial_shape: "cube" | "cuboid";
      length_cm: number;
      width_cm: number;
      height_cm: number;
    }
  | { type: "area_grid"; title: string; length_cm: number; width_cm: number }
  | { type: "pythagoras"; title: string; leg_a: number; leg_b: number }
  | { type: "quadratic_graph"; title: string; coefficient_a: number; coefficient_b: number; constant: number }
  | { type: "electric_circuit"; title: string; voltage_v: number; resistance_ohm: number };

interface LearningActivityBase {
  question: string;
  explanation: string;
  hint: string;
}

export type LearningPostActivity =
  | (LearningActivityBase & {
      type?: "choice";
      options: { id: string; text: string }[];
      correct_option_id: string;
    })
  | (LearningActivityBase & {
      type: "sequence";
      items: { id: string; text: string }[];
      correct_order: string[];
    })
  | (LearningActivityBase & {
      type: "categorize";
      items: { id: string; text: string }[];
      categories: { id: string; label: string }[];
      correct_assignments: Record<string, string>;
    });

export interface LearningPostImportRow {
  id: string;
  objective_code: string;
  subject_id: string;
  grade_level: number;
  post_order: number;
  title: string;
  summary: string;
  duration_minutes: number;
  source_reference: string;
  stages: LearningStage[];
}

export interface LearningPostImportReference {
  objective_code: string;
  objective_description: string;
  subject_id: string;
  subject_name: string;
  grade_level: number;
}

export interface ParsedLearningPostImport {
  fileName: string;
  rows: LearningPostImportRow[];
  errors: { row: number; message: string }[];
}

const REQUIRED_HEADERS = [
  "id", "objective_code", "subject_id", "grade_level", "post_order", "title",
  "summary", "duration_minutes", "source_reference", "stages_json",
] as const;
const STAGE_ORDER = ["temukan", "pahami", "jelajahi", "nalar", "terapkan", "refleksikan"];

function hasOnlyKeys(record: Record<string, unknown>, allowed: readonly string[]) {
  return Object.keys(record).every((key) => allowed.includes(key));
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

function parseDelimited(text: string, delimiter: "," | "\t"): string[][] {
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
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("CSV memiliki tanda kutip yang belum ditutup.");
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function validateStages(value: unknown): value is LearningStage[] {
  if (!Array.isArray(value) || value.length < 4 || value.length > 6) return false;
  let previous = -1;
  let hasPahami = false;
  let hasTerapkan = false;
  for (const stage of value) {
    if (!stage || typeof stage !== "object") return false;
    const record = stage as Record<string, unknown>;
    const rank = STAGE_ORDER.indexOf(String(record.key));
    if (rank <= previous || rank < 0) return false;
    if (typeof record.title !== "string" || record.title.trim().length < 3 || record.title.length > 100) return false;
    if (typeof record.content !== "string" || record.content.trim().length < 40 || record.content.length > 2400) return false;
    if (record.cards !== undefined) {
      if (!Array.isArray(record.cards) || record.cards.length < 1 || record.cards.length > 4) return false;
      if (record.cards.some((card) => {
        if (!card || typeof card !== "object") return true;
        const entry = card as Record<string, unknown>;
        return typeof entry.prompt !== "string" || entry.prompt.trim().length < 3 || entry.prompt.length > 120
          || typeof entry.reveal !== "string" || entry.reveal.trim().length < 10 || entry.reveal.length > 700;
      })) return false;
    }
    if (record.lab !== undefined) {
      if (!record.lab || typeof record.lab !== "object") return false;
      const lab = record.lab as Record<string, unknown>;
      if (typeof lab.title !== "string" || lab.title.trim().length < 3 || lab.title.length > 100) return false;
      if (lab.type === "fraction_model") {
        const fractions = [
          [lab.numerator_a, lab.denominator_a],
          [lab.numerator_b, lab.denominator_b],
        ];
        if (!hasOnlyKeys(lab, ["type", "title", "focus", "numerator_a", "denominator_a", "numerator_b", "denominator_b", "sign_a", "sign_b"])
          || !["parts", "equivalence", "comparison", "operations", "conversion", "signed_operations"].includes(String(lab.focus))
          || fractions.some(([numerator, denominator]) => typeof numerator !== "number" || !Number.isInteger(numerator)
            || typeof denominator !== "number" || !Number.isInteger(denominator) || denominator < 2 || denominator > 100
            || numerator < 0 || numerator > denominator)
          || (lab.sign_a !== -1 && lab.sign_a !== 1) || (lab.sign_b !== -1 && lab.sign_b !== 1)) return false;
      } else if (lab.type === "place_value") {
        if (!hasOnlyKeys(lab, ["type", "title", "initial"]) || typeof lab.initial !== "number" || !Number.isInteger(lab.initial) || lab.initial < 0 || lab.initial > 9999) return false;
      } else if (lab.type === "water_cycle") {
        if (!hasOnlyKeys(lab, ["type", "title"])) return false;
      } else if (lab.type === "balance_equation") {
        if (!hasOnlyKeys(lab, ["type", "title", "coefficient", "constant", "result"])
          || typeof lab.coefficient !== "number" || !Number.isInteger(lab.coefficient) || lab.coefficient < 1 || lab.coefficient > 9
          || typeof lab.constant !== "number" || !Number.isInteger(lab.constant) || lab.constant < -50 || lab.constant > 50
          || typeof lab.result !== "number" || !Number.isInteger(lab.result) || lab.result < -100 || lab.result > 100) return false;
        const solution = (lab.result - lab.constant) / lab.coefficient;
        if (!Number.isInteger(solution) || solution < -10 || solution > 10) return false;
      } else if (lab.type === "source_check") {
        if (!hasOnlyKeys(lab, ["type", "title", "claim"]) || typeof lab.claim !== "string" || lab.claim.trim().length < 20 || lab.claim.length > 300) return false;
      } else if (lab.type === "solid_geometry") {
        const dimensions = [lab.length_cm, lab.width_cm, lab.height_cm];
        if (!hasOnlyKeys(lab, ["type", "title", "initial_shape", "length_cm", "width_cm", "height_cm"])
          || (lab.initial_shape !== "cube" && lab.initial_shape !== "cuboid")
          || dimensions.some((dimension) => typeof dimension !== "number" || !Number.isInteger(dimension) || dimension < 1 || dimension > 12)
          || (lab.initial_shape === "cube" && new Set(dimensions).size !== 1)) return false;
      } else if (lab.type === "area_grid") {
        const dimensions = [lab.length_cm, lab.width_cm];
        if (!hasOnlyKeys(lab, ["type", "title", "length_cm", "width_cm"])
          || dimensions.some((dimension) => typeof dimension !== "number" || !Number.isInteger(dimension) || dimension < 1 || dimension > 12)) return false;
      } else if (lab.type === "pythagoras") {
        const legs = [lab.leg_a, lab.leg_b];
        if (!hasOnlyKeys(lab, ["type", "title", "leg_a", "leg_b"])
          || legs.some((leg) => typeof leg !== "number" || !Number.isInteger(leg) || leg < 3 || leg > 12)) return false;
      } else if (lab.type === "quadratic_graph") {
        if (!hasOnlyKeys(lab, ["type", "title", "coefficient_a", "coefficient_b", "constant"])
          || typeof lab.coefficient_a !== "number" || !Number.isInteger(lab.coefficient_a) || lab.coefficient_a < -3 || lab.coefficient_a > 3 || lab.coefficient_a === 0
          || typeof lab.coefficient_b !== "number" || !Number.isInteger(lab.coefficient_b) || lab.coefficient_b < -10 || lab.coefficient_b > 10
          || typeof lab.constant !== "number" || !Number.isInteger(lab.constant) || lab.constant < -10 || lab.constant > 10) return false;
      } else if (lab.type === "electric_circuit") {
        if (!hasOnlyKeys(lab, ["type", "title", "voltage_v", "resistance_ohm"])
          || typeof lab.voltage_v !== "number" || !Number.isInteger(lab.voltage_v) || lab.voltage_v < 1 || lab.voltage_v > 12
          || typeof lab.resistance_ohm !== "number" || !Number.isInteger(lab.resistance_ohm) || lab.resistance_ohm < 1 || lab.resistance_ohm > 24) return false;
      } else return false;
    }
    if (record.key === "terapkan") {
      const activity = record.activity as Record<string, unknown> | undefined;
      if (!activity || typeof activity.question !== "string" || activity.question.trim().length < 20 || activity.question.length > 500) return false;
      if (typeof activity.explanation !== "string" || activity.explanation.trim().length < 40 || activity.explanation.length > 1800) return false;
      if (typeof activity.hint !== "string" || activity.hint.trim().length < 10 || activity.hint.length > 500) return false;
      const activityType = activity.type ?? "choice";
      if (activityType === "choice") {
        if (!hasOnlyKeys(activity, ["type", "question", "options", "correct_option_id", "explanation", "hint"])) return false;
        if (!Array.isArray(activity.options) || activity.options.length < 2 || activity.options.length > 4) return false;
        const options = activity.options as unknown[];
        if (options.some((option) => !option || typeof option !== "object"
          || typeof (option as Record<string, unknown>).id !== "string"
          || ((option as Record<string, unknown>).id as string).trim().length < 1
          || ((option as Record<string, unknown>).id as string).length > 32
          || typeof (option as Record<string, unknown>).text !== "string"
          || ((option as Record<string, unknown>).text as string).trim().length < 1
          || ((option as Record<string, unknown>).text as string).length > 300)) return false;
        const ids = options.map((option) => (option as Record<string, unknown>).id);
        if (new Set(ids).size !== ids.length || typeof activity.correct_option_id !== "string" || !ids.includes(activity.correct_option_id)) return false;
      } else if (activityType === "sequence") {
        if (!hasOnlyKeys(activity, ["type", "question", "items", "correct_order", "explanation", "hint"])) return false;
        const correctOrder = activity.correct_order;
        if (!Array.isArray(activity.items) || activity.items.length < 2 || activity.items.length > 8
          || !Array.isArray(correctOrder)) return false;
        const items = activity.items as unknown[];
        if (items.some((item) => !item || typeof item !== "object"
          || typeof (item as Record<string, unknown>).id !== "string"
          || ((item as Record<string, unknown>).id as string).trim().length < 1
          || ((item as Record<string, unknown>).id as string).length > 32
          || typeof (item as Record<string, unknown>).text !== "string"
          || ((item as Record<string, unknown>).text as string).trim().length < 1
          || ((item as Record<string, unknown>).text as string).length > 300)) return false;
        const ids = items.map((item) => (item as Record<string, unknown>).id as string);
        if (new Set(ids).size !== ids.length || correctOrder.length !== ids.length
          || correctOrder.some((id) => typeof id !== "string")
          || new Set(correctOrder).size !== ids.length
          || ids.some((id) => !correctOrder.includes(id))
          || ids.every((id, index) => id === correctOrder[index])) return false;
      } else if (activityType === "categorize") {
        if (!hasOnlyKeys(activity, ["type", "question", "items", "categories", "correct_assignments", "explanation", "hint"])) return false;
        if (!Array.isArray(activity.items) || activity.items.length < 2 || activity.items.length > 8
          || !Array.isArray(activity.categories) || activity.categories.length < 2 || activity.categories.length > 4
          || !activity.correct_assignments || typeof activity.correct_assignments !== "object" || Array.isArray(activity.correct_assignments)) return false;
        const items = activity.items as unknown[];
        const categories = activity.categories as unknown[];
        if (items.some((item) => !item || typeof item !== "object"
          || typeof (item as Record<string, unknown>).id !== "string"
          || ((item as Record<string, unknown>).id as string).trim().length < 1
          || ((item as Record<string, unknown>).id as string).length > 32
          || typeof (item as Record<string, unknown>).text !== "string"
          || ((item as Record<string, unknown>).text as string).trim().length < 1
          || ((item as Record<string, unknown>).text as string).length > 300)) return false;
        if (categories.some((category) => !category || typeof category !== "object"
          || typeof (category as Record<string, unknown>).id !== "string"
          || ((category as Record<string, unknown>).id as string).trim().length < 1
          || ((category as Record<string, unknown>).id as string).length > 32
          || typeof (category as Record<string, unknown>).label !== "string"
          || ((category as Record<string, unknown>).label as string).trim().length < 1
          || ((category as Record<string, unknown>).label as string).length > 100)) return false;
        const itemIds = items.map((item) => (item as Record<string, unknown>).id as string);
        const categoryIds = categories.map((category) => (category as Record<string, unknown>).id as string);
        const assignments = activity.correct_assignments as Record<string, unknown>;
        if (new Set(itemIds).size !== itemIds.length || new Set(categoryIds).size !== categoryIds.length
          || Object.keys(assignments).length !== itemIds.length
          || itemIds.some((id) => typeof assignments[id] !== "string" || !categoryIds.includes(assignments[id] as string))) return false;
      } else return false;
    }
    hasPahami ||= record.key === "pahami";
    hasTerapkan ||= record.key === "terapkan";
    previous = rank;
  }
  return hasPahami && hasTerapkan;
}

export async function parseLearningPostImportFile(
  file: File,
  references: readonly LearningPostImportReference[],
): Promise<ParsedLearningPostImport> {
  const fileName = file.name.replace(/[\\/\u0000-\u001f]/g, "_").slice(0, 180) || "impor-materi";
  const extension = fileName.toLowerCase().split(".").pop();
  if (!["xlsx", "csv", "tsv"].includes(extension ?? "")) {
    throw new Error("Format belum didukung. Unggah .xlsx, .csv, atau .tsv.");
  }
  if (file.size === 0 || file.size > 8 * 1024 * 1024) {
    throw new Error("Ukuran berkas harus lebih kecil dari 8 MB.");
  }
  const sheetRows: unknown[][] = extension === "xlsx"
    ? await readSheet(new Uint8Array(await file.arrayBuffer()), 1, { trim: true, worker: false }) as unknown[][]
    : parseDelimited(new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()), extension === "tsv" ? "\t" : ",");
  if (sheetRows.length < 2 || sheetRows.length > 101) {
    throw new Error("Berkas harus memiliki baris judul dan 1 sampai 100 pos materi.");
  }
  const headers = (sheetRows[0] ?? []).map(cellText).map((value) => value.toLowerCase().replace(/[\s-]+/g, "_"));
  const missing = REQUIRED_HEADERS.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Kolom wajib belum ada: ${missing.join(", ")}.`);
  const columns = new Map(headers.map((header, index) => [header, index]));
  const referenceByCode = new Map(references.map((reference) => [reference.objective_code, reference]));
  const rows: LearningPostImportRow[] = [];
  const errors: { row: number; message: string }[] = [];
  const seenIds = new Set<string>();
  for (let index = 1; index < sheetRows.length; index += 1) {
    const cells = sheetRows[index] ?? [];
    if (cells.every((value) => cellText(value) === "")) continue;
    const value = (key: string) => cellText(cells[columns.get(key) ?? -1]);
    try {
      const id = value("id").toLowerCase();
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error("ID pos wajib diisi dengan huruf kecil, angka, dan tanda hubung.");
      if (seenIds.has(id)) throw new Error(`ID ${id} muncul lebih dari sekali.`);
      seenIds.add(id);
      const objectiveCode = value("objective_code");
      const reference = referenceByCode.get(objectiveCode);
      if (!reference) throw new Error(`Tujuan ${objectiveCode || "(kosong)"} tidak tersedia di daftar kurikulum.`);
      const grade = Number(value("grade_level"));
      const order = Number(value("post_order"));
      const duration = Number(value("duration_minutes") || 8);
      if (grade !== reference.grade_level || value("subject_id") !== reference.subject_id) throw new Error("Kelas atau mapel tidak cocok dengan tujuan pembelajaran.");
      if (!Number.isInteger(order) || order < 1 || order > 200) throw new Error("Urutan pos harus berupa angka 1 sampai 200.");
      if (!Number.isInteger(duration) || duration < 3 || duration > 60) throw new Error("Durasi harus berupa angka 3 sampai 60 menit.");
      const title = value("title");
      const summary = value("summary");
      const sourceReference = value("source_reference");
      if (title.length < 3 || title.length > 120) throw new Error("Judul harus berisi 3 sampai 120 karakter.");
      if (summary.length < 10 || summary.length > 320) throw new Error("Ringkasan harus berisi 10 sampai 320 karakter.");
      if (sourceReference.length < 10 || sourceReference.length > 1000) throw new Error("Rujukan harus jelas dan berisi 10 sampai 1.000 karakter.");
      let stages: unknown;
      try { stages = JSON.parse(value("stages_json")); } catch { throw new Error("stages_json bukan JSON yang valid."); }
      if (!validateStages(stages)) throw new Error("Tahap harus berurutan, memuat Pahami dan Terapkan, serta berisi 4–6 langkah dengan penjelasan memadai.");
      rows.push({
        id, objective_code: objectiveCode, subject_id: reference.subject_id,
        grade_level: grade, post_order: order, title, summary,
        duration_minutes: duration, source_reference: sourceReference, stages,
      });
    } catch (error) {
      errors.push({ row: index + 1, message: error instanceof Error ? error.message : "Baris belum valid." });
    }
  }
  if (!rows.length && !errors.length) errors.push({ row: 0, message: "Tidak ada pos materi berisi di dalam berkas." });
  return { fileName, rows, errors };
}
