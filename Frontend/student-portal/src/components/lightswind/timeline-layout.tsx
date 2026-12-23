// Lightswind UI "Timeline Layout". The line that fills while you scroll is the original's. Here it is
// an ordered list with numbered dots, and one picture follows the steps: beside them on a wide screen,
// where it stays in view, and once under each step everywhere else.
import React, { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, type UseScrollOptions } from "framer-motion";
import { cn } from "@/components/lib/utils";
import useMedia from "@/hooks/useMedia";

export interface TimelineEntry {
  title: string;
  text: string;
  /** A short note beside the title, such as "Coming soon". */
  badge?: string;
}

export interface TimelineLayoutProps {
  data: TimelineEntry[];
  /** Draws the picture for a step, counted from 1. Step 0 is before the first one. It is hidden from screen readers. */
  renderStage: (step: number) => React.ReactNode;
  className?: string;
}

// A step begins when its top passes this height of the screen. The line in the margin ends there too.
const TURN = 0.62;
const OFFSET = [`start ${TURN * 100}%`, `end ${TURN * 100}%`] as UseScrollOptions["offset"];

/** The part of the line between a step's dot and the next one. */
const Line = ({ step, done }: { step: React.RefObject<HTMLLIElement | null>; done: boolean }) => {
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: step, offset: OFFSET });
  return (
    <span aria-hidden="true" className="absolute bottom-0 left-[19px] top-10 w-0.5 bg-slate-200 dark:bg-slate-800">
      <motion.span style={{ scaleY: still ? Number(done) : scrollYProgress }} className="block h-full w-full origin-top bg-brand-600 dark:bg-brand-400" />
    </span>
  );
};

/** A step's own picture. It shows how things stood before, and moves on once it is in view. */
const OwnStage = ({ step, renderStage }: { step: number; renderStage: TimelineLayoutProps["renderStage"] }) => {
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.55 });
  const still = useReducedMotion();
  return <div ref={box} aria-hidden="true" className="relative mt-5 h-72 sm:mt-0 sm:h-80">{renderStage(seen || still ? step : step - 1)}</div>;
};

const Step = ({ entry, index, last, step, wide, renderStage }: { entry: TimelineEntry; index: number; last: boolean; step: number; wide: boolean; renderStage: TimelineLayoutProps["renderStage"] }) => {
  const item = useRef<HTMLLIElement>(null);
  const reached = step > index;
  // Beside the shared picture, the step it shows stands out.
  const current = !wide || step === index + 1 || (step === 0 && index === 0);
  return (
    <li ref={item} className={cn("relative", last ? wide && "min-h-64" : wide ? "min-h-80 pb-16" : "pb-12 sm:pb-16", !wide && "sm:grid sm:grid-cols-2 sm:gap-8")}>
      {!last && <Line step={item} done={step > index + 1} />}
      <div className="flex gap-5">
        <span
          aria-hidden="true"
          className={cn(
            "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 font-display text-base font-semibold transition-colors duration-300",
            reached ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-[var(--page)] text-slate-600 dark:border-slate-700 dark:text-slate-400"
          )}
        >
          {index + 1}
        </span>
        <div className="min-w-0 pt-0.5">
          <h3 className={cn("text-balance text-2xl font-semibold tracking-tight transition-colors duration-300 lg:text-3xl", current ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400")}>{entry.title}</h3>
          {entry.badge && <p className="mt-3 inline-block rounded-lg bg-ai-100 px-2.5 py-1 text-sm font-semibold text-ai-800 dark:bg-ai-900 dark:text-ai-200">{entry.badge}</p>}
          <p className={cn("mt-3 max-w-md text-pretty text-lg leading-relaxed transition-colors duration-300", current ? "text-slate-700 dark:text-slate-300" : "text-slate-500 dark:text-slate-400")}>{entry.text}</p>
        </div>
      </div>
      {!wide && <OwnStage step={index + 1} renderStage={renderStage} />}
    </li>
  );
};

export const TimelineLayout = ({ data, renderStage, className }: TimelineLayoutProps) => {
  const list = useRef<HTMLOListElement>(null);
  const wide = useMedia("(min-width: 1024px) and (min-height: 640px)");
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: OFFSET });

  useMotionValueEvent(scrollYProgress, "change", () => {
    const turn = window.innerHeight * TURN;
    setStep([...(list.current?.children || [])].filter((item) => item.getBoundingClientRect().top < turn).length);
  });

  return (
    <div className={cn(wide && "grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 xl:gap-20", className)}>
      <ol ref={list}>
        {data.map((entry, index) => (
          <Step key={entry.title} entry={entry} index={index} last={index === data.length - 1} step={step} wide={wide} renderStage={renderStage} />
        ))}
      </ol>
      {wide && (
        <div aria-hidden="true">
          <div className="sticky top-28 aspect-[6/5] max-h-[min(540px,calc(100dvh-9rem))] w-full">{renderStage(step)}</div>
        </div>
      )}
    </div>
  );
};

export default TimelineLayout;
