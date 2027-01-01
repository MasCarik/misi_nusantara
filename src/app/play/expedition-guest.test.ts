import { beforeEach, describe, expect, it, vi } from "vitest";

const { getAuthUser } = vi.hoisted(() => ({
  getAuthUser: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ getAuthUser }));
vi.mock("@/lib/privacy/consent.server", () => ({
  canPersistPersonalData: vi.fn().mockResolvedValue(false),
}));

import { startSessionAction } from "./actions";

describe("sesi tamu ekspedisi", () => {
  beforeEach(() => {
    getAuthUser.mockResolvedValue(null);
  });

  it("Pos Sabang hanya menyajikan soal Sabang, bukan soal IPS umum seperti globalisasi", async () => {
    const session = await startSessionAction(
      "quick_mission",
      undefined,
      9,
      "sabang"
    );

    expect(session.questions).toHaveLength(5);
    expect(session.questions.every((question) =>
      question.contextRef === "expedition-sabang"
    )).toBe(true);
    expect(session.questions.every((question) =>
      question.prompt.startsWith("Pos Sabang:")
    )).toBe(true);
    expect(session.questions.some((question) =>
      /globalisasi/i.test(question.prompt)
    )).toBe(false);
  });
});
