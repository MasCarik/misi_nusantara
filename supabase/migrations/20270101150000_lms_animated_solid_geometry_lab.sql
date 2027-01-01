-- Add a 3D solid-volume exploration lab and the first grade 6 geometry lesson.
begin;

alter function public.learning_lab_config_valid(jsonb)
  rename to learning_lab_config_valid_without_solid;

create function public.learning_lab_config_valid(target_lab jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  initial_shape text;
  length_value integer;
  width_value integer;
  height_value integer;
begin
  if pg_catalog.jsonb_typeof(target_lab) is distinct from 'object'
    or pg_catalog.jsonb_typeof(target_lab -> 'title') is distinct from 'string'
    or pg_catalog.char_length(pg_catalog.btrim(coalesce(target_lab ->> 'title', ''))) not between 3 and 100 then
    return false;
  end if;

  if target_lab ->> 'type' is distinct from 'solid_geometry' then
    return public.learning_lab_config_valid_without_solid(target_lab);
  end if;

  if (target_lab - array['type', 'title', 'initial_shape', 'length_cm', 'width_cm', 'height_cm']::text[]) <> '{}'::jsonb
    or pg_catalog.jsonb_typeof(target_lab -> 'initial_shape') is distinct from 'string'
    or pg_catalog.jsonb_typeof(target_lab -> 'length_cm') is distinct from 'number'
    or pg_catalog.jsonb_typeof(target_lab -> 'width_cm') is distinct from 'number'
    or pg_catalog.jsonb_typeof(target_lab -> 'height_cm') is distinct from 'number'
    or coalesce(target_lab ->> 'length_cm', '') !~ '^(?:[1-9]|1[0-2])$'
    or coalesce(target_lab ->> 'width_cm', '') !~ '^(?:[1-9]|1[0-2])$'
    or coalesce(target_lab ->> 'height_cm', '') !~ '^(?:[1-9]|1[0-2])$' then return false; end if;

  initial_shape := target_lab ->> 'initial_shape';
  length_value := (target_lab ->> 'length_cm')::integer;
  width_value := (target_lab ->> 'width_cm')::integer;
  height_value := (target_lab ->> 'height_cm')::integer;
  return initial_shape in ('cube', 'cuboid')
    and (initial_shape <> 'cube' or (length_value = width_value and width_value = height_value));
end;
$$;
revoke all on function public.learning_lab_config_valid(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.learning_lab_config_valid_without_solid(jsonb) from public, anon, authenticated, service_role;

do $seed$
declare
  editor_id uuid;
  objective_id_value text;
  lesson_stages jsonb := $lesson$[
    {"key":"temukan","title":"Berapa banyak ruang yang terisi?","content":"Sebuah kotak penyimpanan berbentuk balok berukuran panjang 8 cm, lebar 9 cm, dan tinggi 3 cm. Bayangkan kamu mengisi kotak itu dengan kubus kecil berukuran 1 cm pada setiap rusuknya. Berapa kubus yang muat pada satu lapisan alas? Berapa lapis yang diperlukan?"},
    {"key":"pahami","title":"Volume tersusun dari lapisan","content":"Satu lapisan alas memuat 8 × 9 = 72 kubus satuan. Tinggi 3 cm berarti ada 3 lapisan yang sama. Jadi volumenya 72 × 3 = 216 cm³, atau panjang × lebar × tinggi. Luas alas 72 cm² baru menghitung satu lapisan; volume menghitung seluruh ruang dalam tiga dimensi.","cards":[{"prompt":"Apa yang dihitung oleh 8 × 9?","reveal":"Perkalian itu menghitung 72 kubus satuan yang menutupi satu lapisan alas. Untuk volume penuh, banyak kubus pada satu lapisan masih perlu dikalikan dengan jumlah lapisan."}]},
    {"key":"jelajahi","title":"Putar, ukur, lalu susun lapisan","content":"Gunakan simulator untuk melihat balok dari beberapa arah. Ubah panjang, lebar, dan tinggi. Perhatikan banyak kubus pada satu alas dan bagaimana setiap lapisan tambahan menambah volume sebesar luas alas.","lab":{"type":"solid_geometry","title":"Laboratorium balok dan kubus 3D","initial_shape":"cuboid","length_cm":8,"width_cm":9,"height_cm":3}},
    {"key":"nalar","title":"Uji satuan dan alasan","content":"Dita menghitung luas alas 72 cm², lalu menyebut volume kotak 72 cm³. Ia baru menghitung satu lapisan, padahal kotak memiliki tinggi 3 cm. Perbaiki penalarannya dengan menunjukkan banyak kubus pada setiap lapisan dan jumlah seluruh lapisan."},
    {"key":"terapkan","title":"Hitung volume pada situasi baru","content":"Pakai strategi yang sama pada ukuran yang berbeda. Tentukan dahulu banyak kubus satuan dalam satu lapisan, lalu kalikan dengan jumlah lapisan. Periksa apakah satuan akhirmu menyatakan ruang tiga dimensi.","activity":{"type":"choice","question":"Wadah berbentuk balok memiliki panjang 10 cm, lebar 4 cm, dan tinggi 5 cm. Berapa volumenya?","options":[{"id":"a","text":"200 cm³"},{"id":"b","text":"19 cm³"},{"id":"c","text":"50 cm³"}],"correct_option_id":"a","hint":"Hitung kubus satuan pada satu alas terlebih dahulu, kemudian kalikan dengan banyak lapisan.","explanation":"Satu lapisan memuat 10 × 4 = 40 kubus satuan. Ada 5 lapisan, jadi volumenya 40 × 5 = 200 cm³. Satuan cm³ menunjukkan isi ruang tiga dimensi."}},
    {"key":"refleksikan","title":"Ceritakan model yang kamu pakai","content":"Jelaskan dengan kata-katamu perbedaan luas alas dalam cm² dan volume dalam cm³. Jika tinggi balok menjadi dua kali lipat sementara alas tetap, bagaimana perubahan jumlah lapisannya dan volumenya?"}
  ]$lesson$::jsonb;
begin
  select account.id into editor_id
  from auth.users account
  where pg_catalog.lower(account.email) = 'jrjoehero@gmail.com'
    and account.email_confirmed_at is not null
  limit 1;

  if editor_id is null then
    raise notice 'Grade 6 geometry starter lesson skipped: verified content editor is not present in this environment.';
    return;
  end if;

  select objective.id into objective_id_value
  from public.learning_objectives objective
  join public.topics topic on topic.id = objective.topic_id
  where objective.code = 'mtk-6-bangun-ruang'
    and topic.grade_level = 6
    and topic.subject_id = 'matematika';
  if objective_id_value is null then
    raise exception 'Tujuan belajar mtk-6-bangun-ruang tidak ditemukan pada Matematika kelas 6.';
  end if;
  if not public.learning_post_stages_valid(lesson_stages) then
    raise exception 'Isi pos simulator bangun ruang tidak lolos validasi tahap.';
  end if;

  insert into public.learning_posts (
    id, subject_id, grade_level, post_order, objective_id, title, summary,
    duration_minutes, stages, source_reference, is_published,
    created_by, published_by, published_at, created_at, updated_at
  )
  select 'k6-mtk-pos-01', 'matematika', 6, 1, objective_id_value,
    'Mengisi balok dengan kubus satuan',
    'Putar model balok 3D, susun lapisan kubus satuan, lalu tentukan volumenya.',
    12, lesson_stages,
    'Tujuan belajar Misi Nusantara mtk-6-bangun-ruang: menentukan volume bangun ruang; Capaian Pembelajaran Matematika Fase C, Keputusan Kepala BSKAP Nomor 046/H/KR/2025.',
    true, editor_id, editor_id, pg_catalog.now(), pg_catalog.now(), pg_catalog.now()
  where not exists (
    select 1 from public.learning_posts existing
    where existing.grade_level = 6
      and existing.subject_id = 'matematika'
      and existing.post_order = 1
  )
  on conflict do nothing;
end;
$seed$;

commit;
