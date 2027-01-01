"use client";

import { useState, type ReactNode } from "react";
import type { LearningLabView } from "@/lib/learning-path/types";
import {
  dataRange,
  advanceLinearSearch,
  directFoodWebNeighbors,
  greatestCommonDivisor,
  leastCommonMultiple,
  mean,
  scaleRatio,
  shouldShowBatteryReminder,
  traceGridProgram,
  type FoodRelation,
  type GridDirection,
  type GridPosition,
} from "@/lib/learning/lab-models";

const panelClass = "mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/90 p-4 text-white shadow-inner md:p-5";
const controlClass = "min-h-11 rounded-xl border border-white/15 bg-white/[0.045] px-3 text-sm font-bold text-white outline-none transition hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-lime-200";

function Frame({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className={panelClass} aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">{eyebrow}</p><h4 className="mt-1 text-base font-extrabold">{title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Lab eksplorasi</span>
      </div>
      {children}
    </section>
  );
}

function Feedback({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "good" | "care" }) {
  const color = tone === "good"
    ? "border-emerald-200/25 bg-emerald-300/[0.09] text-emerald-50"
    : tone === "care"
      ? "border-amber-200/25 bg-amber-300/[0.08] text-amber-50"
      : "border-cyan-100/15 bg-white/[0.035] text-cyan-50/85";
  return <p aria-live="polite" className={`rounded-xl border p-3 text-sm leading-6 ${color}`}>{children}</p>;
}

function KpkFpbLab({ lab }: { lab: Extract<LearningLabView, { type: "kpk_fpb" }> }) {
  const [mode, setMode] = useState<"meeting" | "groups">("meeting");
  const [periodA, setPeriodA] = useState(lab.period_a);
  const [periodB, setPeriodB] = useState(lab.period_b);
  const [groupA, setGroupA] = useState(lab.group_a);
  const [groupB, setGroupB] = useState(lab.group_b);
  const [groupTrial, setGroupTrial] = useState(1);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState(false);
  const kpk = leastCommonMultiple(periodA, periodB);
  const fpb = greatestCommonDivisor(groupA, groupB);
  const groupRemainderA = groupA % groupTrial;
  const groupRemainderB = groupB % groupTrial;
  const isGuessCorrect = Number(guess) === (mode === "meeting" ? kpk : fpb);
  const lineLimit = mode === "meeting" ? kpk : 0;
  const ticks = mode === "meeting" ? Array.from({ length: lineLimit }, (_, index) => index + 1) : [];

  function changeMode(nextMode: "meeting" | "groups") {
    setMode(nextMode);
    setGuess("");
    setChecked(false);
  }

  function updateNumbers(update: () => void) {
    update();
    setGuess("");
    setChecked(false);
  }

  return (
    <Frame eyebrow="LAB NUMERASI · KPK DAN FPB" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Pilih masalahnya dahulu. KPK mencari pertemuan berulang pertama; FPB mencari jumlah kelompok sama besar paling banyak.</p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2" role="group" aria-label="Pilih situasi KPK atau FPB">
        <button type="button" aria-pressed={mode === "meeting"} onClick={() => changeMode("meeting")} className={`${controlClass} ${mode === "meeting" ? "border-lime-200/40 bg-lime-200/10 text-lime-100" : ""}`}>Jadwal bertemu · KPK</button>
        <button type="button" aria-pressed={mode === "groups"} onClick={() => changeMode("groups")} className={`${controlClass} ${mode === "groups" ? "border-lime-200/40 bg-lime-200/10 text-lime-100" : ""}`}>Bagi sama rata · FPB</button>
      </div>

      {mode === "meeting" ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(15rem,.85fr)]">
          <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-cyan-50/85">Jadwal A berulang setiap
                <span className="ml-2 font-mono text-lime-200">{periodA} hari</span>
                <input aria-label="Jarak hari jadwal A" type="range" min="2" max="8" value={periodA} onChange={(event) => updateNumbers(() => setPeriodA(Number(event.target.value)))} className="mt-2 block w-full accent-lime-300" />
              </label>
              <label className="text-xs font-bold text-cyan-50/85">Jadwal B berulang setiap
                <span className="ml-2 font-mono text-cyan-200">{periodB} hari</span>
                <input aria-label="Jarak hari jadwal B" type="range" min="2" max="8" value={periodB} onChange={(event) => updateNumbers(() => setPeriodB(Number(event.target.value)))} className="mt-2 block w-full accent-cyan-300" />
              </label>
            </div>
            <div className="mt-4 overflow-x-auto rounded-lg border border-white/10 p-2">
              <div className="min-w-max">
                <div className="mb-2 grid grid-flow-col auto-cols-[1.35rem] gap-1 text-center text-[9px] text-cyan-50/45 sm:auto-cols-[1.55rem]">
                  {ticks.map((day) => <span key={day}>{day}</span>)}
                </div>
                {[{ label: "A", interval: periodA, color: "bg-lime-200" }, { label: "B", interval: periodB, color: "bg-cyan-200" }].map((row) => (
                  <div key={row.label} className="mb-2 grid grid-flow-col auto-cols-[1.35rem] items-center gap-1 sm:auto-cols-[1.55rem]">
                    {ticks.map((day) => <span key={day} aria-label={day % row.interval === 0 ? `Hari ${day}, jadwal ${row.label} berjalan` : `Hari ${day}`} className={`h-5 rounded-sm border border-white/10 ${day % row.interval === 0 ? row.color : "bg-white/[0.025]"}`} />)}
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-2 text-xs leading-5 text-cyan-50/65">Setiap tanda berwarna menunjukkan jadwal berjalan. Cari tanda yang bertemu pertama kali setelah hari ke-0.</p>
          </div>
          <div className="grid content-start gap-3">
            <label className="text-sm font-bold text-cyan-50/85">Dugaan hari pertemuan pertama
              <input type="number" min="1" max={kpk * 2} value={guess} onChange={(event) => { setGuess(event.target.value); setChecked(false); }} className={`${controlClass} mt-2 block w-full`} inputMode="numeric" />
            </label>
            <button type="button" disabled={!guess} onClick={() => setChecked(true)} className="min-h-11 rounded-xl bg-lime-200 px-4 text-sm font-black text-[#12362e] transition hover:bg-lime-100 disabled:cursor-not-allowed disabled:opacity-45">Periksa dugaan</button>
            {checked ? <Feedback tone={isGuessCorrect ? "good" : "care"}>{isGuessCorrect ? `Tepat. Hari ${periodA} dan ${periodB} sama-sama menjadi kelipatan pertama pada hari ke-${kpk}; itulah KPK.` : `Belum tepat. Periksa pertemuan pertama pada dua garis. KPK(${periodA}, ${periodB}) = ${kpk}.`}</Feedback> : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.85fr)]">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3 text-xs font-bold text-cyan-50/85">Benda kelompok A
              <span className="ml-2 font-mono text-lime-200">{groupA}</span>
              <input aria-label="Banyak benda kelompok A" type="range" min="12" max="36" step="1" value={groupA} onChange={(event) => updateNumbers(() => { const next = Number(event.target.value); setGroupA(next); setGroupTrial((current) => Math.min(current, next)); })} className="mt-2 block w-full accent-lime-300" />
            </label>
            <label className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3 text-xs font-bold text-cyan-50/85">Benda kelompok B
              <span className="ml-2 font-mono text-cyan-200">{groupB}</span>
              <input aria-label="Banyak benda kelompok B" type="range" min="12" max="36" step="1" value={groupB} onChange={(event) => updateNumbers(() => { const next = Number(event.target.value); setGroupB(next); setGroupTrial((current) => Math.min(current, next)); })} className="mt-2 block w-full accent-cyan-300" />
            </label>
            <label className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3 text-xs font-bold text-cyan-50/85 sm:col-span-2">Coba jumlah kelompok yang sama
              <span className="ml-2 font-mono text-lime-200">{groupTrial} kelompok</span>
              <input aria-label="Jumlah kelompok untuk percobaan" type="range" min="1" max={Math.min(groupA, groupB)} value={groupTrial} onChange={(event) => { setGroupTrial(Number(event.target.value)); setChecked(false); }} className="mt-2 block w-full accent-lime-300" />
              <span className="mt-2 block font-normal leading-5 text-cyan-50/65">A: {Math.floor(groupA / groupTrial)} per kelompok, sisa {groupRemainderA} · B: {Math.floor(groupB / groupTrial)} per kelompok, sisa {groupRemainderB}</span>
            </label>
          </div>
          <div className="grid content-start gap-3">
            <label className="text-sm font-bold text-cyan-50/85">Dugaan jumlah kelompok sama maksimum
              <input type="number" min="1" max={Math.min(groupA, groupB)} value={guess} onChange={(event) => { setGuess(event.target.value); setChecked(false); }} className={`${controlClass} mt-2 block w-full`} inputMode="numeric" />
            </label>
            <button type="button" disabled={!guess} onClick={() => setChecked(true)} className="min-h-11 rounded-xl bg-lime-200 px-4 text-sm font-black text-[#12362e] transition hover:bg-lime-100 disabled:cursor-not-allowed disabled:opacity-45">Periksa dugaan</button>
            {checked ? <Feedback tone={isGuessCorrect ? "good" : "care"}>{isGuessCorrect ? `Tepat. ${groupA} dan ${groupB} dapat dibagi menjadi ${fpb} kelompok tanpa sisa. FPB(${groupA}, ${groupB}) = ${fpb}.` : `Belum tepat. Cari jumlah kelompok terbesar yang membagi ${groupA} dan ${groupB} tanpa sisa. FPB = ${fpb}.`}</Feedback> : null}
          </div>
        </div>
      )}
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">KPK dipakai untuk mencari kelipatan yang bertemu. FPB dipakai untuk membagi dua jumlah menjadi kelompok sama besar sebanyak mungkin.</p>
    </Frame>
  );
}

type DataDataset = Extract<LearningLabView, { type: "data_investigation" }>['dataset'];
const dataSets: Record<DataDataset, { title: string; labels: string[]; values: number[]; unit: string; ordered: boolean }> = {
  book_loans: { title: "Peminjaman buku latihan", labels: ["Kelas 4", "Kelas 5", "Kelas 6", "Kelas 7"], values: [12, 8, 10, 6], unit: "buku", ordered: false },
  class_labels: { title: "Pengumpulan kertas simulasi", labels: ["Kelas A", "Kelas B", "Kelas C"], values: [18, 12, 15], unit: "kg", ordered: false },
  temperature: { title: "Suhu udara contoh selama sepekan", labels: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"], values: [28, 29, 27, 30, 31, 29, 28], unit: "°C", ordered: true },
  formula_values: { title: "Nilai latihan tiga siswa", labels: ["Alya", "Bima", "Citra"], values: [70, 80, 90], unit: "nilai", ordered: false },
  score_spread: { title: "Dua kelompok dengan rata-rata sama", labels: ["Kelompok A", "Kelompok B"], values: [80, 80], unit: "nilai", ordered: false },
};

function DataInvestigationLab({ lab }: { lab: Extract<LearningLabView, { type: "data_investigation" }> }) {
  const data = dataSets[lab.dataset];
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [chartKind, setChartKind] = useState<"bar" | "line">("bar");
  const [axisMax, setAxisMax] = useState<number>(Math.max(20, Math.ceil(Math.max(...data.values) / 10) * 10));
  const [metadata, setMetadata] = useState<string[]>([]);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState<number>(data.values.length);
  const [spreadChoice, setSpreadChoice] = useState("");
  const expected = lab.focus === "compare"
    ? data.labels[data.values.indexOf(Math.max(...data.values))]
    : lab.focus === "chart_choice"
      ? "line"
      : lab.focus === "formula"
        ? "complete-range"
        : lab.focus === "spread"
          ? "Kelompok A"
          : "metadata";
  const selectedRange = data.values.slice(Math.max(0, rangeStart - 1), Math.min(data.values.length, rangeEnd));
  const selectedMean = mean(selectedRange);
  const chartIsCorrect = chartKind === expected;
  const answersCorrect = lab.focus === "compare"
    ? answer === expected
    : lab.focus === "chart_choice"
      ? chartIsCorrect
      : lab.focus === "formula"
        ? rangeStart === 1 && rangeEnd === data.values.length
        : lab.focus === "spread"
          ? spreadChoice === expected
          : metadata.length === 1 && metadata.includes("periode");

  function check() {
    setChecked(true);
  }

  function resetAttempt() {
    setChecked(false);
    setAnswer("");
    setMetadata([]);
    setSpreadChoice("");
  }

  return (
    <Frame eyebrow={`LAB DATA · ${lab.focus === "spread" ? "VARIASI" : "MEMBACA BUKTI"}`} title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Semua angka di meja ini adalah data latihan. Ubah tampilan atau rentang, lalu periksa apakah simpulanmu tetap sesuai datanya.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(16rem,.95fr)]">
        <div className="grid content-start gap-3">
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
            <p className="mb-2 text-xs font-extrabold text-cyan-50/80">{data.title}</p>
            {lab.focus === "spread" ? (
              <div className="grid gap-3">
                {[
                  { label: "Kelompok A", values: [68, 78, 82, 84, 88] },
                  { label: "Kelompok B", values: [76, 78, 80, 82, 84] },
                ].map((group) => <div key={group.label} className="grid grid-cols-[5rem_minmax(0,1fr)] items-center gap-2 text-[10px]"><span className="font-bold text-cyan-50/70">{group.label}</span><div className="relative h-8 border-b border-white/20">{group.values.map((score, index) => <span key={`${score}-${index}`} className="absolute bottom-0 grid size-5 -translate-x-1/2 place-items-center rounded-full border border-cyan-100/60 bg-teal-400 text-[8px] font-black text-[#08252b]" style={{ left: `${((score - 60) / 40) * 100}%` }} aria-label={`${group.label}, nilai ${score}`} />)}</div></div>)}
                <div className="ml-[5.5rem] flex justify-between text-[9px] text-cyan-50/45"><span>60</span><span>70</span><span>80</span><span>90</span><span>100</span></div>
              </div>
            ) : (
              <>
                <table className="w-full text-left text-xs">
                  <thead><tr className="border-b border-white/10 text-cyan-50/60"><th className="py-2 pr-3">{lab.dataset === "temperature" ? "Hari" : "Kategori"}</th><th className="py-2">Nilai ({data.unit})</th></tr></thead>
                  <tbody>{data.labels.map((label, index) => <tr key={label} className="border-b border-white/5"><th scope="row" className="py-2 pr-3 font-semibold text-cyan-50/85">{label}</th><td className="py-2 font-mono text-lime-100">{data.values[index]}</td></tr>)}</tbody>
                </table>
                {lab.focus !== "formula" && lab.focus !== "labels" ? (
                  <div className="mt-4 rounded-lg border border-white/10 bg-white/[0.025] p-3">
                    {lab.focus === "chart_choice" ? <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Pilih jenis diagram">
                      <button type="button" aria-pressed={chartKind === "bar"} onClick={() => { setChartKind("bar"); setChecked(false); }} className={`${controlClass} min-h-9 text-xs ${chartKind === "bar" ? "border-lime-200/40 text-lime-100" : ""}`}>Diagram batang</button>
                      <button type="button" aria-pressed={chartKind === "line"} onClick={() => { setChartKind("line"); setChecked(false); }} className={`${controlClass} min-h-9 text-xs ${chartKind === "line" ? "border-lime-200/40 text-lime-100" : ""}`}>Diagram garis</button>
                    </div> : null}
                    {lab.focus === "compare" ? <p className="mb-3 text-xs font-semibold text-cyan-50/70">Bandingkan kategori pada diagram batang.</p> : null}
                    {chartKind === "line" ? (
                      <svg viewBox="0 0 360 150" role="img" aria-label={`Diagram garis suhu dengan nilai ${data.values.join(", ")} derajat Celsius`} className="h-auto w-full">
                        {[0, 1, 2, 3].map((line) => <line key={line} x1="24" x2="344" y1={20 + line * 35} y2={20 + line * 35} stroke="rgba(215,244,239,.12)" />)}
                        <path d={data.values.map((value, index) => `${index === 0 ? "M" : "L"}${30 + index * 50},${130 - ((value - 25) / 10) * 100}`).join(" ")} fill="none" stroke="#d9f56b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        {data.values.map((value, index) => <circle key={data.labels[index]} cx={30 + index * 50} cy={130 - ((value - 25) / 10) * 100} r="4" fill="#7ee3d5" stroke="#fff" strokeWidth="1.5" />)}
                        {data.labels.map((label, index) => <text key={label} x={30 + index * 50} y="145" textAnchor="middle" fill="#c8e5e1" fontSize="9">{label}</text>)}
                      </svg>
                    ) : (
                      <div className="flex h-36 items-end gap-2 border-b border-l border-white/20 px-2 pb-1">
                        {data.values.map((value, index) => <div key={data.labels[index]} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1">
                          <span className="text-[9px] text-cyan-50/70">{value}</span>
                          <span className="w-full max-w-10 rounded-t-md bg-gradient-to-t from-teal-500 to-lime-200" style={{ height: `${Math.max(5, (value / axisMax) * 105)}px` }} aria-hidden="true" />
                          <span className="max-w-full truncate text-[8px] text-cyan-50/60">{data.labels[index]}</span>
                        </div>)}
                      </div>
                    )}
                    {lab.focus !== "chart_choice" ? <label className="mt-3 block text-[11px] font-bold text-cyan-50/75">Batas atas sumbu
                      <select value={axisMax} onChange={(event) => { setAxisMax(Number(event.target.value)); setChecked(false); }} className={`${controlClass} ml-2 min-h-9 py-1 text-xs`}>
                        {[20, 30, 40, 60].map((value) => <option key={value} value={value} className="bg-[#08252b]">{value} {data.unit}</option>)}
                      </select>
                    </label> : null}
                  </div>
                ) : null}
              </>
            )}
          </div>
          {lab.focus === "formula" ? (
            <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
              <p className="text-xs font-extrabold text-cyan-50/80">Pilih rentang sel yang akan dirata-ratakan</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-bold text-cyan-50/75">Mulai di baris {rangeStart}
                  <input type="range" min="1" max={data.values.length} value={rangeStart} onChange={(event) => { setRangeStart(Number(event.target.value)); setChecked(false); }} className="mt-2 block w-full accent-lime-300" />
                </label>
                <label className="text-xs font-bold text-cyan-50/75">Berakhir di baris {rangeEnd}
                  <input type="range" min="1" max={data.values.length} value={rangeEnd} onChange={(event) => { setRangeEnd(Number(event.target.value)); setChecked(false); }} className="mt-2 block w-full accent-cyan-300" />
                </label>
              </div>
              <p aria-live="polite" className="mt-2 rounded-lg bg-white/[0.035] p-2 font-mono text-xs">Rentang terpilih: {rangeStart > rangeEnd ? "kosong" : `baris ${rangeStart}–${rangeEnd}`} · rata-rata {selectedMean === null ? "belum dapat dihitung" : selectedMean.toLocaleString("id-ID")}</p>
            </div>
          ) : null}
        </div>
        <div className="grid content-start gap-3">
          <div className="rounded-xl border border-lime-200/20 bg-lime-200/[0.06] p-3">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-lime-100">TANTANGAN PENGAMATAN</p>
            {lab.focus === "compare" ? <>
              <label className="mt-2 block text-sm font-bold">Kategori dengan nilai paling tinggi
                <select value={answer} onChange={(event) => { setAnswer(event.target.value); setChecked(false); }} className={`${controlClass} mt-2 block w-full`}><option value="" className="bg-[#08252b]">Pilih kategori</option>{data.labels.map((label) => <option key={label} value={label} className="bg-[#08252b]">{label}</option>)}</select>
              </label>
            </> : null}
            {lab.focus === "labels" ? <fieldset className="mt-2 grid gap-2 text-sm"><legend className="font-bold">Informasi apa yang belum ada pada tabel?</legend>{[["judul", "Judul data"], ["kelompok", "Kategori yang dicatat"], ["periode", "Rentang waktu pengumpulan"], ["satuan", "Satuan pengukuran"]].map(([id, label]) => <label key={id} className="flex min-h-9 items-center gap-2 text-cyan-50/85"><input type="checkbox" checked={metadata.includes(id)} onChange={(event) => { setMetadata((current) => event.target.checked ? [...current, id] : current.filter((item) => item !== id)); setChecked(false); }} className="size-4 accent-lime-300" />{label}</label>)}</fieldset> : null}
            {lab.focus === "chart_choice" ? <p className="mt-2 text-sm leading-6">Data berurutan menurut hari. Pilih diagram yang memperlihatkan perubahan dari waktu ke waktu.</p> : null}
            {lab.focus === "formula" ? <p className="mt-2 text-sm leading-6">Rumus rata-rata seharusnya memakai ketiga nilai siswa, tidak melewatkan baris atau menyertakan sel di luar data.</p> : null}
            {lab.focus === "spread" ? <fieldset className="mt-2 grid gap-2 text-sm"><legend className="font-bold">Kelompok mana yang sebaran nilainya lebih lebar?</legend>{["Kelompok A", "Kelompok B"].map((group) => <label key={group} className="flex min-h-9 items-center gap-2 text-cyan-50/85"><input type="radio" name="data-spread" value={group} checked={spreadChoice === group} onChange={() => { setSpreadChoice(group); setChecked(false); }} className="accent-lime-300" />{group} · rentang {group === "Kelompok A" ? dataRange([68, 78, 82, 84, 88]) : dataRange([76, 78, 80, 82, 84])}</label>)}</fieldset> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {lab.focus !== "chart_choice" ? <button type="button" onClick={check} disabled={lab.focus === "compare" ? !answer : lab.focus === "labels" ? metadata.length === 0 : lab.focus === "formula" ? rangeStart > rangeEnd : !spreadChoice} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:cursor-not-allowed disabled:opacity-45">Periksa alasan</button> : null}
              {lab.focus === "chart_choice" ? <button type="button" onClick={check} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100">Periksa pilihan diagram</button> : null}
              {checked ? <button type="button" onClick={resetAttempt} className={`${controlClass} min-h-10 text-xs`}>Coba lagi</button> : null}
            </div>
          </div>
          {checked ? <Feedback tone={answersCorrect ? "good" : "care"}>
            {answersCorrect
              ? lab.focus === "spread" ? "Tepat. Rata-rata kedua kelompok sama, tetapi rentang Kelompok A lebih besar. Rata-rata saja belum menceritakan variasi data." : lab.focus === "labels" ? "Tepat. Tabel sudah memiliki judul, kategori, dan satuan, tetapi belum menyebut kapan pengumpulan dilakukan. Tanpa periode, konteks perbandingan waktunya tidak jelas." : lab.focus === "formula" ? `Tepat. Rentang lengkap menghasilkan rata-rata ${mean(data.values)?.toLocaleString("id-ID")}; rentang sel yang keliru dapat mengubah hasil.` : lab.focus === "chart_choice" ? "Tepat. Diagram garis mempertahankan urutan hari dan membantu melihat perubahan dari waktu ke waktu." : `Tepat. Nilai terbesar adalah ${expected}. Periksa angka dan label sebelum menyimpulkan.`
              : lab.focus === "formula" ? "Rentang belum mencakup semua nilai. Cocokkan awal dan akhir dengan baris yang berisi tiga nilai siswa." : lab.focus === "labels" ? "Periksa kembali tabel. Judul, kategori, dan satuan sudah terlihat; cari konteks penting yang belum dicatat." : lab.focus === "spread" ? "Periksa jarak dari nilai terkecil ke terbesar pada titik-titik. Kedua kelompok memiliki rata-rata sama, tetapi rentangnya berbeda." : lab.focus === "chart_choice" ? "Data berurutan menurut hari; coba diagram garis untuk membaca perubahan berurutan." : "Cocokkan pilihan dengan tabel, bukan tinggi batang saja."}
          </Feedback> : null}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Penyajian membantu melihat pola, tetapi simpulan tetap harus menyebut data, satuan, dan batas yang diketahui.</p>
    </Frame>
  );
}

function RatioDoubleLineLab({ lab }: { lab: Extract<LearningLabView, { type: "ratio_double_line" }> }) {
  const [targetB, setTargetB] = useState(lab.target_b);
  const [guess, setGuess] = useState("");
  const [checked, setChecked] = useState(false);
  const expected = scaleRatio(lab.value_a, lab.value_b, targetB) ?? 0;
  const unitRate = lab.value_a / lab.value_b;
  const isCorrect = Math.abs(Number(guess) - expected) < 0.000001;
  const equivalent = lab.focus === "equivalent";
  const labelA = equivalent ? "apel" : "kilometer";
  const labelB = equivalent ? "jeruk" : "jam";
  const factors = [1, 2, 3, 4];
  const lineCount = equivalent ? targetB / lab.value_b : targetB;
  const lineStride = Math.max(1, Math.ceil(lineCount / 6));
  const lineFactors = Array.from({ length: Math.floor(lineCount / lineStride) + 1 }, (_, index) => index * lineStride);
  if (lineFactors.at(-1) !== lineCount) lineFactors.push(lineCount);
  return (
    <Frame eyebrow="LAB NUMERASI · RASIO DAN LAJU" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Ubah besaran kedua dan pertahankan hubungan yang sama. Perhatikan urutan, satuan, serta faktor pengalinya.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,.75fr)]">
        <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
          <p className="text-xs font-bold text-cyan-50/75">Contoh dasar: {lab.value_a} {labelA} berpasangan dengan {lab.value_b} {labelB}.</p>
          <div className="mt-3 grid gap-2">
            {factors.map((factor) => <div key={factor} className={`grid grid-cols-[3rem_1fr_1fr] items-center gap-2 rounded-lg px-2 py-1.5 text-xs ${lab.value_b * factor === targetB ? "border border-lime-200/25 bg-lime-200/[0.07]" : "border border-white/5 bg-white/[0.02]"}`}>
              <span className="font-bold text-cyan-50/55">×{factor}</span>
              <span className="font-mono text-lime-100">{lab.value_a * factor} {labelA}</span>
              <span className="font-mono text-cyan-100">{lab.value_b * factor} {labelB}</span>
            </div>)}
          </div>
          <label className="mt-4 block text-xs font-bold text-cyan-50/85">Target {labelB}
            <span className="ml-2 font-mono text-lime-200">{targetB}</span>
            <input aria-label={`Jumlah target ${labelB}`} type="range" min={equivalent ? lab.value_b : 1} max={equivalent ? lab.value_b * 4 : 8} step={equivalent ? lab.value_b : 1} value={targetB} onChange={(event) => { setTargetB(Number(event.target.value)); setGuess(""); setChecked(false); }} className="mt-2 block w-full accent-lime-300" />
          </label>
          <div className="mt-3 rounded-lg border border-white/10 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-cyan-50/60">Garis besaran yang berpasangan</p>
            <div className="mt-3 grid min-w-max grid-cols-[4rem_repeat(auto-fit,minmax(3.25rem,1fr))] items-center gap-x-1 gap-y-2 overflow-x-auto pb-1 text-center">
              <span className="text-left text-[9px] font-bold text-lime-100">{labelA}</span>
              {lineFactors.map((factor) => <span key={`a-${factor}`} className={`rounded-md px-1 py-1 font-mono text-[9px] ${factor === lineCount ? "bg-lime-200 font-black text-[#12362e]" : "text-lime-100/80"}`}>{(lab.value_a / lab.value_b * (equivalent ? lab.value_b : 1) * factor).toLocaleString("id-ID")}</span>)}
              <span className="text-left text-[9px] font-bold text-cyan-100">{labelB}</span>
              {lineFactors.map((factor) => <span key={`b-${factor}`} className={`rounded-md px-1 py-1 font-mono text-[9px] ${factor === lineCount ? "bg-cyan-200 font-black text-[#12362e]" : "text-cyan-100/80"}`}>{(equivalent ? lab.value_b : 1) * factor}</span>)}
            </div>
            <p className="mt-2 text-xs text-cyan-50/70">Kolom yang sejajar menunjukkan pasangan dengan faktor yang sama. {equivalent ? `Setiap ${lab.value_b} ${labelB} berpasangan dengan ${lab.value_a} ${labelA}.` : `Laju satuannya ${unitRate.toLocaleString("id-ID")} ${labelA} per ${labelB}.`}</p>
          </div>
        </div>
        <div className="grid content-start gap-3">
          <div className="rounded-xl border border-lime-200/20 bg-lime-200/[0.06] p-3">
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-lime-100">TANTANGAN TRANSFER</p>
            <p className="mt-2 text-sm leading-6">Berapa {labelA} yang berpasangan dengan {targetB} {labelB}?</p>
            <label className="mt-3 block text-xs font-bold text-cyan-50/75">Tulis dugaanmu
              <input type="number" min="0" value={guess} onChange={(event) => { setGuess(event.target.value); setChecked(false); }} className={`${controlClass} mt-2 block w-full`} inputMode="decimal" />
            </label>
            <button type="button" disabled={!guess} onClick={() => setChecked(true)} className="mt-3 min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:cursor-not-allowed disabled:opacity-45">Periksa hubungan</button>
          </div>
          {checked ? <Feedback tone={isCorrect ? "good" : "care"}>{isCorrect ? `Tepat. ${lab.value_a} ÷ ${lab.value_b} = ${unitRate.toLocaleString("id-ID")} ${labelA} per ${labelB}; untuk ${targetB} ${labelB}, hasilnya ${expected.toLocaleString("id-ID")} ${labelA}.` : `Belum tepat. Gunakan faktor yang sama pada kedua besaran. Nilai yang sesuai adalah ${expected.toLocaleString("id-ID")} ${labelA}.`}</Feedback> : null}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Rasio adalah perbandingan dalam urutan tertentu. Laju satuan menyatakan banyaknya besaran pertama untuk satu unit besaran kedua.</p>
    </Frame>
  );
}

type FoodSpecies = { id: string; label: string; role: string; x: number; y: number };
const simpleSpecies: FoodSpecies[] = [
  { id: "plants", label: "Tumbuhan", role: "produsen", x: 50, y: 100 },
  { id: "grasshopper", label: "Belalang", role: "konsumen", x: 155, y: 42 },
  { id: "frog", label: "Katak", role: "konsumen", x: 255, y: 42 },
  { id: "bird", label: "Burung", role: "konsumen", x: 255, y: 158 },
  { id: "mouse", label: "Tikus", role: "konsumen", x: 155, y: 158 },
  { id: "snake", label: "Ular", role: "konsumen", x: 355, y: 100 },
];
const simpleRelations: FoodRelation[] = [
  { food: "plants", consumer: "grasshopper" },
  { food: "plants", consumer: "mouse" },
  { food: "grasshopper", consumer: "frog" },
  { food: "grasshopper", consumer: "bird" },
  { food: "frog", consumer: "snake" },
  { food: "bird", consumer: "snake" },
  { food: "mouse", consumer: "snake" },
];
const extendedSpecies: FoodSpecies[] = [
  ...simpleSpecies,
  { id: "eagle", label: "Elang", role: "konsumen", x: 455, y: 100 },
];
const extendedRelations: FoodRelation[] = [
  ...simpleRelations,
  { food: "snake", consumer: "eagle" },
  { food: "bird", consumer: "eagle" },
];

function FoodWebLab({ lab }: { lab: Extract<LearningLabView, { type: "food_web" }> }) {
  const species = lab.complexity === "simple" ? simpleSpecies : extendedSpecies;
  const relations = lab.complexity === "simple" ? simpleRelations : extendedRelations;
  const [selected, setSelected] = useState(lab.complexity === "simple" ? "grasshopper" : "plants");
  const [prediction, setPrediction] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const expected = directFoodWebNeighbors(selected, relations);
  const correct = expected.length === prediction.length && expected.every((id) => prediction.includes(id));
  const selectedSpecies = species.find((item) => item.id === selected) ?? species[0];
  const visibleSpecies = revealed ? new Set([selected, ...expected]) : new Set<string>();
  const positions = new Map(species.map((item) => [item.id, item]));

  function updateSpecies(next: string) {
    setSelected(next);
    setPrediction([]);
    setRevealed(false);
  }

  return (
    <Frame eyebrow="LAB SAINS · HUBUNGAN EKOSISTEM" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Tentukan organisme yang jumlahnya menurun. Prediksi hubungan makan yang mungkin terdampak langsung, lalu cocokkan prediksimu dengan panah pada model.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.8fr)]">
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#061b22]/75 p-2 sm:p-3">
          <svg viewBox="0 0 510 205" role="img" aria-label="Jaring makanan simulasi. Setiap panah mengarah dari sumber makanan ke organisme yang memakannya." className="mx-auto h-auto min-w-[430px] w-full">
            <defs><marker id="food-arrow" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7Z" fill="#8bcac0" /></marker></defs>
            {relations.map((relation) => {
              const from = positions.get(relation.food);
              const to = positions.get(relation.consumer);
              if (!from || !to) return null;
              const active = revealed && (visibleSpecies.has(relation.food) && visibleSpecies.has(relation.consumer));
              return <line key={`${relation.food}-${relation.consumer}`} x1={from.x + 25} y1={from.y} x2={to.x - 25} y2={to.y} stroke={active ? "#d9f56b" : "#8bcac0"} strokeOpacity={active ? "0.95" : "0.32"} strokeWidth={active ? "3" : "1.5"} markerEnd="url(#food-arrow)" />;
            })}
            {species.map((item) => <g key={item.id}>
              <rect x={item.x - 34} y={item.y - 19} width="68" height="38" rx="12" fill={item.id === selected ? "#c9f477" : visibleSpecies.has(item.id) ? "#1e726b" : "#173b42"} stroke={item.id === selected ? "#f1ffd9" : "#6ba89f"} strokeWidth={item.id === selected ? "2.5" : "1"} />
              <text x={item.x} y={item.y - 1} textAnchor="middle" fill={item.id === selected ? "#11332e" : "#f5fffd"} fontSize="9" fontWeight="700">{item.label}</text>
              <text x={item.x} y={item.y + 10} textAnchor="middle" fill={item.id === selected ? "#315b39" : "#b4d1cb"} fontSize="7">{item.role}</text>
            </g>)}
          </svg>
          <p className="mt-1 text-center text-[10px] text-cyan-50/60">Panah menunjukkan perpindahan makanan/energi, dari yang dimakan menuju pemakan.</p>
        </div>
        <div className="grid content-start gap-3">
          <label className="text-sm font-bold text-cyan-50/85">Bayangkan jumlah organisme ini menurun
            <select value={selected} onChange={(event) => updateSpecies(event.target.value)} className={`${controlClass} mt-2 block w-full`}>
              {species.map((item) => <option key={item.id} value={item.id} className="bg-[#08252b]">{item.label}</option>)}
            </select>
          </label>
          <fieldset className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.025] p-3 text-sm">
            <legend className="px-1 font-bold text-cyan-50/85">Organisme yang berhubungan makan langsung dengan {selectedSpecies.label}</legend>
            {species.filter((item) => item.id !== selected).map((item) => <label key={item.id} className="flex min-h-8 items-center gap-2 text-cyan-50/80"><input type="checkbox" checked={prediction.includes(item.id)} disabled={revealed} onChange={(event) => { setPrediction((current) => event.target.checked ? [...current, item.id] : current.filter((id) => id !== item.id)); }} className="size-4 accent-lime-300" />{item.label}</label>)}
          </fieldset>
          <button type="button" disabled={!prediction.length || revealed} onClick={() => setRevealed(true)} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:cursor-not-allowed disabled:opacity-45">Telusuri hubungan</button>
          {revealed ? <Feedback tone={correct ? "good" : "care"}>{correct ? `Prediksimu cocok dengan hubungan langsung pada model. Jika ${selectedSpecies.label.toLowerCase()} berubah, sumber makanan atau pemakannya mungkin ikut terdampak.` : `Bandingkan pilihanmu dengan garis yang tersorot. Pada model ini, ${selectedSpecies.label.toLowerCase()} terhubung langsung dengan: ${expected.map((id) => positions.get(id)?.label).filter(Boolean).join(", ")}.`}</Feedback> : null}
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Ini model hubungan sederhana, bukan ramalan jumlah populasi nyata. Panah menunjukkan hubungan makan yang dimasukkan ke model saja.</p>
    </Frame>
  );
}

const sequenceBoard = {
  width: 5,
  height: 5,
  start: { x: 0, y: 4 },
  goal: { x: 4, y: 0 },
  blocked: [{ x: 1, y: 3 }, { x: 2, y: 3 }, { x: 3, y: 1 }],
};
const repeatBoard = {
  width: 5,
  height: 4,
  start: { x: 0, y: 2 },
  goal: { x: 4, y: 2 },
  blocked: [{ x: 2, y: 1 }, { x: 3, y: 1 }],
};
const directionOptions: { value: GridDirection; label: string; short: string }[] = [
  { value: "up", label: "Atas", short: "↑" },
  { value: "right", label: "Kanan", short: "→" },
  { value: "down", label: "Bawah", short: "↓" },
  { value: "left", label: "Kiri", short: "←" },
];

function GridDisplay({ board, visited }: { board: typeof sequenceBoard; visited: GridPosition[] }) {
  const trace = new Set(visited.map((point) => `${point.x},${point.y}`));
  const walls = new Set(board.blocked.map((point) => `${point.x},${point.y}`));
  return (
    <div role="grid" aria-label="Papan uji program petualang" className="mx-auto grid w-fit gap-1 rounded-xl border border-white/10 bg-[#061b22]/75 p-2" style={{ gridTemplateColumns: `repeat(${board.width}, minmax(2.1rem, 2.5rem))` }}>
      {Array.from({ length: board.width * board.height }, (_, index) => {
        const x = index % board.width;
        const y = Math.floor(index / board.width);
        const key = `${x},${y}`;
        const isStart = x === board.start.x && y === board.start.y;
        const isGoal = x === board.goal.x && y === board.goal.y;
        const isBlocked = walls.has(key);
        const wasVisited = trace.has(key);
        return <div role="gridcell" aria-label={`${isStart ? "Mulai, " : ""}${isGoal ? "tujuan, " : ""}${isBlocked ? "terhalang" : wasVisited ? "dilalui program" : "petak kosong"}`} key={key} className={`grid aspect-square place-items-center rounded-md border text-[10px] font-black ${isBlocked ? "border-rose-200/25 bg-rose-400/30 text-rose-100" : wasVisited ? "border-lime-200/50 bg-lime-200/25 text-lime-100" : "border-white/8 bg-white/[0.035] text-cyan-50/40"}`}>
          {isBlocked ? "×" : isStart ? "M" : isGoal ? "T" : wasVisited ? "•" : ""}
        </div>;
      })}
    </div>
  );
}

function AlgorithmTracerLab({ lab }: { lab: Extract<LearningLabView, { type: "algorithm_tracer" }> }) {
  const [program, setProgram] = useState<GridDirection[]>([]);
  const [stepCount, setStepCount] = useState(0);
  const [repeatDirection, setRepeatDirection] = useState<GridDirection>("right");
  const [repeatCount, setRepeatCount] = useState(4);
  const [target, setTarget] = useState("Palembang");
  const [searchDataCase, setSearchDataCase] = useState<"filled" | "empty">("filled");
  const [stopAtEnd, setStopAtEnd] = useState(true);
  const [searchIndex, setSearchIndex] = useState(0);
  const [searchState, setSearchState] = useState<"ready" | "running" | "found" | "missing" | "boundary">("ready");
  const [batteryLevel, setBatteryLevel] = useState(20);
  const [batteryGuess, setBatteryGuess] = useState<"remind" | "wait" | "">("");
  const [batteryChecked, setBatteryChecked] = useState(false);
  const board = lab.focus === "repeat" ? repeatBoard : sequenceBoard;
  const activeProgram = lab.focus === "repeat" ? Array.from({ length: repeatCount }, () => repeatDirection) : program;
  const partialTrace = traceGridProgram({ ...board, commands: activeProgram.slice(0, Math.min(stepCount, activeProgram.length)) });
  const finishedTrace = traceGridProgram({ ...board, commands: activeProgram });
  const searchValues = searchDataCase === "empty" ? [] : ["Sabang", "Banda Aceh", "Medan", "Palembang"];
  const currentSearchValue = searchValues[searchIndex];
  const searchFeedback = searchState === "found"
    ? `${target} ditemukan pada urutan ${searchIndex + 1}; program berhenti.`
    : searchState === "missing"
      ? `${target} tidak ditemukan setelah seluruh ${searchValues.length} data diperiksa.`
      : searchState === "boundary"
        ? `Daftar sudah habis, tetapi program belum punya kondisi berhenti untuk data yang tidak ditemukan.`
        : searchState === "running"
          ? `Memeriksa ${currentSearchValue} pada urutan ${searchIndex + 1}.`
          : "Pilih target dan telusuri perbandingan satu per satu.";

  function runSearchStep() {
    const next = advanceLinearSearch({ values: searchValues, target, index: searchIndex, stopAtEnd });
    setSearchIndex(next.index);
    setSearchState(next.status);
  }

  function resetSearch() {
    setSearchIndex(0);
    setSearchState("ready");
  }

  const gridStatus = finishedTrace.status === "goal"
    ? "Tujuan tercapai. Periksa kembali tiap langkah untuk memastikan program memakai urutan yang benar."
    : finishedTrace.status === "blocked"
      ? `Program berhenti karena menabrak petak pada perintah ke-${(finishedTrace.failedAt ?? 0) + 1}. Ubah blok sebelum menjalankan lagi.`
      : finishedTrace.status === "outside"
        ? `Program keluar dari papan pada perintah ke-${(finishedTrace.failedAt ?? 0) + 1}. Periksa batas peta.`
        : "Program belum mencapai tujuan. Tambahkan atau ubah langkah, lalu jalankan lagi.";

  return (
    <Frame eyebrow="LAB INFORMATIKA · UJI PROGRAM" title={lab.title}>
      {lab.focus === "test_cases" ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.85fr)]">
          <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-4">
            <p className="text-xs font-black uppercase tracking-wide text-cyan-200">Aturan program</p>
            <p className="mt-2 font-mono text-sm leading-6 text-white">jika baterai &lt; 20% → tampilkan pengingat</p>
            <label className="mt-4 block text-sm font-bold text-cyan-50/85">Masukan baterai: <span className="font-mono text-lime-200">{batteryLevel}%</span>
              <input aria-label="Masukan tingkat baterai" type="range" min="0" max="100" step="1" value={batteryLevel} onChange={(event) => { setBatteryLevel(Number(event.target.value)); setBatteryChecked(false); }} className="mt-2 block w-full accent-lime-300" />
            </label>
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Pilih contoh nilai batas">
              {[0, 19, 20, 21, 100].map((value) => <button key={value} type="button" onClick={() => { setBatteryLevel(value); setBatteryChecked(false); }} className={`${controlClass} min-h-9 px-3 text-xs`}>{value}%</button>)}
            </div>
            <p className="mt-3 text-xs leading-5 text-cyan-50/65">Nilai tepat pada batas 20% membedakan operator “kurang dari” (&lt;) dari “kurang dari atau sama dengan” (≤).</p>
          </div>
          <div className="grid content-start gap-3">
            <fieldset className="grid gap-2 rounded-xl border border-lime-200/20 bg-lime-200/[0.06] p-3 text-sm">
              <legend className="px-1 font-bold">Sebelum menjalankan, prediksi hasilnya</legend>
              <label className="flex min-h-10 items-center gap-2"><input type="radio" name="battery-branch" checked={batteryGuess === "remind"} onChange={() => { setBatteryGuess("remind"); setBatteryChecked(false); }} className="accent-lime-300" />Tampilkan pengingat</label>
              <label className="flex min-h-10 items-center gap-2"><input type="radio" name="battery-branch" checked={batteryGuess === "wait"} onChange={() => { setBatteryGuess("wait"); setBatteryChecked(false); }} className="accent-lime-300" />Belum perlu pengingat</label>
            </fieldset>
            <button type="button" disabled={!batteryGuess} onClick={() => setBatteryChecked(true)} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:opacity-45">Jalankan contoh</button>
            {batteryChecked ? <Feedback tone={(shouldShowBatteryReminder(batteryLevel) ? "remind" : "wait") === batteryGuess ? "good" : "care"}>{shouldShowBatteryReminder(batteryLevel) ? `Pada ${batteryLevel}%, kondisi ${batteryLevel} < 20 benar. Program menampilkan pengingat.` : `Pada ${batteryLevel}%, kondisi ${batteryLevel} < 20 salah. Program tidak menampilkan pengingat.${batteryLevel === 20 ? " Tepat di batas, nilai 20 tidak termasuk “kurang dari 20”." : ""}`}</Feedback> : null}
            <p className="text-xs leading-5 text-cyan-50/65">Uji nilai biasa dan nilai batas. Prediksi sebelum menjalankan membantu menemukan kesalahan pada operator kondisi.</p>
          </div>
        </div>
      ) : null}
      {lab.focus === "debug" ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.85fr)]">
          <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
            <p className="text-xs font-bold text-cyan-50/70">Data yang diperiksa, berurutan:</p>
            {searchValues.length ? <ol className="mt-3 grid gap-2 sm:grid-cols-2">
              {searchValues.map((value, index) => <li key={value} className={`flex min-h-10 items-center gap-3 rounded-lg border px-3 text-sm ${index === searchIndex && searchState === "running" ? "border-lime-200/40 bg-lime-200/10 text-lime-100" : index < searchIndex || searchState === "found" && index === searchIndex ? "border-cyan-100/15 bg-cyan-100/[0.045] text-cyan-50/70" : "border-white/8 text-cyan-50/55"}`}><span className="font-mono text-[10px]">{index + 1}</span>{value}</li>)}
            </ol> : <p className="mt-3 rounded-lg border border-amber-200/15 bg-amber-200/[0.04] p-3 text-sm text-amber-50/80">Daftar ini tidak memiliki data. Program tetap harus berhenti dengan aman.</p>}
            <p className="mt-3 font-mono text-xs text-lime-100">Ulangi: bandingkan data saat ini dengan target</p>
          </div>
          <div className="grid content-start gap-3">
            <label className="text-sm font-bold text-cyan-50/85">Kondisi masukan
              <select value={searchDataCase} onChange={(event) => { setSearchDataCase(event.target.value as "filled" | "empty"); resetSearch(); }} className={`${controlClass} mt-2 block w-full`}><option className="bg-[#08252b]" value="filled">Daftar berisi empat kota</option><option className="bg-[#08252b]" value="empty">Daftar kosong</option></select>
            </label>
            <label className="text-sm font-bold text-cyan-50/85">Data yang dicari
              <select value={target} onChange={(event) => { setTarget(event.target.value); resetSearch(); }} className={`${controlClass} mt-2 block w-full`}><option className="bg-[#08252b]" value="Palembang">Palembang · ada di daftar</option><option className="bg-[#08252b]" value="Merauke">Merauke · tidak ada di daftar</option></select>
            </label>
            <label className="flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.025] px-3 text-xs font-semibold text-cyan-50/80"><input type="checkbox" checked={stopAtEnd} onChange={(event) => { setStopAtEnd(event.target.checked); resetSearch(); }} className="size-4 accent-lime-300" />Berhenti saat daftar habis</label>
            <div className="flex flex-wrap gap-2"><button type="button" disabled={searchState === "found" || searchState === "missing" || searchState === "boundary"} onClick={runSearchStep} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:opacity-45">Periksa langkah berikutnya</button><button type="button" onClick={resetSearch} className={`${controlClass} min-h-10 text-xs`}>Ulangi tes</button></div>
            <Feedback tone={searchState === "found" || searchState === "missing" ? "good" : searchState === "boundary" ? "care" : "info"}>{searchFeedback}</Feedback>
          </div>
        </div>
      ) : null}
      {(lab.focus === "sequence" || lab.focus === "repeat") ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(15rem,.85fr)]">
          <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3">
            <GridDisplay board={board} visited={partialTrace.visited} />
            <div className="mt-2 flex flex-wrap justify-center gap-3 text-[10px] text-cyan-50/60"><span>M = mulai</span><span>T = tujuan</span><span>× = penghalang</span></div>
            {lab.focus === "sequence" ? (
              <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Tambahkan perintah gerak">
                {directionOptions.map((direction) => <button key={direction.value} type="button" onClick={() => { setProgram((current) => current.length < 16 ? [...current, direction.value] : current); setStepCount(0); }} className={`${controlClass} px-1 text-xs`}><span aria-hidden="true" className="mr-1 text-base text-lime-200">{direction.short}</span>{direction.label}</button>)}
              </div>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                <label className="text-xs font-bold text-cyan-50/80">Arah gerak ulang
                  <select value={repeatDirection} onChange={(event) => { setRepeatDirection(event.target.value as GridDirection); setStepCount(0); }} className={`${controlClass} mt-1 block w-full`}>
                    {directionOptions.map((direction) => <option key={direction.value} value={direction.value} className="bg-[#08252b]">{direction.label}</option>)}
                  </select>
                </label>
                <label className="text-xs font-bold text-cyan-50/80">Jumlah ulang
                  <span className="ml-2 font-mono text-lime-200">{repeatCount}×</span>
                  <input aria-label="Jumlah perulangan" type="range" min="1" max="6" value={repeatCount} onChange={(event) => { setRepeatCount(Number(event.target.value)); setStepCount(0); }} className="mt-3 block w-full accent-lime-300" />
                </label>
              </div>
            )}
          </div>
          <div className="grid content-start gap-3">
            <div className="rounded-xl border border-lime-200/20 bg-lime-200/[0.06] p-3">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-lime-100">PROGRAM SAAT INI</p>
              <p className="mt-2 min-h-8 font-mono text-sm text-white">{lab.focus === "repeat" ? `ulangi ${repeatCount} kali: ${directionOptions.find((item) => item.value === repeatDirection)?.label.toLowerCase()}` : program.length ? program.map((item) => directionOptions.find((direction) => direction.value === item)?.short).join(" ") : "Belum ada perintah"}</p>
              {lab.focus === "sequence" ? <div className="mt-2 flex flex-wrap gap-2"><button type="button" disabled={!program.length} onClick={() => { setProgram((current) => current.slice(0, -1)); setStepCount(0); }} className={`${controlClass} min-h-9 text-xs disabled:opacity-45`}>Hapus blok terakhir</button><button type="button" onClick={() => { setProgram([]); setStepCount(0); }} className={`${controlClass} min-h-9 text-xs`}>Kosongkan</button></div> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={!activeProgram.length} onClick={() => setStepCount((current) => Math.min(activeProgram.length, current + 1))} className={`${controlClass} min-h-10 text-xs disabled:opacity-45`}>Jalankan satu langkah</button>
              <button type="button" disabled={!activeProgram.length} onClick={() => setStepCount(activeProgram.length)} className="min-h-10 rounded-lg bg-lime-200 px-4 text-xs font-black text-[#12362e] hover:bg-lime-100 disabled:opacity-45">Jalankan semua</button>
              <button type="button" onClick={() => setStepCount(0)} className={`${controlClass} min-h-10 text-xs`}>Reset jejak</button>
            </div>
            {lab.focus === "repeat" ? <p className="text-xs leading-5 text-cyan-50/65">Satu blok perulangan menggantikan beberapa perintah gerak yang sama. Ubah jumlahnya dan periksa kapan robot tiba atau melewati tujuan.</p> : null}
            {stepCount > 0 ? <Feedback tone={partialTrace.status === "goal" ? "good" : partialTrace.status === "blocked" || partialTrace.status === "outside" ? "care" : "info"}>{stepCount >= activeProgram.length ? gridStatus : `Langkah ${stepCount} selesai. Posisi sekarang (${partialTrace.position.x + 1}, ${partialTrace.position.y + 1}). Lanjutkan atau ubah urutan.`}</Feedback> : <Feedback>Prediksi dulu jalurnya. Tambahkan perintah atau ubah perulangan, lalu jalankan bertahap untuk melihat jejaknya.</Feedback>}
          </div>
        </div>
      ) : null}
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Lab memeriksa logika dan batas program pada model kecil. Tidak ada skor kecepatan; gunakan jejak langkah untuk menjelaskan perbaikanmu.</p>
    </Frame>
  );
}

export function ReasoningLab({ lab }: { lab: Extract<LearningLabView, { type: "kpk_fpb" | "data_investigation" | "ratio_double_line" | "food_web" | "algorithm_tracer" }> }) {
  switch (lab.type) {
    case "kpk_fpb": return <KpkFpbLab lab={lab} />;
    case "data_investigation": return <DataInvestigationLab lab={lab} />;
    case "ratio_double_line": return <RatioDoubleLineLab lab={lab} />;
    case "food_web": return <FoodWebLab lab={lab} />;
    case "algorithm_tracer": return <AlgorithmTracerLab lab={lab} />;
  }
}
