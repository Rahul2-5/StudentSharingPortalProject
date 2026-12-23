// Lightswind UI "Copy Button", restyled to match the portal. The original always says "Copied";
// this one checks that the text really reached the clipboard and calls onBlocked if it did not.
import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/components/lib/utils";
import { MorphText } from "./morph-text";
import { GLIDE } from "@/utils/motion";

/** Puts text on the clipboard. Resolves to false when the browser does not allow it. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, and pages not served over HTTPS: copy from a hidden field instead.
    const focused = document.activeElement as HTMLElement | null;
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("aria-hidden", "true");
    field.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.appendChild(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      focused?.focus({ preventScroll: true });
    }
  }
}

export interface CopyButtonProps {
  /** The text to put on the clipboard. */
  text: string;
  label?: string;
  copiedLabel?: string;
  /** How long the copied state lasts, in ms. */
  resetAfter?: number;
  /** Called when the browser refuses. The button keeps its label. */
  onBlocked?: () => void;
  className?: string;
}

const iconProps = {
  viewBox: "0 0 24 24",
  className: "absolute h-4 w-4",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function CopyButton({ text, label = "Copy", copiedLabel = "Copied", resetAfter = 2000, onBlocked, className }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    window.clearTimeout(timer.current);
    const done = await copyText(text);
    setCopied(done);
    if (done) timer.current = window.setTimeout(() => setCopied(false), resetAfter);
    else onBlocked?.();
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={cn(
        "press inline-flex h-10 select-none items-center justify-center gap-2 overflow-hidden rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:border-brand-400 hover:text-brand-700 dark:border-slate-600 dark:text-slate-200 dark:hover:border-brand-500 dark:hover:text-white",
        className
      )}
    >
      <span className="relative grid h-4 w-4 shrink-0 place-items-center" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          {copied ? (
            <motion.svg
              key="copied"
              {...iconProps}
              strokeWidth="2.4"
              initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={GLIDE}
            >
              <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.05 }} />
            </motion.svg>
          ) : (
            <motion.svg
              key="copy"
              {...iconProps}
              strokeWidth="1.75"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0, rotate: 30 }}
              transition={GLIDE}
            >
              <rect x="8.5" y="8.5" width="11" height="11" rx="2.5" />
              <path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>
      <MorphText text={copied ? copiedLabel : label} />
      <span className="sr-only" role="status">
        {copied ? copiedLabel : ""}
      </span>
    </button>
  );
}

export default CopyButton;
