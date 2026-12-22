// Lightswind UI "Shimmer Accordion". The shimmer that runs through a question and through its
// answer as it opens is the original's, in the portal's colours. Afterwards the text is plain
// coloured text again, so it stays readable with high-contrast settings and can be selected.
import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/components/lib/utils";

export interface ShimmerAccordionItem {
  question: string;
  answer: string;
}

export interface ShimmerAccordionProps {
  items: ShimmerAccordionItem[];
  /** Which one is open at first. */
  defaultOpen?: number | null;
  className?: string;
}

const EASE: [number, number, number, number] = [0.215, 0.61, 0.355, 1];

export const ShimmerAccordion = ({ items, defaultOpen = null, className }: ShimmerAccordionProps) => {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <ul className={cn("divide-y divide-[var(--line)]", className)}>
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <li key={item.question}>
            <h3>
              <button
                type="button"
                id={`${uid}-q${index}`}
                aria-expanded={isOpen}
                aria-controls={isOpen ? `${uid}-a${index}` : undefined}
                onClick={() => setOpen(isOpen ? null : index)}
                className="shimmer-on-hover flex w-full items-center gap-4 rounded-lg py-5 text-left font-sans text-lg font-semibold leading-snug text-slate-900 dark:text-white"
              >
                <span className="shimmer-text flex-1">{item.question}</span>
                <Plus
                  size={20}
                  aria-hidden="true"
                  className={cn("shrink-0 text-brand-600 transition-transform duration-200 ease-out motion-reduce:transition-none dark:text-brand-300", isOpen && "rotate-45")}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${uid}-a${index}`}
                  role="region"
                  aria-labelledby={`${uid}-q${index}`}
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.26, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="shimmer-text shimmer-now max-w-[65ch] pb-6 pr-9 text-base leading-relaxed text-slate-700 dark:text-slate-300">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
};

export default ShimmerAccordion;
