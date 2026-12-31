import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const REPO = join(process.cwd(), "src/lib/game/repository.ts");
const ACTIONS = join(process.cwd(), "src/app/play/actions.ts");
const GAME_CLIENT = join(process.cwd(), "src/components/game/GameClient.tsx");

function read(path: string): string {
  return readFileSync(path, "utf8");
}

/**
 * Test ini menjaga aturan akses data yang mudah rusak tanpa disadari.
 *
 * Lapisan repository adalah satu-satunya tempat yang boleh menyentuh tabel.
 * Bila aturan ini dilanggar, isolasi kunci jawaban atau integritas skor bisa
 * hilang tanpa ada test lain yang menangkapnya.
 */
describe("lapisan repository: aturan akses data", () => {
  it("repository tidak pernah membaca tabel kunci jawaban", () => {
    // Membaca question_keys dari aplikasi akan membatalkan seluruh isolasi
    // kunci. Penilaian HARUS lewat RPC grade_answer.
    const source = read(REPO);

    expect(source).not.toMatch(/from\(["']question_keys["']\)/);
    expect(source).not.toContain("correct_option_id");
    expect(source).not.toContain("accepted_answers");
  });

  it("penilaian dilakukan lewat RPC, bukan perbandingan di aplikasi", () => {
    const source = read(REPO);

    expect(source).toContain('rpc("grade_answer"');
  });

  it("pemberian XP dilakukan lewat RPC, bukan insert langsung", () => {
    // Insert langsung ke xp_events akan memungkinkan klien mengarang XP.
    const source = read(REPO);

    expect(source).toContain('rpc("award_session_xp"');
    expect(source).not.toMatch(/from\(["']xp_events["']\)\s*\.insert/);
  });

  it("attempts hanya ditulis, tidak pernah diubah atau dihapus", () => {
    // Riwayat jawaban bersifat append-only; itu dasar integritas skor.
    const source = read(REPO);

    const attemptsUpdate = /from\(["']attempts["']\)[\s\S]{0,80}\.update\(/;
    const attemptsDelete = /from\(["']attempts["']\)[\s\S]{0,80}\.delete\(/;

    expect(source).not.toMatch(attemptsUpdate);
    expect(source).not.toMatch(attemptsDelete);
  });

  it("waktu jawaban dijepit tidak negatif sebelum disimpan", () => {
    // Waktu negatif menandakan manipulasi klien.
    const source = read(REPO);

    expect(source).toMatch(/Math\.max\(0,\s*Math\.round\(input\.elapsedMs\)\)/);
  });

  it("repository tidak mengimpor modul kunci jawaban", () => {
    expect(read(REPO)).not.toContain("answer-keys.server");
  });

  it("menyisipkan rujukan ekspedisi dari registry aplikasi tanpa mengubah skema soal", () => {
    const source = read(REPO);
    expect(source).toContain("EXPEDITION_QUESTION_SOURCES[questionId]");
    expect(source).toContain('"id, prompt, options, question_type, difficulty, grade_level, subject_id, context_ref, objective_id"');
    expect(source).not.toContain("source_url");
  });
});

describe("Server Actions: tidak memercayai klien", () => {
  it("actions tidak menerima skor dari klien", () => {
    // Bila ada parameter skor, klien dapat mengarang nilai.
    const source = read(ACTIONS);

    const signature = source.match(
      /submitSessionAction\([\s\S]*?\):\s*Promise<ScorePayload>/
    );
    expect(signature).not.toBeNull();

    const params = signature?.[0] ?? "";
    expect(params).not.toMatch(/\bscore\b/);
    expect(params).not.toMatch(/\bpoints\b/);
    expect(params).not.toMatch(/\bxp\b/i);
  });

  it("actions tidak mengirim kunci jawaban ke klien", () => {
    const source = read(ACTIONS);

    // toPlayable harus membuang kunci; tidak boleh ada field kunci di payload.
    expect(source).not.toMatch(/correctOptionId:\s*\w/);
    expect(source).not.toMatch(/acceptedAnswers:\s*\w/);
  });

  it("membuat teks umpan balik sejalan dengan hasil penilaian database", () => {
    const source = read(ACTIONS);
    expect(source).toContain("feedback: question ? buildFeedback(question, isCorrect) : a.feedback");
  });

  it("mengirim dan menampilkan tautan rujukan soal tanpa membawa data kunci", () => {
    expect(read(ACTIONS)).toContain("sourceUrl: question.sourceUrl");
    const gameClient = read(GAME_CLIENT);
    expect(gameClient).toContain("href={question.sourceUrl}");
    expect(gameClient).toContain('rel="noopener noreferrer"');
    expect(gameClient).toContain("Lihat sumber rujukan");
  });

  it("umpan balik langsung tidak menerima teks pilihan dari klien atau membocorkan kunci", () => {
    const source = read(ACTIONS);
    const checkStart = source.indexOf(
      "export async function checkAnswerAction("
    );
    const checkAction = source.slice(
      checkStart,
      source.indexOf("export async function submitSessionAction(", checkStart)
    );

    expect(checkAction).not.toContain("responseText");
    expect(checkAction).not.toContain("findCorrectAnswerText");
    expect(checkAction).toContain("correctAnswer: null");
  });

  it("menyatakan bahwa klien tidak boleh menerima kunci", () => {
    const source = read(ACTIONS);
    expect(source).toMatch(/Klien TIDAK PERNAH menerima kunci jawaban/i);
  });

  it("memvalidasi mata pelajaran terhadap jenjang sebelum dipakai", () => {
    const source = read(ACTIONS);

    // Penyaringnya harus bertumpu pada mata pelajaran yang BENAR-BENAR dapat
    // dimainkan, bukan sekadar sah menurut kurikulum.
    //
    // Bedanya penting: mata pelajaran yang sah tetapi belum berisi soal akan
    // lolos penyaringan lama, lalu pemilihan soal turun ke aturan cadangan
    // dan menyajikan soal dari mata pelajaran LAIN. Pemain memilih Bahasa
    // Indonesia dan mendapat soal matematika, tanpa tanda apa pun bahwa
    // permintaannya tidak terpenuhi.
    expect(source).toContain("getPlayableSubjects");
    expect(source).toContain("bolehDimainkan.includes");
  });
});

describe("skema database: isolasi kunci jawaban", () => {
  const migration = read(
    join(process.cwd(), "supabase/migrations/202612230001_curriculum_gameplay.sql")
  );

  it("question_keys tidak memiliki kebijakan SELECT untuk authenticated", () => {
    // Ini pertahanan utama produk. Bila kebijakan ini ditambahkan, kunci
    // jawaban menjadi dapat dibaca siapa pun yang terautentikasi.
    const policies = migration.match(
      /create policy \w+\s*\non public\.question_keys[\s\S]*?;/g
    );

    expect(policies).toBeNull();
  });

  it("attempts tidak memiliki kebijakan UPDATE atau DELETE", () => {
    const updatePolicy = /create policy \w+[\s\S]{0,120}on public\.attempts\s+for update/;
    const deletePolicy = /create policy \w+[\s\S]{0,120}on public\.attempts\s+for delete/;

    expect(migration).not.toMatch(updatePolicy);
    expect(migration).not.toMatch(deletePolicy);
  });

  it("xp_events tidak memiliki kebijakan INSERT", () => {
    // Satu-satunya jalur menulis XP adalah RPC security definer.
    const insertPolicy = /create policy \w+[\s\S]{0,120}on public\.xp_events\s+for insert/;

    expect(migration).not.toMatch(insertPolicy);
  });

  it("seluruh tabel baru mengaktifkan RLS", () => {
    const created = [
      ...migration.matchAll(/create table public\.(\w+)/g),
    ].map((m) => m[1]);

    expect(created.length).toBeGreaterThan(5);

    for (const table of created) {
      expect(
        migration,
        `Tabel ${table} tidak mengaktifkan RLS`
      ).toMatch(
        new RegExp(`alter table public\\.${table}\\s+enable row level security`)
      );
    }
  });

  it("menegakkan aturan kurikulum di level database", () => {
    // "IPAS kelas 8" harus ditolak database, bukan hanya UI.
    expect(migration).toContain("guard_question_curriculum");
    expect(migration).toContain("guard_question_objective");
  });

  it("menyatakan larangan menambah kebijakan SELECT pada kunci jawaban", () => {
    expect(migration).toMatch(
      /JANGAN pernah menambahkan kebijakan SELECT untuk authenticated/i
    );
  });
});
