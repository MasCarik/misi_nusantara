import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BANK_ENTRIES } from "../src/lib/game/bank/catalog.server";
import { OBJECTIVE_DESCRIPTIONS } from "../src/lib/game/objectives";

const OUTPUT = resolve(
  process.cwd(),
  "supabase/migrations/20270101170000_lms_curriculum_objective_lessons.sql",
);

type Entry = (typeof BANK_ENTRIES)[number];

function sqlText(value: string): string {
  return `'${value.replaceAll("'", "''")}'`;
}

function sqlJson(value: unknown): string {
  return `${sqlText(JSON.stringify(value))}::jsonb`;
}

function clip(value: string, maxLength: number): string {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const boundary = normalized.lastIndexOf(" ", maxLength - 1);
  return `${normalized.slice(0, boundary > maxLength * 0.65 ? boundary : maxLength - 1).trimEnd()}…`;
}

function titleFrom(description: string): string {
  const title = description
    .replace(/^Peserta didik dapat\s+/i, "")
    .replace(/[.!?]+$/, "")
    .trim();
  return `${title.charAt(0).toLocaleUpperCase("id-ID")}${title.slice(1)}`.slice(0, 120);
}

function validChoice(entry: Entry): boolean {
  const { question, key } = entry;
  return question.type === "multiple_choice"
    && key.questionId === question.id
    && question.editorialReview?.status !== "needs_revision"
    && question.prompt.trim().length >= 20
    && question.prompt.length <= 500
    && question.options.length >= 2
    && question.options.length <= 4
    && question.options.every((option) => option.id.trim().length > 0
      && option.id.length <= 32
      && option.text.trim().length > 0
      && option.text.length <= 300)
    && key.correctOptionId !== null
    && question.options.some((option) => option.id === key.correctOptionId)
    && question.explanation.trim().length >= 40
    && question.explanation.length <= 1800
    && question.hint.trim().length >= 10
    && question.hint.length <= 500;
}

function chooseAtDifficulty(
  pool: readonly Entry[],
  target: number,
  excluded: ReadonlySet<string>,
): Entry | undefined {
  const candidates = pool
    .filter(({ question }) => !excluded.has(question.id))
    .sort((a, b) => {
      const difficultyGap = Math.abs(a.question.difficulty - target)
        - Math.abs(b.question.difficulty - target);
      return difficultyGap || a.question.id.localeCompare(b.question.id);
    });
  if (!candidates.length) return undefined;

  const closestGap = Math.abs(candidates[0]!.question.difficulty - target);
  const closest = candidates.filter(
    ({ question }) => Math.abs(question.difficulty - target) === closestGap,
  );
  return closest[Math.floor((closest.length - 1) / 2)];
}

function chooseLessonExamples(pool: readonly Entry[], grade: number): [Entry, Entry, Entry] {
  const used = new Set<string>();
  const first = chooseAtDifficulty(pool, grade <= 6 ? 2 : 3, used);
  if (!first) throw new Error("Contoh awal tidak tersedia.");
  used.add(first.question.id);
  const second = chooseAtDifficulty(pool, grade <= 6 ? 3 : 4, used);
  if (!second) throw new Error("Contoh pembanding tidak tersedia.");
  used.add(second.question.id);
  const practice = chooseAtDifficulty(pool, grade <= 6 ? 3 : 4, used);
  if (!practice) throw new Error("Latihan penerapan tidak tersedia.");
  return [first, second, practice];
}

function selectConsistentPool(pool: readonly Entry[], subjectId: string): Entry[] {
  if (!pool.length) return [];
  // Objectives can collect several question families over time. Keep a lesson
  // inside one family so its worked examples teach one coherent skill. Local
  // language gets a source-aware tie-breaker because one objective may contain
  // multiple regional forms that must never be mixed in one lesson.
  const families = new Map<string, Entry[]>();
  for (const entry of pool) {
    const familyId = entry.question.id
      .replace(/-d[1-5]-\d+$/i, "")
      .replace(/-\d+$/, "");
    const family = families.get(familyId) ?? [];
    family.push(entry);
    families.set(familyId, family);
  }
  const rankedFamilies = [...families.entries()]
    .map(([id, entries]) => ({
      id,
      entries,
      sourced: entries.filter((entry) => entry.question.editorialReview?.sourceReference?.trim()).length,
    }))
    .filter(({ entries }) => entries.length >= 3)
    .sort((a, b) => subjectId === "bahasa-daerah"
      ? b.sourced - a.sourced || b.entries.length - a.entries.length || a.id.localeCompare(b.id)
      : b.entries.length - a.entries.length || b.sourced - a.sourced || a.id.localeCompare(b.id));
  const selected = rankedFamilies[0]?.entries;
  if (!selected) throw new Error(`Tujuan belum memiliki tiga contoh dalam satu keluarga soal: ${pool[0]?.question.objectiveId ?? "tanpa tujuan"}`);
  return selected;
}

function learningStrategy(subjectId: string, grade: number): string {
  if (subjectId === "matematika") {
    return grade <= 6
      ? "Baca datanya, pilih operasi yang sesuai, hitung bertahap, lalu cek apakah hasilnya masuk akal."
      : "Tentukan aturan atau hubungan yang dipakai, tuliskan langkah berurutan, lalu cek kembali hasilnya.";
  }
  if (["bahasa-indonesia", "bahasa-inggris", "bahasa-daerah"].includes(subjectId)) {
    return grade <= 6
      ? "Perhatikan kata penting dan urutan informasi; cocokkan makna dengan petunjuk di dalam teks."
      : "Bandingkan pilihan dengan informasi, tujuan, dan konteks bahasa; simpulan harus mengikuti petunjuk, bukan sekadar terdengar akrab.";
  }
  if (["ipa", "ipas"].includes(subjectId)) {
    return grade <= 6
      ? "Amati ciri atau perubahan yang disebutkan, lalu hubungkan dengan konsep sains yang sedang dipelajari."
      : "Bedakan pengamatan dari dugaan; gunakan data dan konsep untuk menjelaskan hubungan sebab-akibat.";
  }
  if (subjectId === "ips") {
    return grade <= 6
      ? "Kenali tempat, kegiatan, atau tokoh dalam situasi, lalu hubungkan dengan kehidupan masyarakat."
      : "Hubungkan lokasi, waktu, dan kegiatan masyarakat; periksa apakah simpulan cocok dengan konteks wilayah atau sejarah.";
  }
  if (subjectId === "pendidikan-pancasila") {
    return grade <= 6
      ? "Kenali tindakan dan pihak yang terlibat; hubungkan dengan nilai atau aturan yang berlaku."
      : "Timbang hak, tanggung jawab, dan kepentingan bersama sebelum memilih tindakan.";
  }
  if (subjectId === "seni-budaya") {
    return grade <= 6
      ? "Perhatikan bentuk, warna, bunyi, atau gerak yang disebutkan; hubungkan dengan teknik dan tujuan karya."
      : "Analisis unsur karya dan keputusan pembuatnya; bedakan pengamatan yang terlihat dari tafsiran.";
  }
  if (subjectId === "pjok") {
    return grade <= 6
      ? "Perhatikan aturan dan urutan gerak; pilih cara yang aman untuk tujuan aktivitas."
      : "Nilai teknik, aturan, dan keselamatan saat memilih strategi gerak atau kebugaran.";
  }
  return grade <= 6
    ? "Mulailah dari petunjuk yang tampak, lalu hubungkan dengan gagasan utama."
    : "Tentukan informasi yang relevan, periksa alasan, lalu pastikan simpulan sesuai dengan informasi.";
}

function makeStages(
  description: string,
  grade: number,
  first: Entry,
  second: Entry,
  practice: Entry,
) {
  const outcome = description.replace(/^Peserta didik dapat\s+/i, "");
  const cleanOutcome = outcome.replace(/[.!?]+$/, "").trim();
  const firstPrompt = clip(first.question.prompt, 500);
  const secondPrompt = clip(second.question.prompt, 500);
  const firstExplanation = clip(first.question.explanation, 1450);
  const secondExplanation = clip(second.question.explanation, 1450);
  const strategy = learningStrategy(first.question.subjectId, grade);

  return [
    {
      key: "temukan",
      title: "Mulai dari sebuah petunjuk",
      content: `Perhatikan masalah ini: “${firstPrompt}” Belum perlu memilih jawaban. Tandai informasi yang diberikan dan tanyakan apa yang perlu kamu cari.`,
    },
    {
      key: "pahami",
      title: "Pahami gagasan utamanya",
      content: `Pada pos ini kamu berlatih untuk ${cleanOutcome}. ${strategy} Pada contoh tadi, pembahasannya menunjukkan: ${firstExplanation}`,
    },
    {
      key: "jelajahi",
      title: "Coba pada contoh lain",
      content: `Sekarang amati masalah kedua: “${secondPrompt}” Bandingkan dengan contoh pertama. Apa informasi yang berubah, dan gagasan apa yang masih bisa kamu gunakan?`,
    },
    {
      key: "nalar",
      title: "Periksa alasanmu",
      content: `Jangan berhenti pada pilihan yang terasa akrab. Cocokkan alasan dengan petunjuk dalam soal. Pembahasan contoh kedua memperlihatkan cara memeriksanya: ${secondExplanation}`,
    },
    {
      key: "terapkan",
      title: "Terapkan pada tantangan baru",
      content: "Gunakan gagasan yang baru dipelajari untuk menjawab soal berikut. Setelah memilih, baca pembahasan sampai selesai agar kamu tahu alasan yang mendukung jawaban.",
      activity: {
        type: "choice",
        question: practice.question.prompt,
        options: practice.question.options.map(({ id, text }) => ({ id, text })),
        correct_option_id: practice.key.correctOptionId,
        hint: practice.question.hint,
        explanation: practice.question.explanation,
      },
    },
    {
      key: "refleksikan",
      title: "Bawa strateginya ke depan",
      content: "Sebutkan satu petunjuk yang paling membantumu dan jelaskan bagaimana petunjuk itu mendukung jawaban. Ingat kembali gagasan pada tahap Pahami saat kamu bertemu masalah serupa.",
    },
  ] as const;
}

const entriesByObjective = new Map<string, Entry[]>();
for (const entry of BANK_ENTRIES) {
  if (entry.question.contextRef?.startsWith("expedition-")) continue;
  const list = entriesByObjective.get(entry.question.objectiveId) ?? [];
  list.push(entry);
  entriesByObjective.set(entry.question.objectiveId, list);
}

const lessonsFromBank = Object.entries(OBJECTIVE_DESCRIPTIONS)
  .flatMap(([objectiveCode, description]) => {
    const allEntries = (entriesByObjective.get(objectiveCode) ?? []).filter(validChoice);
    const pool = selectConsistentPool(allEntries, allEntries[0]?.question.subjectId ?? "");
    if (!pool.length) return [];
    const first = pool[0]!.question;
    if (!first.subjectId || first.grade < 4 || first.grade > 9) return [];
    const [exampleOne, exampleTwo, application] = chooseLessonExamples(pool, first.grade);
    if ([exampleOne, exampleTwo, application].some((entry) =>
      entry.question.objectiveId !== objectiveCode
      || entry.question.subjectId !== first.subjectId
      || entry.question.grade !== first.grade
    )) {
      throw new Error(`Contoh materi tidak konsisten dengan tujuan: ${objectiveCode}`);
    }
    const title = titleFrom(description);
    const sourceReferences = [exampleOne, exampleTwo, application]
      .map((entry) => entry.question.editorialReview?.sourceReference?.trim())
      .filter((source): source is string => Boolean(source));
    const bankIds = [exampleOne, exampleTwo, application]
      .map((entry) => entry.question.id)
      .join(", ");
    const sourceReference = [
      `Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Capaian Pembelajaran fase ${first.grade <= 4 ? "B" : first.grade <= 6 ? "C" : "D"}; tujuan belajar ${objectiveCode}.`,
      `Contoh, latihan, dan pembahasan diturunkan dari bank soal Misi Nusantara (${bankIds}).`,
      ...sourceReferences,
    ].join(" ");

    const localLanguageNote = first.subjectId === "bahasa-daerah"
      ? " Contoh menggunakan ragam bahasa yang disebutkan di dalam soal; kosakata dan tingkat tutur dapat berbeda di daerah lain."
      : "";
    const lesson = {
      id: `lms-${objectiveCode}`,
      objectiveCode,
      subjectId: first.subjectId,
      grade: first.grade,
      title,
      summary: `Pelajari gagasan utama melalui dua contoh bertahap, lalu terapkan strategi pada soal baru.${localLanguageNote}`,
      duration: 10,
      sourceReference: clip(sourceReference, 1000),
      stages: makeStages(description, first.grade, exampleOne, exampleTwo, application),
    };
    if (lesson.title.length < 3 || lesson.summary.length > 320 || lesson.sourceReference.length < 10) {
      throw new Error(`Metadata materi tidak valid: ${objectiveCode}`);
    }
    if (lesson.stages.length < 4 || lesson.stages.length > 6
      || !lesson.stages.some((stage) => stage.key === "pahami")
      || !lesson.stages.some((stage) => stage.key === "terapkan")) {
      throw new Error(`Tahap materi tidak lengkap: ${objectiveCode}`);
    }
    for (const stage of lesson.stages) {
      if (stage.title.length < 3 || stage.title.length > 100
        || stage.content.trim().length < 40 || stage.content.length > 2400) {
        throw new Error(`Panjang tahap tidak valid: ${objectiveCode}/${stage.key}`);
      }
      if (stage.key === "terapkan") {
        const activity = stage.activity;
        if (!activity || activity.question.trim().length < 20 || activity.question.length > 500
          || activity.explanation.trim().length < 40 || activity.explanation.length > 1800
          || activity.hint.trim().length < 10 || activity.hint.length > 500
          || activity.options.length < 2 || activity.options.length > 4
          || !activity.options.some((option) => option.id === activity.correct_option_id)) {
          throw new Error(`Aktivitas terapan tidak valid: ${objectiveCode}`);
        }
      }
    }
    return [lesson];
  })
  .sort((a, b) => a.grade - b.grade
    || a.subjectId.localeCompare(b.subjectId)
    || a.objectiveCode.localeCompare(b.objectiveCode));

const manuallyAuthoredLessons = [
  {
    id: "lms-mtk-7-bilangan-bulat",
    objectiveCode: "mtk-7-bilangan-bulat",
    subjectId: "matematika",
    grade: 7,
    title: "Bilangan prima dan faktorisasi",
    summary: "Kenali bilangan prima, uraikan bilangan menjadi faktor prima, lalu periksa hasilnya.",
    duration: 10,
    sourceReference: "Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Matematika Fase D; tujuan belajar mtk-7-bilangan-bulat pada katalog Misi Nusantara. Definisi dan perhitungan ditulis berdasarkan sifat bilangan prima.",
    stages: [
      {
        key: "temukan",
        title: "Cari pembagi yang tepat",
        content: "Ada dua kartu bilangan, 29 dan 33. Ukurannya hampir sama, tetapi belum tentu sifatnya sama. Cari pembagi selain 1 dan bilangan itu sendiri untuk menentukan apakah sebuah bilangan prima.",
      },
      {
        key: "pahami",
        title: "Pahami arti bilangan prima",
        content: "Bilangan prima memiliki tepat dua faktor positif: 1 dan dirinya sendiri. Untuk memeriksa 29, uji bilangan prima sampai akar 29, yaitu 2, 3, dan 5. Tidak satu pun membagi 29 dengan sisa nol, jadi 29 adalah bilangan prima.",
        cards: [{
          prompt: "Apakah 51 merupakan bilangan prima?",
          reveal: "Bukan. Jumlah digitnya 5 + 1 = 6, sehingga 51 habis dibagi 3: 51 = 3 × 17.",
        }],
      },
      {
        key: "jelajahi",
        title: "Uraikan menjadi faktor prima",
        content: "Uraikan 84 dengan membagi bilangan itu memakai faktor prima: 84 = 2 × 42 = 2 × 2 × 21 = 2² × 3 × 7. Berhenti ketika semua faktor di ujung uraian sudah prima.",
      },
      {
        key: "nalar",
        title: "Uji klaim faktorisasi",
        content: "Seseorang menyatakan bahwa faktorisasi prima 180 adalah 2² × 3² × 5. Periksa dua hal: apakah hasil kalinya kembali menjadi 180, dan apakah setiap faktor selain pangkatnya merupakan bilangan prima? Keduanya harus terpenuhi.",
      },
      {
        key: "terapkan",
        title: "Faktorkan bilangan baru",
        content: "Bagi bilangan dengan faktor prima terkecil yang membagi habis. Teruskan pada hasil bagi sampai semua faktor merupakan bilangan prima.",
        activity: {
          type: "choice",
          question: "Manakah faktorisasi prima lengkap dari 90?",
          options: [
            { id: "a", text: "2 × 3² × 5" },
            { id: "b", text: "2² × 3 × 5" },
            { id: "c", text: "2 × 3 × 5²" },
            { id: "d", text: "3² × 10" },
          ],
          correct_option_id: "a",
          hint: "Bagi 90 dengan prima terkecil yang membagi habis, lalu faktorkan hasilnya lagi.",
          explanation: "90 = 2 × 45 = 2 × 3 × 15 = 2 × 3 × 3 × 5 = 2 × 3² × 5. Pilihan 3² × 10 memang bernilai 90, tetapi 10 bukan bilangan prima sehingga faktornya belum lengkap.",
        },
      },
      {
        key: "refleksikan",
        title: "Cek cara berpikirmu",
        content: "Jelaskan mengapa uraian faktor harus berakhir pada bilangan prima. Sebutkan satu cara cepat yang dapat membantumu memeriksa apakah bilangan habis dibagi 3.",
      },
    ],
  },
  {
    id: "lms-mtk-9-transformasi",
    objectiveCode: "mtk-9-transformasi",
    subjectId: "matematika",
    grade: 9,
    title: "Transformasi titik pada bidang koordinat",
    summary: "Baca perubahan koordinat pada translasi, refleksi, dan rotasi dengan aturan yang tepat.",
    duration: 10,
    sourceReference: "Keputusan Kepala BSKAP Nomor 046/H/KR/2025, Matematika Fase D; tujuan belajar mtk-9-transformasi pada katalog Misi Nusantara. Aturan koordinat memakai bidang Kartesius dengan sumbu y positif ke atas.",
    stages: [
      {
        key: "temukan",
        title: "Amati perubahan posisi",
        content: "Titik A berada pada koordinat (2, −1). Bayangkan titik itu digeser 3 satuan ke kanan dan 4 satuan ke atas. Tentukan koordinat baru dengan memperhatikan arah setiap pergeseran.",
      },
      {
        key: "pahami",
        title: "Gunakan aturan transformasi",
        content: "Translasi oleh vektor (a, b) mengubah titik (x, y) menjadi (x + a, y + b). Bergerak ke kanan menambah x, ke kiri mengurangi x, ke atas menambah y, dan ke bawah mengurangi y. Pada contoh awal, (2, −1) menjadi (2 + 3, −1 + 4) = (5, 3).",
        cards: [{
          prompt: "Apa yang berubah saat titik dicerminkan pada sumbu x?",
          reveal: "Koordinat x tetap, sedangkan tanda koordinat y berbalik: (x, y) menjadi (x, −y).",
        }],
      },
      {
        key: "jelajahi",
        title: "Bandingkan dengan pencerminan",
        content: "Titik B(4, −2) dicerminkan terhadap sumbu x. Koordinat x tetap 4 dan tanda koordinat y berbalik, sehingga bayangannya B′(4, 2). Pencerminan mengubah posisi berdasarkan garis cermin, bukan menambah vektor seperti translasi.",
      },
      {
        key: "nalar",
        title: "Periksa arah rotasi",
        content: "Klaim: rotasi 90° berlawanan arah jarum jam terhadap titik pusat O mengubah (3, 1) menjadi (1, −3). Uji klaim itu memakai aturan rotasi berlawanan arah jarum jam, (x, y) menjadi (−y, x). Perhatikan tanda koordinat agar arah putarnya tidak tertukar.",
      },
      {
        key: "terapkan",
        title: "Terapkan aturan rotasi",
        content: "Untuk rotasi 90° berlawanan arah jarum jam dengan pusat O, tukar posisi koordinat lalu ubah tanda koordinat pertama. Terapkan aturan itu pada titik yang diberikan.",
        activity: {
          type: "choice",
          question: "Titik P(2, −5) diputar 90° berlawanan arah jarum jam dengan pusat O. Di mana bayangannya?",
          options: [
            { id: "a", text: "(5, 2)" },
            { id: "b", text: "(−5, −2)" },
            { id: "c", text: "(−2, 5)" },
            { id: "d", text: "(2, −5)" },
          ],
          correct_option_id: "a",
          hint: "Gunakan aturan (x, y) → (−y, x) untuk rotasi 90° berlawanan arah jarum jam.",
          explanation: "Untuk P(2, −5), aturan (x, y) → (−y, x) memberi (−(−5), 2) = (5, 2). Koordinat pertama menjadi positif 5 karena lawan dari −5 adalah 5.",
        },
      },
      {
        key: "refleksikan",
        title: "Cek pemahamanmu",
        content: "Bandingkan translasi, pencerminan pada sumbu x, dan rotasi 90° berlawanan arah jarum jam. Sebutkan perubahan koordinat yang menjadi petunjuk untuk membedakan ketiganya.",
      },
    ],
  },
] as const;

const lessons = [...lessonsFromBank, ...manuallyAuthoredLessons]
  .sort((a, b) => a.grade - b.grade
    || a.subjectId.localeCompare(b.subjectId)
    || a.objectiveCode.localeCompare(b.objectiveCode));

if (!lessons.length) throw new Error("Katalog materi tidak menghasilkan pos.");
const objectiveCodes = new Set(lessons.map((lesson) => lesson.objectiveCode));
if (objectiveCodes.size !== lessons.length) throw new Error("Ada tujuan materi yang ganda.");
const missingObjectives = [...entriesByObjective.keys()].filter((objectiveCode) => !objectiveCodes.has(objectiveCode));
if (missingObjectives.length) throw new Error(`Tujuan tanpa pos materi: ${missingObjectives.join(", ")}`);
const activeObjectiveCodes = Object.keys(OBJECTIVE_DESCRIPTIONS).filter((objectiveCode) => !objectiveCode.startsWith("expedition-"));
const missingActiveObjectives = activeObjectiveCodes.filter((objectiveCode) => !objectiveCodes.has(objectiveCode));
if (missingActiveObjectives.length) throw new Error(`Tujuan aktif tanpa pos materi: ${missingActiveObjectives.join(", ")}`);
const expectedRoutes = new Set(BANK_ENTRIES
  .filter((entry) => !entry.question.contextRef?.startsWith("expedition-"))
  .map(({ question }) => `${question.grade}:${question.subjectId}`));
const lessonRoutes = new Set(lessons.map((lesson) => `${lesson.grade}:${lesson.subjectId}`));
const missingRoutes = [...expectedRoutes].filter((route) => !lessonRoutes.has(route));
if (missingRoutes.length) throw new Error(`Kelas-mapel tanpa jalur materi: ${missingRoutes.join(", ")}`);

const values = lessons.map((lesson) => `  (
    ${sqlText(lesson.id)}, ${sqlText(lesson.objectiveCode)}, ${lesson.grade}::smallint,
    ${sqlText(lesson.subjectId)}, ${sqlText(lesson.title)}, ${sqlText(lesson.summary)},
    ${lesson.duration}::smallint, ${sqlText(lesson.sourceReference)}, ${sqlJson(lesson.stages)}
  )`);

const migration = `-- Curated LMS lesson paths for every non-expedition learning objective in the bank.
-- Examples, hints, answer keys, and explanations are selected together from the same objective.
-- Re-running the migration does not duplicate published objective lessons.
begin;

do $seed$
declare
  editor_id uuid;
  lesson record;
  objective_seed record;
  objective_id_value text;
  topic_id_value uuid;
  next_order smallint;
begin
  select account.id into editor_id
  from auth.users account
  where pg_catalog.lower(account.email) = 'jrjoehero@gmail.com'
    and account.email_confirmed_at is not null
  limit 1;
  if editor_id is null then
    raise exception 'Verified Misi Nusantara content editor jrjoehero@gmail.com is required to publish LMS lessons.';
  end if;

  for objective_seed in
    select * from (values
      ('mtk-7-bilangan-bulat', 7::smallint, 'Peserta didik dapat mengidentifikasi bilangan prima dan faktorisasi.'),
      ('mtk-9-transformasi', 9::smallint, 'Peserta didik dapat menerapkan transformasi geometri.')
    ) as seed(code, grade_level, description)
  loop
    select topic.id into topic_id_value
    from public.topics topic
    where topic.subject_id = 'matematika'
      and topic.grade_level = objective_seed.grade_level
      and topic.name = 'Bank utama Misi Nusantara - Kelas ' || objective_seed.grade_level::text
    order by topic.id
    limit 1;
    if topic_id_value is null then
      raise exception 'Mathematics topic for objective % is missing.', objective_seed.code;
    end if;

    insert into public.learning_objectives (
      id, topic_id, code, description, pancasila_dimensions
    ) values (
      objective_seed.code, topic_id_value, objective_seed.code,
      objective_seed.description, array['bernalar-kritis']::text[]
    ) on conflict (code) do nothing;

    select objective.id into objective_id_value
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = objective_seed.code
      and topic.grade_level = objective_seed.grade_level
      and topic.subject_id = 'matematika';
    if objective_id_value is null then
      raise exception 'Mathematics objective % is missing or mismatched.', objective_seed.code;
    end if;
  end loop;

  for lesson in
    select * from (values
${values.join(",\n")}
    ) as seed(post_id, objective_code, grade_level, subject_id, title, summary, duration_minutes, source_reference, stages)
  loop
    select objective.id into objective_id_value
    from public.learning_objectives objective
    join public.topics topic on topic.id = objective.topic_id
    where objective.code = lesson.objective_code
      and topic.grade_level = lesson.grade_level
      and topic.subject_id = lesson.subject_id;
    if objective_id_value is null then
      raise exception 'LMS objective is missing or mismatched: %', lesson.objective_code;
    end if;
    if not public.learning_post_stages_valid(lesson.stages) then
      raise exception 'Generated LMS lesson does not pass stage validation: %', lesson.post_id;
    end if;

    if not exists (
      select 1 from public.learning_posts existing
      where existing.objective_id = objective_id_value and existing.is_published
    ) then
      select (coalesce(pg_catalog.max(existing.post_order), 0) + 1)::smallint
        into next_order
      from public.learning_posts existing
      where existing.grade_level = lesson.grade_level
        and existing.subject_id = lesson.subject_id;

      insert into public.learning_posts (
        id, subject_id, grade_level, post_order, objective_id, title, summary,
        duration_minutes, stages, source_reference, is_published,
        created_by, published_by, published_at, created_at, updated_at
      ) values (
        lesson.post_id, lesson.subject_id, lesson.grade_level, next_order, objective_id_value,
        lesson.title, lesson.summary, lesson.duration_minutes, lesson.stages,
        lesson.source_reference, true, editor_id, editor_id,
        pg_catalog.now(), pg_catalog.now(), pg_catalog.now()
      ) on conflict (id) do nothing;
    end if;
  end loop;
end;
$seed$;

commit;
`;

writeFileSync(OUTPUT, migration, "utf8");
process.stdout.write(`Wrote ${OUTPUT}: ${lessons.length} objective-linked lesson seeds across ${lessonRoutes.size} class-subject paths.\n`);
