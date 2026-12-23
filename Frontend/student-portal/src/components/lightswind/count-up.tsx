// Lightswind UI "Count Up", trimmed to the options the portal uses. It respects
// prefers-reduced-motion and gives screen readers the final value only.
import React, { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { cn } from "@/components/lib/utils";
import { EASE } from "@/utils/motion";

export interface CountUpProps {
  value: number;
  /** Seconds. */
  duration?: number;
  decimals?: number;
  className?: string;
}

export function CountUp({ value, duration = 1.2, decimals = 0, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const reduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const format = (n: number) =>
    n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const text = useTransform(count, format);

  useEffect(() => {
    if (reduceMotion) {
      count.set(value);
      return undefined;
    }
    if (!inView) return undefined;
    const controls = animate(count, value, { duration, ease: EASE });
    return () => controls.stop();
  }, [value, duration, inView, reduceMotion, count]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      <motion.span aria-hidden="true">{text}</motion.span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

export default CountUp;
