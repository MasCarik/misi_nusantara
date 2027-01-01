"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type BoardTool = "pen" | "eraser";
type Point = { x: number; y: number };
type Stroke = {
  tool: BoardTool;
  color: string;
  points: Point[];
};

const INK_COLORS = [
  { name: "Biru tua", value: "#173b49" },
  { name: "Toska", value: "#087f82" },
  { name: "Jingga", value: "#c05b2d" },
  { name: "Merah", value: "#ad3b50" },
] as const;

function pointFromEvent(event: ReactPointerEvent<HTMLCanvasElement>): Point {
  const bounds = event.currentTarget.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
  };
}

function drawSegment(
  context: CanvasRenderingContext2D,
  stroke: Stroke,
  from: Point,
  to: Point,
  width: number,
  height: number,
) {
  const erasing = stroke.tool === "eraser";
  context.save();
  context.globalCompositeOperation = erasing ? "destination-out" : "source-over";
  context.strokeStyle = stroke.color;
  context.fillStyle = stroke.color;
  context.lineWidth = erasing ? 24 : 4;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  const startX = from.x * width;
  const startY = from.y * height;
  const endX = to.x * width;
  const endY = to.y * height;
  if (startX === endX && startY === endY) {
    context.arc(startX, startY, context.lineWidth / 2, 0, Math.PI * 2);
    context.fill();
  } else {
    context.moveTo(startX, startY);
    context.lineTo(endX, endY);
    context.stroke();
  }
  context.restore();
}

function redrawBoard(canvas: HTMLCanvasElement, strokes: readonly Stroke[]) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return;

  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const pixelWidth = Math.round(bounds.width * ratio);
  const pixelHeight = Math.round(bounds.height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, bounds.width, bounds.height);

  for (const stroke of strokes) {
    const first = stroke.points[0];
    if (!first) continue;
    if (stroke.points.length === 1) {
      const erasing = stroke.tool === "eraser";
      context.save();
      context.globalCompositeOperation = erasing ? "destination-out" : "source-over";
      context.fillStyle = stroke.color;
      const size = erasing ? 12 : 2;
      context.beginPath();
      context.arc(first.x * bounds.width, first.y * bounds.height, size, 0, Math.PI * 2);
      context.fill();
      context.restore();
      continue;
    }

    for (let index = 1; index < stroke.points.length; index += 1) {
      const previous = stroke.points[index - 1];
      const current = stroke.points[index];
      if (previous && current) {
        drawSegment(context, stroke, previous, current, bounds.width, bounds.height);
      }
    }
  }
}

export function LearningWhiteboard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const redrawRef = useRef<() => void>(() => undefined);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [tool, setTool] = useState<BoardTool>("pen");
  const [color, setColor] = useState<string>(INK_COLORS[0].value);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const redraw = () => redrawBoard(canvas, strokesRef.current);
    redrawRef.current = redraw;
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    redraw();

    return () => {
      observer.disconnect();
      redrawRef.current = () => undefined;
    };
  }, []);

  useEffect(() => {
    strokesRef.current = strokes;
    redrawRef.current();
  }, [strokes]);

  function startStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = pointFromEvent(event);
    const stroke: Stroke = { tool, color, points: [point] };
    activeStrokeRef.current = stroke;
    const context = event.currentTarget.getContext("2d");
    const bounds = event.currentTarget.getBoundingClientRect();
    if (context) drawSegment(context, stroke, point, point, bounds.width, bounds.height);
  }

  function continueStroke(event: ReactPointerEvent<HTMLCanvasElement>) {
    const stroke = activeStrokeRef.current;
    if (!stroke) return;
    event.preventDefault();
    const point = pointFromEvent(event);
    const previous = stroke.points[stroke.points.length - 1];
    if (!previous) return;
    stroke.points.push(point);
    const context = event.currentTarget.getContext("2d");
    const bounds = event.currentTarget.getBoundingClientRect();
    if (context) drawSegment(context, stroke, previous, point, bounds.width, bounds.height);
  }

  function finishStroke() {
    const stroke = activeStrokeRef.current;
    if (!stroke) return;
    activeStrokeRef.current = null;
    setStrokes((current) => [...current, stroke]);
  }

  function undoLastStroke() {
    setStrokes((current) => current.slice(0, -1));
  }

  function clearBoard() {
    activeStrokeRef.current = null;
    setStrokes([]);
  }

  return (
    <div className="mt-4 rounded-2xl border border-emerald-950/10 bg-white/45 p-3 dark:border-white/10 dark:bg-white/[0.025] sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-brand-950 dark:text-white">Papan coret</p>
          <p id="learning-whiteboard-help" className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Gunakan mouse, jari, atau stylus untuk mencatat langkahmu.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2" aria-label="Alat papan coret">
          <button
            type="button"
            aria-pressed={tool === "pen"}
            onClick={() => setTool("pen")}
            className={`min-h-10 rounded-lg border px-3 text-xs font-extrabold transition ${tool === "pen" ? "border-brand-900 bg-brand-900 text-white dark:border-accent-300 dark:bg-accent-300 dark:text-brand-950" : "border-emerald-950/15 text-brand-900 hover:bg-emerald-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"}`}
          >
            Pena
          </button>
          <button
            type="button"
            aria-pressed={tool === "eraser"}
            onClick={() => setTool("eraser")}
            className={`min-h-10 rounded-lg border px-3 text-xs font-extrabold transition ${tool === "eraser" ? "border-brand-900 bg-brand-900 text-white dark:border-accent-300 dark:bg-accent-300 dark:text-brand-950" : "border-emerald-950/15 text-brand-900 hover:bg-emerald-50 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"}`}
          >
            Penghapus
          </button>
          <button
            type="button"
            onClick={undoLastStroke}
            disabled={strokes.length === 0}
            className="min-h-10 rounded-lg border border-emerald-950/15 px-3 text-xs font-extrabold text-brand-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/5"
          >
            Urungkan
          </button>
          <button
            type="button"
            onClick={clearBoard}
            disabled={strokes.length === 0}
            className="min-h-10 rounded-lg border border-rose-300/50 px-3 text-xs font-extrabold text-rose-800 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-rose-200/20 dark:text-rose-200 dark:hover:bg-rose-200/10"
          >
            Bersihkan
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Warna pena">
        <span className="mr-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">Warna</span>
        {INK_COLORS.map((ink) => (
          <button
            key={ink.value}
            type="button"
            aria-label={`Pilih warna ${ink.name}`}
            aria-pressed={color === ink.value && tool === "pen"}
            onClick={() => {
              setColor(ink.value);
              setTool("pen");
            }}
            className={`grid size-8 place-items-center rounded-full border-2 transition ${color === ink.value && tool === "pen" ? "border-brand-900 ring-2 ring-accent-400 ring-offset-2 dark:border-white dark:ring-offset-[#102b36]" : "border-white shadow-sm hover:scale-105"}`}
            style={{ backgroundColor: ink.value }}
          >
            {color === ink.value && tool === "pen" ? <span aria-hidden="true" className="text-xs font-black text-white">✓</span> : null}
          </button>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        aria-label="Area papan coret. Gunakan mouse, jari, atau stylus untuk menggambar."
        aria-describedby="learning-whiteboard-help"
        role="img"
        onPointerDown={startStroke}
        onPointerMove={continueStroke}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        className="mt-3 block h-52 w-full touch-none rounded-xl border border-slate-300 bg-[#fffef8] shadow-inner cursor-crosshair sm:h-64"
      />
      <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">Coretan hanya untuk membantu mengerjakan soal ini dan tidak disimpan ke akun.</p>
    </div>
  );
}
