export interface ExpeditionStop {
  readonly id: string;
  readonly order: number;
  readonly name: string;
  readonly province: string;
  readonly chapterId: string;
  readonly chapterName: string;
  readonly focus: string;
}

const CHAPTERS = [
  {
    id: "sumatra",
    name: "Sumatra",
    stops: [
      {
        id: "sabang",
        name: "Sabang",
        province: "Aceh",
        focus: "Jelajahi kehidupan kepulauan, laut, dan jalur pelayaran di barat Nusantara.",
      },
      {
        id: "banda-aceh",
        name: "Banda Aceh",
        province: "Aceh",
        focus: "Telusuri sejarah Aceh, warisan kota, dan kehidupan masyarakat pesisir.",
      },
      {
        id: "medan",
        name: "Medan",
        province: "Sumatera Utara",
        focus: "Amati keragaman masyarakat dan perubahan kota besar di Sumatera Utara.",
      },
      {
        id: "palembang",
        name: "Palembang",
        province: "Sumatera Selatan",
        focus: "Kenali peran Sungai Musi dalam ruang hidup dan sejarah kota.",
      },
    ],
  },
  {
    id: "jawa-bali",
    name: "Jawa & Bali",
    stops: [
      {
        id: "jakarta",
        name: "Jakarta",
        province: "DKI Jakarta",
        focus: "Pahami tantangan kota pesisir dan kehidupan di pusat metropolitan.",
      },
      {
        id: "bandung",
        name: "Bandung",
        province: "Jawa Barat",
        focus: "Amati hubungan lingkungan dataran tinggi, kreativitas, dan pertumbuhan kota.",
      },
      {
        id: "yogyakarta",
        name: "Yogyakarta",
        province: "DI Yogyakarta",
        focus: "Jelajahi warisan budaya dan peran pendidikan dalam kehidupan kota.",
      },
      {
        id: "denpasar",
        name: "Denpasar",
        province: "Bali",
        focus: "Kenali seni, tradisi, dan pilihan pariwisata yang menghargai lingkungan.",
      },
    ],
  },
  {
    id: "kalimantan",
    name: "Kalimantan",
    stops: [
      {
        id: "pontianak",
        name: "Pontianak",
        province: "Kalimantan Barat",
        focus: "Temukan hubungan kota, Sungai Kapuas, dan kawasan khatulistiwa.",
      },
      {
        id: "palangka-raya",
        name: "Palangka Raya",
        province: "Kalimantan Tengah",
        focus: "Pelajari hutan tropis, keanekaragaman hayati, dan upaya menjaganya.",
      },
      {
        id: "banjarmasin",
        name: "Banjarmasin",
        province: "Kalimantan Selatan",
        focus: "Amati kehidupan masyarakat dan lingkungan lahan basah.",
      },
      {
        id: "samarinda",
        name: "Samarinda",
        province: "Kalimantan Timur",
        focus: "Jelajahi hubungan Sungai Mahakam, permukiman, dan perkembangan kota.",
      },
    ],
  },
  {
    id: "sulawesi",
    name: "Sulawesi",
    stops: [
      {
        id: "makassar",
        name: "Makassar",
        province: "Sulawesi Selatan",
        focus: "Telusuri peran pelabuhan dan pelayaran dalam sejarah kota.",
      },
      {
        id: "palu",
        name: "Palu",
        province: "Sulawesi Tengah",
        focus: "Kenali bentang alam teluk dan cara masyarakat hidup berdampingan dengan risiko alam.",
      },
      {
        id: "gorontalo",
        name: "Gorontalo",
        province: "Gorontalo",
        focus: "Jelajahi kekayaan budaya dan pentingnya menjaga lingkungan pesisir.",
      },
      {
        id: "manado",
        name: "Manado",
        province: "Sulawesi Utara",
        focus: "Pelajari ekosistem laut dan tanggung jawab merawat kawasan pesisir.",
      },
    ],
  },
  {
    id: "nusa-tenggara",
    name: "Nusa Tenggara",
    stops: [
      {
        id: "mataram",
        name: "Mataram",
        province: "Nusa Tenggara Barat",
        focus: "Kenali keragaman budaya dan alam di kepulauan Lombok.",
      },
      {
        id: "bima",
        name: "Bima",
        province: "Nusa Tenggara Barat",
        focus: "Amati hubungan masyarakat, pesisir, dan bentang alam di Pulau Sumbawa.",
      },
      {
        id: "labuan-bajo",
        name: "Labuan Bajo",
        province: "Nusa Tenggara Timur",
        focus: "Bahas pelestarian alam dan pariwisata bertanggung jawab.",
      },
      {
        id: "kupang",
        name: "Kupang",
        province: "Nusa Tenggara Timur",
        focus: "Jelajahi kehidupan di wilayah kepulauan dan pentingnya mengelola air.",
      },
    ],
  },
  {
    id: "maluku-papua",
    name: "Maluku & Papua",
    stops: [
      {
        id: "ambon",
        name: "Ambon",
        province: "Maluku",
        focus: "Telusuri jejak rempah, kehidupan kepulauan, dan tradisi setempat.",
      },
      {
        id: "ternate",
        name: "Ternate",
        province: "Maluku Utara",
        focus: "Kenali hubungan pulau vulkanik, rempah, dan sejarah perdagangan.",
      },
      {
        id: "jayapura",
        name: "Jayapura",
        province: "Papua",
        focus: "Jelajahi keragaman budaya dan bentang alam Papua.",
      },
      {
        id: "merauke",
        name: "Merauke",
        province: "Papua Selatan",
        focus: "Akhiri ekspedisi dengan mengenal ekosistem dataran rendah dan pesisir.",
      },
    ],
  },
] as const;

export const EXPEDITION_CHAPTERS = CHAPTERS.map((chapter, chapterIndex) => ({
  ...chapter,
  order: chapterIndex + 1,
}));

export const EXPEDITION_STOPS: readonly ExpeditionStop[] =
  EXPEDITION_CHAPTERS.flatMap((chapter) =>
    chapter.stops.map((stop, stopIndex) => ({
      ...stop,
      order: (chapter.order - 1) * 4 + stopIndex + 1,
      chapterId: chapter.id,
      chapterName: chapter.name,
    }))
  );

export function getExpeditionStop(id: unknown): ExpeditionStop | undefined {
  return typeof id === "string"
    ? EXPEDITION_STOPS.find((stop) => stop.id === id)
    : undefined;
}

export function normalizeCompletedExpeditionStops(
  stopIds: readonly string[]
): string[] {
  const completed = new Set(stopIds);
  const ordered: string[] = [];

  for (const stop of EXPEDITION_STOPS) {
    if (!completed.has(stop.id)) break;
    ordered.push(stop.id);
  }

  return ordered;
}

export function getNextExpeditionStop(
  stopIds: readonly string[]
): ExpeditionStop | undefined {
  return EXPEDITION_STOPS[normalizeCompletedExpeditionStops(stopIds).length];
}
