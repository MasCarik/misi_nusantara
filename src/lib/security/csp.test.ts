import { describe, expect, it } from "vitest";
import { createContentSecurityPolicy } from "./csp";

describe("Content Security Policy", () => {
  it("mengizinkan koneksi browser ke origin Supabase yang dikonfigurasi", () => {
    const policy = createContentSecurityPolicy("https://project.supabase.co/rest/v1");
    expect(policy).toContain("connect-src 'self' https://project.supabase.co");
  });

  it("mengizinkan origin lokal Supabase untuk development", () => {
    const policy = createContentSecurityPolicy("http://127.0.0.1:54321", true);
    expect(policy).toContain("connect-src 'self' http://127.0.0.1:54321");
    expect(policy).toContain("img-src 'self' blob: data: https: http://127.0.0.1:54321");
    expect(policy).toContain("'unsafe-eval'");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });

  it("mengabaikan URL yang tidak valid dan tidak membuka wildcard koneksi", () => {
    for (const value of [undefined, "not-a-url", "javascript:alert(1)"]) {
      const policy = createContentSecurityPolicy(value);
      expect(policy).toContain("connect-src 'self'");
      expect(policy).not.toContain("connect-src 'self' *");
      expect(policy).not.toContain("javascript:");
    }
  });
});
