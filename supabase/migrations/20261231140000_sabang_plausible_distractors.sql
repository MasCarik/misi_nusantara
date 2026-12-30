-- Replace implausible distractors for three Sabang facts while preserving
-- the correct option text, option order, and correct option IDs.
begin;

do $migration$
declare
  updated_count integer;
begin
  update public.questions as question
  set prompt = case question.id
        when $$expedition-sabang-g4-5$$ then $$Pos Sabang: Saat snorkeling di Pulau Rubiah, pengunjung dapat mengamati ...$$
        when $$expedition-sabang-g5-5$$ then $$Pos Sabang: Pengunjung yang snorkeling di Pulau Rubiah dapat mengamati ...$$
        when $$expedition-sabang-g6-5$$ then $$Pos Sabang: Saat menyelam di Pulau Rubiah, pengunjung dapat mengamati ...$$
        when $$expedition-sabang-g7-5$$ then $$Pos Sabang: Saat snorkeling di Pulau Rubiah, pengunjung terutama mengamati ...$$
        when $$expedition-sabang-g8-5$$ then $$Pos Sabang: Kegiatan menyelam di Pulau Rubiah memberi kesempatan untuk mengamati ...$$
        when $$expedition-sabang-g9-5$$ then $$Pos Sabang: Kegiatan menyelam di Pulau Rubiah paling langsung menunjukkan daya tarik ...$$
        else question.prompt
      end,
      options = (
        select jsonb_agg(
          jsonb_set(
            option.value,
            '{text}',
            to_jsonb(
              case
                when split_part(question.id, '-', 4) = '3'
                  and option.value ->> 'text' = 'titik paling utara Asia'
                  then 'titik paling utara Indonesia'
                when split_part(question.id, '-', 4) = '3'
                  and option.value ->> 'text' = 'pusat pemerintahan Aceh'
                  then 'titik paling selatan Indonesia'
                when split_part(question.id, '-', 4) = '3'
                  and option.value ->> 'text' = 'batas Indonesia dan Malaysia'
                  then 'titik paling timur Indonesia'
                when split_part(question.id, '-', 4) = '4'
                  and option.value ->> 'text' = 'Selat Makassar bagian selatan'
                  then 'pintu masuk Selat Sunda'
                when split_part(question.id, '-', 4) = '4'
                  and option.value ->> 'text' = 'Laut Arafura'
                  then 'pintu masuk Selat Makassar'
                when split_part(question.id, '-', 4) = '4'
                  and option.value ->> 'text' = 'Teluk Cenderawasih'
                  then 'Laut Natuna Utara'
                when split_part(question.id, '-', 4) = '5'
                  and option.value ->> 'text' = 'padang salju'
                  then 'jalur trekking dan hutan pulau'
                when split_part(question.id, '-', 4) = '5'
                  and option.value ->> 'text' = 'hutan pinus pegunungan'
                  then 'situs sejarah masa kolonial'
                when split_part(question.id, '-', 4) = '5'
                  and option.value ->> 'text' = 'kawah belerang aktif'
                  then 'pantai dan panorama perbukitan'
                else option.value ->> 'text'
              end
            )
          ) order by option.ordinality
        )
        from jsonb_array_elements(question.options) with ordinality as option(value, ordinality)
      ),
      updated_at = now()
  where question.context_ref = 'expedition-sabang'
    and question.id ~ '^expedition-sabang-g[4-9]-[3-5]$';

  get diagnostics updated_count = row_count;
  if updated_count <> 18 then
    raise exception 'Migration pengecoh Sabang mengharapkan 18 soal; terbarui: %', updated_count;
  end if;
end;
$migration$;

commit;
