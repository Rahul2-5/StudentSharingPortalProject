// Lightswind UI "Volt Rating", adapted for a rating that is saved to the server: arrow keys
// only preview (Enter or Space saves), and pressing the current star does not clear it because
// the API has no way to remove a rating.
import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { Tile, Well, poke, useControllable, useFx, type VoltFxProps } from "./volt-core";

export interface VoltRatingProps extends VoltFxProps {
  /** Stars given, when you control it. */
  value?: number;
  /** Starting stars when uncontrolled. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** How many stars. */
  count?: number;
  /** Accessible name. */
  label?: string;
  disabled?: boolean;
  className?: string;
}

export default function VoltRating({
  value,
  defaultValue = 0,
  onValueChange,
  count = 5,
  label = "Rating",
  sound,
  sparks,
  disabled = false,
  className,
}: VoltRatingProps) {
  const [score, setScore] = useControllable(value, defaultValue, onValueChange);
  const [hover, setHover] = useState<number | null>(null);
  const { sfx, zap, trail } = useFx({ sound, sparks });
  const keys = useRef<(HTMLButtonElement | null)[]>([]);
  const well = useRef<HTMLDivElement>(null);
  const shown = hover ?? score;

  const pick = (n: number) => {
    if (disabled) return;
    poke(keys.current[n - 1]);
    if (n === score) return;
    setScore(n);
    sfx.select(n + 2);
    if (n === count) window.setTimeout(() => zap(well.current, { power: 1.1 }), 60);
    else zap(keys.current[n - 1], { power: 0.4 + (0.4 * n) / count, arcs: 1 });
  };

  const preview = (n: number) => {
    setHover(n);
    sfx.select(n + 2);
    trail(keys.current[n - 1], { power: 0.35 });
    keys.current[n - 1]?.focus();
  };

  return (
    <Well
      ref={well}
      radius={14}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn("inline-flex gap-1 p-1", disabled && "opacity-60", className)}
      onPointerLeave={() => setHover(null)}
      onBlur={() => setHover(null)}
    >
      {Array.from({ length: count }, (_, i) => {
        const n = i + 1;
        const lit = n <= shown;
        return (
          <Tile
            key={n}
            ref={(el) => {
              keys.current[i] = el;
            }}
            role="radio"
            aria-checked={score === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            tabIndex={score === n || (score === 0 && n === 1) ? 0 : -1}
            active={score === n}
            pitch={n}
            onPointerEnter={() => setHover(n)}
            onClick={() => pick(n)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                preview(Math.min(count, n + 1));
              }
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                preview(Math.max(1, n - 1));
              }
            }}
            className={cn("h-10 w-10", lit && "text-amber-500 dark:text-amber-400")}
          >
            <motion.span
              initial={false}
              animate={{ scale: lit ? 1 : 0.86, rotate: lit ? 0 : -12 }}
              transition={{ type: "spring", stiffness: 500, damping: 22, delay: hover === null ? i * 0.025 : 0 }}
              className="flex"
            >
              <Star size={18} strokeWidth={1.8} fill={lit ? "currentColor" : "none"} />
            </motion.span>
          </Tile>
        );
      })}
    </Well>
  );
}
