// Lightswind UI "Bento Grid". The tiles with artwork on top and the one light that follows the
// pointer and catches every nearby edge are the original's. The columns are plain CSS here, and
// the tiles that open into a panel are left out, because there is nothing more to say in one.
import React, { useEffect, useRef } from "react";
import { cn } from "@/components/lib/utils";

export interface BentoItem {
  id: string;
  title: string;
  description: string;
  /** Artwork above the text. */
  visual: React.ReactNode;
  /** Sizes and colours of this tile, such as "sm:col-span-2". */
  className?: string;
}

export interface BentoGridProps {
  items: BentoItem[];
  className?: string;
}

const LIGHT: React.CSSProperties = {
  padding: 2,
  background: "radial-gradient(300px circle at var(--x, -999px) var(--y, -999px), #818cf8, transparent 70%)",
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor",
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};

export const BentoGrid = ({ items, className }: BentoGridProps) => {
  const grid = useRef<HTMLUListElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // One pointer position lights every tile: each gets it in its own coordinates.
  const light = (event: React.PointerEvent) => {
    if (event.pointerType === "touch") return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      grid.current?.querySelectorAll<HTMLElement>(":scope > li").forEach((tile) => {
        const box = tile.getBoundingClientRect();
        tile.style.setProperty("--x", `${clientX - box.left}px`);
        tile.style.setProperty("--y", `${clientY - box.top}px`);
      });
    });
  };

  return (
    <ul ref={grid} onPointerMove={light} className={cn("group/bento grid auto-rows-[minmax(248px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {items.map((item) => (
        <li
          key={item.id}
          className={cn("relative flex flex-col overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] text-slate-600 dark:text-slate-400", item.className)}
        >
          <span aria-hidden="true" className="pointer-events-none absolute -inset-px z-20 rounded-3xl opacity-0 transition-opacity duration-300 group-hover/bento:opacity-100" style={LIGHT} />
          <div aria-hidden="true" className="relative min-h-[128px] flex-1 overflow-hidden">{item.visual}</div>
          <div className="relative p-6 pt-4">
            <h3 className="text-lg font-semibold text-[color:var(--tile-title,var(--ink))]">{item.title}</h3>
            <p className="mt-1 text-base leading-snug">{item.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default BentoGrid;
