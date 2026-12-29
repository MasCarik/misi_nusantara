const SUBJECT_TAGLINES: Readonly<Record<string, string>> = {
  matematika: "Logika & teka-teki",
  "bahasa-indonesia": "Cerita & kata",
  "bahasa-inggris": "English adventure",
  ipas: "Alam & manusia",
  ipa: "Eksperimen & sains",
  ips: "Peta & masyarakat",
  "pendidikan-pancasila": "Nilai & kebangsaan",
  "bahasa-daerah": "Bahasa & tradisi",
  "seni-budaya": "Seni & kreasi",
  pjok: "Gerak & kesehatan",
};

export function getSubjectTagline(subjectId: string) {
  return SUBJECT_TAGLINES[subjectId] ?? "Jelajahi dan temukan hal baru";
}
