"use client";

import { useState, type ReactNode } from "react";
import type { LearningLabView } from "@/lib/learning-path/types";

function LabFrame({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/90 p-4 text-white shadow-inner md:p-5" aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">{eyebrow}</p><h4 className="mt-1 text-base font-extrabold">{title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Model interaktif</span>
      </div>
      {children}
    </section>
  );
}

function RangeControl({ label, value, min, max, onChange, suffix = "" }: { label: string; value: number; min: number; max: number; onChange: (value: number) => void; suffix?: string }) {
  return (
    <label className="block rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-bold text-cyan-50/85">
      {label}<span className="float-right font-mono text-lime-200">{value}{suffix}</span>
      <input aria-label={label} type="range" min={min} max={max} step="1" value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-2 block w-full accent-lime-300" />
    </label>
  );
}

export function AreaGridLab({ lab }: { lab: Extract<LearningLabView, { type: "area_grid" }> }) {
  const [length, setLength] = useState(lab.length_cm);
  const [width, setWidth] = useState(lab.width_cm);
  const area = length * width;
  const perimeter = 2 * (length + width);
  return (
    <LabFrame eyebrow="LAB GEOMETRI · LUAS DAN KELILING" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Ubah panjang dan lebar. Petak menghitung satuan persegi di bagian dalam; garis tepi menunjukkan keliling.</p>
      <div className="mt-4 grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(13rem,.72fr)]">
        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#061b22]/75 p-4">
          <div className="mx-auto grid w-fit max-w-full border-2 border-lime-200" style={{ gridTemplateColumns: `repeat(${length}, minmax(17px, 30px))` }} role="img" aria-label={`Persegi panjang ${length} sentimeter kali ${width} sentimeter, berisi ${area} petak satuan`}>
            {Array.from({ length: area }, (_, index) => <span key={index} aria-hidden="true" className="aspect-square border border-cyan-100/25 bg-gradient-to-br from-cyan-100/70 to-teal-500/55" />)}
          </div>
          <p className="mt-3 text-center text-xs font-semibold text-cyan-50/70">Setiap petak mewakili 1 cm²</p>
        </div>
        <div className="grid gap-2">
          <RangeControl label="Panjang" value={length} min={1} max={12} suffix=" cm" onChange={setLength} />
          <RangeControl label="Lebar" value={width} min={1} max={12} suffix=" cm" onChange={setWidth} />
          <div aria-live="polite" className="rounded-xl border border-lime-200/20 bg-lime-200/[0.07] p-3 text-sm leading-6">
            <p><strong className="text-lime-200">Luas:</strong> {length} × {width} = <strong>{area} cm²</strong></p>
            <p><strong className="text-cyan-200">Keliling:</strong> 2 × ({length} + {width}) = <strong>{perimeter} cm</strong></p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Luas menghitung petak yang menutupi bidang. Keliling menghitung panjang seluruh garis tepinya.</p>
    </LabFrame>
  );
}

export function PythagorasLab({ lab }: { lab: Extract<LearningLabView, { type: "pythagoras" }> }) {
  const [legA, setLegA] = useState(lab.leg_a);
  const [legB, setLegB] = useState(lab.leg_b);
  const hypotenuse = Math.sqrt(legA ** 2 + legB ** 2);
  const scale = 16.5;
  const width = legA * scale;
  const height = legB * scale;
  const exactLabel = Number.isInteger(hypotenuse) ? String(hypotenuse) : hypotenuse.toFixed(2);
  return (
    <LabFrame eyebrow="LAB GEOMETRI · TEOREMA PYTHAGORAS" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Atur dua sisi yang membentuk sudut siku-siku. Bandingkan luas persegi pada kedua sisi pendek dengan sisi miring.</p>
      <div className="mt-4 grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(13rem,.72fr)]">
        <div className="grid min-h-60 place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#061b22]/75 p-4">
          <svg viewBox="0 0 340 280" role="img" aria-label={`Segitiga siku-siku dengan sisi ${legA} dan ${legB}, sisi miring ${exactLabel}`} className="h-auto max-h-64 w-full">
            <polygon points={`54,225 ${54 + width},225 54,${225 - height}`} fill="rgba(78,205,190,.2)" stroke="#bdf36a" strokeWidth="3" />
            <path d={`M54,${225 - 18} v18 h18`} fill="none" stroke="#f3f8e7" strokeWidth="2" />
            <text x={54 + width / 2} y="250" textAnchor="middle" fill="#dff7c0" fontSize="14" fontWeight="700">a = {legA}</text>
            <text x="30" y={225 - height / 2} textAnchor="middle" fill="#dff7c0" fontSize="14" fontWeight="700">b = {legB}</text>
            <text x={54 + width / 2 + 18} y={225 - height / 2 - 8} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">c = {exactLabel}</text>
          </svg>
        </div>
        <div className="grid gap-2">
          <RangeControl label="Sisi siku-siku a" value={legA} min={3} max={12} onChange={setLegA} />
          <RangeControl label="Sisi siku-siku b" value={legB} min={3} max={12} onChange={setLegB} />
          <div aria-live="polite" className="rounded-xl border border-lime-200/20 bg-lime-200/[0.07] p-3 text-sm leading-6">
            <p className="font-mono font-bold text-white">a² + b² = c²</p>
            <p>{legA}² + {legB}² = {legA ** 2 + legB ** 2}</p>
            <p className="font-bold text-lime-200">c = {exactLabel} satuan</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Sisi miring selalu berhadapan dengan sudut siku-siku. Nilai desimal dibulatkan sampai dua angka.</p>
    </LabFrame>
  );
}

export function QuadraticGraphLab({ lab }: { lab: Extract<LearningLabView, { type: "quadratic_graph" }> }) {
  const [aMagnitude, setAMagnitude] = useState(Math.abs(lab.coefficient_a));
  const [aNegative, setANegative] = useState(lab.coefficient_a < 0);
  const a = aNegative ? -aMagnitude : aMagnitude;
  const [b, setB] = useState(lab.coefficient_b);
  const [c, setC] = useState(lab.constant);
  const discriminant = b * b - 4 * a * c;
  const vertexX = -b / (2 * a);
  const vertexY = a * vertexX ** 2 + b * vertexX + c;
  const coordinate = (x: number) => 30 + ((x + 5) / 10) * 440;
  const ordinate = (y: number) => 20 + ((10 - y) / 20) * 220;
  const path = Array.from({ length: 101 }, (_, index) => {
    const x = -5 + index / 10;
    const y = a * x * x + b * x + c;
    return `${index === 0 ? "M" : "L"}${coordinate(x).toFixed(1)},${ordinate(y).toFixed(1)}`;
  }).join(" ");
  let roots = "tidak memotong sumbu x";
  if (discriminant === 0) roots = `satu akar x = ${(-b / (2 * a)).toFixed(2)}`;
  else if (discriminant > 0) {
    const root1 = (-b - Math.sqrt(discriminant)) / (2 * a);
    const root2 = (-b + Math.sqrt(discriminant)) / (2 * a);
    roots = `akar x ≈ ${root1.toFixed(2)} dan ${root2.toFixed(2)}`;
  }
  return (
    <LabFrame eyebrow="LAB ALJABAR · FUNGSI KUADRAT" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Ubah koefisien dan amati arah parabola, titik puncak, serta perpotongannya dengan sumbu x.</p>
      <div className="mt-4 grid gap-4">
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#061b22]/75 p-2 sm:p-3">
          <svg viewBox="0 0 500 260" role="img" aria-label={`Grafik fungsi y sama dengan ${a} x kuadrat ditambah ${b} x ditambah ${c}`} className="h-auto w-full">
            {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={coordinate(i - 5)} x2={coordinate(i - 5)} y1="20" y2="240" stroke="rgba(215,244,239,.1)" />)}
            {Array.from({ length: 11 }, (_, i) => <line key={`h${i}`} x1="30" x2="470" y1={ordinate(i * 2 - 10)} y2={ordinate(i * 2 - 10)} stroke="rgba(215,244,239,.1)" />)}
            <line x1="30" x2="470" y1={ordinate(0)} y2={ordinate(0)} stroke="#b9d5d2" strokeWidth="1.5" />
            <line x1={coordinate(0)} x2={coordinate(0)} y1="20" y2="240" stroke="#b9d5d2" strokeWidth="1.5" />
            <path d={path} fill="none" stroke="#d9f56b" strokeWidth="4" strokeLinecap="round" />
            {vertexY >= -10 && vertexY <= 10 ? <circle cx={coordinate(vertexX)} cy={ordinate(vertexY)} r="5" fill="#78e1d4" stroke="#fff" strokeWidth="2" /> : null}
            <text x="474" y={ordinate(0) - 7} fill="#d5f3ee" fontSize="12">x</text><text x={coordinate(0) + 8} y="18" fill="#d5f3ee" fontSize="12">y</text>
          </svg>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <RangeControl label="Besar koefisien a" value={aMagnitude} min={1} max={3} onChange={setAMagnitude} />
            <button type="button" aria-label={`Ubah tanda koefisien a menjadi ${aNegative ? "positif" : "negatif"}`} aria-pressed={aNegative} onClick={() => setANegative((current) => !current)} className="mt-auto h-[3.05rem] min-w-12 rounded-xl border border-white/10 bg-white/[0.035] text-lg font-black text-lime-200 hover:bg-white/10">{aNegative ? "−" : "+"}</button>
          </div>
          <RangeControl label="Koefisien b" value={b} min={-10} max={10} onChange={setB} />
          <RangeControl label="Konstanta c" value={c} min={-10} max={10} onChange={setC} />
        </div>
        <div aria-live="polite" className="grid gap-2 rounded-xl border border-lime-200/20 bg-lime-200/[0.07] p-3 text-sm leading-6 sm:grid-cols-2">
          <p className="font-mono font-bold text-white">y = {a}x² {b < 0 ? "−" : "+"} {Math.abs(b)}x {c < 0 ? "−" : "+"} {Math.abs(c)}</p>
          <p>Titik puncak: ({vertexX.toFixed(2)}, {vertexY.toFixed(2)})</p>
          <p>Sumbu simetri: x = {vertexX.toFixed(2)}</p>
          <p>{roots}</p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Grafik ditampilkan pada rentang x −5 sampai 5 dan y −10 sampai 10. Nilai di luar rentang tidak mengubah perhitungan titik puncak dan akar.</p>
    </LabFrame>
  );
}

export function ElectricCircuitLab({ lab }: { lab: Extract<LearningLabView, { type: "electric_circuit" }> }) {
  const [voltage, setVoltage] = useState(lab.voltage_v);
  const [resistance, setResistance] = useState(lab.resistance_ohm);
  const current = voltage / resistance;
  const brightness = Math.min(1, current / 3);
  return (
    <LabFrame eyebrow="LAB IPA · RANGKAIAN LISTRIK" title={lab.title}>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">Model rangkaian seri ideal. Ubah tegangan atau hambatan untuk mengamati perubahan kuat arus dan nyala lampu.</p>
      <div className="mt-4 grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(13rem,.72fr)]">
        <div className="rounded-xl border border-white/10 bg-[#061b22]/75 p-3 sm:p-5">
          <svg viewBox="0 0 520 220" role="img" aria-label={`Rangkaian seri dengan sumber ${voltage} volt, hambatan ${resistance} ohm, dan arus ${current.toFixed(2)} ampere`} className="h-auto w-full">
            <path d="M90 55 H430 V165 H90 Z" fill="none" stroke="#9de6da" strokeWidth="4" strokeLinejoin="round" />
            <path d="M90 91 v38 M76 100 v20 M430 55 v28 M430 137 v28" stroke="#f5fcf2" strokeWidth="5" strokeLinecap="round" />
            <path d="M90 55 H180 M90 165 H180 M340 55 H430 M340 165 H430" stroke="#9de6da" strokeWidth="4" />
            <path d="M180 55 l10 -12 15 24 15 -24 15 24 15 -24 15 24 15 -12" fill="none" stroke="#d9f56b" strokeWidth="4" strokeLinejoin="round" />
            <circle cx="260" cy="165" r="28" fill={`rgba(255,220,91,${0.12 + brightness * 0.65})`} stroke="#f2d671" strokeWidth="3" />
            <path d="M247 152 l26 26 M273 152 l-26 26" stroke="#fff2b1" strokeWidth="3" />
            <text x="260" y="34" textAnchor="middle" fill="#d9f56b" fontSize="13" fontWeight="700">Hambatan {resistance} Ω</text>
            <text x="260" y="210" textAnchor="middle" fill="#fff2b1" fontSize="13" fontWeight="700">Lampu · nyala model</text>
            <text x="54" y="52" textAnchor="middle" fill="#d5f3ee" fontSize="13">Sumber</text>
            <text x="54" y="70" textAnchor="middle" fill="#d5f3ee" fontSize="13">{voltage} V</text>
            <text x="260" y="116" textAnchor="middle" fill="#d5f3ee" fontSize="13">I = {current.toFixed(2)} A</text>
          </svg>
        </div>
        <div className="grid gap-2">
          <RangeControl label="Tegangan" value={voltage} min={1} max={12} suffix=" V" onChange={setVoltage} />
          <RangeControl label="Hambatan" value={resistance} min={1} max={24} suffix=" Ω" onChange={setResistance} />
          <div aria-live="polite" className="rounded-xl border border-lime-200/20 bg-lime-200/[0.07] p-3 text-sm leading-6">
            <p className="font-mono font-bold text-white">I = V ÷ R</p>
            <p>{voltage} V ÷ {resistance} Ω</p>
            <p className="font-bold text-lime-200">Arus: {current.toFixed(2)} A</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Dalam model ini, tegangan tetap membuat arus mengecil saat hambatan membesar. Ini model konsep, bukan petunjuk merakit rangkaian nyata.</p>
    </LabFrame>
  );
}
