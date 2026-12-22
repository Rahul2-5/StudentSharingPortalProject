// Lightswind UI "AI Loading State", trimmed to the animation variants worth choosing between
// here and announced to screen readers without reading out every timer tick.
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/components/lib/utils";

export type AiLoadingVariant = "PulseBeam" | "GooeyPulse" | "DotPulse";

export interface AiLoadingStateProps {
  label?: string;
  variant?: AiLoadingVariant;
  size?: "sm" | "md" | "lg";
  /** Show time elapsed since the component mounted. */
  showTimer?: boolean;
  className?: string;
}

function useElapsed(enabled: boolean) {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    // Measure from a start time: interval ticks are throttled in background tabs.
    const start = performance.now();
    const timer = setInterval(() => setMs(performance.now() - start), 100);
    return () => clearInterval(timer);
  }, [enabled]);

  const total = ms / 1000;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${Math.floor(total % 60)}s`;
}

const sizeClasses = {
  sm: "gap-2.5 rounded-xl px-3 py-1.5 text-xs",
  md: "gap-3 rounded-2xl px-4 py-2.5 text-sm",
  lg: "gap-4 rounded-3xl px-5 py-3.5 text-base",
};

const Pattern = ({ variant }: { variant: AiLoadingVariant }) => {
  if (variant === "PulseBeam") {
    return (
      <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
        <motion.span
          className="absolute inset-0 rounded-full border-2"
          style={{ borderColor: "color-mix(in srgb, currentColor 20%, transparent)", borderTopColor: "currentColor" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
        <motion.span
          className="h-1.5 w-1.5 rounded-full bg-current"
          animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </span>
    );
  }

  const frames =
    variant === "GooeyPulse"
      ? { scale: [0.75, 1.25, 0.75], opacity: [0.35, 1, 0.35] }
      : { y: ["0px", "-5px", "0px"] };
  return (
    <span className="flex shrink-0 items-center gap-1.5">
      {[0, 0.2, 0.4].map((delay) => (
        <motion.span
          key={delay}
          className="h-2 w-2 rounded-full bg-current"
          animate={frames}
          transition={{ duration: 0.8, repeat: Infinity, delay }}
        />
      ))}
    </span>
  );
};

export const AiLoadingState = ({
  label = "Thinking…",
  variant = "PulseBeam",
  size = "md",
  showTimer = true,
  className,
}: AiLoadingStateProps) => {
  const elapsed = useElapsed(showTimer);

  return (
    <div
      className={cn(
        "inline-flex w-fit select-none items-center border border-border bg-muted text-foreground",
        sizeClasses[size],
        className
      )}
    >
      <span aria-hidden="true" className="flex">
        <Pattern variant={variant} />
      </span>
      <span role="status" className="font-semibold leading-tight tracking-tight">
        {label}
      </span>
      {showTimer && (
        <span aria-hidden="true" className="ml-1 font-mono text-xs font-medium tabular-nums opacity-70">
          {elapsed}
        </span>
      )}
    </div>
  );
};

export default AiLoadingState;
