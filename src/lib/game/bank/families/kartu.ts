/**
 * PEMBANGKIT SOAL DARI KARTU FAKTA.
 *
 * ============================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================
 *
 * Bank Matematika mencapai ribuan soal bukan karena ada ribuan soal yang
 * ditulis manusia, melainkan karena yang ditulis manusia adalah POLANYA dan
 * generator yang membuat variasinya. Mata pelajaran lain memerlukan hal yang
 * sama: Bahasa Indonesia, IPA, IPS, dan PJOK tidak mungkin mencapai stok
 * sebesar Matematika bila setiap butir harus diketik satu per satu.
 *
 * Tetapi mata pelajaran non-Matematika TIDAK BOLEH memakai pola Matematika.
 * Soal Matematika dapat dibangkitkan dari angka acak karena hasilnya selalu
 * dapat dihitung; soal bahasa dan sosial tidak demikian. Kalimat yang disusun
 * acak menghasilkan soal yang jawabannya dapat diperdebatkan — dan soal seperti
 * itu LEBIH BURUK daripada tidak ada soal, karena ia mengajarkan bahwa ada satu
 * jawaban mutlak padahal yang diuji adalah kesepakatan pemakaian.
 *
 * Karena itu berkas ini memakai jalan tengah yang dapat
 * dipertanggungjawabkan: KARTU FAKTA.
 *
 * ============================================================
 * CARA KERJANYA
 * ============================================================
 *
 * Satu kartu mewakili satu hal yang nyata — "angklung", "fotosintesis",
 * "norma hukum" — beserta beberapa FAKTA tentangnya, masing-masing diberi
 * nama:
 *
 *     { nama: "angklung",
 *       fakta: { asal: "Jawa Barat", bahan: "bambu", cara: "digoyangkan" } }
 *
 * Setiap (kartu × fakta) menjadi satu soal: "Angklung dimainkan dengan cara?"
 * → "digoyangkan". Satu kartu karena itu menghasilkan tiga sampai lima soal,
 * dan jumlahnya bertambah dengan menambah kartu — bukan dengan mengulang.
 *
 * ============================================================
 * SOAL MAJU DAN SOAL BALIK — DUA SOAL DARI SATU FAKTA
 * ============================================================
 *
 * Satu fakta dapat ditanyakan dari dua arah, dan keduanya soal yang sungguh
 * berbeda:
 *
 *   MAJU   : "Angklung berasal dari daerah?"      → "Jawa Barat"
 *   BALIK  : "Alat musik dari Jawa Barat adalah?" → "angklung"
 *
 * Ini bukan cara memperbanyak soal dengan mengulang. Mengingat fakta dari arah
 * sebaliknya menuntut kemampuan yang berbeda — anak yang dapat menyebutkan asal
 * sebuah alat musik belum tentu dapat menyebutkan alat musik apa yang berasal
 * dari suatu daerah. Keduanya dipakai dalam pengajaran yang wajar, dan
 * membedakannya membuat penilaian capaian lebih jujur.
 *
 * Karena itu soal balik hanya dibuat bila penulis datanya menuliskannya —
 * `tanyaBalik` bersifat opsional. Bidang yang tidak masuk akal ditanyakan dari
 * arah sebaliknya cukup dibiarkan tanpa `tanyaBalik`, dan ia tetap menghasilkan
 * satu soal.
 *
 * ============================================================
 * MENGAPA PENGECOHNYA AMBIL DARI KARTU LAIN — INI INTI MUTUNYA
 * ============================================================
 *
 * Pengecoh untuk fakta "asal" diambil dari fakta "asal" kartu LAIN, bukan dari
 * fakta "bahan". Dua alasan, dan keduanya menentukan apakah soalnya bermutu:
 *
 *   1. Pengecohnya MASUK AKAL. Pilihan untuk "Angklung berasal dari?" berbunyi
 *      "Jawa Barat / Sulawesi Utara / Bali / Papua" — semuanya daerah, sehingga
 *      anak benar-benar harus tahu. Bila pengecohnya diambil sembarangan,
 *      pilihannya berbunyi "Jawa Barat / bambu / digoyangkan" dan jawabannya
 *      dapat ditebak tanpa memahami apa pun.
 *
 *   2. Pengecohnya TIDAK SALAH SECARA FAKTUAL. Setiap pengecoh adalah jawaban
 *      yang BENAR untuk kartu lain. Karena itu tidak ada pilihan yang secara
 *      faktual keliru — anak yang salah memilih sedang tertukar antara dua hal
 *      yang nyata, dan itulah kekeliruan yang ingin dideteksi.
 *
 * Pada soal BALIK, pengecohnya adalah NAMA kartu lain — sebab yang ditanyakan
 * memang nama. Pilihan untuk "Alat musik dari Jawa Barat adalah?" berbunyi
 * "angklung / kolintang / sasando / tifa", yaitu nama alat musik lain yang
 * nyata.
 *
 * Inilah yang membuat generator ini aman untuk mata pelajaran non-Matematika:
 * ia tidak pernah mengarang fakta. Ia hanya menanyakan fakta yang sudah ditulis
 * manusia, dengan urutan dan pengecoh yang dipilih generator.
 *
 * ============================================================
 * SYARAT YANG HARUS DIPENUHI PEMAKAI
 * ============================================================
 *
 * Setiap bidang harus punya CUKUP NILAI BERBEDA di seluruh kartu. Bila semua
 * kartu punya "asal" yang sama, pengecohnya tidak akan cukup dan perakitan bank
 * gagal dengan pesan yang jelas — bukan menghasilkan soal cacat.
 */

import { choices } from "../choices";
import type { BankEntry, QuestionFamily } from "../types";
import type { DifficultyLevel } from "@/lib/game/types";

/**
 * Satu fakta tentang satu hal.
 *
 * `nama` adalah hal yang dibicarakan ("angklung"), dan `fakta` memetakan nama
 * bidang ke nilainya. Bidang yang tidak ada pada sebuah kartu dilewati begitu
 * saja, sehingga kartu boleh punya bidang yang tidak dimiliki kartu lain —
 * misalnya hanya sebagian alat musik yang punya bidang "bahan".
 */
export interface Kartu {
  readonly nama: string;
  readonly fakta: Readonly<Record<string, string>>;
}

/**
 * Satu bidang fakta yang ditanyakan.
 *
 * `tanya` menerima nama kartunya supaya pertanyaannya dapat disesuaikan —
 * "Angklung berasal dari daerah mana?" terasa janggal bila nama kartunya
 * berupa kegiatan seperti "fotosintesis". Karena itu bentuk pertanyaan
 * ditentukan penulis datanya, bukan dipaksakan generator.
 */
export interface Bidang {
  /** Kunci bidang di dalam `Kartu.fakta`. */
  readonly kunci: string;
  /** Pertanyaan yang ditampilkan, memakai nama kartu. */
  readonly tanya: (nama: string) => string;
  /** Mengapa jawabannya benar — dipakai menyusun pembahasan. */
  readonly alasan: (nama: string, nilai: string) => string;
  /**
   * Pertanyaan arah sebaliknya: nilai fakta diberikan, nama kartu yang dicari.
   *
   * Menerima nama dan nilainya, supaya kalimatnya dapat disesuaikan. Bila tidak
   * diisi, bidang ini hanya menghasilkan soal maju — dan itu memang yang benar
   * untuk bidang yang janggal bila ditanyakan terbalik.
   */
  readonly tanyaBalik?: (nama: string, nilai: string) => string;
  /**
   * Bobot kesulitan relatif bidang ini.
   *
   * Bidang yang menuntut hafalan lebih dalam — misalnya nama ilmiah — dapat
   * diberi bobot lebih tinggi daripada bidang yang mudah.
   */
  readonly bobot?: number;
}

/**
 * Membesarkan huruf pertama sebuah kalimat.
 *
 * Diperlukan karena `alasan` disusun dengan menyisipkan NAMA KARTU, dan nama
 * kartu ditulis dengan huruf kecil — "senam irama", "angklung", "norma hukum".
 * Itu benar di tengah kalimat, tetapi salah di awal kalimat: pembahasan yang
 * berbunyi "…tubuh yang berbeda. senam irama dimulai dari posisi berdiri."
 * tampak seperti kesalahan ketik, dan anak yang sedang belajar menulis justru
 * diajari hal yang keliru.
 *
 * Nama kartu sengaja TIDAK ditulis kapital di datanya: ia dipakai di tengah
 * pertanyaan ("Bagian tubuh yang dilatih oleh push up adalah?") yang akan
 * menjadi janggal bila tertulis "Push Up". Karena itu penyesuaiannya dilakukan
 * di sini, saat kalimatnya benar-benar dirangkai.
 */
function besarkanAwal(kalimat: string): string {
  return kalimat.charAt(0).toUpperCase() + kalimat.slice(1);
}

/** Membangun satu keluarga soal dari sekumpulan kartu fakta. */
export function keluargaDariKartu(opsi: {
  readonly id: string;
  readonly subjectId: string;
  readonly grade: number;
  readonly objectiveId: string;
  readonly kartu: readonly Kartu[];
  readonly bidang: readonly Bidang[];
  /** Kalimat pembuka pembahasan. */
  readonly pembuka: string;
  readonly hint: string;
  /**
   * Jumlah soal yang diminta.
   *
   * TIDAK BOLEH melebihi jumlah soal unik yang dapat dihasilkan. Perakitan bank
   * membuang soal yang pertanyaannya kembar, sehingga meminta lebih banyak
   * daripada yang tersedia akan gagal — dan itu memang yang diinginkan: "300
   * soal" yang sebenarnya 60 soal yang diulang lima kali akan membuat skor
   * menyesatkan.
   */
  readonly count: number;
  readonly difficultyMix?: Readonly<Record<DifficultyLevel, number>>;
}): QuestionFamily {
  const { kartu, bidang } = opsi;

  /**
   * Seluruh soal yang mungkin, disusun sekali di sini.
   *
   * Disusun di luar `build` supaya `build` hanya perlu memilih satu di
   * antaranya, dan hasilnya tetap murni terhadap `rng`. Setiap butir membawa
   * sendiri cara menyusun pertanyaannya, jawabannya, dan dari mana pengecohnya
   * diambil — sehingga soal maju dan soal balik dapat diperlakukan sama.
   */
  const butir: readonly ButirSoal[] = kartu.flatMap((k) => {
    const hasil: ButirSoal[] = [];
    for (const f of bidang) {
      const nilai = k.fakta[f.kunci];
      if (nilai === undefined) continue;

      hasil.push({
        prompt: f.tanya(k.nama),
        jawab: nilai,
        alasan: f.alasan(k.nama, nilai),
        // Pengecoh: nilai bidang yang sama pada kartu lain.
        sumberPengecoh: "nilai",
        kunciBidang: f.kunci,
      });

      if (f.tanyaBalik) {
        hasil.push({
          prompt: f.tanyaBalik(k.nama, nilai),
          jawab: k.nama,
          alasan: f.alasan(k.nama, nilai),
          // Pengecoh: nama kartu lain.
          sumberPengecoh: "nama",
          kunciBidang: f.kunci,
        });
      }
    }
    return hasil;
  });

  return {
    id: opsi.id,
    subjectId: opsi.subjectId,
    grade: opsi.grade,
    objectiveId: opsi.objectiveId,
    type: "multiple_choice",
    count: opsi.count,
    difficultyMix: opsi.difficultyMix ?? { 1: 25, 2: 30, 3: 25, 4: 12, 5: 8 },

    build(rng, index, difficulty): BankEntry {
      const dipilih = butir[(index + rng.int(butir.length)) % butir.length]!;

      /**
       * Pengecoh diambil lebih banyak daripada tiga, supaya penyaringan di
       * `choices` — yang membuang pengecoh kebetulan sama dengan jawaban benar
       * — tidak pernah membuat jumlah pilihan menjadi kurang.
       */
      const pengecoh: string[] = [];
      for (const lain of rng.shuffle(kartu)) {
        if (pengecoh.length >= 6) break;
        const kandidat =
          dipilih.sumberPengecoh === "nama" ? lain.nama : lain.fakta[dipilih.kunciBidang];
        if (
          kandidat !== undefined &&
          kandidat !== dipilih.jawab &&
          !BUKAN_PENGECOH.has(kandidat) &&
          !pengecoh.includes(kandidat)
        ) {
          pengecoh.push(kandidat);
        }
      }

      const { options, correctId } = choices(rng, dipilih.jawab, pengecoh);

      return {
        question: {
          id: `${opsi.id}-${index + 1}`,
          type: "multiple_choice",
          difficulty,
          prompt: dipilih.prompt,
          options,
          objectiveId: opsi.objectiveId,
          subjectId: opsi.subjectId,
          grade: opsi.grade,
          explanation: `${opsi.pembuka} ${besarkanAwal(dipilih.alasan)}`,
          hint: opsi.hint,
        },
        key: { questionId: `${opsi.id}-${index + 1}`, correctOptionId: correctId },
      };
    },
  };
}

/**
 * Nilai fakta yang TIDAK BOLEH menjadi pengecoh.
 *
 * Sebagian kartu sengaja ditulis dengan nilai yang menyatakan KETIADAAN —
 * misalnya kebiasaan buruk yang "manfaatnya" tidak ada. Nilai seperti itu
 * berguna sebagai jawaban pada soal yang menanyakannya, tetapi tidak berarti
 * apa pun bila muncul sebagai pilihan bagi kartu lain: pilihan "tidak ada"
 * pada soal "Manfaat protein bagi tubuh adalah?" langsung tampak sebagai
 * sampah, dan soal yang seharusnya menguji pemahaman berubah menjadi soal yang
 * dapat dijawab dengan menebak mana pilihan yang tidak jelas rusaknya.
 *
 * Karena itu nilai-nilai ini disaring dari pengecoh. Bila sebuah bidang
 * ternyata bergantung padanya sehingga pengecohnya kurang, perakitan bank akan
 * gagal dengan pesan yang jelas — dan itu lebih baik daripada soal cacat.
 */
const BUKAN_PENGECOH: ReadonlySet<string> = new Set([
  "tidak ada",
  "tidak ada manfaat",
  "tidak ada sumber",
]);

/** Satu soal yang mungkin dibangkitkan dari kartu dan bidang. */
interface ButirSoal {  readonly prompt: string;
  readonly jawab: string;
  readonly alasan: string;
  /** Dari mana pengecohnya diambil: nilai bidang lain, atau nama kartu lain. */
  readonly sumberPengecoh: "nilai" | "nama";
  /** Bidang yang dipakai mengambil nilai pengecoh. */
  readonly kunciBidang: string;
}

/**
 * Menghitung berapa soal unik yang dapat dihasilkan sekumpulan kartu.
 *
 * Dipakai penulis data dan pemeriksaan untuk memastikan `count` tidak melebihi
 * persediaan. Tanpa ini, kekurangan baru ketahuan saat bank dirakit — dan itu
 * terjadi jauh dari tempat penyebabnya.
 */
export function hitungSoalUnik(
  kartu: readonly Kartu[],
  bidang: readonly Bidang[]
): number {
  const prompts = new Set<string>();
  for (const k of kartu) {
    for (const f of bidang) {
      const nilai = k.fakta[f.kunci];
      if (nilai === undefined) continue;
      prompts.add(f.tanya(k.nama));
      if (f.tanyaBalik) prompts.add(f.tanyaBalik(k.nama, nilai));
    }
  }
  return prompts.size;
}
