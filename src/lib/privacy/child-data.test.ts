import { describe, expect, it } from "vitest";
import {
  PROCESSING_PURPOSES,
  canObjectToProcessing,
  canProcessPersonalData,
  DATA_SUBJECT_RIGHTS,
  getUnimplementedRights,
  optionalPurposes,
  GUARDIAN_CONSENT_AGE_THRESHOLD,
  isChildPrivacyCompliant,
  MINIMUM_REQUIRED_DATA,
  requiresGuardianConsent,
  type ConsentRecord,
} from "@/lib/privacy/child-data";

const CURRENT_YEAR = 2026;

function consent(status: ConsentRecord["status"]): ConsentRecord {
  return {
    userId: "user-1",
    status,
    guardianEmail: "wali@example.com",
    grantedAt: status === "granted" ? "2026-01-01T00:00:00Z" : null,
    revokedAt: status === "revoked" ? "2026-02-01T00:00:00Z" : null,
  };
}

describe("requiresGuardianConsent", () => {
  it("mewajibkan persetujuan wali untuk siswa SMP (kelas 7-9)", () => {
    // Usia 12-15 tahun — seluruh jenjang SMP.
    expect(requiresGuardianConsent(CURRENT_YEAR - 12, CURRENT_YEAR)).toBe(true);
    expect(requiresGuardianConsent(CURRENT_YEAR - 15, CURRENT_YEAR)).toBe(true);
  });

  it("mewajibkan persetujuan wali untuk anak SD (kelas 4-6)", () => {
    expect(requiresGuardianConsent(CURRENT_YEAR - 9, CURRENT_YEAR)).toBe(true);
    expect(requiresGuardianConsent(CURRENT_YEAR - 12, CURRENT_YEAR)).toBe(true);
  });

  it("tidak mewajibkan persetujuan untuk pengguna dewasa", () => {
    expect(requiresGuardianConsent(CURRENT_YEAR - 25, CURRENT_YEAR)).toBe(false);
  });

  it("memperlakukan usia tidak diketahui sebagai PERLU persetujuan", () => {
    // Gagal-tertutup: ketidaktahuan tidak boleh menjadi izin pemrosesan.
    expect(requiresGuardianConsent(null, CURRENT_YEAR)).toBe(true);
  });

  it("memperlakukan tahun lahir tidak valid sebagai PERLU persetujuan", () => {
    expect(requiresGuardianConsent(CURRENT_YEAR + 5, CURRENT_YEAR)).toBe(true);
  });

  it("memakai ambang usia yang dinyatakan secara eksplisit", () => {
    const tepatDiAmbang = CURRENT_YEAR - GUARDIAN_CONSENT_AGE_THRESHOLD;
    expect(requiresGuardianConsent(tepatDiAmbang, CURRENT_YEAR)).toBe(false);
    expect(requiresGuardianConsent(tepatDiAmbang + 1, CURRENT_YEAR)).toBe(true);
  });
});

describe("canProcessPersonalData", () => {
  it("mengizinkan pemrosesan hanya saat persetujuan diberikan", () => {
    expect(
      canProcessPersonalData(consent("granted"), CURRENT_YEAR - 13, CURRENT_YEAR)
    ).toBe(true);
  });

  it("memblokir pemrosesan saat persetujuan masih tertunda", () => {
    expect(
      canProcessPersonalData(consent("pending"), CURRENT_YEAR - 13, CURRENT_YEAR)
    ).toBe(false);
  });

  it("memblokir pemrosesan saat persetujuan dicabut", () => {
    // Hak menarik persetujuan harus benar-benar menghentikan pemrosesan.
    expect(
      canProcessPersonalData(consent("revoked"), CURRENT_YEAR - 13, CURRENT_YEAR)
    ).toBe(false);
  });

  it("memblokir pemrosesan saat belum ada catatan persetujuan", () => {
    expect(canProcessPersonalData(null, CURRENT_YEAR - 13, CURRENT_YEAR)).toBe(
      false
    );
  });

  it("memblokir pemrosesan saat usia tidak diketahui dan belum ada persetujuan", () => {
    expect(canProcessPersonalData(null, null, CURRENT_YEAR)).toBe(false);
  });

  it("mengizinkan pengguna dewasa tanpa catatan persetujuan", () => {
    expect(canProcessPersonalData(null, CURRENT_YEAR - 30, CURRENT_YEAR)).toBe(
      true
    );
  });
});

describe("minimisasi data", () => {
  it("tidak meminta data yang tidak diperlukan", () => {
    // Nomor telepon, alamat, NISN, tanggal lahir lengkap, dan geolokasi
    // sengaja tidak termasuk.
    const fields = [...MINIMUM_REQUIRED_DATA];
    expect(fields).not.toContain("phone");
    expect(fields).not.toContain("address");
    expect(fields).not.toContain("nisn");
    expect(fields).not.toContain("birth_date");
    expect(fields).not.toContain("location");
  });

  it("hanya menyimpan tahun lahir, bukan tanggal lengkap", () => {
    expect(MINIMUM_REQUIRED_DATA).toContain("birth_year");
    expect(MINIMUM_REQUIRED_DATA).not.toContain("birth_date");
  });
});

describe("hak subjek data", () => {
  it("mencakup seluruh hak yang diwajibkan UU PDP", () => {
    const ids = DATA_SUBJECT_RIGHTS.map((r) => r.id);
    expect(ids).toContain("akses");
    expect(ids).toContain("koreksi");
    expect(ids).toContain("penghapusan");
    expect(ids).toContain("penarikan-persetujuan");
    expect(ids).toContain("keberatan");
  });

  it("setiap hak memetakan ke kemampuan teknis yang konkret", () => {
    for (const right of DATA_SUBJECT_RIGHTS) {
      expect(right.capability.trim().length).toBeGreaterThan(0);
    }
  });

  it("tidak ada id hak yang duplikat", () => {
    const ids = DATA_SUBJECT_RIGHTS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("melaporkan platform patuh HANYA karena seluruh hak sudah terpenuhi", () => {
    // Gerbang rilis: pendaftaran siswa tidak boleh dibuka sebelum ini true.
    //
    // Test ini dulu mengunci keadaan "belum patuh" untuk mencegah klaim
    // kepatuhan tanpa implementasi. Sekarang kelima hak sudah dikerjakan, jadi
    // yang dikunci adalah sisi sebaliknya: kepatuhan hanya boleh dinyatakan
    // bila TIDAK ADA hak yang tersisa. Bila kelak satu hak ditambahkan tanpa
    // implementasinya, test ini gagal dan gerbang rilis menutup kembali.
    expect(getUnimplementedRights()).toHaveLength(0);
    expect(isChildPrivacyCompliant()).toBe(true);
  });

  it("mencantumkan penghapusan sebagai hak yang SUDAH terpenuhi", () => {
    // Hak penghapusan selesai dikerjakan: RPC delete_my_account() ada, dua
    // foreign key yang memblokir penghapusan sudah diperbaiki, dan tombolnya
    // tersedia di halaman profil.
    //
    // Test ini dikunci pada keadaan itu dengan sengaja: bila kelak ada yang
    // mengubahnya kembali menjadi false tanpa alasan, test ini gagal dan
    // memaksa orangnya menjelaskan mengapa hak yang sudah dapat dipenuhi
    // justru dicabut.
    const ids = DATA_SUBJECT_RIGHTS.filter((r) => r.implemented).map((r) => r.id);
    expect(ids).toContain("penghapusan");
  });

  it("menyatakan SELURUH hak subjek data sudah terpenuhi", () => {
    // Gerbang rilis `isChildPrivacyCompliant()` bergantung pada ini. Test ini
    // adalah tempat keadaan itu dinyatakan secara eksplisit, sehingga
    // perubahan apa pun pada kepatuhan akan terlihat di sini lebih dahulu.
    expect(isChildPrivacyCompliant()).toBe(true);
    expect(getUnimplementedRights()).toHaveLength(0);
  });

  describe("tujuan pemrosesan dan hak keberatan", () => {
    it("tidak menawarkan tujuan opsional, karena memang belum ada", () => {
      // Platform ini hanya memproses data untuk menjalankan permainan. Tidak
      // ada analytics, iklan, atau pembuatan profil.
      expect(optionalPurposes()).toHaveLength(0);
    });

    it("menandai tujuan permainan sebagai wajib", () => {
      const gameplay = PROCESSING_PURPOSES.find((p) => p.id === "gameplay");
      expect(gameplay?.required).toBe(true);
    });

    it("memenuhi hak keberatan selama tidak ada tujuan opsional", () => {
      // Inilah ALASAN hak keberatan dinyatakan terpenuhi: bukan karena
      // tombolnya disembunyikan, melainkan karena tidak ada pemrosesan
      // opsional yang perlu ditolak.
      expect(canObjectToProcessing([])).toBe(true);
    });

    it("GAGAL bila kelak ada tujuan opsional tanpa cara menolaknya", () => {
      // Test ini menjaga kejujuran hak keberatan di masa depan. Bila seseorang
      // menambahkan tujuan opsional (mis. analytics) ke PROCESSING_PURPOSES
      // tanpa menyediakan cara menolaknya, keadaan "ada yang perlu ditolak
      // tetapi tidak ada caranya" akan terdeteksi di sini.
      //
      // Caranya: tujuan opsional yang BELUM ditolak harus membuat
      // canObjectToProcessing mengembalikan false — artinya hak itu menuntut
      // adanya mekanisme penolakan yang nyata.
      for (const purpose of optionalPurposes()) {
        expect(canObjectToProcessing([])).toBe(false);
        expect(canObjectToProcessing([purpose.id])).toBe(true);
      }
    });
  });
});
