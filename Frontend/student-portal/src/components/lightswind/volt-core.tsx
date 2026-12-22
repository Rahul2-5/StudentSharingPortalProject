// Local stand-in for Lightswind's volt-core, which volt-rating imports. It covers only the
// API volt-rating uses and is silent on purpose. To use the official version, replace this
// file with the one from `npx lightswind add volt-rating`.
import React, { useCallback, useMemo, useState } from "react";
import { cn } from "@/components/lib/utils";
import { EASE } from "@/utils/motion";

export interface VoltFxProps {
  /** Accepted for API compatibility; this version never plays sound. */
  sound?: boolean;
  sparks?: boolean;
}

interface SparkOptions {
  power?: number;
  arcs?: number;
}

const CURVE = `cubic-bezier(${EASE.join(", ")})`;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Quick press animation. */
export function poke(el: HTMLElement | null) {
  if (!el || prefersReducedMotion()) return;
  el.animate([{ transform: "scale(0.88)" }, { transform: "scale(1)" }], { duration: 180, easing: CURVE });
}

function throwSparks(el: HTMLElement | null, { power = 0.5 }: SparkOptions = {}) {
  if (!el || prefersReducedMotion()) return;
  const box = el.getBoundingClientRect();
  const count = Math.round(6 + power * 10);
  for (let i = 0; i < count; i += 1) {
    const spark = document.createElement("span");
    spark.setAttribute("aria-hidden", "true");
    spark.style.cssText = `position:fixed;z-index:80;pointer-events:none;width:4px;height:4px;border-radius:999px;background:#f59e0b;left:${
      box.left + Math.random() * box.width
    }px;top:${box.top + box.height / 2}px`;
    document.body.appendChild(spark);
    const angle = Math.random() * Math.PI * 2;
    const distance = 18 + Math.random() * 34 * power;
    const animation = spark.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        { transform: `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) scale(0)`, opacity: 0 },
      ],
      { duration: 380 + Math.random() * 220, easing: CURVE, fill: "forwards" }
    );
    animation.onfinish = () => spark.remove();
    animation.oncancel = () => spark.remove();
  }
}

const silent = { select: (note: number) => void note };

export function useFx({ sparks = true }: VoltFxProps) {
  return useMemo(() => {
    const emit = (el: HTMLElement | null, options?: SparkOptions) => {
      if (sparks) throwSparks(el, options);
    };
    return { sfx: silent, zap: emit, trail: emit };
  }, [sparks]);
}

export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (value: T) => void) {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const set = useCallback(
    (next: T) => {
      if (!controlled) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange]
  );
  return [controlled ? value : internal, set] as const;
}

interface WellProps extends React.HTMLAttributes<HTMLDivElement> {
  radius?: number;
}

export const Well = React.forwardRef<HTMLDivElement, WellProps>(({ radius = 14, className, style, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("border border-border bg-muted/60 shadow-inner", className)}
    style={{ borderRadius: radius, ...style }}
    {...props}
  />
));
Well.displayName = "Well";

interface TileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  /** Note played by the official version. */
  pitch?: number;
}

export const Tile = React.forwardRef<HTMLButtonElement, TileProps>(({ active, pitch, className, ...props }, ref) => {
  void pitch;
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-popover disabled:cursor-not-allowed disabled:opacity-60",
        active && "bg-popover shadow-sm",
        className
      )}
      {...props}
    />
  );
});
Tile.displayName = "Tile";
