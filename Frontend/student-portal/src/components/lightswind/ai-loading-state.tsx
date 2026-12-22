// Lightswind UI "AI Loading State": what is being done and for how long, announced to screen
// readers without reading out every tick. The original's spinning shapes are left out, because
// Wisp does the thinking beside it.
import React, { useEffect, useState } from "react";
import { cn } from "@/components/lib/utils";

export interface AiLoadingStateProps {
  label: string;
  className?: string;
}

function useElapsed() {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    // Measure from a start time: interval ticks are throttled in background tabs.
    const start = performance.now();
    const timer = setInterval(() => setMs(performance.now() - start), 100);
    return () => clearInterval(timer);
  }, []);

  const total = ms / 1000;
  if (total < 60) return `${total.toFixed(1)}s`;
  return `${Math.floor(total / 60)}m ${Math.floor(total % 60)}s`;
}

export const AiLoadingState = ({ label, className }: AiLoadingStateProps) => {
  const elapsed = useElapsed();
  return (
    <p className={cn("flex items-baseline justify-between gap-4 text-sm", className)}>
      <span role="status" className="font-semibold">{label}</span>
      <span aria-hidden="true" className="tabular-nums opacity-80">{elapsed}</span>
    </p>
  );
};

export default AiLoadingState;
