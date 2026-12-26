"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import {
  FilmstripScrubberTrack,
  formatStepTimecode,
  operationBadgeMeta,
} from "@/components/ui/filmstrip-scrubber-track";
import type { SimulationStep } from "@/engine/types";
import { useStageTheme } from "@/lib/themePalette";
import { cn } from "@/lib/utils";

export interface PlaybackScrubberProps {
  steps: SimulationStep[];
  currentIndex: number;
  isPlaying: boolean;
  speedMs: number;
  onSeek: (index: number) => void;
  onTogglePlay: () => void;
  onSpeedChange: (ms: number) => void;
  compact?: boolean;
}

const SPEED_PRESETS = [
  { label: "Slow", ms: 900 },
  { label: "Normal", ms: 480 },
  { label: "Fast", ms: 180 },
  { label: "Turbo", ms: 55 },
] as const;

export function PlaybackScrubber({
  steps,
  currentIndex,
  isPlaying,
  speedMs,
  onSeek,
  onTogglePlay,
  onSpeedChange,
  compact = false,
}: PlaybackScrubberProps) {
  const st = useStageTheme();
  const total = Math.max(1, steps.length);
  const maxIndex = Math.max(0, total - 1);
  const clampedCurrent = Math.min(Math.max(0, currentIndex), maxIndex);
  const activeOp = steps[clampedCurrent]?.operation ?? "init";
  const activeMeta = operationBadgeMeta(activeOp, st.isLight);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onSeek(Math.min(maxIndex, currentIndex + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onSeek(Math.max(0, currentIndex - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIndex, maxIndex, onSeek, onTogglePlay]);

  if (compact) {
    return (
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-center gap-3">
          <div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-slate-400">
            <span>
              Step <strong className="text-white tabular-nums">{clampedCurrent + 1}</strong> /{" "}
              <span className="tabular-nums">{total}</span>
            </span>
            <span
              className={cn(
                "hidden items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] sm:inline-flex",
                st.isLight
                  ? "border-slate-300 bg-white/85 text-slate-700"
                  : "border-white/10 bg-[#121620] text-slate-300"
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", activeMeta.dotClass)} />
              {activeMeta.label}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <FilmstripScrubberTrack
              steps={steps}
              currentIndex={clampedCurrent}
              onSeek={onSeek}
              compact
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onSeek(0)}
              aria-label="Jump to start"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSeek(Math.max(0, currentIndex - 1))}
              disabled={currentIndex <= 0}
              aria-label="Previous step"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#ebe2be] px-3.5 text-xs font-semibold text-[#14161b] transition-colors hover:bg-white"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {isPlaying ? "Pause" : currentIndex >= maxIndex ? "Replay" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => onSeek(Math.min(maxIndex, currentIndex + 1))}
              disabled={currentIndex >= maxIndex}
              aria-label="Next step"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-35"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSeek(maxIndex)}
              aria-label="Jump to end"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 rounded-md border border-white/10 bg-[#0b0d12] p-0.5 font-mono text-[10.5px]">
            {SPEED_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSpeedChange(preset.ms)}
                className={cn(
                  "h-7 cursor-pointer rounded px-2 transition-colors",
                  speedMs === preset.ms
                    ? "bg-[#222733] font-semibold text-white"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel space-y-3 rounded-xl p-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
          <div className="flex items-center gap-2.5 text-slate-400">
            <span>
              Step <strong className="text-white tabular-nums">{clampedCurrent + 1}</strong> of{" "}
              <span className="tabular-nums">{total}</span>
            </span>

            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[10px] tabular-nums",
                st.isLight
                  ? "border-slate-300 bg-white/85 text-slate-700"
                  : "border-white/10 bg-[#121620] text-slate-300"
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", activeMeta.dotClass)} />
              <span>{formatStepTimecode(clampedCurrent)}</span>
              <span className="opacity-45">·</span>
              <span className={st.sortedTextClass}>{activeMeta.label}</span>
            </span>
          </div>

          <span className="text-slate-500">
            Keys: <kbd className="rounded border border-white/12 px-1 text-[10px] text-slate-300">Space</kbd>{" "}
            <kbd className="rounded border border-white/12 px-1 text-[10px] text-slate-300">←</kbd>{" "}
            <kbd className="rounded border border-white/12 px-1 text-[10px] text-slate-300">→</kbd>
          </span>
        </div>

        <FilmstripScrubberTrack
          steps={steps}
          currentIndex={clampedCurrent}
          onSeek={onSeek}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSeek(0)}
            aria-label="Jump to start"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.max(0, currentIndex - 1))}
            disabled={currentIndex <= 0}
            aria-label="Previous step"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-[#ebe2be] px-5 text-xs font-semibold text-[#14161b] transition-colors hover:bg-white active:scale-[0.98]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? "Pause" : currentIndex >= maxIndex ? "Replay" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => onSeek(Math.min(maxIndex, currentIndex + 1))}
            disabled={currentIndex >= maxIndex}
            aria-label="Next step"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onSeek(maxIndex)}
            aria-label="Jump to end"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-[#141821] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0b0d12] p-1 font-mono text-[11px]">
          <span className="px-2 text-[10px] text-slate-500">Speed</span>
          {SPEED_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => onSpeedChange(preset.ms)}
              className={cn(
                "h-8 cursor-pointer rounded-md px-2.5 transition-colors",
                speedMs === preset.ms
                  ? "bg-[#222733] font-semibold text-white"
                  : "text-slate-400 hover:text-white"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
