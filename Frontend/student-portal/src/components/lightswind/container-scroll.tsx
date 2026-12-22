// Lightswind UI "Container Scroll". The device that shrinks into place while the page is held still,
// and its browser and phone frames, are the original's. The heading is readable from the start
// instead of fading in, sizes come from CSS instead of measuring the window, and with `still`
// nothing moves and no extra scrolling is needed.
import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { cn } from "@/components/lib/utils";

export interface ContainerScrollProps {
  /** What is on the screen. It has to fill a flex column. */
  children: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small print under the device. */
  caption?: React.ReactNode;
  frame?: "browser" | "phone";
  /** Text in the bar of the browser frame. */
  label?: string;
  still?: boolean;
  className?: string;
}

const Dots = () => (
  <span className="flex gap-1.5">
    {[0, 1, 2].map((dot) => <span key={dot} className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />)}
  </span>
);

export const ContainerScroll = ({ children, title, description, caption, frame = "browser", label, still = false, className }: ContainerScrollProps) => {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 220, damping: 32, mass: 0.4 });
  const scale = useTransform(progress, [0, 0.85], [1.32, 1]);
  // The oversized device covers the small print, so that waits until there is room.
  const captionOpacity = useTransform(progress, [0.7, 0.9], [0, 1]);

  return (
    <div ref={track} className={cn("relative", className)}>
      <div className={cn("flex flex-col items-center overflow-x-clip px-4", still ? "py-16" : "sticky top-0 pb-6 pt-28")}>
        <h2 className="max-w-3xl text-balance text-center text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 max-w-xl text-balance text-center text-base text-slate-600 dark:text-slate-400">{description}</p>}

        <motion.div
          style={still ? undefined : { scale }}
          className={cn(
            "mt-8 flex origin-top flex-col overflow-hidden bg-[var(--surface)] shadow-2xl shadow-brand-950/25 dark:shadow-black/60",
            frame === "browser"
              ? "aspect-[1440/936] w-[min(100%,1040px,calc((100svh-19rem)*1.54))] rounded-2xl border border-[var(--line)]"
              : "aspect-[390/844] w-[min(62vw,calc((100svh-20rem)*0.462))] min-w-[180px] rounded-[2rem] border-[7px] border-slate-900 dark:border-slate-700"
          )}
        >
          {frame === "browser" && (
            <div aria-hidden="true" className="flex h-[3.85%] min-h-[18px] shrink-0 items-center gap-4 border-b border-[var(--line)] bg-[var(--surface-muted)] px-3">
              <Dots />
              <span className="truncate text-xs text-slate-600 dark:text-slate-400">{label}</span>
            </div>
          )}
          {children}
        </motion.div>
        {caption && <motion.p style={still ? undefined : { opacity: captionOpacity }} className="mt-4 text-sm text-slate-600 dark:text-slate-400">{caption}</motion.p>}
      </div>
      {!still && <div aria-hidden="true" className="h-[65svh]" />}
    </div>
  );
};

export default ContainerScroll;
