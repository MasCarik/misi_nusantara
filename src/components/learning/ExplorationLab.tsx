"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { LearningLabView } from "@/lib/learning-path/types";
import { AreaGridLab, ElectricCircuitLab, PythagorasLab, QuadraticGraphLab } from "@/components/learning/InteractiveSubjectLabs";
import { FractionModelLab } from "@/components/learning/FractionModelLab";
import { ReasoningLab } from "@/components/learning/ReasoningLabs";

const placeNames = ["Ribuan", "Ratusan", "Puluhan", "Satuan"];
const placeValues = [1000, 100, 10, 1];
const waterStages = [
  { name: "Menguap", detail: "Panas dari Matahari membantu sebagian air permukaan berubah menjadi uap dan naik ke udara." },
  { name: "Mengembun", detail: "Uap air yang naik mendingin dan berkumpul menjadi butir air kecil pembentuk awan." },
  { name: "Turun sebagai hujan", detail: "Ketika butir air di awan bertambah besar, air jatuh kembali sebagai hujan." },
  { name: "Mengalir dan terkumpul", detail: "Air meresap ke tanah atau mengalir ke sungai, danau, serta laut. Siklus berlanjut." },
];

function PlaceValueLab({ lab }: { lab: Extract<LearningLabView, { type: "place_value" }> }) {
  const [number, setNumber] = useState(lab.initial);
  const digits = placeValues.map((place) => Math.floor(number / place) % 10);
  const decomposition = digits.map((digit, index) => digit * placeValues[index]);

  return (
    <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/80 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">LAB NUMERASI · NILAI TEMPAT</p><h4 className="mt-1 text-base font-extrabold">{lab.title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Model interaktif</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#061b22]/70 px-3 py-4 sm:gap-3">
        {digits.map((digit, index) => (
          <div key={placeNames[index]} className="min-w-[4.25rem] flex-1 text-center">
            <span className="block text-[10px] font-extrabold uppercase tracking-wide text-cyan-100/65">{placeNames[index]}</span>
            <span className="mt-1 block font-mono text-3xl font-black text-lime-200 tabular-nums">{digit}</span>
            <span className="mt-1 block text-[10px] text-cyan-50/60">{(digit * placeValues[index]).toLocaleString("id-ID")}</span>
          </div>
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-center text-sm font-bold text-white">{number.toLocaleString("id-ID")} = {decomposition.map((part) => part.toLocaleString("id-ID")).join(" + ")}</p>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {placeValues.map((place, index) => (
          <div key={place} className="rounded-xl border border-white/10 bg-white/[0.035] p-2 text-center">
            <span className="block text-[10px] font-bold text-cyan-50/65">{placeNames[index]}</span>
            <div className="mt-1 flex items-center justify-center gap-2">
              <button type="button" aria-label={`Kurangi satu ${placeNames[index].toLowerCase()}`} onClick={() => setNumber((current) => Math.max(0, current - place))} className="grid size-8 place-items-center rounded-lg border border-white/10 font-black text-white hover:bg-white/10">−</button>
              <span className="min-w-7 font-mono text-sm font-bold tabular-nums">{digits[index]}</span>
              <button type="button" aria-label={`Tambah satu ${placeNames[index].toLowerCase()}`} onClick={() => setNumber((current) => Math.min(9999, current + place))} className="grid size-8 place-items-center rounded-lg border border-white/10 font-black text-white hover:bg-white/10">+</button>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Ubah satu tempat dan amati nilai yang berubah. Angka 0 tetap menjaga posisi digit lain.</p>
    </div>
  );
}

function WaterCycleLab({ lab }: { lab: Extract<LearningLabView, { type: "water_cycle" }> }) {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/80 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">LAB SAINS · SIKLUS AIR</p><h4 className="mt-1 text-base font-extrabold">{lab.title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Model konseptual</span>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(ellipse_at_75%_20%,rgba(253,224,71,.2),transparent_22%),linear-gradient(180deg,#123e50,#0b2638_70%,#075565)] p-3 sm:p-4">
        <svg viewBox="0 0 620 220" role="img" aria-label="Diagram interaktif empat tahap siklus air" className="h-auto w-full">
          <path d="M100 165 C130 75 215 65 270 102 S380 160 448 123 S520 85 548 63" fill="none" stroke="rgba(165,243,252,.32)" strokeWidth="4" strokeDasharray="8 10" />
          <path d="M548 63 C588 95 578 152 520 171 S375 194 290 169 S151 123 100 165" fill="none" stroke="rgba(165,243,252,.2)" strokeWidth="3" strokeDasharray="5 11" />
          <circle cx="505" cy="53" r="23" fill="#f6d85b" opacity=".9" />
          <path d="M185 113c4-24 41-28 50-5 24-2 35 28 15 42h-69c-23-5-21-32 4-37z" fill="#d9f6fa" opacity=".92" />
          <path d="M220 153v13m17-13v13m17-13v13" stroke="#92eaff" strokeWidth="4" strokeLinecap="round" className={active === 2 ? "animate-pulse" : ""} />
          <path d="M80 184h475" stroke="#67c6ca" strokeWidth="5" strokeLinecap="round" opacity=".65" />
          {waterStages.map((stage, index) => {
            const centers = [[102, 165], [224, 105], [405, 145], [530, 165]] as const;
            const [cx, cy] = centers[index];
            const selected = active === index;
            return <g key={stage.name} role="button" tabIndex={0} aria-label={`Pilih tahap ${stage.name}`} aria-pressed={selected} onClick={() => setActive(index)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActive(index); } }} className="cursor-pointer outline-none">
              {selected ? <circle cx={cx} cy={cy} r="26" fill="rgba(190,242,100,.16)" /> : null}
              <circle cx={cx} cy={cy} r="11" fill={selected ? "#d9f56b" : "#b8e8ed"} stroke="#09252d" strokeWidth="3" />
              <text x={cx} y={cy + 36} textAnchor="middle" fill={selected ? "#edffad" : "#d9edf0"} fontSize="12" fontWeight="700">{stage.name}</text>
            </g>;
          })}
        </svg>
      </div>
      <div className="mt-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.06] p-3" aria-live="polite">
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-lime-200">TAHAP {active + 1} · {waterStages[active].name.toUpperCase()}</p>
        <p className="mt-1 text-sm leading-6 text-cyan-50/90">{waterStages[active].detail}</p>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Pilih titik pada diagram. Ini model untuk memahami urutan dan hubungan, bukan simulasi prakiraan cuaca.</p>
    </div>
  );
}

function BalanceEquationLab({ lab }: { lab: Extract<LearningLabView, { type: "balance_equation" }> }) {
  const [value, setValue] = useState(0);
  const left = lab.coefficient * value + lab.constant;
  const difference = left - lab.result;
  const balanced = difference === 0;
  const tilt = Math.max(-8, Math.min(8, difference * 0.8));
  return (
    <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/80 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">LAB ALJABAR · KESETARAAN</p><h4 className="mt-1 text-base font-extrabold">{lab.title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Coba nilai x</span>
      </div>
      <p className="mt-3 text-center font-mono text-xl font-black text-lime-200">{lab.coefficient}x {lab.constant < 0 ? "−" : "+"} {Math.abs(lab.constant)} = {lab.result}</p>
      <div className="relative mx-auto mt-5 h-24 max-w-md" aria-label={`Neraca ${balanced ? "seimbang" : "belum seimbang"}`}>
        <div className="absolute left-1/2 top-3 h-16 w-1 origin-bottom rounded-full bg-cyan-100/80 transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `translateX(-50%) rotate(${tilt}deg)` }} />
        <div className="absolute left-1/2 top-[4.15rem] h-2 w-40 -translate-x-1/2 rounded-full bg-lime-200 shadow-[0_0_18px_rgba(217,245,107,.28)]" />
        <div className="absolute bottom-0 left-[calc(50%-3.6rem)] h-7 w-16 rounded-t-full border-x-2 border-t-2 border-cyan-100/60 bg-cyan-200/10" />
        <div className="absolute bottom-0 right-[calc(50%-3.6rem)] h-7 w-16 rounded-t-full border-x-2 border-t-2 border-cyan-100/60 bg-cyan-200/10" />
        <span className="absolute left-0 top-0 w-20 text-center font-mono text-sm font-black text-white">{left}</span>
        <span className="absolute right-0 top-0 w-20 text-center font-mono text-sm font-black text-white">{lab.result}</span>
      </div>
      <label className="mt-4 block text-xs font-bold text-cyan-50/80">Nilai x: <span className="font-mono text-lime-200">{value}</span>
        <input aria-label="Atur nilai x" type="range" min="-10" max="10" step="1" value={value} onChange={(event) => setValue(Number(event.target.value))} className="mt-2 block w-full accent-lime-300" />
      </label>
      <p aria-live="polite" className={`mt-2 rounded-xl border p-3 text-sm font-bold ${balanced ? "border-lime-200/25 bg-lime-200/10 text-lime-100" : "border-white/10 bg-white/[0.035] text-cyan-50/80"}`}>
        {balanced ? "Seimbang! Kedua sisi bernilai sama." : `Sisi kiri ${left < lab.result ? "lebih kecil" : "lebih besar"} ${Math.abs(difference)} dari sisi kanan.`}
      </p>
      <p className="mt-2 text-xs leading-5 text-cyan-50/65">Geser x untuk menemukan nilai yang membuat kedua sisi setara. Persamaan menjaga perubahan pada satu sisi tetap seimbang.</p>
    </div>
  );
}

function SolidGeometryLab({ lab }: { lab: Extract<LearningLabView, { type: "solid_geometry" }> }) {
  const [shape, setShape] = useState(lab.initial_shape);
  const [length, setLength] = useState(lab.length_cm);
  const [width, setWidth] = useState(lab.width_cm);
  const [height, setHeight] = useState(lab.height_cm);
  const [cubeSide, setCubeSide] = useState(Math.round((lab.length_cm + lab.width_cm + lab.height_cm) / 3));
  const [angle, setAngle] = useState(-24);
  const [tilt, setTilt] = useState(-20);
  const [layer, setLayer] = useState(1);
  const [spinning, setSpinning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ pointerId: number; x: number; y: number; angle: number; tilt: number } | null>(null);

  const displayedLength = shape === "cube" ? cubeSide : length;
  const displayedWidth = shape === "cube" ? cubeSide : width;
  const displayedHeight = shape === "cube" ? cubeSide : height;
  const baseArea = displayedLength * displayedWidth;
  const volume = baseArea * displayedHeight;
  const displayedLayer = Math.min(layer, displayedHeight);
  const scale = 14;
  const solidWidth = displayedLength * scale;
  const solidDepth = displayedWidth * scale;
  const solidHeight = displayedHeight * scale;
  function faceGrid(from: string, to: string) {
    return {
      backgroundImage: `linear-gradient(rgba(255,255,255,.22) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.22) 1px, transparent 1px), linear-gradient(135deg, ${from}, ${to})`,
      backgroundSize: `${scale}px ${scale}px, ${scale}px ${scale}px, 100% 100%`,
    };
  }

  function updateDimension(dimension: "length" | "width" | "height", nextValue: number) {
    if (shape === "cube") {
      setCubeSide(nextValue);
      return;
    }
    if (dimension === "length") setLength(nextValue);
    if (dimension === "width") setWidth(nextValue);
    if (dimension === "height") setHeight(nextValue);
  }

  function startRotation(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, angle, tilt };
    setDragging(true);
    setSpinning(false);
  }

  function moveRotation(event: ReactPointerEvent<HTMLDivElement>) {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const nextAngle = start.angle + (event.clientX - start.x) * 0.8;
    setAngle(((nextAngle + 180) % 360 + 360) % 360 - 180);
    setTilt(Math.max(-180, Math.min(180, start.tilt - (event.clientY - start.y) * 0.8)));
  }

  function finishRotation(event: ReactPointerEvent<HTMLDivElement>) {
    if (dragStart.current?.pointerId !== event.pointerId) return;
    dragStart.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  const dimensions = [
    { key: "length" as const, label: shape === "cube" ? "Panjang sisi" : "Panjang", value: displayedLength },
    { key: "width" as const, label: "Lebar", value: displayedWidth },
    { key: "height" as const, label: "Tinggi", value: displayedHeight },
  ];

  return (
    <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/90 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">LAB GEOMETRI 3D · VOLUME</p><h4 className="mt-1 text-base font-extrabold">{lab.title}</h4></div>
        <span className="rounded-full border border-lime-200/20 bg-lime-200/[0.07] px-3 py-1.5 text-xs font-bold text-lime-100">Model interaktif</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-white/10 bg-[#061b22]/70 p-1" aria-label="Pilih bangun ruang">
          <button type="button" aria-pressed={shape === "cuboid"} onClick={() => setShape("cuboid")} className={`min-h-10 rounded-lg px-4 text-sm font-extrabold transition ${shape === "cuboid" ? "bg-cyan-100 text-[#08252b] shadow" : "text-cyan-50/75 hover:bg-white/5"}`}>Balok</button>
          <button type="button" aria-pressed={shape === "cube"} onClick={() => setShape("cube")} className={`min-h-10 rounded-lg px-4 text-sm font-extrabold transition ${shape === "cube" ? "bg-cyan-100 text-[#08252b] shadow" : "text-cyan-50/75 hover:bg-white/5"}`}>Kubus</button>
        </div>
        <button type="button" aria-pressed={spinning} onClick={() => setSpinning((current) => !current)} className="min-h-10 rounded-xl border border-cyan-100/15 bg-white/[0.04] px-4 text-sm font-bold text-cyan-50 transition hover:bg-white/[0.08]">
          {spinning ? "Hentikan putaran" : "Putar otomatis"}
        </button>
      </div>

      <div
        className={`relative mt-3 h-64 overflow-hidden rounded-2xl border border-cyan-100/10 bg-[radial-gradient(ellipse_at_50%_44%,rgba(63,180,166,.2),transparent_46%),linear-gradient(155deg,#103b48,#071e28)] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={startRotation}
        onPointerMove={moveRotation}
        onPointerUp={finishRotation}
        onPointerCancel={finishRotation}
        onLostPointerCapture={() => {
          dragStart.current = null;
          setDragging(false);
        }}
        style={{ touchAction: "none", userSelect: "none" }}
        aria-label="Arena putar bangun ruang. Geser ke arah mana saja untuk melihat model dari sisi berbeda."
      >
        <div className="absolute inset-0 grid place-items-center [perspective:900px]">
          <div className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]" style={{ transform: "translate(-50%, -50%)" }}>
            <div className={`solid-orbit ${spinning ? "is-spinning" : ""}`} style={{ transform: `rotateY(${angle}deg)`, transformStyle: "preserve-3d" }}>
              <div role="img" aria-label={`${shape === "cube" ? "Kubus" : "Balok"} berukuran ${displayedLength} kali ${displayedWidth} kali ${displayedHeight} sentimeter`} className="relative [transform-style:preserve-3d]" style={{ width: solidWidth, height: solidHeight, transform: `rotateX(${tilt}deg)` }}>
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/45 text-xs font-black text-white shadow-[inset_0_0_24px_rgba(255,255,255,.14)]" style={{ ...faceGrid("#55d7ad", "#0e726e"), width: solidWidth, height: solidHeight, transform: `translate(-50%, -50%) translateZ(${solidDepth / 2}px)` }} />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/35" style={{ ...faceGrid("#0c5660", "#062d39"), width: solidWidth, height: solidHeight, transform: `translate(-50%, -50%) rotateY(180deg) translateZ(${solidDepth / 2}px)` }} />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/40" style={{ ...faceGrid("#18a18c", "#07515a"), width: solidDepth, height: solidHeight, transform: `translate(-50%, -50%) rotateY(90deg) translateZ(${solidWidth / 2}px)` }} />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/35" style={{ ...faceGrid("#0b5961", "#052c38"), width: solidDepth, height: solidHeight, transform: `translate(-50%, -50%) rotateY(-90deg) translateZ(${solidWidth / 2}px)` }} />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/50 shadow-[0_0_28px_rgba(190,242,100,.2)]" style={{ ...faceGrid("#e3fc87", "#54cda4"), width: solidWidth, height: solidDepth, transform: `translate(-50%, -50%) rotateX(90deg) translateZ(${solidHeight / 2}px)` }} />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 border border-white/25" style={{ ...faceGrid("#0d6b68", "#052f3a"), width: solidWidth, height: solidDepth, transform: `translate(-50%, -50%) rotateX(-90deg) translateZ(${solidHeight / 2}px)` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-3 left-1/2 grid w-[min(92%,30rem)] -translate-x-1/2 grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#061b22]/90 px-3 py-2 backdrop-blur-sm" onPointerDown={(event) => event.stopPropagation()} onPointerMove={(event) => event.stopPropagation()}>
          <label className="block text-[10px] font-bold text-cyan-50/85 sm:text-[11px]">Kanan · kiri <span className="float-right font-mono text-lime-200">{Math.round(angle)}°</span>
            <input aria-label="Putar bangun ke kanan atau kiri" type="range" min="-180" max="180" step="1" value={angle} onChange={(event) => { setAngle(Number(event.target.value)); setSpinning(false); }} className="mt-1 block w-full accent-lime-300" />
          </label>
          <label className="block text-[10px] font-bold text-cyan-50/85 sm:text-[11px]">Atas · bawah <span className="float-right font-mono text-lime-200">{Math.round(tilt)}°</span>
            <input aria-label="Putar bangun ke atas atau bawah" type="range" min="-180" max="180" step="1" value={tilt} onChange={(event) => { setTilt(Number(event.target.value)); setSpinning(false); }} className="mt-1 block w-full accent-cyan-200" />
          </label>
        </div>
      </div>
      <p className="mt-2 text-center text-xs font-semibold text-cyan-50/65">{dragging ? "Model sedang diputar" : "Geser model ke kanan, kiri, atas, bawah, atau diagonal"}</p>

      <div className={`mt-3 grid gap-2 ${shape === "cube" ? "grid-cols-1" : "sm:grid-cols-3"}`}>
        {dimensions.slice(0, shape === "cube" ? 1 : 3).map((dimension) => (
          <label key={dimension.key} className="rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-bold text-cyan-50/80">
            {dimension.label}<span className="float-right font-mono text-lime-200">{dimension.value} cm</span>
            <input aria-label={`${dimension.label} dalam sentimeter`} type="range" min="1" max="12" step="1" value={dimension.value} onChange={(event) => updateDimension(dimension.key, Number(event.target.value))} className="mt-1 block w-full accent-cyan-200" />
          </label>
        ))}
      </div>

      <div className="mt-3 grid gap-3 rounded-xl border border-lime-200/15 bg-lime-200/[0.06] p-3 sm:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.14em] text-lime-200">Susun per lapisan</p>
          <p className="mt-1 text-sm font-bold text-white">{displayedLength} × {displayedWidth} = {baseArea} kubus satuan pada alas</p>
          <div className="mt-2 grid max-w-56 gap-[2px] rounded-lg border border-white/10 bg-[#061b22]/70 p-2" style={{ gridTemplateColumns: `repeat(${displayedLength}, minmax(0, 1fr))` }} aria-label={`${baseArea} kubus satuan pada satu lapisan`}>
            {Array.from({ length: baseArea }, (_, index) => <span key={index} aria-hidden="true" className="aspect-square rounded-[2px] border border-cyan-50/15 bg-gradient-to-br from-cyan-100 to-teal-500 shadow-sm" />)}
          </div>
        </div>
        <div className="flex flex-col justify-center">
          <label className="text-xs font-bold text-cyan-50/80">Lapisan yang dihitung: <span className="font-mono text-lime-200">{displayedLayer} dari {displayedHeight}</span>
            <input aria-label="Pilih jumlah lapisan yang dihitung" type="range" min="1" max={displayedHeight} step="1" value={displayedLayer} onChange={(event) => setLayer(Number(event.target.value))} className="mt-2 block w-full accent-lime-300" />
          </label>
          <p aria-live="polite" className="mt-3 text-sm leading-6 text-white">{baseArea} satuan kubus × {displayedLayer} lapisan = <strong className="text-lime-200">{baseArea * displayedLayer} cm³</strong></p>
          <p className="mt-2 rounded-lg border border-white/10 bg-[#061b22]/60 px-3 py-2 text-sm font-extrabold text-lime-100">Volume penuh: {displayedLength} × {displayedWidth} × {displayedHeight} = {volume} cm³</p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Putar model dan ubah ukurannya. Volume adalah banyak kubus satuan yang mengisi seluruh bangun; satuannya cm³, bukan cm².</p>
    </div>
  );
}

function SourceCheckLab({ lab }: { lab: Extract<LearningLabView, { type: "source_check" }> }) {
  const [opened, setOpened] = useState<number | null>(null);
  const sources = [
    { title: "Unggahan tanpa sumber", detail: "Tidak mencantumkan penulis, waktu, data, atau tautan ke dokumen asal. Klaimnya belum bisa diperiksa." },
    { title: "Ringkasan berita", detail: "Memuat tanggal dan nama media, tetapi kamu masih perlu mencari tautan ke laporan atau data primer yang dirujuk." },
    { title: "Dokumen data asal", detail: "Menampilkan lembaga penerbit, tanggal, metode, dan data yang bisa dibandingkan dengan klaim." },
  ];
  return (
    <div className="mt-4 rounded-2xl border border-cyan-200/15 bg-[#08252b]/80 p-4 text-white shadow-inner md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[0.18em] text-cyan-200">LAB LITERASI DIGITAL · PERIKSA SUMBER</p><h4 className="mt-1 text-base font-extrabold">{lab.title}</h4></div>
        <span className="rounded-full border border-cyan-100/15 bg-cyan-50/5 px-3 py-1.5 text-xs font-bold text-cyan-50/75">Klaim latihan · fiktif</span>
      </div>
      <blockquote className="mt-4 rounded-xl border border-lime-200/15 bg-lime-200/[0.06] p-3 text-sm font-semibold leading-6 text-white">“{lab.claim}”</blockquote>
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Buka setiap kartu. Periksa siapa yang menerbitkan, kapan, dan bukti apa yang dapat dilacak.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {sources.map((source, index) => (
          <button key={source.title} type="button" aria-expanded={opened === index} onClick={() => setOpened((current) => current === index ? null : index)} className={`min-h-16 rounded-xl border p-3 text-left transition ${opened === index ? "border-lime-200/30 bg-lime-200/10" : "border-white/10 bg-white/[0.035] hover:border-cyan-100/20"}`}>
            <span className="block text-[10px] font-black uppercase tracking-wide text-cyan-200">SUMBER {String.fromCharCode(65 + index)}</span>
            <span className="mt-1 block text-sm font-extrabold text-white">{source.title}</span>
          </button>
        ))}
      </div>
      {opened !== null ? <p aria-live="polite" className="mt-3 rounded-xl border border-cyan-100/10 bg-[#061b22]/80 p-3 text-sm leading-6 text-cyan-50/85">{sources[opened].detail}</p> : null}
      <p className="mt-3 text-xs leading-5 text-cyan-50/65">Tanda yang terlihat membantu menilai keterlacakan sumber; satu tanda saja belum membuktikan semua isi klaim benar.</p>
    </div>
  );
}

export function ExplorationLab({ lab }: { lab: LearningLabView }) {
  switch (lab.type) {
    case "fraction_model": return <FractionModelLab lab={lab} />;
    case "place_value": return <PlaceValueLab lab={lab} />;
    case "water_cycle": return <WaterCycleLab lab={lab} />;
    case "balance_equation": return <BalanceEquationLab lab={lab} />;
    case "source_check": return <SourceCheckLab lab={lab} />;
    case "solid_geometry": return <SolidGeometryLab lab={lab} />;
    case "area_grid": return <AreaGridLab lab={lab} />;
    case "pythagoras": return <PythagorasLab lab={lab} />;
    case "quadratic_graph": return <QuadraticGraphLab lab={lab} />;
    case "electric_circuit": return <ElectricCircuitLab lab={lab} />;
    case "kpk_fpb": return <ReasoningLab key={lab.title} lab={lab} />;
    case "data_investigation": return <ReasoningLab key={lab.title} lab={lab} />;
    case "ratio_double_line": return <ReasoningLab key={lab.title} lab={lab} />;
    case "food_web": return <ReasoningLab key={lab.title} lab={lab} />;
    case "algorithm_tracer": return <ReasoningLab key={lab.title} lab={lab} />;
  }
}
