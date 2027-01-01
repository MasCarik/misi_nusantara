import { readFile } from "node:fs/promises";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";

const targets = [
  ["lms-mtk-4-kpk-fpb", 4, "matematika"],
  ["lmsx-mtk-4-data", 4, "matematika"],
  ["lmsm-mtk-8-data", 8, "matematika"],
  ["lms-inf-7-data", 7, "informatika"],
  ["lms-inf-8-olah-data", 8, "informatika"],
  ["lms-inf-9-analisis-data", 9, "informatika"],
  ["lmsm-mtk-6-ratio", 6, "matematika"],
  ["lmsm-mtk-7-rates", 7, "matematika"],
  ["lmsx-ipas-5-foodweb", 5, "ipas"],
  ["lmsx-ipa-8-ecosystem", 8, "ipa"],
  ["lms-inf-7-algoritma", 7, "informatika"],
  ["lms-inf-8-pola-algoritma", 8, "informatika"],
  ["lms-inf-8-program", 8, "informatika"],
  ["lms-inf-9-rancang-program", 9, "informatika"],
] as const;

describe("migration lab penalaran LMS di PostgreSQL", () => {
  let db: PGlite;

  beforeAll(async () => {
    db = new PGlite();
    await db.exec(`
      create role anon;
      create role authenticated;
      create role service_role;
      create function public.learning_lab_config_valid(target_lab jsonb)
      returns boolean language sql immutable as $$ select true $$;
      create function public.learning_post_stages_valid(target_stages jsonb)
      returns boolean language plpgsql immutable as $$
      declare stage jsonb;
      begin
        if pg_catalog.jsonb_typeof(target_stages) is distinct from 'array' then return false; end if;
        for stage in select value from pg_catalog.jsonb_array_elements(target_stages) loop
          if stage ? 'lab' and not public.learning_lab_config_valid(stage -> 'lab') then return false; end if;
        end loop;
        return true;
      end $$;
      create table public.learning_posts (
        id text primary key,
        grade_level smallint not null,
        subject_id text not null,
        is_published boolean not null,
        stages jsonb not null,
        updated_at timestamptz not null default now()
      );
    `);
    const values = targets.map((_, index) => `($${index * 3 + 1}, $${index * 3 + 2}, $${index * 3 + 3}, true, '[{"key":"jelajahi","title":"Coba"}]'::jsonb)`).join(",");
    await db.query(
      `insert into public.learning_posts (id, grade_level, subject_id, is_published, stages) values ${values}`,
      targets.flatMap(([id, grade, subject]) => [id, grade, subject]),
    );
    const migration = await readFile("supabase/migrations/20270101210000_lms_reasoning_labs.sql", "utf8");
    await db.exec(migration);
  }, 60_000);

  afterAll(async () => { await db.close(); });

  it("memasang tepat 14 lab pada pos yang dituju dan lolos validasi tahap", async () => {
    const result = await db.query<{ total: number; valid: number; types: number }>(`
      select count(*)::integer as total,
        count(*) filter (where public.learning_post_stages_valid(stages))::integer as valid,
        count(distinct stage.value -> 'lab' ->> 'type')::integer as types
      from public.learning_posts post
      cross join lateral pg_catalog.jsonb_array_elements(post.stages) stage(value)
      where stage.value ->> 'key' = 'jelajahi'
    `);
    expect(result.rows[0]).toEqual({ total: 14, valid: 14, types: 5 });
    const placements = await db.query<{ id: string; type: string; focus: string | null; dataset: string | null; complexity: string | null }>(`
      select post.id, stage.value -> 'lab' ->> 'type' as type,
        stage.value -> 'lab' ->> 'focus' as focus,
        stage.value -> 'lab' ->> 'dataset' as dataset,
        stage.value -> 'lab' ->> 'complexity' as complexity
      from public.learning_posts post
      cross join lateral pg_catalog.jsonb_array_elements(post.stages) stage(value)
      where stage.value ->> 'key' = 'jelajahi'
      order by post.id
    `);
    expect(placements.rows).toEqual([
      { id: "lms-inf-7-algoritma", type: "algorithm_tracer", focus: "sequence", dataset: null, complexity: null },
      { id: "lms-inf-7-data", type: "data_investigation", focus: "labels", dataset: "class_labels", complexity: null },
      { id: "lms-inf-8-olah-data", type: "data_investigation", focus: "formula", dataset: "formula_values", complexity: null },
      { id: "lms-inf-8-pola-algoritma", type: "algorithm_tracer", focus: "repeat", dataset: null, complexity: null },
      { id: "lms-inf-8-program", type: "algorithm_tracer", focus: "test_cases", dataset: null, complexity: null },
      { id: "lms-inf-9-analisis-data", type: "data_investigation", focus: "spread", dataset: "score_spread", complexity: null },
      { id: "lms-inf-9-rancang-program", type: "algorithm_tracer", focus: "debug", dataset: null, complexity: null },
      { id: "lms-mtk-4-kpk-fpb", type: "kpk_fpb", focus: null, dataset: null, complexity: null },
      { id: "lmsm-mtk-6-ratio", type: "ratio_double_line", focus: "equivalent", dataset: null, complexity: null },
      { id: "lmsm-mtk-7-rates", type: "ratio_double_line", focus: "unit_rate", dataset: null, complexity: null },
      { id: "lmsm-mtk-8-data", type: "data_investigation", focus: "chart_choice", dataset: "temperature", complexity: null },
      { id: "lmsx-ipa-8-ecosystem", type: "food_web", focus: null, dataset: null, complexity: "extended" },
      { id: "lmsx-ipas-5-foodweb", type: "food_web", focus: null, dataset: null, complexity: "simple" },
      { id: "lmsx-mtk-4-data", type: "data_investigation", focus: "compare", dataset: "book_loans", complexity: null },
    ]);
  });

  it("menolak konfigurasi yang salah pasangan, bidang tambahan, atau parameter di luar rentang", async () => {
    const results = await db.query<{ valid: boolean }>(`
      select public.learning_lab_config_valid('{"type":"data_investigation","title":"Uji","dataset":"temperature","focus":"compare"}'::jsonb) as valid
      union all
      select public.learning_lab_config_valid('{"type":"ratio_double_line","title":"Uji","focus":"equivalent","value_a":4,"value_b":7,"target_b":13}'::jsonb)
      union all
      select public.learning_lab_config_valid('{"type":"kpk_fpb","title":"Uji","period_a":4,"period_b":6,"group_a":12,"group_b":18,"client_answer":12}'::jsonb)
      union all
      select public.learning_lab_config_valid('{"type":"algorithm_tracer","title":"Uji","focus":"speed_score"}'::jsonb)
    `);
    expect(results.rows.map((row) => row.valid)).toEqual([false, false, false, false]);
  });

  it("tidak memberi role aplikasi hak eksekusi langsung pada validator internal", async () => {
    const result = await db.query<{ anon_can_execute: boolean; authenticated_can_execute: boolean }>(`
      select
        pg_catalog.has_function_privilege('anon', 'public.learning_lab_config_valid(jsonb)', 'EXECUTE') as anon_can_execute,
        pg_catalog.has_function_privilege('authenticated', 'public.learning_lab_config_valid(jsonb)', 'EXECUTE') as authenticated_can_execute
    `);
    expect(result.rows[0]).toEqual({ anon_can_execute: false, authenticated_can_execute: false });
  });
});
