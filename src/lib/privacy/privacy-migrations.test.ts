import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { USER_DATA_TABLES } from "@/lib/privacy/data-export-tables";

function migration(name: string): string {
  // Line ending dinormalkan ke LF. Berkas di repo ini memakai CRLF di Windows
  // dan LF di Linux, sehingga pencarian string dengan "\n" literal akan lolos
  // di CI tetapi gagal di mesin pengembang — persis jenis kerapuhan yang
  // membuat test kehilangan kepercayaan.
  return readFileSync(join(process.cwd(), `supabase/migrations/${name}`), "utf8")
    .replace(/\r\n/g, "\n");
}

const CONSENT = migration("20261229130000_guardian_consent_and_birth_year.sql");
const DELETION_FK = migration("20261229140000_account_deletion_fk.sql");
const GRANT = migration("20261229150000_user_achievements_grant.sql");
const DELETE_ACCOUNT = migration("20261229160000_delete_my_account.sql");
const OBJECTIONS = migration("20261229170000_processing_objections.sql");

describe("migrasi persetujuan wali", () => {
  it("menambahkan birth_year sebagai tahun, bukan tanggal lengkap", () => {
    expect(CONSENT).toContain("add column birth_year smallint");
    // Minimisasi data: tanggal lahir lengkap sengaja tidak dikumpulkan.
    expect(CONSENT).not.toMatch(/birth_date|date_of_birth/i);
  });

  it("menyimpan persetujuan per pengguna, dengan status yang dibatasi", () => {
    expect(CONSENT).toContain("create table public.guardian_consents");
    expect(CONSENT).toMatch(
      /check \(status in \('pending', 'granted', 'revoked'\)\)/
    );
  });

  it("menolak baris 'granted' yang tidak dapat dibuktikan", () => {
    // Persetujuan yang diberikan harus punya waktu DAN cara menghubungi wali.
    // Tanpa keduanya, "granted" tidak dapat dibuktikan pernah terjadi.
    expect(CONSENT).toContain("guardian_consents_granted_complete");
    expect(CONSENT).toMatch(/granted_at is not null and guardian_email is not null/);
  });

  it("TIDAK memberi pengguna hak menulis persetujuannya sendiri", () => {
    // Persetujuan yang dapat diberikan sendiri oleh pihak yang dilindungi
    // bukanlah persetujuan wali. Penulisan hanya lewat RPC security definer.
    expect(CONSENT).not.toMatch(
      /create policy guardian_consents_(insert|update|delete)/
    );
    expect(CONSENT).toMatch(
      /create policy guardian_consents_select_self[\s\S]*?user_id = \(select auth\.uid\(\)\)/
    );
  });

  it("menyimpan birth_year saat pendaftaran lewat trigger", () => {
    // Tanpa ini, tahun lahir yang dikirim saat mendaftar akan hilang dan
    // SETIAP pengguna baru tampak berusia tidak diketahui.
    expect(CONSENT).toMatch(
      /raw_user_meta_data ->> 'birth_year'/
    );
    expect(CONSENT).toContain("birth_year");
  });
});

describe("migrasi penghapusan akun — foreign key", () => {
  it("membuat created_by nullable pada organizations dan classes", () => {
    expect(DELETION_FK).toMatch(
      /alter table public\.organizations\s+alter column created_by drop not null/
    );
    expect(DELETION_FK).toMatch(
      /alter table public\.classes\s+alter column created_by drop not null/
    );
  });

  it("memakai on delete set null, BUKAN cascade", () => {
    // cascade akan menghapus seluruh kelas beserta anak-anak lain di dalamnya.
    // Menghapus satu akun tidak boleh menghancurkan data orang lain.
    expect(DELETION_FK).toMatch(
      /foreign key \(created_by\) references auth\.users\(id\)\s+on delete set null/
    );
    expect(DELETION_FK).toMatch(
      /foreign key \(created_by\) references public\.profiles\(id\)\s+on delete set null/
    );
    expect(DELETION_FK).not.toMatch(/created_by[\s\S]{0,80}on delete cascade/);
  });

  it("memperbaiki penjaga menjadi null-safe SEBELUM kolom jadi nullable", () => {
    // Penjaga lama memakai `<>`, yang bernilai NULL saat ada null — sehingga
    // `if NULL then raise` tidak pernah memicu. Kelas terlantar akan dapat
    // diklaim. Urutannya penting: penjaga harus benar sebelum celahnya dibuka.
    const guardPos = DELETION_FK.indexOf("guard_class_update");
    const nullablePos = DELETION_FK.indexOf(
      "alter table public.classes\n  alter column created_by drop not null"
    );
    expect(guardPos).toBeGreaterThan(-1);
    expect(nullablePos).toBeGreaterThan(-1);
    expect(guardPos).toBeLessThan(nullablePos);
  });

  it("mengizinkan transisi menuju null agar on delete set null tidak diblokir", () => {
    // Aksi FK on delete set null dijalankan sebagai UPDATE, dan UPDATE itu
    // memicu guard. Bila guard menolak X -> null, penghapusan akun gagal
    // justru karena penjaga yang dipasang untuk mengamankannya.
    expect(DELETION_FK).toMatch(
      /if new\.created_by is not null\s+and new\.created_by is distinct from old\.created_by then/
    );
    expect(DELETION_FK).toMatch(
      /if new\.organization_id is distinct from old\.organization_id then/
    );
  });
});

describe("migrasi grant yang hilang", () => {
  it("memberi grant select pada user_achievements", () => {
    // Tabel ini punya RLS dan policy, tetapi tidak pernah diberi GRANT.
    // Policy yang mengizinkan tidak berguna tanpa grant — query gagal dengan
    // "permission denied", bukan mengembalikan baris yang diizinkan.
    expect(GRANT).toMatch(
      /grant select on table public\.user_achievements to authenticated/
    );
  });

  it("memberi grant select pada achievements agar lencana punya judul", () => {
    expect(GRANT).toMatch(
      /grant select on table public\.achievements to authenticated/
    );
  });
});

describe("migrasi penghapusan akun — RPC", () => {
  it("menghapus berdasarkan auth.uid(), tanpa parameter apa pun", () => {
    // Target selalu auth.uid(), sehingga tidak ada input yang dapat
    // disalahgunakan untuk menghapus akun orang lain.
    expect(DELETE_ACCOUNT).toContain("delete_my_account()");
    expect(DELETE_ACCOUNT).toMatch(/delete from auth\.users\s+where id = actor_id/);
    expect(DELETE_ACCOUNT).not.toMatch(
      /delete_my_account\(\s*(target|user_id|p_user)/
    );
  });

  it("mencatat jejak TANPA identitas", () => {
    // Akuntabilitas tanpa mengorbankan hak penghapusan: yang tersimpan hanya
    // bahwa satu penghapusan terjadi, bukan siapa yang dihapus.
    const table = DELETE_ACCOUNT.slice(
      DELETE_ACCOUNT.indexOf("create table public.account_deletions"),
      DELETE_ACCOUNT.indexOf("create index idx_account_deletions")
    );
    expect(table).not.toMatch(/user_id|email|display_name/);
  });

  it("hanya memberi execute kepada authenticated, bukan anon", () => {
    expect(DELETE_ACCOUNT).toMatch(
      /revoke all on function public\.delete_my_account\(\) from public, anon/
    );
    expect(DELETE_ACCOUNT).toMatch(
      /grant execute on function public\.delete_my_account\(\) to authenticated/
    );
  });
});

describe("migrasi hak keberatan", () => {
  it("menyimpan penolakan per tujuan, bukan satu bendera", () => {
    // Keberatan selalu terhadap tujuan tertentu. Satu nilai boolean akan
    // memaksa satu pilihan untuk semua tujuan.
    expect(OBJECTIONS).toContain("create table public.processing_objections");
    expect(OBJECTIONS).toMatch(/primary key \(user_id, purpose_id\)/);
  });

  it("menolak keberatan atas tujuan wajib", () => {
    // Menolak tujuan wajib akan menghasilkan keadaan yang tidak dapat
    // dipatuhi: pengguna tetap diproses meski tercatat menolak.
    expect(OBJECTIONS).toMatch(
      /if target_purpose = 'gameplay' then\s+raise exception/
    );
  });

  it("tidak mengizinkan penulisan langsung oleh pengguna", () => {
    expect(OBJECTIONS).not.toMatch(
      /create policy processing_objections_(insert|update|delete)/
    );
  });
});

describe("kelengkapan ekspor data (hak akses)", () => {
  it("mendaftarkan setiap tabel yang menyimpan data pribadi pengguna", () => {
    // Daftar ini adalah yang membuat hak akses lengkap. Menambah tabel berisi
    // data pengguna tanpa menambahkannya di sini akan menghasilkan ekspor yang
    // tampak wajar tetapi tidak lengkap — cacat yang paling sulit terlihat.
    expect(USER_DATA_TABLES).toEqual([
      "profiles",
      "player_profiles",
      "guardian_consents",
      "organization_memberships",
      "class_memberships",
      "game_sessions",
      "attempts",
      "xp_events",
      "user_achievements",
      "expedition_progress",
    ]);
  });

  it("memakai nama tabel yang benar-benar ada di migrasi", () => {
    // `player_achievements` sempat dipakai dan TIDAK ADA — nama sebenarnya
    // adalah `user_achievements`. Kesalahan seperti ini menghasilkan ekspor
    // yang gagal diam-diam, jadi nama setiap tabel diperiksa ke migrasinya.
    const allMigrations = [
      "202612210001_core_identity.sql",
      "202612210003_game_progress_and_leaderboard.sql",
      "202612230001_curriculum_gameplay.sql",
      "20261229080234_place_based_expedition.sql",
      "20261229130000_guardian_consent_and_birth_year.sql",
    ]
      .map(migration)
      .join("\n");

    for (const table of USER_DATA_TABLES) {
      expect(allMigrations).toContain(`create table public.${table}`);
    }
  });
});
