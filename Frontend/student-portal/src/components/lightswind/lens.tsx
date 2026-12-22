// Lightswind UI "Lens": a loupe that follows the pointer and enlarges what is under it. Changed for
// the portal: it takes one image, the enlarged copy has no name of its own for screen readers, and
// it is for a mouse only, because touch screens can already pinch.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/components/lib/utils";

export interface LensProps {
  src: string;
  alt: string;
  onError?: () => void;
  zoom?: number;
  /** Diameter of the loupe in pixels. */
  size?: number;
  /** Classes for the image. */
  className?: string;
}

const FOLLOW = 0.32;

export const Lens = ({ src, alt, onError, zoom = 2.2, size = 190, className }: LensProps) => {
  const frame = useRef<HTMLSpanElement>(null);
  const copy = useRef<HTMLSpanElement>(null);
  const scaled = useRef<HTMLImageElement>(null);
  const rim = useRef<HTMLSpanElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const [shown, setShown] = useState(false);
  // The copy is added on first use and kept, so it can fade out with the rim.
  const [armed, setArmed] = useState(false);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  /** Clip the copy to the loupe and scale it about the loupe's middle, so that point stays put. */
  const paint = () => {
    const { x, y } = pos.current;
    if (copy.current) copy.current.style.clipPath = `circle(${size / 2}px at ${x}px ${y}px)`;
    if (scaled.current) scaled.current.style.transform = `translate(${x * (1 - zoom)}px, ${y * (1 - zoom)}px) scale(${zoom})`;
    if (rim.current) rim.current.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px)`;
  };

  // The copy and the rim have only just been added when the pointer arrives.
  useLayoutEffect(paint);

  const tick = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = pos.current;
    const t = target.current;
    p.x += (t.x - p.x) * (still ? 1 : FOLLOW);
    p.y += (t.y - p.y) * (still ? 1 : FOLLOW);
    paint();
    raf.current = Math.abs(t.x - p.x) > 0.2 || Math.abs(t.y - p.y) > 0.2 ? requestAnimationFrame(tick) : 0;
  };

  const handleMove = (event: React.PointerEvent) => {
    const box = frame.current?.getBoundingClientRect();
    if (event.pointerType !== "mouse" || !box) return;
    target.current = { x: event.clientX - box.left, y: event.clientY - box.top };
    if (!shown) {
      pos.current = { ...target.current };
      setArmed(true);
      setShown(true);
    }
    if (!raf.current) raf.current = requestAnimationFrame(tick);
  };

  const fade = cn("transition-opacity duration-150 motion-reduce:transition-none", shown ? "opacity-100" : "opacity-0");

  return (
    <span
      ref={frame}
      onPointerMove={handleMove}
      onPointerLeave={() => setShown(false)}
      className={cn("relative block w-fit max-w-full overflow-hidden rounded-lg", shown && "cursor-none")}
    >
      <img src={src} alt={alt} onError={onError} className={className} />
      {armed && (
        <>
          <span ref={copy} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-white dark:bg-slate-900", fade)}>
            <img ref={scaled} src={src} alt="" className="h-full w-full max-w-none origin-top-left will-change-transform" />
          </span>
          <span
            ref={rim}
            aria-hidden="true"
            className={cn("pointer-events-none absolute left-0 top-0 rounded-full shadow-[0_18px_44px_-12px_rgb(15_23_42/55%),inset_0_0_0_4px_#fff,inset_0_0_0_5px_rgb(15_23_42/12%)] ring-1 ring-slate-900/15", fade)}
            style={{ width: size, height: size }}
          />
        </>
      )}
    </span>
  );
};

export default Lens;
