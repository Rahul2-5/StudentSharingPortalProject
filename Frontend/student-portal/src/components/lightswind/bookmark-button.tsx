// Lightswind UI "Bookmark Button", restyled to match the portal's buttons.
import React, { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/components/lib/utils";
import { MorphText } from "./morph-text";
import { Tooltip } from "./tooltip";

export interface BookmarkButtonProps {
  saved: boolean;
  onChange: (saved: boolean) => void;
  label?: string;
  savedLabel?: string;
  /** Hide the text; the label is still read out. */
  iconOnly?: boolean;
  className?: string;
}

const RIBBON = "M7 3.5h10a1 1 0 0 1 1 1V20l-6-4-6 4V4.5a1 1 0 0 1 1-1Z";

export function BookmarkButton({ saved, onChange, label = "Bookmark", savedLabel = "Bookmarked", iconOnly = false, className }: BookmarkButtonProps) {
  const reduce = useReducedMotion();
  const clip = useId();

  const button = (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 500, damping: 32 }}
      onClick={() => onChange(!saved)}
      // The name stays the same and aria-pressed carries the state.
      aria-label={label}
      aria-pressed={saved}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 overflow-hidden border text-sm font-semibold transition-colors",
        iconOnly ? "h-9 w-9 shrink-0 rounded-xl" : "rounded-2xl px-4 py-3",
        saved
          ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-400"
          : "border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-800 dark:hover:text-brand-400",
        className
      )}
    >
      <motion.svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        aria-hidden="true"
        initial={false}
        animate={saved && !reduce ? { y: [0, -3, 0], scaleY: [1, 1.08, 1] } : { y: 0, scaleY: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <defs>
          <clipPath id={clip}>
            <path d={RIBBON} />
          </clipPath>
        </defs>
        {/* Clip the group, not the moving rect, so the ink rises inside a still ribbon. */}
        <g clipPath={`url(#${clip})`}>
          <motion.rect
            width="24"
            height="24"
            fill="currentColor"
            initial={false}
            animate={{ y: saved ? 0 : 24 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
          />
        </g>
        <path d={RIBBON} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </motion.svg>
      {!iconOnly && <MorphText text={saved ? savedLabel : label} />}
    </motion.button>
  );

  return iconOnly ? <Tooltip content={saved ? "Remove bookmark" : "Bookmark"}>{button}</Tooltip> : button;
}

export default BookmarkButton;
