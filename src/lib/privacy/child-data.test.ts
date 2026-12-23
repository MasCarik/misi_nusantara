import { describe, expect, it } from "vitest";
import {
  canProcessPersonalData,
  DATA_SUBJECT_RIGHTS,
  getUnimplementedRights,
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

  it("melaporkan platform BELUM patuh selama ada hak yang belum terpenuhi", () => {
    // Gerbang rilis: pendaftaran siswa tidak boleh dibuka sebelum ini true.
    // Test ini sengaja mengunci keadaan saat ini agar tidak ada yang
    // mengklaim kepatuhan tanpa mengimplementasikan hak-haknya.
    expect(isChildPrivacyCompliant()).toBe(false);
    expect(getUnimplementedRights().length).toBeGreaterThan(0);
  });

  it("mencantumkan penghapusan sebagai hak yang belum terpenuhi", () => {
    const ids = getUnimplementedRights().map((r) => r.id);
    expect(ids).toContain("penghapusan");
  });
});
