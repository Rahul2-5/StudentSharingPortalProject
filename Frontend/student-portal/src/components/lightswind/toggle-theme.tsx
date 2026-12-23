// Lightswind UI "Toggle Theme": the new theme spreads over the page in a circle from the button.
// Changed for the portal: the theme itself stays in ThemeContext, only the circle is kept from the
// original's thirteen effects, and browsers without view transitions simply switch.
import React, { useRef } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/components/lib/utils";
import { iconButton } from "@/components/ui/buttons";
import { Tooltip } from "./tooltip";

type WithTransition = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

export interface ToggleThemeProps {
  dark: boolean;
  onToggle: () => void;
  className?: string;
}

/** Switches the theme in a circle that spreads from the middle of an element. */
export const spreadTheme = (from: Element | null, onToggle: () => void) => {
  const page = document as WithTransition;
  const box = from?.getBoundingClientRect();
  if (!page.startViewTransition || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    onToggle();
    return;
  }
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  // Keeps the panel and the sheets in the page, so the circle passes over them too.
  document.documentElement.classList.add("theme-change");
  const reveal = page.startViewTransition(() => flushSync(onToggle));
  reveal.finished.finally(() => document.documentElement.classList.remove("theme-change"));
  reveal.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    })
    // A second click skips the first reveal. The theme has already changed by then.
    .catch(() => undefined);
};

export const ToggleTheme = ({ dark, onToggle, className }: ToggleThemeProps) => {
  const button = useRef<HTMLButtonElement>(null);
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <Tooltip content={label}>
      <button
        ref={button}
        type="button"
        onClick={() => spreadTheme(button.current, onToggle)}
        aria-label={label}
        className={cn(iconButton, className)}
      >
        {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      </button>
    </Tooltip>
  );
};

export default ToggleTheme;
