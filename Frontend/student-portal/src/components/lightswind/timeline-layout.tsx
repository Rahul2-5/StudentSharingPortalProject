// Lightswind UI "Timeline Layout". The titles that stay beside their card and the line that fills
// while you scroll are the original's. It is an ordered list here, the dots carry the step number,
// and the line is scaled instead of resized, so nothing has to be measured.
import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { cn } from "@/components/lib/utils";

export interface TimelineEntry {
  title: string;
  content: React.ReactNode;
}

export interface TimelineLayoutProps {
  data: TimelineEntry[];
  className?: string;
}

export const TimelineLayout = ({ data, className }: TimelineLayoutProps) => {
  const track = useRef<HTMLOListElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 45%", "end 65%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  return (
    <div className={cn("relative", className)}>
      <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-0 w-0.5 overflow-hidden rounded-full bg-brand-200 dark:bg-brand-900">
        <motion.span style={{ scaleY: still ? 1 : progress }} className="block h-full w-full origin-top bg-brand-600 dark:bg-brand-400" />
      </span>
      <ol ref={track} className="space-y-12 md:space-y-20">
        {data.map((entry, index) => (
          <li key={entry.title} className="md:grid md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-10">
            <h3 className="z-10 flex items-center gap-5 self-start text-2xl font-semibold tracking-tight text-slate-900 dark:text-white md:sticky md:top-32 lg:text-3xl">
              <span aria-hidden="true" className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-base text-white ring-8 ring-[var(--page)]">
                {index + 1}
              </span>
              <span className="text-balance">{entry.title}</span>
            </h3>
            <div className="mt-5 pl-[60px] md:mt-0 md:pl-0">{entry.content}</div>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default TimelineLayout;
