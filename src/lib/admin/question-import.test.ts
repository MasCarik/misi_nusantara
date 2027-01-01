import { describe, expect, it } from "vitest";
import { parseQuestionImportFile } from "@/lib/admin/question-import.server";

const references = [
  {
    objective_code: "mtk-4-bangun-datar",
    objective_description: "Menghitung keliling dan luas.",
    subject_id: "matematika",
    subject_name: "Matematika",
    grade_level: 4,
  },
];

function csvFile(contents: string, name = "bank.csv") {
  const bytes = new TextEncoder().encode(contents);
  return {
    name,
    size: bytes.byteLength,
    arrayBuffer: async () => bytes.buffer,
  } as File;
}

describe("question spreadsheet import", () => {
  it("reads quoted CSV cells and maps them to a verified learning objective", async () => {
    const file = csvFile(`id,objective_code,subject_id,grade_level,difficulty,question_type,prompt,options_json,correct_option_id,accepted_answers_json,explanation,hint,source_reference,context_ref
,mtk-4-bangun-datar,matematika,4,2,multiple_choice,"Taman berukuran 8 m, bagaimana kelilingnya?","[{""id"":""a"",""text"":""26 m""},{""id"":""b"",""text"":""13 m""}]","a",[],"Keliling didapat dari dua kali jumlah panjang dan lebar, sehingga hasilnya 26 meter.","Jumlahkan dua ukuran sisi berbeda terlebih dahulu.","Buku Matematika kelas 4, bab 3",""
`);
    const result = await parseQuestionImportFile(file, references);
    expect(result.errors).toEqual([]);
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toMatchObject({
      objective_code: "mtk-4-bangun-datar",
      subject_id: "matematika",
      grade_level: 4,
      correct_option_id: "a",
      prompt: "Taman berukuran 8 m, bagaimana kelilingnya?",
      source_reference: "Buku Matematika kelas 4, bab 3",
    });
    expect(result.rows[0].options).toHaveLength(2);
  });

  it("reports a class/objective mismatch and repeated answer options", async () => {
    const file = csvFile(`id,objective_code,subject_id,grade_level,difficulty,question_type,prompt,options_json,correct_option_id,accepted_answers_json,explanation,hint
,mtk-4-bangun-datar,matematika,5,3,multiple_choice,"Pertanyaan cukup panjang untuk validasi?","[{""id"":""a"",""text"":""Sama""},{""id"":""b"",""text"":""sama""}]","a",[],"Pembahasan ini cukup panjang dan menjelaskan alasan jawaban yang dipilih.","Cari informasi paling penting."
,mtk-4-bangun-datar,matematika,4,3,multiple_choice,"Pilihan jawaban diperiksa berbeda?","[{""id"":""a"",""text"":""Sama""},{""id"":""b"",""text"":""sama""}]","a",[],"Pembahasan ini cukup panjang dan menjelaskan alasan jawaban yang dipilih.","Cari informasi paling penting."
`);
    const result = await parseQuestionImportFile(file, references);
    expect(result.rows).toHaveLength(0);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0].message).toContain("Mapel atau kelas tidak cocok");
    expect(result.errors[1].message).toContain("isi pilihan tidak boleh berulang");
  });

  it("rejects unsupported or oversized file types before parsing", async () => {
    const unsupported = csvFile("anything", "bank.xls");
    await expect(parseQuestionImportFile(unsupported, references)).rejects.toThrow(
      "Format belum didukung"
    );
    const tooLarge = {
      name: "bank.csv",
      size: 8 * 1024 * 1024 + 1,
      arrayBuffer: async () => new ArrayBuffer(0),
    } as File;
    await expect(parseQuestionImportFile(tooLarge, references)).rejects.toThrow(
      "Ukuran berkas"
    );
  });
});
