// Lightswind UI "Interactive Grid Background": squares fill in behind the pointer and fade again. The
// trail is the original's. Changed for the portal: it draws only the squares, because the panel under it
// has the lines already; it draws nothing while the pointer rests; there is no glow; and it is only for
// a mouse and not for prefers-reduced-motion. It listens on its parent, which has to be positioned.
import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/components/lib/utils";

export interface InteractiveGridBackgroundProps {
  /** From one line to the next, in px. The lines are 1px wide and start in the top left corner. */
  gridSize?: number;
  /** "r g b" of a square. */
  effectColor?: string;
  /** How strong a square is when the pointer enters it, 0 to 1. */
  strength?: number;
  /** Milliseconds until a square is empty again. */
  fade?: number;
  className?: string;
}

export function InteractiveGridBackground({ gridSize = 24, effectColor = "165 180 252", strength = 0.4, fade = 1100, className }: InteractiveGridBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (still || !canvas || !panel || !ctx) return undefined;

    // The squares that are still fading, with the time the pointer entered them.
    const trail = new Map<string, { x: number; y: number; since: number }>();
    let last = "";
    let raf = 0;

    const draw = (now: number) => {
      trail.forEach(({ x, y, since }, key) => {
        const left = 1 - (now - since) / fade;
        ctx.clearRect(x * gridSize, y * gridSize, gridSize, gridSize);
        if (left <= 0) {
          trail.delete(key);
          return;
        }
        ctx.fillStyle = `rgb(${effectColor} / ${(strength * left * left).toFixed(3)})`;
        ctx.fillRect(x * gridSize + 1, y * gridSize + 1, gridSize - 1, gridSize - 1);
      });
      raf = trail.size > 0 ? requestAnimationFrame(draw) : 0;
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = panel.getBoundingClientRect();
      const x = Math.floor((event.clientX - box.left) / gridSize);
      const y = Math.floor((event.clientY - box.top) / gridSize);
      const key = `${x},${y}`;
      if (key === last) return;
      last = key;
      trail.set(key, { x, y, since: performance.now() });
      if (!raf) raf = requestAnimationFrame(draw);
    };

    // Setting the size also wipes the canvas.
    const fit = new ResizeObserver(() => {
      canvas.width = panel.clientWidth;
      canvas.height = panel.clientHeight;
    });
    fit.observe(panel);
    panel.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      fit.disconnect();
      panel.removeEventListener("pointermove", onMove);
    };
  }, [gridSize, effectColor, strength, fade, still]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none absolute left-0 top-0 [image-rendering:pixelated]", className)} />;
}

export default InteractiveGridBackground;
