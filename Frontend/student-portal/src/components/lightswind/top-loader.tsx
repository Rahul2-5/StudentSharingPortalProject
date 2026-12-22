// Lightswind UI "Top Loader": a thin bar along the top of the window that creeps forward while
// something loads and runs to the end when it is ready. Changed for the portal: the browser moves
// it instead of a timer, and a page that opens quickly never shows it.
import React, { useEffect, useState } from "react";

const PATIENCE = 140;
const FINISH = 320;

type Phase = "idle" | "loading" | "done";

export const TopLoader = ({ loading, label = "Loading page" }: { loading: boolean; label?: string }) => {
  const [phase, setPhase] = useState<Phase>("idle");

  useEffect(() => {
    if (loading) {
      const timer = window.setTimeout(() => setPhase("loading"), PATIENCE);
      return () => window.clearTimeout(timer);
    }
    const done = window.setTimeout(() => setPhase((was) => (was === "loading" ? "done" : was)), 0);
    const gone = window.setTimeout(() => setPhase("idle"), FINISH);
    return () => {
      window.clearTimeout(done);
      window.clearTimeout(gone);
    };
  }, [loading]);

  if (phase === "idle") return null;
  return (
    <div role="progressbar" aria-label={label} className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px] overflow-hidden">
      <span className={`block h-full origin-left bg-gradient-to-r from-brand-500 to-ai-500 dark:from-brand-400 dark:to-ai-400 ${phase === "done" ? "top-loader-done" : "top-loader"}`} />
    </div>
  );
};

export default TopLoader;
