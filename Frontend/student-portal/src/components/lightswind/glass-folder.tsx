// Lightswind UI "Glass Folder". The layered glass and the opening lid are the original's; it is
// resized for a row of folders, holds real sheets instead of blank layers, opens on keyboard
// focus as well as hover, and stays shut for prefers-reduced-motion. Needs a dark backdrop.
import React from "react";
import { cn } from "@/components/lib/utils";

export interface GlassFolderProps {
  /** Shown on the front of the folder. */
  children: React.ReactNode;
  /** Up to three sheets, front one first. */
  sheets?: React.ReactNode[];
  /** A solid front, to pick one folder out from the rest. */
  highlighted?: boolean;
  className?: string;
}

const OPEN = "duration-300 ease-out transition-transform motion-reduce:transition-none";

const SHEET_POSITIONS = [
  "left-[36%] -top-2 motion-safe:group-hover/folder:-translate-y-5 motion-safe:group-focus-visible/folder:-translate-y-5",
  "left-[63%] -top-1.5 rotate-3 motion-safe:group-hover/folder:-translate-y-4 motion-safe:group-hover/folder:rotate-6 motion-safe:group-focus-visible/folder:-translate-y-4",
  "left-[8%] top-0 -rotate-3 motion-safe:group-hover/folder:-translate-y-4 motion-safe:group-hover/folder:-rotate-6 motion-safe:group-focus-visible/folder:-translate-y-4",
];

/** Put it inside a link or button that has the class "group/folder". */
export function GlassFolder({ children, sheets = [], highlighted = false, className }: GlassFolderProps) {
  const front = highlighted ? "bg-white/90" : "bg-white/20";

  return (
    <span className={cn("relative block h-28 w-40 [perspective:900px]", className)}>
      {/* Back panel with its tab on the left */}
      <span className="absolute inset-0 rounded-2xl rounded-tl-none bg-white/15" />
      <span className="absolute bottom-full left-0 h-3 w-16 rounded-t-xl bg-white/15" />

      {sheets.slice(0, 3).map((sheet, index) => (
        <span key={index} className={cn("absolute", OPEN, SHEET_POSITIONS[index])} style={{ zIndex: 3 - index }} aria-hidden="true">
          {sheet}
        </span>
      ))}

      {/* Front panel with its tab on the right */}
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 z-10 block h-[88px] origin-bottom",
          OPEN,
          "motion-safe:group-hover/folder:[transform:rotateX(-32deg)] motion-safe:group-focus-visible/folder:[transform:rotateX(-32deg)]"
        )}
      >
        <span className={cn("absolute bottom-full right-0 h-3 w-[58%] rounded-t-xl backdrop-blur-[5px]", front)} />
        <span
          className={cn(
            "absolute inset-0 flex flex-col justify-end rounded-2xl rounded-tr-none p-3 text-left backdrop-blur-[5px]",
            front,
            highlighted ? "text-brand-950" : "text-white"
          )}
        >
          {children}
        </span>
      </span>
    </span>
  );
}

export default GlassFolder;
