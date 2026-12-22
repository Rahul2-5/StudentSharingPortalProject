// Letter-by-letter label change shared by Lightswind's Bookmark, Copy and Download buttons.
import React, { useMemo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function MorphText({ text }: { text: string }) {
  const reduce = useReducedMotion();
  const chars = useMemo(() => {
    const seen: Record<string, number> = {};
    return text.split("").map((c) => {
      seen[c] = (seen[c] || 0) + 1;
      return { c, k: `${c}-${seen[c]}` };
    });
  }, [text]);

  if (reduce) return <span className="whitespace-pre">{text}</span>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        layout="size"
        className="inline-flex whitespace-pre"
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {chars.map(({ c, k }) => (
            <motion.span
              key={k}
              layout="position"
              className="inline-block"
              initial={{ opacity: 0, y: "0.4em", filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: "-0.4em", filter: "blur(3px)" }}
              transition={{ type: "spring", stiffness: 420, damping: 30, mass: 0.6 }}
            >
              {c}
            </motion.span>
          ))}
        </AnimatePresence>
      </motion.span>
    </>
  );
}
