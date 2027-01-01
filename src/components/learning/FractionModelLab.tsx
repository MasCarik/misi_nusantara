"use client";

import { useState } from "react";
import type { LearningLabView } from "@/lib/learning-path/types";

type Fraction = { numerator: number; denominator: number };
type FractionFocus = Extract<LearningLabView, { type: "fraction_model" }>["focus"];

function gcd(left: number, right: number): number {
  let a = Math.abs(left);
  let b = Math.abs(right);
  while (b !== 0) [a, b] = [b, a % b];
  return a || 1;
}

function lcm(left: number, right: number): number {
  return (left / gcd(left, right)) * right;
}

function simplify(numerator: number, denominator: number): Fraction {
  const divisor = gcd(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function fractionText(numerator: number, denominator: number): string {
  const reduced = simplify(numerator, denominator);
  return `${reduced.numerator}/${reduced.denominator}`;
}

function signedFractionText(sign: number, numerator: number, denominator: number): string {
  const signText = sign < 0 && numerator !== 0 ? "−" : "";
  return `${signText}${fractionText(numerator, denominator)}`;
}

function FractionStrip({ label, numerator, denominator, color = "#d9f56b" }: {
  label: string;
  numerator: number;
  denominator: number;
  color?: string;
}) {
  const safeDenominator = Math.max(1, denominator);
  const fill = Math.max(0, Math.min(1, numerator / safeDenominator));
  const markEvery = Math.max(1, Math.ceil(safeDenominator / 24));
  const marks = Array.from({ length: safeDenominator - 1 }, (_, index) => index + 1)
    .filter((part) => part % markEvery === 0);

  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <span className="text-xs font-bold text-cyan-50/75">{label}</span>
        <span className="font-mono text-sm font-black text-white tabular-nums">{numerator}/{denominator}</span>
      </div>
      <svg viewBox="0 0 400 42" role="img" aria-label={`${label}: ${numerator} dari ${denominator} bagian diarsir`} className="h-10 w-full overflow-visible">
        <rect x="1" y="4" width="398" height="34" rx="9" fill="#071c23" stroke="rgba(190,230,233,.35)" strokeWidth="2" />
        {fill > 0 ? <rect x="2" y="5" width={396 * fill} height="32" rx="8" fill={color} opacity=".92" /> : null}
        {marks.map((part) => <line key={part} x1={2 + (396 * part) / safeDenominator} x2={2 + (396 * part) / safeDenominator} y1="5" y2="37" stroke="rgba(8,35,43,.62)" strokeWidth="1.5" />)}
        <rect x="1" y="4" width="398" height="34" rx="9" fill="none" stroke="rgba(220,250,248,.52)" strokeWidth="2" />
      </svg>
    </div>
  );
}

function FractionEditor({ name, value, onChange }: {
  name: string;
  value: Fraction;
  onChange: (next: Fraction) => void;
}) {
  return (
    <div className="grid gap-2 rounded-xl border border-white/10 bg-white/[0.035] p-3 sm:grid-cols-2">
      <label className="block text-xs font-bold text-cyan-50/80">
        Pembilang {name} <span className="float-right font-mono text-lime-200">{value.numerator}</span>
        <input aria-label={`Atur pembilang ${name}`} type="range" min="0" max={value.denominator} step="1" value={value.numerator} onChange={(event) => onChange({ ...value, numerator: Number(event.target.value) })} className="mt-2 block min-h-6 w-full accent-lime-300" />
      </label>
      <label className="block text-xs font-bold text-cyan-50/80">
        Penyebut {name} <span className="float-right font-mono text-lime-200">{value.denominator}</span>
        <input aria-label={`Atur penyebut ${name}`} type="range" min="2" max="100" step="1" value={value.denominator} onChange={(event) => {
          const denominator = Number(event.target.value);
          onChange({ denominator, numerator: Math.min(value.numerator, denominator) });
        }} className="mt-2 block min-h-6 w-full accent-cyan-200" />
      </label>
    </div>
  );
}

const focusCopy: Record<FractionFocus, { eyebrow: string; instruction: string }> = {
  parts: { eyebrow: "LAB PECAHAN · BAGIAN DARI KESELURUHAN", instruction: "Ubah pembilang dan penyebut. Amati berapa bagian yang diarsir dari seluruh bagian yang sama besar." },
  equivalence: { eyebrow: "LAB PECAHAN · PECAHAN SENILAI", instruction: "Ubah pecahan awal, lalu ubah faktor pengali. Pembilang dan penyebut harus dikalikan dengan faktor yang sama." },
  comparison: { eyebrow: "LAB PECAHAN · MEMBANDINGKAN", instruction: "Atur dua pecahan. Model batang dan penyebut bersama membantu membandingkan besar nilainya." },
  operations: { eyebrow: "LAB PECAHAN · PENJUMLAHAN DAN PENGURANGAN", instruction: "Atur pecahan lalu pilih operasi. Samakan penyebut terlebih dahulu jika ukuran bagiannya berbeda." },
  conversion: { eyebrow: "LAB PECAHAN · PECAHAN, DESIMAL, PERSEN", instruction: "Atur pecahan dan lihat nilai yang sama dalam bentuk desimal serta persen." },
  signed_operations: { eyebrow: "LAB PECAHAN · OPERASI BILANGAN BERTANDA", instruction: "Tentukan tanda tiap pecahan dan operasinya. Perhatikan tanda hasil setelah penyebut disamakan." },
};

export function FractionModelLab({ lab }: { lab: Extract<LearningLabView, { type: "fraction_model" }> }) {
  const focus = lab.focus;
  const [fractionA, setFractionA] = useState<Fraction>({ numerator: lab.numerator_a, denominator: lab.denominator_a });
  const [fractionB, setFractionB] = useState<Fraction>({ numerator: lab.numerator_b, denominator: lab.denominator_b });
  const [signA, setSignA] = useState<-1 | 1>(lab.sign_a);
  const [signB, setSignB] = useState<-1 | 1>(lab.sign_b);
  const [operator, setOperator] = useState<"+" | "−">("+");
  const [scale, setScale] = useState(2);
  const copy = focusCopy[focus];
  const showPair = focus === "comparison" || focus === "operations" || focus === "signed_operations";

  function updateFraction(which: "a" | "b", next: Fraction) {
    if (focus === "operations") {
      setFractionA((current) => which === "a" ? next : { ...current, denominator: next.denominator, numerator: Math.min(current.numerator, next.denominator) });
      setFractionB((current) => which === "b" ? next : { ...current, denominator: next.denominator, numerator: Math.min(current.numerator, next.denominator) });
      return;
    }
    if (which === "a") setFractionA(next);
    else setFractionB(next);
  }

  const commonDenominator = lcm(fractionA.denominator, fractionB.denominator);
  const signedA = (focus === "signed_operations" ? signA : 1) * fractionA.numerator;
  const signedB = (focus === "signed_operations" ? signB : 1) * fractionB.numerator;
  const effectiveB = operator === "+" ? signedB : -signedB;
  const resultNumerator = signedA * (commonDenominator / fractionA.denominator) + effectiveB * (commonDenominator / fractionB.denominator);
  const result = simplify(resultNumerator, commonDenominator);
  const comparisonLeft = fractionA.numerator * (commonDenominator / fractionA.denominator);
  const comparisonRight = fractionB.numerator * (commonDenominator / fractionB.denominator);
  const comparisonText = comparisonLeft === comparisonRight ? "sama besar dengan" : comparisonLeft > comparisonRight ? "lebih besar dari" : "lebih kecil dari";
  const decimalValue = fractionA.numerator / fractionA.denominator;
  const decimalText = decimalValue.toLocaleString("id-ID", { maximumFractionDigits: 4 });
  const percentText = (decimalValue * 100).toLocaleString("id-ID", { maximumFractionDigits: 2 });

  return (
    <section aria-labelledby="fraction-lab-title" className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/90 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-200">{copy.eyebrow}</p>
          <h4 id="fraction-lab-title" className="mt-1 text-base font-extrabold">{lab.title}</h4>
        </div>
        <span className="rounded-full border border-lime-200/20 bg-lime-200/[0.07] px-3 py-1.5 text-xs font-bold text-lime-100">Coba dan amati</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-cyan-50/75">{copy.instruction}</p>

      <div className={`mt-4 grid gap-3 ${showPair ? "lg:grid-cols-2" : ""}`}>
        <FractionEditor name="A" value={fractionA} onChange={(next) => updateFraction("a", next)} />
        {showPair ? <FractionEditor name="B" value={fractionB} onChange={(next) => updateFraction("b", next)} /> : null}
      </div>

      {focus === "parts" ? (
        <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.055] p-3">
          <FractionStrip label="Bagian yang dipilih" numerator={fractionA.numerator} denominator={fractionA.denominator} />
          <p aria-live="polite" className="mt-2 text-sm leading-6 text-cyan-50/85">Ada <strong className="text-lime-200">{fractionA.numerator}</strong> bagian yang dipilih dari <strong className="text-lime-200">{fractionA.denominator}</strong> bagian yang sama besar: <strong className="font-mono text-white">{fractionA.numerator}/{fractionA.denominator}</strong>.</p>
        </div>
      ) : null}

      {focus === "equivalence" ? (
        <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.055] p-3">
          <label className="block text-xs font-bold text-cyan-50/80">Faktor pengali <span className="font-mono text-lime-200">×{scale}</span>
            <input aria-label="Faktor pengali pecahan senilai" type="range" min="2" max="6" step="1" value={scale} onChange={(event) => setScale(Number(event.target.value))} className="mt-2 block min-h-6 w-full accent-lime-300" />
          </label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FractionStrip label="Pecahan awal" numerator={fractionA.numerator} denominator={fractionA.denominator} />
            <FractionStrip label="Pembilang dan penyebut dikali faktor yang sama" numerator={fractionA.numerator * scale} denominator={fractionA.denominator * scale} color="#85dcce" />
          </div>
          <p aria-live="polite" className="mt-2 text-sm leading-6 text-cyan-50/85"><span className="font-mono font-bold text-white">{fractionA.numerator}/{fractionA.denominator} = {fractionText(fractionA.numerator, fractionA.denominator)} = {fractionA.numerator * scale}/{fractionA.denominator * scale}</span>. Pecahan awal dapat disederhanakan menjadi bentuk paling sederhana. Nilainya tetap sama saat pembilang dan penyebut dikalikan dengan faktor yang sama.</p>
        </div>
      ) : null}

      {focus === "comparison" ? (
        <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.055] p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <FractionStrip label="Pecahan A" numerator={fractionA.numerator} denominator={fractionA.denominator} />
            <FractionStrip label="Pecahan B" numerator={fractionB.numerator} denominator={fractionB.denominator} color="#85dcce" />
          </div>
          <p aria-live="polite" className="mt-2 text-sm leading-6 text-cyan-50/85"><span className="font-mono font-bold text-white">{fractionA.numerator}/{fractionA.denominator}</span> {comparisonText} <span className="font-mono font-bold text-white">{fractionB.numerator}/{fractionB.denominator}</span>. Dengan penyebut bersama {commonDenominator}, pembilangnya menjadi {comparisonLeft} dan {comparisonRight}.</p>
        </div>
      ) : null}

      {focus === "operations" || focus === "signed_operations" ? (
        <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.055] p-3">
          {focus === "signed_operations" ? (
            <div className="mb-3 grid gap-2 sm:grid-cols-2">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-bold text-cyan-50/80">
                Tanda pecahan A
                <button type="button" aria-label={`Ubah tanda pecahan A, sekarang ${signA < 0 ? "negatif" : "positif"}`} onClick={() => setSignA(signA === 1 ? -1 : 1)} className="min-h-10 min-w-14 rounded-lg border border-cyan-100/15 bg-[#061b22]/70 px-3 font-mono text-base font-black text-lime-200">{signA < 0 ? "−" : "+"}</button>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-bold text-cyan-50/80">
                Tanda pecahan B
                <button type="button" aria-label={`Ubah tanda pecahan B, sekarang ${signB < 0 ? "negatif" : "positif"}`} onClick={() => setSignB(signB === 1 ? -1 : 1)} className="min-h-10 min-w-14 rounded-lg border border-cyan-100/15 bg-[#061b22]/70 px-3 font-mono text-base font-black text-lime-200">{signB < 0 ? "−" : "+"}</button>
              </div>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-cyan-50/80">Operasi</span>
            {(["+", "−"] as const).map((value) => <button key={value} type="button" aria-label={value === "+" ? "Penjumlahan" : "Pengurangan"} aria-pressed={operator === value} onClick={() => setOperator(value)} className={`min-h-10 min-w-12 rounded-lg border px-3 font-mono text-lg font-black transition ${operator === value ? "border-lime-200/50 bg-lime-200 text-[#08252b]" : "border-white/10 bg-white/[0.035] text-white hover:bg-white/10"}`}>{value}</button>)}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <FractionStrip label="Pecahan A" numerator={fractionA.numerator} denominator={fractionA.denominator} />
            <FractionStrip label="Pecahan B" numerator={fractionB.numerator} denominator={fractionB.denominator} color="#85dcce" />
          </div>
          <p aria-live="polite" className="mt-3 rounded-lg border border-white/10 bg-[#061b22]/60 p-3 text-sm leading-6 text-cyan-50/90">
            <span className="font-mono font-bold text-white">{signedFractionText(focus === "signed_operations" ? signA : 1, fractionA.numerator, fractionA.denominator)} {operator} {signedFractionText(focus === "signed_operations" ? signB : 1, fractionB.numerator, fractionB.denominator)}</span>
            {" = "}<strong className="font-mono text-lime-200">{result.numerator}/{result.denominator}</strong>
            <span className="mt-1 block text-xs leading-5 text-cyan-50/70">{focus === "operations" ? `Penyebutnya sama, jadi hitung pembilangnya dan pertahankan penyebut ${commonDenominator}.` : `Samakan penyebut menjadi ${commonDenominator}.`} Pembilang sebelum disederhanakan adalah {resultNumerator}/{commonDenominator}; bagi keduanya dengan {gcd(resultNumerator, commonDenominator)}.</span>
          </p>
        </div>
      ) : null}

      {focus === "conversion" ? (
        <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.055] p-3">
          <FractionStrip label="Bagian dari satu keseluruhan" numerator={fractionA.numerator} denominator={fractionA.denominator} />
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-white/10 bg-[#061b22]/60 p-3"><span className="block text-[10px] font-black uppercase tracking-wide text-cyan-200">Pecahan</span><strong aria-live="polite" className="mt-1 block font-mono text-lg text-white">{fractionA.numerator}/{fractionA.denominator}</strong></div>
            <div className="rounded-lg border border-white/10 bg-[#061b22]/60 p-3"><span className="block text-[10px] font-black uppercase tracking-wide text-cyan-200">Desimal</span><strong className="mt-1 block font-mono text-lg text-white">{decimalText}</strong></div>
            <div className="rounded-lg border border-white/10 bg-[#061b22]/60 p-3"><span className="block text-[10px] font-black uppercase tracking-wide text-cyan-200">Persen</span><strong className="mt-1 block font-mono text-lg text-white">{percentText}%</strong></div>
          </div>
          <p className="mt-2 text-xs leading-5 text-cyan-50/70">Desimal diperoleh dari pembilang ÷ penyebut. Persen menunjukkan banyaknya bagian dari 100; nilai desimal dikalikan 100.</p>
        </div>
      ) : null}

      <p className="mt-3 text-xs leading-5 text-cyan-50/60">Ini model untuk membantu melihat hubungan antarbilangan. Gunakan tombol atau penggeser; perubahan tidak memengaruhi nilai misi.</p>
    </section>
  );
}
