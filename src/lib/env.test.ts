import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getSupabasePublicEnv } from "@/lib/env";

const URL_KEY = "NEXT_PUBLIC_SUPABASE_URL";
const KEY_KEY = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";

describe("getSupabasePublicEnv", () => {
  const originalUrl = process.env[URL_KEY];
  const originalKey = process.env[KEY_KEY];

  beforeEach(() => {
    delete process.env[URL_KEY];
    delete process.env[KEY_KEY];
  });

  afterEach(() => {
    if (originalUrl === undefined) {
      delete process.env[URL_KEY];
    } else {
      process.env[URL_KEY] = originalUrl;
    }

    if (originalKey === undefined) {
      delete process.env[KEY_KEY];
    } else {
      process.env[KEY_KEY] = originalKey;
    }
  });

  it("mengembalikan url dan publishableKey saat keduanya tersedia", () => {
    process.env[URL_KEY] = "https://example.supabase.co";
    process.env[KEY_KEY] = "sb_publishable_example";

    expect(getSupabasePublicEnv()).toEqual({
      url: "https://example.supabase.co",
      publishableKey: "sb_publishable_example",
    });
  });

  it("melempar error saat url hilang", () => {
    process.env[KEY_KEY] = "sb_publishable_example";

    expect(() => getSupabasePublicEnv()).toThrowError(/belum lengkap/i);
  });

  it("melempar error saat publishableKey hilang", () => {
    process.env[URL_KEY] = "https://example.supabase.co";

    expect(() => getSupabasePublicEnv()).toThrowError(/belum lengkap/i);
  });

  it("melempar error saat keduanya hilang", () => {
    expect(() => getSupabasePublicEnv()).toThrowError(/belum lengkap/i);
  });

  it("menyebutkan nama variabel yang kurang pada pesan error", () => {
    // Pesan error harus menuntun operator ke variabel yang tepat, bukan
    // sekadar "konfigurasi salah".
    expect(() => getSupabasePublicEnv()).toThrowError(
      /NEXT_PUBLIC_SUPABASE_URL[\s\S]*NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/
    );
  });

  it("memperlakukan string kosong sebagai tidak tersedia", () => {
    process.env[URL_KEY] = "";
    process.env[KEY_KEY] = "";

    expect(() => getSupabasePublicEnv()).toThrowError(/belum lengkap/i);
  });
});
