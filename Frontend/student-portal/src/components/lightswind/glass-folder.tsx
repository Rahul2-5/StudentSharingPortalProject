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
  /** "lg" stands alone and fills its container. "md" is for a row of folders. */
  size?: "md" | "lg";
  /** Anything else to stand between the back and the front. The caller positions it. */
  inside?: React.ReactNode;
  className?: string;
}

const SIZES = {
  md: { folder: "h-28 w-40", back: "rounded-2xl", backTab: "h-3 w-16 rounded-t-xl", front: "h-[88px]", frontPanel: "rounded-2xl p-3", frontTab: "h-3 w-[58%] rounded-t-xl", blur: "backdrop-blur-[5px]", glass: "bg-white/20" },
  lg: { folder: "h-56 w-full", back: "rounded-3xl", backTab: "h-6 w-[38%] rounded-t-2xl", front: "h-44", frontPanel: "rounded-3xl p-6", frontTab: "h-6 w-[56%] rounded-t-2xl", blur: "backdrop-blur-[7px]", glass: "bg-brand-600/80" },
};

const OPEN = "duration-300 ease-out transition-transform motion-reduce:transition-none";

const SHEET_POSITIONS = [
  "left-[36%] -top-2 motion-safe:group-hover/folder:-translate-y-5 motion-safe:group-focus-visible/folder:-translate-y-5",
  "left-[63%] -top-1.5 rotate-3 motion-safe:group-hover/folder:-translate-y-4 motion-safe:group-hover/folder:rotate-6 motion-safe:group-focus-visible/folder:-translate-y-4",
  "left-[8%] top-0 -rotate-3 motion-safe:group-hover/folder:-translate-y-4 motion-safe:group-hover/folder:-rotate-6 motion-safe:group-focus-visible/folder:-translate-y-4",
];

/** Put it inside a link or button that has the class "group/folder". */
export function GlassFolder({ children, sheets = [], highlighted = false, size = "md", inside, className }: GlassFolderProps) {
  const look = SIZES[size];
  const front = highlighted ? "bg-white/90" : look.glass;

  return (
    <span className={cn("relative block [perspective:900px]", look.folder, className)}>
      {/* Back panel with its tab on the left */}
      <span className={cn("absolute inset-0 bg-white/15", look.back, "rounded-tl-none")} />
      <span className={cn("absolute bottom-full left-0 bg-white/15", look.backTab)} />

      {/* Cut off at the folder's foot, so things can rise out of it. */}
      {inside && <span className="absolute inset-0 z-[5] [clip-path:inset(-100vh_-100vw_0)]">{inside}</span>}

      {sheets.slice(0, 3).map((sheet, index) => (
        <span key={index} className={cn("absolute", OPEN, SHEET_POSITIONS[index])} style={{ zIndex: 3 - index }} aria-hidden="true">
          {sheet}
        </span>
      ))}

      {/* Front panel with its tab on the right */}
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 z-10 block origin-bottom",
          look.front,
          OPEN,
          "motion-safe:group-hover/folder:[transform:rotateX(-32deg)] motion-safe:group-focus-visible/folder:[transform:rotateX(-32deg)]"
        )}
      >
        <span className={cn("absolute bottom-full right-0", look.frontTab, look.blur, front)} />
        <span
          className={cn(
            "absolute inset-0 flex flex-col justify-end text-left",
            look.frontPanel,
            "rounded-tr-none",
            look.blur,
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
