"use client";

import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { SimulationStep, StepOperation } from "@/engine/types";
import { useStageTheme } from "@/lib/themePalette";
import { cn } from "@/lib/utils";

export interface FilmstripScrubberTrackProps {
  steps: SimulationStep[];
  currentIndex: number;
  onSeek: (index: number) => void;
  compact?: boolean;
}

const RULER_TICKS = 48;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export function formatStepTimecode(stepIndex: number): string {
  const stepNum = Math.max(1, stepIndex + 1);
  return `STEP:${String(stepNum).padStart(3, "0")}`;
}

export function operationBadgeMeta(
  op: StepOperation,
  isLight: boolean
): { label: string; dotClass: string; tickClass: string } {
  switch (op) {
    case "swap":
    case "shuffle_swap":
    case "heapify_swap":
    case "merge_write":
    case "insert_shift":
      return {
        label: op === "merge_write" ? "Merge Write" : op === "insert_shift" ? "Shift" : "Swap",
        dotClass: isLight ? "bg-[#7c58a6]" : "bg-[#9c7ab8]",
        tickClass: isLight ? "bg-[#7c58a6]" : "bg-[#9c7ab8]",
      };
    case "pivot_select":
    case "heapify_start":
    case "heap_insert":
      return {
        label: op === "pivot_select" ? "Pivot" : op === "heap_insert" ? "Insert" : "Heapify",
        dotClass: isLight ? "bg-[#e09412]" : "bg-[#e6b333]",
        tickClass: isLight ? "bg-[#e09412]" : "bg-[#e6b333]",
      };
    case "compare":
    case "pointer_move":
    case "heapify_compare":
      return {
        label: op === "pointer_move" ? "Scan" : "Compare",
        dotClass: isLight ? "bg-[#c84b31]" : "bg-[#d95f43]",
        tickClass: isLight ? "bg-[#c84b31]/80" : "bg-[#d95f43]/80",
      };
    case "partition_complete":
    case "heap_detach":
    case "complete":
      return {
        label: op === "complete" ? "Sorted" : "Placed",
        dotClass: isLight ? "bg-[#2563eb]" : "bg-[#5ea4ff]",
        tickClass: isLight ? "bg-[#2563eb]" : "bg-[#5ea4ff]",
      };
    default:
      return {
        label: "Setup",
        dotClass: isLight ? "bg-slate-400" : "bg-slate-500",
        tickClass: isLight ? "bg-slate-400" : "bg-slate-600",
      };
  }
}

function tickHeightClass(op: StepOperation, compact: boolean): string {
  if (compact) {
    switch (op) {
      case "swap":
      case "shuffle_swap":
      case "heapify_swap":
      case "merge_write":
      case "insert_shift":
      case "partition_complete":
      case "heap_detach":
      case "complete":
        return "h-4";
      case "pivot_select":
      case "heapify_start":
      case "heap_insert":
        return "h-3";
      default:
        return "h-2";
    }
  }
  switch (op) {
    case "swap":
    case "shuffle_swap":
    case "heapify_swap":
    case "merge_write":
    case "insert_shift":
      return "h-5";
    case "partition_complete":
    case "heap_detach":
    case "complete":
      return "h-6";
    case "pivot_select":
    case "heapify_start":
    case "heap_insert":
      return "h-4";
    default:
      return "h-2.5";
  }
}

/**
 * Tactile studio timeline track adapted from 21st.dev Filmstrip Scrub (id: 29384):
 * - Spring-loaded cobalt playhead + handle cap outside strip clipping
 * - 48-division studio graduation tick ruler underneath the frames
 * - Live hover-preview pill showing step number, operation, and narration snippet
 */
export function FilmstripScrubberTrack({
  steps,
  currentIndex,
  onSeek,
  compact = false,
}: FilmstripScrubberTrackProps) {
  const st = useStageTheme();
  const reduceMotion = useReducedMotion() ?? false;
  const stripRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hoverInfo, setHoverInfo] = useState<{ idx: number; frac: number } | null>(null);

  const total = Math.max(1, steps.length);
  const maxIndex = Math.max(0, total - 1);
  const clampedCurrent = clamp(currentIndex, 0, maxIndex);
  const pct = maxIndex === 0 ? 100 : (clampedCurrent / maxIndex) * 100;

  const sampledTicks = useMemo(() => {
    const sampleCount = Math.min(90, steps.length);
    return Array.from({ length: sampleCount }, (_, k) => {
      const idx = sampleCount <= 1 ? 0 : Math.round((k / (sampleCount - 1)) * maxIndex);
      return {
        idx,
        op: steps[idx]?.operation ?? "init",
      };
    });
  }, [steps, maxIndex]);

  const computeFromClientX = (clientX: number): { idx: number; frac: number } | null => {
    const el = stripRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const frac = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
    const idx = maxIndex <= 0 ? 0 : clamp(Math.round(frac * maxIndex), 0, maxIndex);
    return { idx, frac };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pos = computeFromClientX(e.clientX);
    if (pos) {
      setHoverInfo(pos);
      onSeek(pos.idx);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const pos = computeFromClientX(e.clientX);
    if (!pos) return;
    if (e.pointerType === "mouse" || dragging) {
      setHoverInfo(pos);
    }
    if (dragging) {
      onSeek(pos.idx);
    }
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = clamp(clampedCurrent + 1, 0, maxIndex);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = clamp(clampedCurrent - 1, 0, maxIndex);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = maxIndex;
    if (next === null) return;
    e.preventDefault();
    onSeek(next);
  };

  const hoveredStep = hoverInfo ? steps[hoverInfo.idx] : undefined;
  const hoveredMeta = hoveredStep ? operationBadgeMeta(hoveredStep.operation, st.isLight) : null;
  const accentHex = st.sortedAccent;
  const rulerStroke = st.isLight ? "rgba(71, 85, 105, 0.34)" : "rgba(148, 163, 184, 0.32)";

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Simulation timeline filmstrip scrubber"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={clampedCurrent + 1}
      aria-valuetext={`Step ${clampedCurrent + 1} of ${total}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => {
        if (!dragging) setHoverInfo(null);
      }}
      onKeyDown={handleSliderKeyDown}
      className={cn(
        "group/scrub relative w-full touch-pan-y select-none cursor-ew-resize rounded-lg border px-2 pt-2 focus-visible:outline-none focus-visible:ring-2",
        compact ? "pb-3" : "pb-3.5",
        st.isLight
          ? "border-slate-300/90 bg-[#f1f5fc] focus-visible:ring-[#2563eb]"
          : "border-white/10 bg-[#121620] focus-visible:ring-[#5ea4ff]"
      )}
    >
      {/* Floating Hover-Scrub Preview Pill */}
      {!compact && hoverInfo && hoveredStep && hoveredMeta && (
        <div
          aria-hidden="true"
          style={{ left: `${clamp(hoverInfo.frac * 100, 14, 86)}%` }}
          className={cn(
            "pointer-events-none absolute -top-9 z-20 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-md border px-2.5 py-1 font-mono text-[10.5px] shadow-md backdrop-blur-md",
            st.isLight
              ? "border-slate-300 bg-white/95 text-slate-900"
              : "border-white/15 bg-[#0c101a]/95 text-slate-100"
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", hoveredMeta.dotClass)} />
          <span className="font-semibold tabular-nums">
            Step {hoverInfo.idx + 1}
          </span>
          <span className="opacity-55">·</span>
          <span className={st.sortedTextClass}>{hoveredMeta.label}</span>
        </div>
      )}

      {/* Frame Strip */}
      <div
        ref={stripRef}
        className={cn(
          "relative flex w-full items-end gap-[2px] overflow-hidden rounded",
          compact ? "h-5" : "h-8"
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0",
            st.isLight ? "bg-[#2563eb]/[0.07]" : "bg-[#5ea4ff]/[0.09]"
          )}
          style={{ width: `${pct}%` }}
        />

        {sampledTicks.map((tick, i) => {
          const isPast = tick.idx <= clampedCurrent;
          const opMeta = operationBadgeMeta(tick.op, st.isLight);
          return (
            <span
              key={i}
              aria-hidden="true"
              className={cn(
                "min-w-[2px] flex-1 rounded-[1.5px] transition-opacity duration-100",
                tickHeightClass(tick.op, compact),
                opMeta.tickClass,
                isPast ? "opacity-95" : "opacity-25"
              )}
            />
          );
        })}

        {/* Hover ghost hairline */}
        {hoverInfo && !dragging && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 w-px",
              st.isLight ? "bg-slate-600/45" : "bg-white/35"
            )}
            style={{ left: `${hoverInfo.frac * 100}%` }}
          />
        )}
      </div>

      {/* Spring-Loaded Playhead & Top Handle Cap (unclipped above strip) */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-2 top-1.5",
          compact ? "bottom-3" : "bottom-3.5"
        )}
      >
        <motion.div
          animate={{ left: `${pct}%` }}
          transition={
            reduceMotion || dragging
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 26, mass: 0.65 }
          }
          className="absolute inset-y-0 z-10 -ml-px w-[2px]"
          style={{ backgroundColor: accentHex }}
        >
          <span
            className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-[3px]"
            style={{
              backgroundColor: accentHex,
              boxShadow: st.isLight
                ? "0 0 0 3px rgba(37, 99, 235, 0.22)"
                : "0 0 0 3px rgba(94, 164, 255, 0.24)",
            }}
          />
        </motion.div>
      </div>

      {/* 48-Division Studio Graduation Tick Ruler */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 bottom-1 h-1.5 opacity-80"
        style={{
          backgroundImage: `repeating-linear-gradient(to right, ${rulerStroke} 0 1px, transparent 1px calc(100% / ${RULER_TICKS}))`,
        }}
      />
    </div>
  );
}
