// Lightswind UI "Dock". The swell that follows the pointer along the row is the original's. Changed
// for the portal: it lifts what stands in the row instead of enlarging icons, and each child finds
// its own lift in --dock-lift. The tiles, the labels and the hop are left out. It is only for a
// mouse, and it holds still for prefers-reduced-motion.
import React, { useCallback, useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export interface DockProps extends React.HTMLAttributes<HTMLUListElement> {
  /** How far, in px, the swell reaches either side of the pointer. */
  reach?: number;
  /** Lift, in px, of the item right under the pointer. */
  lift?: number;
}

/* Smooth bell weight in [0,1] for a distance d inside reach r: (1+cos(pi*d/r))/2. */
const bell = (d: number, r: number) => (d >= r ? 0 : 0.5 + 0.5 * Math.cos((Math.PI * d) / r));

export function Dock({ reach = 150, lift = 24, children, ...props }: DockProps) {
  const row = useRef<HTMLUListElement>(null);
  const still = useReducedMotion();
  const pointer = useRef<number | null>(null);
  const lifts = useRef<number[]>([]);
  const raf = useRef(0);
  const last = useRef(0);

  // Measure before writing. The items themselves stay put, only what is in them moves.
  const step = useCallback((now: number) => {
    const items = Array.from(row.current?.children ?? []) as HTMLElement[];
    const x = pointer.current;
    const dt = last.current ? Math.min(50, now - last.current) : 16;
    const ease = 1 - Math.exp(-dt / (x === null ? 90 : 60));
    const targets = items.map((item) => {
      if (x === null) return 0;
      const { left, width } = item.getBoundingClientRect();
      return lift * bell(Math.abs(x - left - width / 2), reach);
    });
    let moving = false;
    items.forEach((item, i) => {
      const from = lifts.current[i] ?? 0;
      const close = Math.abs(targets[i] - from) < 0.1;
      if (!close) moving = true;
      lifts.current[i] = close ? targets[i] : from + (targets[i] - from) * ease;
      item.style.setProperty("--dock-lift", `${(-lifts.current[i]).toFixed(2)}px`);
    });
    last.current = moving ? now : 0;
    raf.current = moving ? requestAnimationFrame(step) : 0;
  }, [lift, reach]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const follow = (x: number | null) => {
    pointer.current = x;
    if (!raf.current && !still) raf.current = requestAnimationFrame(step);
  };

  return (
    <ul
      ref={row}
      onPointerMove={(event) => event.pointerType !== "touch" && follow(event.clientX)}
      onPointerLeave={() => follow(null)}
      onPointerCancel={() => follow(null)}
      {...props}
    >
      {children}
    </ul>
  );
}

export default Dock;
