import type { SubjectId } from "@/lib/curriculum/framework";

export type LearningPathway = "sd" | "smp";

export interface SubjectLearningGuide {
  readonly title: string;
  readonly description: Readonly<Record<LearningPathway, string>>;
  readonly steps: Readonly<Record<LearningPathway, readonly [string, string, string]>>;
}

const SUBJECT_GUIDES: Readonly<Record<SubjectId, SubjectLearningGuide>> = {
  matematika: {
    title: "Numerasi dan pemecahan masalah",
    description: {
      sd: "Mulai dari situasi yang dekat, kenali pola, lalu coba langkah penyelesaiannya.",
      smp: "Pilih strategi, periksa setiap langkah, dan jelaskan mengapa hasilnya masuk akal.",
    },
    steps: {
      sd: ["Amati situasi", "Cari pola", "Coba hitung"],
      smp: ["Pahami masalah", "Pilih strategi", "Uji hasil"],
    },
  },
  "bahasa-indonesia": {
    title: "Cerita, informasi, dan gagasan",
    description: {
      sd: "Baca petunjuk dalam teks, pahami cerita, lalu temukan gagasan utamanya.",
      smp: "Teliti isi dan sudut pandang teks, bandingkan gagasan, lalu dukung simpulanmu.",
    },
    steps: {
      sd: ["Baca petunjuk", "Pahami cerita", "Temukan gagasan"],
      smp: ["Teliti teks", "Bandingkan makna", "Dukung simpulan"],
    },
  },
  "bahasa-inggris": {
    title: "English in everyday contexts",
    description: {
      sd: "Kenali situasi, pahami kata yang penting, lalu pilih ungkapan yang sesuai.",
      smp: "Gunakan konteks untuk menafsirkan makna dan memilih ungkapan yang tepat.",
    },
    steps: {
      sd: ["Kenali situasi", "Pahami kata", "Pilih ungkapan"],
      smp: ["Baca konteks", "Tafsirkan makna", "Pilih ungkapan"],
    },
  },
  informatika: {
    title: "Berpikir komputasional dan warga digital",
    description: {
      sd: "Belajar mengenali pola dan menggunakan teknologi dengan aman di sekitar kita.",
      smp: "Uraikan masalah, rancang solusi yang dapat diuji, lalu pertimbangkan dampaknya bagi pengguna.",
    },
    steps: {
      sd: ["Amati masalah", "Cari pola", "Uji langkah"],
      smp: ["Uraikan masalah", "Rancang solusi", "Uji dan perbaiki"],
    },
  },
  ipas: {
    title: "Alam dan kehidupan manusia",
    description: {
      sd: "Amati lingkungan sekitar dan hubungkan perubahan alam dengan kehidupan sehari-hari.",
      smp: "Gunakan informasi pada soal untuk menjelaskan hubungan alam dan masyarakat.",
    },
    steps: {
      sd: ["Amati lingkungan", "Cari hubungan", "Jelaskan temuan"],
      smp: ["Pahami pertanyaan", "Hubungkan informasinya", "Jelaskan alasan"],
    },
  },
  ipa: {
    title: "Sains dan penyelidikan",
    description: {
      sd: "Perhatikan gejala alam, cari petunjuk, lalu jelaskan apa yang mungkin terjadi.",
      smp: "Hubungkan konsep dengan informasi pada soal untuk menjelaskan gejala alam.",
    },
    steps: {
      sd: ["Amati gejala", "Cari petunjuk", "Jelaskan sebab"],
      smp: ["Pahami gejala", "Gunakan informasi soal", "Periksa penjelasan"],
    },
  },
  ips: {
    title: "Tempat, sejarah, dan masyarakat",
    description: {
      sd: "Kenali tempat dan peristiwa, lalu hubungkan dengan kehidupan masyarakat.",
      smp: "Pahami informasi wilayah dan sejarah pada soal sebelum menyusun jawaban.",
    },
    steps: {
      sd: ["Kenali tempat", "Hubungkan peristiwa", "Jelaskan dampak"],
      smp: ["Pahami pertanyaan", "Hubungkan informasi", "Jelaskan simpulan"],
    },
  },
  "pendidikan-pancasila": {
    title: "Hidup bersama dan kewargaan",
    description: {
      sd: "Pahami situasi sehari-hari, kenali hak bersama, lalu pilih tindakan yang bertanggung jawab.",
      smp: "Timbang hak, kewajiban, dan aturan saat menilai keputusan dalam kehidupan bersama.",
    },
    steps: {
      sd: ["Kenali situasi", "Pikirkan hak", "Pilih tindakan"],
      smp: ["Uji konteks", "Timbang tanggung jawab", "Berikan alasan"],
    },
  },
  "bahasa-daerah": {
    title: "Bahasa dan ungkapan daerah",
    description: {
      sd: "Kenali kosakata dan ungkapan daerah melalui konteks penggunaannya.",
      smp: "Tafsirkan ungkapan dan pilih makna yang sesuai dengan konteks budaya.",
    },
    steps: {
      sd: ["Kenali kosakata", "Pahami konteks", "Pilih makna"],
      smp: ["Baca ungkapan", "Tafsirkan konteks", "Bandingkan makna"],
    },
  },
  "seni-budaya": {
    title: "Karya, bentuk, dan makna budaya",
    description: {
      sd: "Perhatikan unsur karya dan kenali bagaimana seni hadir dalam kehidupan sekitar.",
      smp: "Bandingkan unsur, fungsi, dan konteks karya sebelum menafsirkan maknanya.",
    },
    steps: {
      sd: ["Amati karya", "Kenali unsur", "Ceritakan makna"],
      smp: ["Amati unsur", "Bandingkan konteks", "Tafsirkan makna"],
    },
  },
  pjok: {
    title: "Gerak, keselamatan, dan kesehatan",
    description: {
      sd: "Kenali pilihan gerak yang aman dan kebiasaan yang mendukung tubuh sehat.",
      smp: "Gunakan alasan kesehatan dan keselamatan untuk menilai pilihan aktivitas.",
    },
    steps: {
      sd: ["Kenali gerak", "Periksa keamanan", "Pilih kebiasaan sehat"],
      smp: ["Pahami kebutuhan", "Nilai risiko", "Pilih tindakan"],
    },
  },
};

export const ALL_SUBJECTS_GUIDE = {
  title: "Jelajah lintas pelajaran",
  description: {
    sd: "Berpindah dari satu pelajaran ke pelajaran lain dengan petunjuk yang konkret dan dekat dengan keseharian.",
    smp: "Hubungkan pengetahuan dari beberapa pelajaran untuk membaca situasi dan memeriksa alasan.",
  },
  steps: {
    sd: ["Temukan petunjuk", "Pahami situasi", "Coba jawaban"],
    smp: ["Baca informasi", "Hubungkan gagasan", "Periksa simpulan"],
  },
} as const;

export function getSubjectLearningGuide(
  subjectId: string | undefined,
  grade: number
) {
  const pathway: LearningPathway = grade <= 6 ? "sd" : "smp";
  const guide = subjectId === undefined
    ? ALL_SUBJECTS_GUIDE
    : Object.hasOwn(SUBJECT_GUIDES, subjectId)
      ? SUBJECT_GUIDES[subjectId as SubjectId]
      : null;

  if (!guide) return null;

  return {
    title: guide.title,
    description: guide.description[pathway],
    steps: guide.steps[pathway],
    pathway,
  } as const;
}

export function hasLearningGuide(subjectId: string): subjectId is SubjectId {
  return Object.hasOwn(SUBJECT_GUIDES, subjectId);
}
