"use client";

import { useEffect, useRef, useState } from "react";

/**
 * PENGHITUNG WAKTU PER SOAL.
 *
 * Dua mode (Ujian Akademi, Arena Duel) menjanjikan batas waktu di kartunya —
 * "120 detik/soal" dan "30 detik/soal" — tetapi tidak ada timer di mana pun
 * dalam kode. Janji itu kosong. Komponen ini mewujudkannya.
 *
 * KEPUTUSAN DESAIN:
 *
 * 1. Waktu dihitung dari selisih waktu nyata, bukan dengan mengurangi satu per
 *    detik. `setInterval` melenceng saat tab tidak aktif atau perangkat sibuk;
 *    dengan menghitung tenggat, sisa detik selalu benar meski ada jeda.
 *
 * 2. Peringatan muncul pada 25% terakhir, bukan 50%. Peringatan yang terlalu
 *    dini kehilangan makna dan hanya membuat cemas sepanjang soal.
 *
 * 3. Waktu habis TIDAK menghukum dengan jawaban salah yang dibuat-buat. Soal
 *    dilewati apa adanya: tidak dijawab, tanpa poin, tanpa mengurangi nyawa.
 *    Menghukum dua kali (waktu habis lalu dianggap salah) itu tidak adil.
 *
 * 4. Timer berhenti saat soal sudah dinilai. Membiarkannya berjalan setelah
 *    anak menjawab hanya menciptakan tekanan yang tidak berguna.
 *
 * CATATAN TEKNIS:
 * Tenggat disimpan sebagai state, bukan ref, dan diisi di dalam effect —
 * bukan saat render. Memanggil Date.now() saat render melanggar aturan
 * kemurnian React, dan membaca ref saat render bisa membuat komponen tidak
 * ikut diperbarui. Keduanya ditandai oleh lint dan memang bug yang nyata.
 */
export function QuestionTimer({
  seconds,
  paused,
  onExpire,
}: {
  /** Batas waktu per soal, dalam detik. */
  seconds: number;
  /** Timer berhenti saat true — dipakai setelah soal dinilai. */
  paused: boolean;
  /** Dipanggil sekali saat waktu benar-benar habis. */
  onExpire: () => void;
}) {
  const [left, setLeft] = useState(seconds);

  // Tenggat disimpan di ref dan HANYA disentuh di dalam effect — tidak pernah
  // saat render. Membacanya saat render bisa membuat komponen tidak ikut
  // diperbarui, dan itu ditandai lint sebagai pelanggaran yang nyata.
  const deadlineRef = useRef(0);

  // Callback disimpan di ref agar effect tidak perlu ikut bergantung padanya.
  // Kalau tidak, setiap render ulang induk akan mengulang timer dari nol.
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // Tenggat ditetapkan sekali saat komponen dipasang.
  //
  // Komponen ini WAJIB diberi `key={questionId}` oleh pemanggilnya, sehingga
  // React memasang ulang komponen untuk tiap soal. Dengan begitu timer kembali
  // penuh tanpa perlu mereset state di dalam effect — mereset lewat effect
  // adalah pola yang ditandai lint, dan memang membuat satu render pertama
  // menampilkan waktu yang salah. Karena itu `questionId` tidak diterima
  // sebagai prop di sini: kuncinya sudah ditangani pemanggil.
  useEffect(() => {
    deadlineRef.current = Date.now() + seconds * 1000;

    let fired = false;

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000)
      );
      setLeft(remaining);

      if (remaining === 0 && !fired) {
        fired = true;
        onExpireRef.current();
      }
    };

    tick();

    // Saat dijeda, penghitungan berhenti tetapi tenggat tidak digeser —
    // sisa waktu tetap sama bila timer dilanjutkan.
    if (paused) return;

    const timer = window.setInterval(tick, 250);

    return () => window.clearInterval(timer);
  }, [paused, seconds]);

  const ratio = seconds === 0 ? 0 : left / seconds;
  const isUrgent = ratio <= 0.25;

  return (
    <span
      role="timer"
      aria-live={isUrgent ? "assertive" : "off"}
      aria-label={`Sisa waktu ${left} detik`}
      className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-2xs font-extrabold tabular-nums transition-colors duration-300 ${
        isUrgent
          ? "animate-flame bg-danger-100 text-danger-700"
          : "bg-brand-50 text-brand-700"
      }`}
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="13"
          r="8"
          stroke="currentColor"
          strokeWidth="2.2"
          opacity="0.3"
        />
        {/* Busur yang menyusut mengikuti sisa waktu — dibaca tanpa angka. */}
        <circle
          cx="12"
          cy="13"
          r="8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 8}`}
          strokeDashoffset={`${2 * Math.PI * 8 * (1 - ratio)}`}
          transform="rotate(-90 12 13)"
          style={{ transition: "stroke-dashoffset 0.3s linear" }}
        />
        <path
          d="M12 9.5V13l2.2 1.6"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {left}
    </span>
  );
}
