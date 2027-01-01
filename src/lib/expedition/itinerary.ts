export interface ExpeditionStop {
  readonly id: string;
  readonly order: number;
  readonly name: string;
  readonly province: string;
  readonly chapterId: string;
  readonly chapterName: string;
  readonly focus: string;
  readonly coordinates: {
    readonly latitude: number;
    readonly longitude: number;
  };
}

export interface ExpeditionMapPoint {
  readonly x: number;
  readonly y: number;
}

/**
 * Georeferenced extent shared by the Natural Earth coastline and relief maps.
 * The projection is equirectangular, matching the original map assets.
 */
export const EXPEDITION_MAP_BOUNDS = {
  west: 93.3,
  east: 143.8,
  north: 7.3,
  south: -12.4,
  width: 1200,
  height: 440,
} as const;

const CHAPTERS = [
  {
    id: "sumatra",
    name: "Sumatra",
    stops: [
      {
        id: "sabang",
        name: "Sabang",
        province: "Aceh",
        coordinates: { latitude: 5.8927, longitude: 95.3226 },
        focus: "Jelajahi kehidupan kepulauan, laut, dan jalur pelayaran di barat Nusantara.",
      },
      {
        id: "banda-aceh",
        name: "Banda Aceh",
        province: "Aceh",
        coordinates: { latitude: 5.5577, longitude: 95.3222 },
        focus: "Telusuri sejarah Aceh, warisan kota, dan kehidupan masyarakat pesisir.",
      },
      {
        id: "medan",
        name: "Medan",
        province: "Sumatera Utara",
        coordinates: { latitude: 3.5952, longitude: 98.6722 },
        focus: "Amati keragaman masyarakat dan perubahan kota besar di Sumatera Utara.",
      },
      {
        id: "palembang",
        name: "Palembang",
        province: "Sumatera Selatan",
        coordinates: { latitude: -2.9761, longitude: 104.7754 },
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
        coordinates: { latitude: -6.1754, longitude: 106.8272 },
        focus: "Pahami tantangan kota pesisir dan kehidupan di pusat metropolitan.",
      },
      {
        id: "bandung",
        name: "Bandung",
        province: "Jawa Barat",
        coordinates: { latitude: -6.9175, longitude: 107.6191 },
        focus: "Amati hubungan lingkungan dataran tinggi, kreativitas, dan pertumbuhan kota.",
      },
      {
        id: "yogyakarta",
        name: "Yogyakarta",
        province: "DI Yogyakarta",
        coordinates: { latitude: -7.7956, longitude: 110.3695 },
        focus: "Jelajahi warisan budaya dan peran pendidikan dalam kehidupan kota.",
      },
      {
        id: "denpasar",
        name: "Denpasar",
        province: "Bali",
        coordinates: { latitude: -8.6705, longitude: 115.2126 },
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
        coordinates: { latitude: -0.0206, longitude: 109.3414 },
        focus: "Temukan hubungan kota, Sungai Kapuas, dan kawasan khatulistiwa.",
      },
      {
        id: "palangka-raya",
        name: "Palangka Raya",
        province: "Kalimantan Tengah",
        coordinates: { latitude: -2.2096, longitude: 113.9213 },
        focus: "Pelajari hutan tropis, keanekaragaman hayati, dan upaya menjaganya.",
      },
      {
        id: "banjarmasin",
        name: "Banjarmasin",
        province: "Kalimantan Selatan",
        coordinates: { latitude: -3.3186, longitude: 114.5944 },
        focus: "Amati kehidupan masyarakat dan lingkungan lahan basah.",
      },
      {
        id: "samarinda",
        name: "Samarinda",
        province: "Kalimantan Timur",
        coordinates: { latitude: -0.5022, longitude: 117.1536 },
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
        coordinates: { latitude: -5.1477, longitude: 119.4327 },
        focus: "Telusuri peran pelabuhan dan pelayaran dalam sejarah kota.",
      },
      {
        id: "palu",
        name: "Palu",
        province: "Sulawesi Tengah",
        coordinates: { latitude: -0.9003, longitude: 119.8779 },
        focus: "Kenali bentang alam teluk dan cara masyarakat hidup berdampingan dengan risiko alam.",
      },
      {
        id: "gorontalo",
        name: "Gorontalo",
        province: "Gorontalo",
        coordinates: { latitude: 0.5435, longitude: 123.0568 },
        focus: "Jelajahi kekayaan budaya dan pentingnya menjaga lingkungan pesisir.",
      },
      {
        id: "manado",
        name: "Manado",
        province: "Sulawesi Utara",
        coordinates: { latitude: 1.4748, longitude: 124.8421 },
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
        coordinates: { latitude: -8.5833, longitude: 116.1167 },
        focus: "Kenali keragaman budaya dan alam di kepulauan Lombok.",
      },
      {
        id: "bima",
        name: "Bima",
        province: "Nusa Tenggara Barat",
        coordinates: { latitude: -8.4606, longitude: 118.7274 },
        focus: "Amati hubungan masyarakat, pesisir, dan bentang alam di Pulau Sumbawa.",
      },
      {
        id: "labuan-bajo",
        name: "Labuan Bajo",
        province: "Nusa Tenggara Timur",
        coordinates: { latitude: -8.4964, longitude: 119.8877 },
        focus: "Bahas pelestarian alam dan pariwisata bertanggung jawab.",
      },
      {
        id: "kupang",
        name: "Kupang",
        province: "Nusa Tenggara Timur",
        coordinates: { latitude: -10.1772, longitude: 123.6070 },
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
        coordinates: { latitude: -3.6954, longitude: 128.1814 },
        focus: "Telusuri jejak rempah, kehidupan kepulauan, dan tradisi setempat.",
      },
      {
        id: "ternate",
        name: "Ternate",
        province: "Maluku Utara",
        coordinates: { latitude: 0.7893, longitude: 127.3842 },
        focus: "Kenali hubungan pulau vulkanik, rempah, dan sejarah perdagangan.",
      },
      {
        id: "jayapura",
        name: "Jayapura",
        province: "Papua",
        coordinates: { latitude: -2.5916, longitude: 140.6690 },
        focus: "Jelajahi keragaman budaya dan bentang alam Papua.",
      },
      {
        id: "merauke",
        name: "Merauke",
        province: "Papua Selatan",
        coordinates: { latitude: -8.4932, longitude: 140.4018 },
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

export function projectExpeditionStop(
  stop: Pick<ExpeditionStop, "coordinates">
): ExpeditionMapPoint {
  const { latitude, longitude } = stop.coordinates;
  const bounds = EXPEDITION_MAP_BOUNDS;
  return {
    x: ((longitude - bounds.west) / (bounds.east - bounds.west)) * bounds.width,
    y: ((bounds.north - latitude) / (bounds.north - bounds.south)) * bounds.height,
  };
}

/** Returns the itinerary entry immediately after a completed stop. */
export function getFollowingExpeditionStop(
  stop: Pick<ExpeditionStop, "order">
): ExpeditionStop | undefined {
  return EXPEDITION_STOPS[stop.order];
}

/** The explorer rests on the last completed stop; before the first completion it starts at Sabang. */
export function getExpeditionTravelerStop(
  completedCount: number
): ExpeditionStop {
  const safeCount = Number.isFinite(completedCount)
    ? Math.max(0, Math.floor(completedCount))
    : 0;
  const index = Math.max(
    0,
    Math.min(safeCount, EXPEDITION_STOPS.length) - 1
  );
  return EXPEDITION_STOPS[index] ?? EXPEDITION_STOPS[0]!;
}

/** Route segments end at the last stop that has actually been completed. */
export function getCompletedExpeditionRouteSegments(
  completedCount: number
): Array<{ from: ExpeditionStop; to: ExpeditionStop }> {
  const safeCount = Number.isFinite(completedCount)
    ? Math.max(0, Math.min(Math.floor(completedCount), EXPEDITION_STOPS.length))
    : 0;
  return Array.from({ length: Math.max(0, safeCount - 1) }, (_, index) => ({
    from: EXPEDITION_STOPS[index]!,
    to: EXPEDITION_STOPS[index + 1]!,
  }));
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
