-- Differentiate the Sabang expedition questions by grade without changing
-- historical migrations, answer options, or answer keys.
begin;

do $migration$
declare
  updated_count integer;
begin
with revised_questions (id, prompt) as (
  values
    ($$expedition-sabang-g4-1$$, $$Pos Sabang: Sabang merupakan kota di provinsi mana?$$),
    ($$expedition-sabang-g4-2$$, $$Pos Sabang: Pulau tempat Kota Sabang berada bernama ...$$),
    ($$expedition-sabang-g4-3$$, $$Pos Sabang: Tugu Kilometer Nol Indonesia di Sabang menandai ...$$),
    ($$expedition-sabang-g4-4$$, $$Pos Sabang: Sabang berada dekat pintu masuk perairan ...$$),
    ($$expedition-sabang-g4-5$$, $$Pos Sabang: Pulau Rubiah di sekitar Sabang dikenal dengan ...$$),
    ($$expedition-sabang-g5-1$$, $$Pos Sabang: Sabang adalah kota di Aceh. Provinsi yang menaungi kota itu adalah ...$$),
    ($$expedition-sabang-g5-2$$, $$Pos Sabang: Sabang tidak berada di daratan utama Sumatra. Kota itu berada di Pulau ...$$),
    ($$expedition-sabang-g5-3$$, $$Pos Sabang: Jika perjalanan dimulai dari Merauke menuju Tugu Kilometer Nol Sabang, fungsi tugu itu adalah sebagai ...$$),
    ($$expedition-sabang-g5-4$$, $$Pos Sabang: Kapal yang melintasi jalur laut dekat Pulau Weh berada dekat pintu masuk ...$$),
    ($$expedition-sabang-g5-5$$, $$Pos Sabang: Pengunjung Pulau Rubiah dapat melihat terumbu karang. Daya tarik alam yang dapat mereka amati adalah ...$$),
    ($$expedition-sabang-g6-1$$, $$Pos Sabang: Catatan perjalanan menyebut Sabang berada di Pulau Weh. Provinsi yang tepat untuk melengkapi catatan itu adalah ...$$),
    ($$expedition-sabang-g6-2$$, $$Pos Sabang: Seseorang berangkat dari Banda Aceh menuju Kota Sabang. Pulau yang menjadi lokasi Kota Sabang adalah ...$$),
    ($$expedition-sabang-g6-3$$, $$Pos Sabang: Keterangan paling tepat tentang fungsi Tugu Kilometer Nol di Sabang adalah sebagai ...$$),
    ($$expedition-sabang-g6-4$$, $$Pos Sabang: Sabang dekat pintu masuk Selat Malaka. Lokasi perairan yang berkaitan dengan posisi itu adalah ...$$),
    ($$expedition-sabang-g6-5$$, $$Pos Sabang: Pulau Rubiah dikenal sebagai tempat untuk menikmati ...$$),
    ($$expedition-sabang-g7-1$$, $$Pos Sabang: Untuk mengelompokkan Sabang pada peta administrasi, provinsi yang harus dipilih adalah ...$$),
    ($$expedition-sabang-g7-2$$, $$Pos Sabang: Peta menunjukkan Kota Sabang berada di sebuah pulau lepas pantai utara Aceh. Nama pulau yang cocok dengan keterangan itu adalah ...$$),
    ($$expedition-sabang-g7-3$$, $$Pos Sabang: Tugu Kilometer Nol di Sabang digunakan sebagai penanda geografis berupa ...$$),
    ($$expedition-sabang-g7-4$$, $$Pos Sabang: Peta pelayaran menempatkan Pulau Weh dekat pintu masuk Selat Malaka. Jalur perairan yang sesuai dengan keterangan itu adalah ...$$),
    ($$expedition-sabang-g7-5$$, $$Pos Sabang: Wisata snorkeling di Pulau Rubiah memberi kesempatan untuk menikmati ...$$),
    ($$expedition-sabang-g8-1$$, $$Pos Sabang: Sebuah peta menempatkan Kota Sabang pada Pulau Weh di wilayah Aceh. Jika data dikelompokkan menurut provinsi, Sabang masuk ke ...$$),
    ($$expedition-sabang-g8-2$$, $$Pos Sabang: Banda Aceh berada di Pulau Sumatra, sedangkan Sabang berada di sebuah pulau lepas pantai utara Aceh. Label pulau yang tepat untuk Kota Sabang adalah ...$$),
    ($$expedition-sabang-g8-3$$, $$Pos Sabang: Pada peta Indonesia, label Kilometer Nol di Sabang pada sisi yang berlawanan dari Merauke mengacu pada ...$$),
    ($$expedition-sabang-g8-4$$, $$Pos Sabang: Sumber menyebut Pulau Weh berada di pintu masuk Selat Malaka. Jalur perairan yang didukung oleh informasi itu adalah ...$$),
    ($$expedition-sabang-g8-5$$, $$Pos Sabang: Pulau Rubiah dikenal dengan terumbu karang dan kegiatan menyelam. Daya tarik yang sesuai dengan keterangan itu adalah ...$$),
    ($$expedition-sabang-g9-1$$, $$Pos Sabang: Sebuah laporan menyebut Kota Sabang berada di Pulau Weh. Untuk melengkapi identitas administratif kota tersebut, provinsi yang benar adalah ...$$),
    ($$expedition-sabang-g9-2$$, $$Pos Sabang: Seorang pembuat peta menempatkan Sabang di Pulau Nias. Koreksi yang didukung informasi lokasi Sabang adalah memindahkannya ke Pulau ...$$),
    ($$expedition-sabang-g9-3$$, $$Pos Sabang: Jika Kilometer Nol Sabang dipakai sebagai acuan paling barat, posisi yang ditandai adalah ...$$),
    ($$expedition-sabang-g9-4$$, $$Pos Sabang: Pernyataan: “Sabang berada dekat pintu masuk Selat Malaka.” Jalur perairan yang dimaksud adalah ...$$),
    ($$expedition-sabang-g9-5$$, $$Pos Sabang: Informasi bahwa Pulau Rubiah menawarkan kegiatan menyelam paling langsung menunjukkan daya tarik ...$$)
), updated as (
  update public.questions as question
  set prompt = revised.prompt,
      updated_at = now()
  from revised_questions as revised
  where question.id = revised.id
    and question.context_ref = 'expedition-sabang'
  returning question.id
)
select count(*) into updated_count from updated;

if updated_count <> 30 then
  raise exception 'Migration progresi Sabang mengharapkan tepat 30 soal ekspedisi; terbarui: %', updated_count;
end if;
end;
$migration$;

commit;
