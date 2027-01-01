import { describe, expect, it } from "vitest";
import {
  getPhaseById,
  getPhaseForGrade,
  getSubjectById,
  getSubjectsForGrade,
  isSubjectValidForGrade,
  LEGAL_BASIS,
  PANCASILA_DIMENSIONS,
  PHASES,
  SUBJECTS,
  type SubjectId,
} from "@/lib/curriculum/framework";

describe("pemetaan fase capaian pembelajaran", () => {
  it("memetakan setiap kelas yang didukung ke fase yang benar", () => {
    // Fase B = kelas 3-4, Fase C = kelas 5-6, Fase D = kelas 7-9 (SMP).
    expect(getPhaseForGrade(4)?.id).toBe("B");
    expect(getPhaseForGrade(5)?.id).toBe("C");
    expect(getPhaseForGrade(6)?.id).toBe("C");
    expect(getPhaseForGrade(7)?.id).toBe("D");
    expect(getPhaseForGrade(8)?.id).toBe("D");
    expect(getPhaseForGrade(9)?.id).toBe("D");
  });

  it("mengembalikan undefined untuk kelas di luar rentang, bukan menebak", () => {
    // Kelas 0, 13, dan nilai non-standar harus gagal secara eksplisit.
    expect(getPhaseForGrade(0)).toBeUndefined();
    expect(getPhaseForGrade(13)).toBeUndefined();
    expect(getPhaseForGrade(-1)).toBeUndefined();
  });

  it("Fase D mencakup seluruh jenjang SMP (kelas 7, 8, dan 9)", () => {
    const faseD = getPhaseById("D");
    expect(faseD?.grades).toEqual([7, 8, 9]);
    expect(faseD?.jenjang).toBe("SMP");
  });

  it("setiap fase memiliki jenjang yang konsisten dengan kelasnya", () => {
    for (const phase of PHASES) {
      for (const grade of phase.grades) {
        if (grade <= 6) {
          expect(phase.jenjang).toBe("SD");
        } else if (grade <= 9) {
          expect(phase.jenjang).toBe("SMP");
        } else {
          expect(phase.jenjang).toBe("SMA");
        }
      }
    }
  });

  it("tidak ada kelas yang dipetakan ke dua fase sekaligus", () => {
    const seen = new Map<number, string>();
    for (const phase of PHASES) {
      for (const grade of phase.grades) {
        expect(seen.has(grade)).toBe(false);
        seen.set(grade, phase.id);
      }
    }
  });
});

describe("aturan IPAS: mata pelajaran gabungan khusus SD", () => {
  it("IPAS sah untuk kelas 4, 5, dan 6", () => {
    expect(isSubjectValidForGrade("ipas", 4)).toBe(true);
    expect(isSubjectValidForGrade("ipas", 5)).toBe(true);
    expect(isSubjectValidForGrade("ipas", 6)).toBe(true);
  });

  it("IPAS TIDAK sah untuk kelas 7, 8, dan 9", () => {
    // Di SMP, IPA dan IPS kembali dipisah. Mengajarkan "IPAS" di SMP adalah
    // kesalahan kurikulum, bukan sekadar preferensi penamaan.
    expect(isSubjectValidForGrade("ipas", 7)).toBe(false);
    expect(isSubjectValidForGrade("ipas", 8)).toBe(false);
    expect(isSubjectValidForGrade("ipas", 9)).toBe(false);
  });

  it("IPA dan IPS sah untuk SMP tetapi TIDAK untuk SD", () => {
    for (const grade of [4, 5, 6]) {
      expect(isSubjectValidForGrade("ipa", grade)).toBe(false);
      expect(isSubjectValidForGrade("ips", grade)).toBe(false);
    }
    for (const grade of [7, 8, 9]) {
      expect(isSubjectValidForGrade("ipa", grade)).toBe(true);
      expect(isSubjectValidForGrade("ips", grade)).toBe(true);
    }
  });

  it("Informatika sebagai mapel tersendiri tersedia mulai Fase D", () => {
    for (const grade of [4, 5, 6]) {
      expect(isSubjectValidForGrade("informatika", grade)).toBe(false);
    }
    for (const grade of [7, 8, 9]) {
      expect(isSubjectValidForGrade("informatika", grade)).toBe(true);
    }
  });

  it("IPAS ditandai sebagai mata pelajaran gabungan SD", () => {
    expect(getSubjectById("ipas")?.isIntegratedSdSubject).toBe(true);
    expect(getSubjectById("ipa")?.isIntegratedSdSubject).toBeUndefined();
  });

  it("tidak ada mata pelajaran yang sah di kelas 7-9 bernama IPAS", () => {
    const subjectsForSmp = getSubjectsForGrade(8).map((s) => s.id);
    expect(subjectsForSmp).not.toContain("ipas");
  });
});

describe("mata pelajaran lintas jenjang", () => {
  it("Matematika dan Bahasa Indonesia sah di seluruh kelas yang didukung", () => {
    for (const grade of [4, 5, 6, 7, 8, 9]) {
      expect(isSubjectValidForGrade("matematika", grade)).toBe(true);
      expect(isSubjectValidForGrade("bahasa-indonesia", grade)).toBe(true);
      expect(isSubjectValidForGrade("bahasa-inggris", grade)).toBe(true);
    }
  });

  it("Pendidikan Pancasila sah di seluruh fase", () => {
    const pancasila = getSubjectById("pendidikan-pancasila");
    expect(pancasila?.phases).toEqual(["A", "B", "C", "D", "E", "F"]);
  });

  it("menolak mata pelajaran yang tidak dikenal tanpa melempar", () => {
    expect(isSubjectValidForGrade("tidak-ada" as SubjectId, 5)).toBe(false);
  });

  it("menolak kelas di luar rentang untuk mata pelajaran apa pun", () => {
    expect(isSubjectValidForGrade("matematika", 99)).toBe(false);
    expect(isSubjectValidForGrade("matematika", 0)).toBe(false);
  });

  it("setiap mata pelajaran menyatakan minimal satu fase", () => {
    for (const subject of SUBJECTS) {
      expect(subject.phases.length).toBeGreaterThan(0);
    }
  });
});

describe("getSubjectsForGrade", () => {
  it("memberi IPAS (bukan IPA/IPS) untuk kelas SD", () => {
    const ids = getSubjectsForGrade(5).map((s) => s.id);
    expect(ids).toContain("ipas");
    expect(ids).not.toContain("ipa");
    expect(ids).not.toContain("ips");
  });

  it("memberi IPA dan IPS (bukan IPAS) untuk kelas SMP", () => {
    const ids = getSubjectsForGrade(7).map((s) => s.id);
    expect(ids).toContain("ipa");
    expect(ids).toContain("ips");
    expect(ids).not.toContain("ipas");
  });

  it("mengembalikan daftar kosong untuk kelas yang tidak dikenal", () => {
    expect(getSubjectsForGrade(0)).toEqual([]);
    expect(getSubjectsForGrade(99)).toEqual([]);
  });
});

describe("Profil Pelajar Pancasila", () => {
  it("memiliki tepat enam dimensi", () => {
    expect(PANCASILA_DIMENSIONS).toHaveLength(6);
  });

  it("memuat seluruh enam dimensi yang diwajibkan", () => {
    const ids = PANCASILA_DIMENSIONS.map((d) => d.id);
    expect(ids).toEqual([
      "beriman-bertakwa-berakhlak-mulia",
      "berkebinekaan-global",
      "bergotong-royong",
      "mandiri",
      "bernalar-kritis",
      "kreatif",
    ]);
  });

  it("setiap dimensi memiliki elemen yang tidak kosong", () => {
    for (const dimension of PANCASILA_DIMENSIONS) {
      expect(dimension.elements.length).toBeGreaterThan(0);
      for (const element of dimension.elements) {
        expect(element.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("mendukung dimensi berkebinekaan global — relevan untuk konten Nusantara", () => {
    const kebinekaan = PANCASILA_DIMENSIONS.find(
      (d) => d.id === "berkebinekaan-global"
    );
    expect(kebinekaan?.elements).toContain("mengenal dan menghargai budaya");
  });

  it("tidak ada id dimensi yang duplikat", () => {
    const ids = PANCASILA_DIMENSIONS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("dasar hukum", () => {
  it("setiap rujukan memiliki id, judul, dan cakupan", () => {
    for (const ref of LEGAL_BASIS) {
      expect(ref.id.length).toBeGreaterThan(0);
      expect(ref.title.length).toBeGreaterThan(0);
      expect(["kurikulum", "asesmen", "karakter", "privasi"]).toContain(
        ref.scope
      );
    }
  });

  it("mencakup UU Pelindungan Data Pribadi — wajib untuk platform anak", () => {
    const pdp = LEGAL_BASIS.find((r) => r.id === "uu-27-2022");
    expect(pdp).toBeDefined();
    expect(pdp?.scope).toBe("privasi");
  });

  it("mengacu pada keputusan Capaian Pembelajaran yang berlaku untuk materi", () => {
    expect(LEGAL_BASIS.some((reference) => reference.id === "bskap-046-2025")).toBe(true);
    expect(LEGAL_BASIS.some((reference) => reference.id === "bskap-032-2024")).toBe(false);
  });

  it("tidak ada id rujukan yang duplikat", () => {
    const ids = LEGAL_BASIS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("menandai entri yang belum terverifikasi agar tidak diklaim sebagai patuh", () => {
    // Fase E dan F belum diverifikasi terhadap dokumen resmi; penanda ini
    // mencegahnya dipakai untuk klaim kepatuhan.
    const unverifiedPhases = PHASES.filter((p) => !p.verified);
    expect(unverifiedPhases.map((p) => p.id)).toEqual(["E", "F"]);
  });
});
