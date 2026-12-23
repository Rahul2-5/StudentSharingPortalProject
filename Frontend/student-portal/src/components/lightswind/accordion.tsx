// Lightswind UI "Shimmer Accordion". The answer that unfolds under its question and the plus that
// turns into a cross are the original's. The shimmer is left out, so the text is always readable.
import React, { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { EASE } from "@/utils/motion";

export interface AccordionItem {
  question: string;
  answer: string;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Which one is open at first. */
  defaultOpen?: number | null;
  className?: string;
}

export const Accordion = ({ items, defaultOpen = null, className }: AccordionProps) => {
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
                className="flex w-full items-center gap-4 rounded-lg py-5 text-left font-sans text-lg font-semibold leading-snug text-slate-900 transition-colors hover:text-brand-700 dark:text-white dark:hover:text-brand-300"
              >
                <span className="flex-1">{item.question}</span>
                <Plus
                  size={18}
                  aria-hidden="true"
                  className={cn("shrink-0 text-brand-600 transition-transform duration-200 motion-reduce:transition-none dark:text-brand-300", isOpen && "rotate-45")}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${uid}-a${index}`}
                  role="region"
                  aria-labelledby={`${uid}-q${index}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[65ch] pb-6 pr-9 text-base leading-relaxed text-slate-700 dark:text-slate-300">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
};

export default Accordion;
