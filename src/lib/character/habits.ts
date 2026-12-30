/** Small optional reflections based on the seven positive habits. */
export const HABIT_REFLECTIONS = [
  { id: "morning", label: "Mulai pagi dengan tenang", prompt: "Apa satu hal yang bisa kamu siapkan agar pagimu lebih ringan?" },
  { id: "worship", label: "Beribadah sesuai keyakinan keluarga", prompt: "Adakah waktu yang ingin kamu sisihkan untuk beribadah bersama keluarga?" },
  { id: "movement", label: "Bergerak dan berolahraga", prompt: "Gerakan apa yang ingin kamu lakukan sebentar hari ini?" },
  { id: "nutrition", label: "Memilih makanan bergizi", prompt: "Makanan bergizi apa yang ingin kamu nikmati berikutnya?" },
  { id: "learning", label: "Meluangkan waktu untuk belajar", prompt: "Hal apa yang ingin kamu pelajari sedikit lebih jauh?" },
  { id: "community", label: "Membantu orang di sekitar", prompt: "Bantuan kecil apa yang mungkin dibutuhkan orang di sekitarmu?" },
  { id: "rest", label: "Menjaga waktu istirahat malam", prompt: "Apa yang bisa membantumu bersiap beristirahat nanti malam?" },
] as const;

export type HabitReflectionId = (typeof HABIT_REFLECTIONS)[number]["id"];

export function getHabitReflection(id: string) {
  return HABIT_REFLECTIONS.find((habit) => habit.id === id) ?? null;
}
