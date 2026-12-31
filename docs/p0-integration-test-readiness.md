# P0 PostgreSQL/RLS Integration Test Readiness

**Updated:** 31 December 2026

**Scope:** local execution of the P0 session-manifest and student-isolation migrations, plus a read-only remote migration status check. No remote migration, push, or deployment was run.

## Status

**Local PostgreSQL/RLS integration is now runnable and passed against PostgreSQL 17.5 using PGlite.** Docker Desktop, Supabase CLI, `psql`, and WSL remain unavailable on this Windows machine. The test harness uses PGlite, an embedded WebAssembly build of PostgreSQL, so it needs no system PostgreSQL service or administrator installation. See [PGlite](https://pglite.dev/docs/about).

This is meaningful PostgreSQL execution, not a full Supabase stack test. The harness creates a minimal Supabase-compatible schema and `auth.uid()` test stub, then applies the actual P0 and avatar migration files verbatim. It does **not** run every project migration, PostgREST, GoTrue JWT verification, Supabase Storage, or concurrent database connections. Keep P0 overall at **PARTIAL** until those remaining integration properties are verified in a disposable Supabase environment.

## Environment

| Component | Status |
| --- | --- |
| Node.js / npm | Available; Node 26.13.0 |
| PGlite | Available as dev dependency; reports PostgreSQL 17.5 |
| Docker Desktop / Docker daemon | Unavailable; Docker Desktop cannot be set up here without resolving machine virtualization/admin requirements |
| Supabase CLI | Unavailable |
| `psql` / local PostgreSQL server | Unavailable |
| WSL | Not installed |
| Project Supabase config | `supabase/config.jsonc`, PostgreSQL major 17 |
| Supabase CLI auth | Available through existing local CLI token; token value was not read or displayed |
| Linked remote project | `misi_nusantara` (`koubzdjcziwdabfsluxe`), environment `production` |
| Remote migration status | Read-only CLI check succeeded; every listed local version matched remote through `20261231220000`; no pending migration reported |

The remote check used `npx --yes supabase@latest migration list --linked`. It only listed migration history; it did not apply or alter a migration. CLI warned that `--linked` is deprecated in v4 and recommends `--remote` going forward.

## Run the local P0 database test

```powershell
npm run test:p0:postgres
```

The command creates a fresh ephemeral PostgreSQL instance for each run, executes `supabase/tests/phase_2_p0_postgres_bootstrap.sql`, then applies these migrations without editing or translating their SQL:

- `supabase/migrations/20261230130000_phase_2_p0_integrity.sql`
- `supabase/migrations/20261230150000_phase_2_authenticated_session_rpc.sql`
- `supabase/migrations/20261231100000_private_profile_avatars.sql`

No environment variables or Supabase secrets are required. The fixture and all inserted records are synthetic and in-memory.

## Results currently verified

The latest run passed **34 PostgreSQL assertions**, including:

- PostgreSQL accepts all three target migrations on the supplied clean baseline.
- `anon` cannot execute `start_game_session`; `authenticated` can.
- The session RPC is `SECURITY DEFINER` with an empty `search_path`, and its contract does not accept a user ID or client manifest.
- Authenticated users have no direct privilege on the question manifest.
- The owner/request idempotency index exists; retrying the same request returns the same session, while reusing its ID with changed parameters is rejected.
- The server returns an eligible unique manifest with sequential indices. Attempt submissions for a published question outside that manifest, duplicate question entries, another user's session, or changed retries are rejected.
- Empty and partial sessions cannot be completed; full completion and its identical retry succeed; grading after completion returns false.
- RLS prevents one student from reading another student's attempts. The teacher authorization function permits an assigned student and rejects a student outside the teacher's class.
- The avatar migration leaves the bucket private, removes its public-read policy, and scopes the owner policy by `auth.uid()`.

These assertions exercise PostgreSQL roles, ACLs, functions, constraints, row-level policies, and migration SQL. They are separate from source-contract/unit tests.

## Remaining limits and next steps

1. **No full Supabase integration:** run the existing `supabase/tests/phase_2_authenticated_session_rpc.test.sql` under Supabase CLI/pgTAP against a disposable local Supabase stack when Docker/WSL or a supported container runtime is available.
2. **No concurrent connection test:** PGlite's harness here uses one database connection. The unique partial index is checked and same-request retry is tested serially, but simultaneous starts have not been exercised. Test two concurrent authenticated requests with one `request_id` in PostgreSQL/Supabase before claiming the concurrency case complete.
3. **Minimal baseline fixture:** the harness does not prove that the entire migration history and `supabase/seed.sql` apply cleanly together. A full local `supabase db reset` is still needed.
4. **Auth and Data API boundary:** `auth.uid()` is a test stub reading the JWT subject setting. The test does not prove GoTrue token validation, PostgREST role switching, or end-to-end SSR requests.
5. **Teacher evidence query:** this harness verifies the database authorization function's allow/deny decision. It does not test a production teacher dashboard query or its response shape because no such end-to-end teacher data path is in this fixture.

Do not run a remote migration to compensate for these limits. No service-role key is needed for this test, and no secret should be added to the fixture.
