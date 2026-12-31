-- Align grade 9 Sabang and Banda Aceh questions with source-based claim checking.
begin;

do $migration$
declare
  updated_count integer;
begin
  with revised_questions (id, prompt) as (
    values
    ($$expedition-sabang-g9-1$$, $$Pos Sabang: Dalam laporan, jawaban draf untuk pertanyaan (Sebuah laporan menyebut Kota Sabang berada di Pulau Weh. Untuk melengkapi identitas administratif kota tersebut, provinsi yang benar adalah ...) adalah Sumatera Utara. Setelah mencocokkannya dengan sumber Pos Sabang, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-sabang-g9-2$$, $$Pos Sabang: Dalam laporan, jawaban draf untuk pertanyaan (Seorang pembuat peta menempatkan Sabang di Pulau Nias. Koreksi yang didukung informasi lokasi Sabang adalah memindahkannya ke Pulau ...) adalah Pulau Nias. Setelah mencocokkannya dengan sumber Pos Sabang, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-sabang-g9-3$$, $$Pos Sabang: Dalam laporan, jawaban draf untuk pertanyaan (Jika Kilometer Nol Sabang dipakai sebagai acuan paling barat, posisi yang ditandai adalah ...) adalah titik paling utara Indonesia. Setelah mencocokkannya dengan sumber Pos Sabang, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-sabang-g9-4$$, $$Pos Sabang: Dalam laporan, jawaban draf untuk pertanyaan (Pernyataan: “Sabang berada dekat pintu masuk Selat Malaka.” Jalur perairan yang dimaksud adalah ...) adalah pintu masuk Selat Sunda. Setelah mencocokkannya dengan sumber Pos Sabang, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-sabang-g9-5$$, $$Pos Sabang: Dalam laporan, jawaban draf untuk pertanyaan (Kegiatan menyelam di Pulau Rubiah paling langsung menunjukkan daya tarik ...) adalah jalur trekking dan hutan pulau. Setelah mencocokkannya dengan sumber Pos Sabang, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-banda-aceh-g9-1$$, $$Pos Banda Aceh: Dalam laporan, jawaban draf untuk pertanyaan (Sebuah laporan menyebut Banda Aceh sebagai ibu kota provinsi. Nama provinsi yang benar untuk melengkapi laporan tersebut adalah ...) adalah Sumatera Utara. Setelah mencocokkannya dengan sumber Pos Banda Aceh, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-banda-aceh-g9-2$$, $$Pos Banda Aceh: Dalam laporan, jawaban draf untuk pertanyaan (Rute sejarah Banda Aceh mencantumkan sebuah masjid bersejarah di pusat kota. Nama landmark yang sesuai dengan sumber adalah ...) adalah Masjid Istiqlal. Setelah mencocokkannya dengan sumber Pos Banda Aceh, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-banda-aceh-g9-3$$, $$Pos Banda Aceh: Dalam laporan, jawaban draf untuk pertanyaan (Museum Tsunami Aceh memuat dokumentasi sejarah sekaligus pembelajaran mitigasi. Peristiwa yang menjadi konteks utamanya adalah ...) adalah letusan Krakatau 1883. Setelah mencocokkannya dengan sumber Pos Banda Aceh, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-banda-aceh-g9-4$$, $$Pos Banda Aceh: Dalam laporan, jawaban draf untuk pertanyaan (Sumber pemerintah menyebut Krueng Aceh berperan dalam sejarah dan aktivitas kawasan Banda Aceh. Nama sungai yang dimaksud adalah ...) adalah Sungai Mahakam. Setelah mencocokkannya dengan sumber Pos Banda Aceh, koreksi fakta yang tepat adalah ...$$),
    ($$expedition-banda-aceh-g9-5$$, $$Pos Banda Aceh: Dalam laporan, jawaban draf untuk pertanyaan (Ketika menyebut Tari Saman, seorang penulis mengaitkannya dengan masyarakat Gayo. Provinsi yang didukung catatan UNESCO adalah ...) adalah Sumatera Utara. Setelah mencocokkannya dengan sumber Pos Banda Aceh, koreksi fakta yang tepat adalah ...$$)
  ), updated as (
    update public.questions as question
    set prompt = revised.prompt,
        updated_at = now()
    from revised_questions as revised
    where question.id = revised.id
      and question.context_ref in ('expedition-sabang', 'expedition-banda-aceh')
      and question.is_published = true
    returning question.id
  )
  select count(*) into updated_count from updated;

  if updated_count <> 10 then
    raise exception
      'Pemeriksaan klaim Sabang dan Banda Aceh mengharapkan tepat 10 soal; terbarui: %',
      updated_count;
  end if;
end;
$migration$;

commit;
