import { describe, expect, it } from "vitest";
import {
  dataRange,
  directFoodWebNeighbors,
  greatestCommonDivisor,
  leastCommonMultiple,
  mean,
  advanceLinearSearch,
  scaleRatio,
  shouldShowBatteryReminder,
  traceGridProgram,
} from "@/lib/learning/lab-models";

describe("model matematika lab numerasi", () => {
  it("membedakan pertemuan pertama (KPK) dari kelompok sama maksimum (FPB)", () => {
    expect(leastCommonMultiple(4, 6)).toBe(12);
    expect(greatestCommonDivisor(24, 36)).toBe(12);
    expect(leastCommonMultiple(4, 6)).not.toBe(greatestCommonDivisor(4, 6));
  });

  it("menangani nilai nol dan bilangan negatif tanpa hasil KPK yang salah", () => {
    expect(leastCommonMultiple(0, 6)).toBe(0);
    expect(greatestCommonDivisor(-24, 36)).toBe(12);
  });

  it("mempertahankan rasio saat besaran kedua diubah", () => {
    expect(scaleRatio(4, 7, 21)).toBe(12);
    expect(scaleRatio(90, 3, 5)).toBe(150);
    expect(scaleRatio(4, 0, 5)).toBeNull();
  });
});

describe("model membaca data", () => {
  it("menghitung rata-rata dan rentang dari observasi yang tersedia", () => {
    expect(mean([70, 80, 90])).toBe(80);
    expect(dataRange([68, 78, 82, 84, 88])).toBe(20);
    expect(dataRange([76, 78, 80, 82, 84])).toBe(8);
    expect(mean([])).toBeNull();
  });
});

describe("penelusur kondisi dan data batas", () => {
  it("membedakan nilai tepat di batas dengan nilai di bawahnya", () => {
    expect(shouldShowBatteryReminder(19)).toBe(true);
    expect(shouldShowBatteryReminder(20)).toBe(false);
    expect(shouldShowBatteryReminder(21)).toBe(false);
  });

  it("menghentikan pencarian saat ditemukan, daftar habis, atau data kosong", () => {
    expect(advanceLinearSearch({ values: ["Sabang", "Medan"], target: "Medan", index: 0, stopAtEnd: true }))
      .toEqual({ index: 1, status: "running" });
    expect(advanceLinearSearch({ values: ["Sabang", "Medan"], target: "Medan", index: 1, stopAtEnd: true }))
      .toEqual({ index: 1, status: "found" });
    expect(advanceLinearSearch({ values: [], target: "Medan", index: 0, stopAtEnd: true }))
      .toEqual({ index: 0, status: "missing" });
    expect(advanceLinearSearch({ values: [], target: "Medan", index: 0, stopAtEnd: false }))
      .toEqual({ index: 0, status: "boundary" });
  });
});

describe("model relasi jaring makanan", () => {
  it("mengembalikan tetangga langsung dari relasi makanan tanpa menduplikasi organisme", () => {
    const relations = [
      { food: "rumput", consumer: "belalang" },
      { food: "belalang", consumer: "katak" },
      { food: "belalang", consumer: "burung" },
      { food: "katak", consumer: "ular" },
    ];
    expect(directFoodWebNeighbors("belalang", relations)).toEqual(["rumput", "katak", "burung"]);
    expect(directFoodWebNeighbors("rumput", relations)).toEqual(["belalang"]);
  });
});

describe("penelusur program kisi", () => {
  const board = {
    width: 4,
    height: 4,
    start: { x: 0, y: 3 },
    goal: { x: 3, y: 3 },
    blocked: [{ x: 1, y: 2 }],
  };

  it("berhenti di tujuan dengan jejak langkah yang lengkap", () => {
    const trace = traceGridProgram({ ...board, commands: ["right", "right", "right"] });
    expect(trace.status).toBe("goal");
    expect(trace.position).toEqual(board.goal);
    expect(trace.visited).toHaveLength(4);
  });

  it("menunjukkan langkah pertama yang menabrak halangan", () => {
    const trace = traceGridProgram({ ...board, commands: ["up", "right"] });
    expect(trace.status).toBe("blocked");
    expect(trace.failedAt).toBe(1);
    expect(trace.position).toEqual({ x: 0, y: 2 });
  });

  it("mendeteksi batas dan program yang belum mencapai tujuan", () => {
    expect(traceGridProgram({ ...board, commands: ["left"] }).status).toBe("outside");
    expect(traceGridProgram({ ...board, commands: ["right"] }).status).toBe("incomplete");
  });
});
