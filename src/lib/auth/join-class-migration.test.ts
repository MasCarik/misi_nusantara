import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const MIGRATION = readFileSync(
  join(
    process.cwd(),
    "supabase/migrations/20261229120000_join_class_by_code.sql"
  ),
  "utf8"
);

/**
 * Migrasi ini menambah satu jalur tulis ke organization_memberships — tabel
 * yang dijaga ketat oleh guard_org_membership_change. Uji di bawah menjaga
 * agar jalur itu tetap sempit: ia tidak boleh menjadi pintu belakang untuk
 * menaikkan peran atau memasuki organisasi yang tidak divalidasi.
 */
describe("join class by code", () => {
  it("hanya dapat dipanggil pengguna terautentikasi", () => {
    expect(MIGRATION).toContain(
      "revoke all on function public.join_class_by_code(text)"
    );
    expect(MIGRATION).toContain("from public, anon");
    expect(MIGRATION).toContain(
      "grant execute on function public.join_class_by_code(text)"
    );
    expect(MIGRATION).toContain("to authenticated");
  });

  it("berjalan sebagai security definer dengan search_path kosong", () => {
    const fn = MIGRATION.slice(
      MIGRATION.indexOf("function public.join_class_by_code"),
      MIGRATION.indexOf("revoke all on function public.join_class_by_code")
    );
    expect(fn).toContain("security definer");
    expect(fn).toContain("set search_path = ''");
  });

  it("memvalidasi format kode sebelum menyentuh tabel", () => {
    expect(MIGRATION).toContain("if normalized_code !~ '^[A-Z0-9-]{4,20}$'");
    expect(MIGRATION).toContain("Kode kelas tidak valid");
  });

  it("menolak kode yang dipakai lebih dari satu sekolah", () => {
    // class_code unik per organisasi, bukan global. Menebak salah satu
    // sekolah berarti memasukkan anak ke sekolah yang bukan miliknya.
    expect(MIGRATION).toContain("if match_count > 1 then");
    expect(MIGRATION).toContain("Kode kelas dipakai lebih dari satu sekolah");
  });

  it("hanya menerima sekolah yang aktif", () => {
    expect(MIGRATION).toContain("o.status = 'active'");
    expect(MIGRATION).toContain("Sekolah ini sedang tidak aktif");
  });

  it("selalu memasukkan peran student, tidak pernah peran lain", () => {
    const insert = MIGRATION.slice(
      MIGRATION.indexOf("insert into public.organization_memberships"),
      MIGRATION.indexOf("insert into public.class_memberships")
    );
    expect(insert).toContain("'student'");
    expect(insert).not.toMatch(/'owner'|'admin'|'teacher'/);
  });

  it("menolak keanggotaan organisasi yang sudah ada dengan peran/status lain", () => {
    // Tanpa pemeriksaan ini, `on conflict do nothing` akan membiarkan baris
    // lama (mis. peran guru atau status nonaktif), lalu insert kelas gagal di
    // trigger dan anak melihat galat basis data mentah.
    expect(MIGRATION).toContain("om.role <> 'student' or om.status <> 'active'");
    expect(MIGRATION).toContain("dengan peran atau status berbeda");
  });

  it("memakai on conflict do nothing agar tidak menimpa keanggotaan yang ada", () => {
    // Menimpa baris yang sudah ada dapat dipakai untuk mengubah peran.
    const conflicts = MIGRATION.match(/on conflict[^;]*do nothing/g) ?? [];
    expect(conflicts.length).toBeGreaterThanOrEqual(2);
    expect(MIGRATION).not.toMatch(/on conflict[^;]*do update/i);
  });

  it("membersihkan penanda setelah dipakai", () => {
    expect(MIGRATION).toContain("perform set_config('app.joined_org', '', true)");
  });
});

/**
 * Guard yang digantikan harus tetap memuat seluruh aturan lamanya. Bila salah
 * satu hilang, eskalasi peran yang sebelumnya tertutup menjadi terbuka.
 */
describe("guard organisasi tetap utuh setelah diganti", () => {
  const guard = MIGRATION.slice(
    MIGRATION.indexOf("create or replace function public.guard_org_membership_change")
  );

  it("tetap melindungi peran owner", () => {
    expect(guard).toContain("Owner assignment is restricted");
    expect(guard).toContain("Owner cannot be deleted through CRUD");
    expect(guard).toContain("Owner role cannot be changed through CRUD");
  });

  it("tetap membatasi admin dan peran yang tidak dikenal", () => {
    expect(guard).toContain("Admin cannot assign this role");
    expect(guard).toContain("Invalid membership role");
    expect(guard).toContain("Insufficient organization permissions");
  });

  it("tetap melindungi identitas keanggotaan", () => {
    expect(guard).toContain("Membership identity cannot be changed");
  });

  it("tetap mengakui service_role sebagai admin tepercaya", () => {
    expect(guard).toContain("jwt_role = 'service_role'");
    expect(guard).toContain("is_trusted_admin");
  });

  it("menerima jalur join hanya untuk diri sendiri sebagai siswa", () => {
    expect(guard).toContain(
      "if new.role = 'student' and new.user_id = actor_id then"
    );
    expect(guard).toContain("validated_org = new.organization_id::text");
  });

  it("tidak dapat dicapai tanpa penanda yang cocok", () => {
    // Bila penanda kosong, alur harus jatuh ke pemeriksaan izin biasa.
    expect(guard).toContain("if validated_org is not null");
    expect(guard).toContain("current_setting('app.joined_org', true)");
  });
});
