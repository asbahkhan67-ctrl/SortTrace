"use client";

import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  Check,
  File as FileIcon,
  FileSpreadsheet,
  FileText,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { useStageTheme } from "@/lib/themePalette";
import { cn } from "@/lib/utils";

export interface DropzoneFileRecord {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: "uploading" | "done" | "error";
  detail?: string;
}

export interface FileUploadDropzoneProps {
  uploadedFiles: DropzoneFileRecord[];
  onFileSelected: (file: File) => Promise<void> | void;
  onRemoveFile: (id: string) => void;
  maxSizeMb?: number;
  accept?: string;
  busy?: boolean;
  className?: string;
}

const SUPPORTED_EXTS = [".csv", ".tsv", ".json", ".txt", ".xlsx"] as const;

type FileKind = "sheet" | "doc" | "other";

function kindOf(name: string): FileKind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["csv", "tsv", "xls", "xlsx"].includes(ext)) return "sheet";
  if (["json", "txt", "md"].includes(ext)) return "doc";
  return "other";
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Interactive drag-and-drop dataset dropzone adapted from 21st.dev File Upload Dropzone (id: 47864),
 * styled for AlgoVerse Dark (Smoked Slate Glass) & Light (Frosted Porcelain Glass) with Cobalt Blue accents.
 */
export function FileUploadDropzone({
  uploadedFiles,
  onFileSelected,
  onRemoveFile,
  maxSizeMb = 10,
  accept = ".csv,.tsv,.json,.txt,.xlsx",
  busy = false,
  className,
}: FileUploadDropzoneProps) {
  const st = useStageTheme();
  const [dragging, setDragging] = useState(false);
  const dragDepth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const hintId = `${inputId}-hint`;

  const handleIncoming = (list: FileList | null) => {
    const first = list?.[0];
    if (!first) return;
    void onFileSelected(first);
  };

  const doneCount = uploadedFiles.filter((f) => f.status === "done").length;

  return (
    <div
      className={cn(
        "glass-subtle w-full rounded-xl p-4",
        st.isLight ? "border-slate-300/85" : "border-white/10",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-tight text-white">
            Import Dataset File
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Drop a spreadsheet or text list to load keys straight into the visualizer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SUPPORTED_EXTS.map((ext) => (
            <span
              key={ext}
              className={cn(
                "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                st.isLight
                  ? "border-slate-300 bg-white/90 text-slate-700"
                  : "border-white/10 bg-[#10141e] text-slate-300"
              )}
            >
              {ext}
            </span>
          ))}
          {uploadedFiles.length > 0 && (
            <span
              className={cn(
                "ml-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium tabular-nums",
                st.sortedBadgeClass
              )}
            >
              {doneCount}/{uploadedFiles.length} ready
            </span>
          )}
        </div>
      </div>

      <motion.label
        htmlFor={inputId}
        onDragEnter={(e) => {
          e.preventDefault();
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          handleIncoming(e.dataTransfer.files);
        }}
        animate={{ scale: dragging ? 1.012 : 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className={cn(
          "group relative mt-3 flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
          dragging
            ? st.isLight
              ? "border-[#2563eb] bg-[#dbeafe]/65"
              : "border-[#5ea4ff] bg-[#162238]/75"
            : st.isLight
            ? "border-slate-300 bg-white/75 hover:border-[#2563eb]/55 hover:bg-white/95"
            : "border-white/16 bg-[#0d1119]/85 hover:border-[#5ea4ff]/45 hover:bg-[#111724]"
        )}
      >
        <AnimatePresence>
          {dragging && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.16),transparent_68%)]"
            />
          )}
        </AnimatePresence>

        <motion.span
          animate={dragging ? { y: [-2, -6, -2] } : { y: 0 }}
          transition={
            dragging
              ? { duration: 1, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.2 }
          }
          className={cn(
            "relative grid h-11 w-11 place-items-center rounded-xl border shadow-sm transition-colors",
            dragging
              ? st.isLight
                ? "border-[#2563eb]/45 bg-[#dbeafe] text-[#1d4ed8]"
                : "border-[#5ea4ff]/50 bg-[#162238] text-[#93c5fd]"
              : st.isLight
              ? "border-slate-200 bg-white text-slate-600 group-hover:border-[#2563eb]/40 group-hover:text-[#2563eb]"
              : "border-white/12 bg-[#141821] text-slate-300 group-hover:border-[#5ea4ff]/45 group-hover:text-[#5ea4ff]"
          )}
        >
          {busy ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <UploadCloud className="h-5 w-5" />
          )}
        </motion.span>

        <span className="relative mt-3 text-xs font-medium text-white">
          {busy ? (
            "Parsing dataset..."
          ) : dragging ? (
            "Release file to import"
          ) : (
            <>
              Drag &amp; drop a dataset file here, or{" "}
              <span className={cn("font-semibold underline-offset-2 group-hover:underline", st.sortedTextClass)}>
                browse files
              </span>
            </>
          )}
        </span>

        <span id={hintId} className="relative mt-1 font-mono text-[10.5px] text-slate-400">
          CSV, TSV, JSON, TXT (local instant) or XLSX (via API) · max {maxSizeMb} MB · up to 120 items
        </span>

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          aria-describedby={hintId}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            handleIncoming(e.target.files);
            e.target.value = "";
          }}
        />
      </motion.label>

      {uploadedFiles.length > 0 && (
        <ul
          className="mt-3 max-h-40 space-y-2 overflow-y-auto pr-0.5"
          aria-label="Recent imported files"
        >
          <AnimatePresence initial={false}>
            {uploadedFiles.map((f) => {
              const kind = kindOf(f.name);
              const Icon =
                kind === "sheet"
                  ? FileSpreadsheet
                  : kind === "doc"
                  ? FileText
                  : FileIcon;
              const tileStyle =
                kind === "sheet"
                  ? st.isLight
                    ? "bg-[#dbeafe] text-[#1d4ed8]"
                    : "bg-[#162238] text-[#93c5fd]"
                  : kind === "doc"
                  ? st.isLight
                    ? "bg-[#ede9fe] text-[#6d4596]"
                    : "bg-[#231b32] text-[#bfa2d6]"
                  : st.isLight
                  ? "bg-slate-200 text-slate-700"
                  : "bg-[#1c222e] text-slate-300";

              const pct = Math.round(f.progress);

              return (
                <motion.li
                  key={f.id}
                  layout
                  initial={{ opacity: 0, y: -6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.16 } }}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3 py-2",
                    f.status === "error"
                      ? st.isLight
                        ? "border-[#c84b31]/35 bg-[#c84b31]/10"
                        : "border-[#d95f43]/40 bg-[#231514]/85"
                      : st.isLight
                      ? "border-slate-200 bg-white/90"
                      : "border-white/10 bg-[#121620]"
                  )}
                >
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", tileStyle)}>
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-mono text-xs font-medium text-white" title={f.name}>
                        {f.name}
                      </p>
                      <span
                        className={cn(
                          "shrink-0 font-mono text-[10.5px] tabular-nums",
                          f.status === "error" ? st.pointerSecondaryClass : "text-slate-400"
                        )}
                      >
                        {f.status === "error"
                          ? "Error"
                          : f.status === "done"
                          ? formatSize(f.size)
                          : `${pct}%`}
                      </span>
                    </div>

                    {f.status === "uploading" ? (
                      <div
                        className={cn(
                          "mt-1.5 h-1.5 overflow-hidden rounded-full",
                          st.isLight ? "bg-slate-200" : "bg-white/10"
                        )}
                        role="progressbar"
                        aria-label={`Reading ${f.name}`}
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <motion.div
                          className="relative h-full overflow-hidden rounded-full bg-gradient-to-r from-[#3b82f6] to-[#2563eb]"
                          initial={false}
                          animate={{ width: `${pct}%` }}
                          transition={{ type: "spring", stiffness: 120, damping: 22 }}
                        >
                          <motion.span
                            className="absolute inset-y-0 w-8 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                            animate={{ x: ["-2rem", "14rem"] }}
                            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                          />
                        </motion.div>
                      </div>
                    ) : (
                      <p
                        className={cn(
                          "mt-0.5 truncate font-mono text-[10.5px]",
                          f.status === "error" ? st.pointerSecondaryClass : "text-slate-400"
                        )}
                      >
                        {f.detail ?? (f.status === "done" ? "Ready" : "Failed to parse")}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {f.status === "done" && (
                      <motion.span
                        initial={{ scale: 0, rotate: -60 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 460, damping: 24 }}
                        data-keep-white="true"
                        className="grid h-5 w-5 place-items-center rounded-full bg-[#2563eb]"
                        aria-label="Imported successfully"
                      >
                        <Check className="h-3 w-3 text-white" strokeWidth={3} />
                      </motion.span>
                    )}
                    {f.status === "error" && (
                      <span
                        data-keep-white="true"
                        className="grid h-5 w-5 place-items-center rounded-full bg-[#d95f43]"
                        aria-label="Import failed"
                      >
                        <AlertCircle className="h-3 w-3 text-white" strokeWidth={3} />
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveFile(f.id)}
                      aria-label={`Remove ${f.name}`}
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg text-slate-400 transition-colors hover:bg-white/8 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
