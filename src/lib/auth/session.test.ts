import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "@/lib/auth/session";

describe("safeRedirectPath", () => {
  describe("menolak tujuan yang tidak aman", () => {
    it("mengembalikan fallback untuk null", () => {
      expect(safeRedirectPath(null)).toBe("/");
    });

    it("mengembalikan fallback untuk undefined", () => {
      expect(safeRedirectPath(undefined)).toBe("/");
    });

    it("mengembalikan fallback untuk string kosong", () => {
      expect(safeRedirectPath("")).toBe("/");
    });

    it("menolak protocol-relative URL (//evil.com)", () => {
      expect(safeRedirectPath("//evil.com")).toBe("/");
    });

    it("menolak protocol-relative URL dengan path (//evil.com/path)", () => {
      expect(safeRedirectPath("//evil.com/path")).toBe("/");
    });

    it("menolak open redirect berbasis backslash (/\\evil.com)", () => {
      // Beberapa browser menormalkan "\" menjadi "/", sehingga "/\evil.com"
      // menjadi "//evil.com" dan berubah menjadi redirect lintas-origin.
      expect(safeRedirectPath("/\\evil.com")).toBe("/");
    });

    it("menolak backslash di mana pun dalam path", () => {
      expect(safeRedirectPath("/dashboard\\..\\evil")).toBe("/");
      expect(safeRedirectPath("/a\\b")).toBe("/");
    });

    it("menolak URL absolut dengan skema", () => {
      expect(safeRedirectPath("https://evil.com")).toBe("/");
      expect(safeRedirectPath("http://evil.com")).toBe("/");
    });

    it("menolak path relatif tanpa garis miring depan", () => {
      expect(safeRedirectPath("dashboard")).toBe("/");
      expect(safeRedirectPath("../admin")).toBe("/");
    });

    it("menolak skema javascript:", () => {
      expect(safeRedirectPath("javascript:alert(1)")).toBe("/");
    });

    it("menolak data URL", () => {
      expect(safeRedirectPath("data:text/html,<script>alert(1)</script>")).toBe(
        "/"
      );
    });
  });

  describe("mengizinkan tujuan internal yang sah", () => {
    it("mengizinkan path absolut sederhana", () => {
      expect(safeRedirectPath("/dashboard")).toBe("/dashboard");
    });

    it("mengizinkan root", () => {
      expect(safeRedirectPath("/")).toBe("/");
    });

    it("mempertahankan query string", () => {
      expect(safeRedirectPath("/dashboard?tab=kelas")).toBe(
        "/dashboard?tab=kelas"
      );
    });

    it("mempertahankan fragment", () => {
      expect(safeRedirectPath("/dashboard#pencapaian")).toBe(
        "/dashboard#pencapaian"
      );
    });

    it("mengizinkan path bersarang", () => {
      expect(safeRedirectPath("/student/mission/42")).toBe(
        "/student/mission/42"
      );
    });

    it("mengizinkan karakter unicode dan persen-encoding", () => {
      expect(safeRedirectPath("/kelas/matematika")).toBe("/kelas/matematika");
      expect(safeRedirectPath("/cari?q=pecahan%20senilai")).toBe(
        "/cari?q=pecahan%20senilai"
      );
    });
  });

  describe("fallback yang dapat disesuaikan", () => {
    it("memakai fallback kustom saat input ditolak", () => {
      expect(safeRedirectPath("//evil.com", "/login")).toBe("/login");
      expect(safeRedirectPath(null, "/login")).toBe("/login");
    });

    it("tidak memakai fallback saat input sah", () => {
      expect(safeRedirectPath("/dashboard", "/login")).toBe("/dashboard");
    });
  });
});
