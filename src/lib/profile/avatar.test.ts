import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getOwnedAvatarObjectPath, isSafeExternalAvatarUrl } from "./avatar";

const PRIVACY_MIGRATION = readFileSync(
  join(process.cwd(), "supabase/migrations/20261231100000_private_profile_avatars.sql"),
  "utf8"
);

const PROJECT = "https://project.supabase.co";
const OWNER = "10000000-0000-0000-0000-000000000001";

describe("referensi avatar privat", () => {
  it("mengenali hanya object avatar milik akun saat ini pada project yang sama", () => {
    expect(getOwnedAvatarObjectPath(
      `${PROJECT}/storage/v1/object/public/avatars/${OWNER}/avatar`, PROJECT, OWNER
    )).toBe(`${OWNER}/avatar`);
  });

  it("menolak referensi avatar akun lain, project lain, dan URL bertanda tangan tersimpan", () => {
    expect(getOwnedAvatarObjectPath(
      `${PROJECT}/storage/v1/object/public/avatars/other/avatar`, PROJECT, OWNER
    )).toBeNull();
    expect(getOwnedAvatarObjectPath(
      `https://attacker.example/storage/v1/object/public/avatars/${OWNER}/avatar`, PROJECT, OWNER
    )).toBeNull();
    expect(getOwnedAvatarObjectPath(
      `${PROJECT}/storage/v1/object/public/avatars/${OWNER}/avatar?token=old`, PROJECT, OWNER
    )).toBeNull();
  });

  it("menerima tautan luar hanya melalui HTTPS tanpa kredensial URL", () => {
    expect(isSafeExternalAvatarUrl("https://images.example/avatar.webp")).toBe(true);
    expect(isSafeExternalAvatarUrl("http://images.example/avatar.webp")).toBe(false);
    expect(isSafeExternalAvatarUrl("https://user:pass@images.example/avatar.webp")).toBe(false);
  });

  it("migration mengubah bucket menjadi privat dan menghapus baca publik", () => {
    expect(PRIVACY_MIGRATION).toContain("set public = false");
    expect(PRIVACY_MIGRATION).toContain("drop policy if exists avatars_public_read");
  });
});
