// Lightswind UI "Download Button", restyled to match the portal's primary button. It only shows
// progress that onDownload reports; the original's simulated download is left out.
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, Download, Loader2 } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { MorphText } from "./morph-text";

type Phase = "idle" | "loading" | "done";

export interface DownloadButtonProps {
  /** Do the work and report progress (0 to 100). Reject to return to idle without the check. */
  onDownload: (setProgress: (percent: number) => void) => Promise<void>;
  label?: string;
  loadingLabel?: string;
  doneLabel?: string;
  /** How long the done state lasts, in ms. */
  resetAfter?: number;
  className?: string;
}

const icons = { idle: Download, loading: Loader2, done: Check };

export function DownloadButton({
  onDownload,
  label = "Download",
  loadingLabel = "Downloading",
  doneLabel = "Downloaded",
  resetAfter = 2200,
  className,
}: DownloadButtonProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  // null until the size is known, so an unknown size never shows a stuck 0%.
  const [progress, setProgress] = useState<number | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const start = async () => {
    if (phase !== "idle") return;
    setPhase("loading");
    setProgress(null);
    try {
      await onDownload((percent) => setProgress(Math.max(0, Math.min(100, Math.round(percent)))));
      setPhase("done");
      timer.current = window.setTimeout(() => setPhase("idle"), resetAfter);
    } catch {
      setPhase("idle");
    }
  };

  const Icon = icons[phase];

  return (
    <motion.button
      type="button"
      whileTap={phase === "idle" ? { scale: 0.96 } : undefined}
      transition={{ type: "spring", stiffness: 500, damping: 32 }}
      onClick={start}
      aria-busy={phase === "loading"}
      className={cn(
        "relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-2xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-700",
        className
      )}
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 bg-[color-mix(in_srgb,currentColor_22%,transparent)]"
        initial={false}
        animate={{ width: `${phase === "loading" ? progress ?? 0 : 0}%`, opacity: phase === "loading" ? 1 : 0 }}
        transition={{ ease: "linear", duration: 0.12 }}
      />
      <Icon size={16} aria-hidden="true" className={cn("relative shrink-0", phase === "loading" && "animate-spin")} />
      <span className="relative inline-flex items-center">
        <MorphText text={phase === "loading" ? loadingLabel : phase === "done" ? doneLabel : label} />
        {phase === "loading" && progress !== null && (
          <span aria-hidden="true" className="w-[4.5ch] text-right tabular-nums">
            {progress}%
          </span>
        )}
      </span>
      <span className="sr-only" role="status">
        {phase === "done" ? doneLabel : ""}
      </span>
    </motion.button>
  );
}

export default DownloadButton;
