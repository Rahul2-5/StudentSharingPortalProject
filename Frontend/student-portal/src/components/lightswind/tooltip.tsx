// Lightswind UI "Tooltip": a small label that grows out of the control it names. It keeps the
// original's behaviour: not on touch, on keyboard focus only, closed by a press, scrolling or Escape.
// Changed for the portal: it always sits on its child without a wrapper; it is hidden from screen
// readers, because the control has its own label; it flips when there is no room; and the next one
// opens at once while someone moves along a row of buttons.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/components/lib/utils";
import { EASE } from "@/utils/motion";

type Side = "top" | "bottom" | "right";

export interface TooltipProps {
  content: React.ReactNode;
  side?: Side;
  disabled?: boolean;
  /** One element that takes a ref and pointer and focus handlers. */
  children: React.ReactElement<Record<string, unknown>>;
}

const DELAY = 350;
// How long after one closes the next still opens without the delay.
const WARM = 300;
const GAP = 8;
const EDGE = 8;

let lastClosed = 0;

const Bubble = motion.span;

const AWAY: Record<Side, { x: number; y: number }> = {
  top: { x: 0, y: 5 },
  bottom: { x: 0, y: -5 },
  right: { x: -5, y: 0 },
};

const assign = (ref: unknown, node: HTMLElement | null) => {
  if (typeof ref === "function") ref(node);
  else if (ref && typeof ref === "object") (ref as React.MutableRefObject<HTMLElement | null>).current = node;
};

const Label = ({ trigger, side, children }: { trigger: HTMLElement; side: Side; children: React.ReactNode }) => {
  const box = useRef<HTMLSpanElement>(null);
  const [place, setPlace] = useState<{ left: number; top: number; side: Side; arrow: number } | null>(null);

  // Measured before the first paint, so it never flies in from the corner.
  useLayoutEffect(() => {
    const target = trigger.getBoundingClientRect();
    const width = box.current?.offsetWidth || 0;
    const height = box.current?.offsetHeight || 0;
    if (side === "right") {
      setPlace({ left: target.right + GAP + 2, top: target.top + target.height / 2 - height / 2, side, arrow: 0 });
      return;
    }
    const above = target.top - height - GAP;
    const below = target.bottom + GAP;
    const actual = side === "top" ? (above < EDGE ? "bottom" : "top") : below + height > window.innerHeight - EDGE ? "top" : "bottom";
    const middle = target.left + target.width / 2;
    const left = Math.max(EDGE, Math.min(middle - width / 2, window.innerWidth - width - EDGE));
    setPlace({ left, top: actual === "top" ? above : below, side: actual, arrow: middle - left });
  }, [trigger, side, children]);

  const at = place?.side || side;
  return (
    <span aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ transform: `translate(${place?.left || 0}px, ${place?.top || 0}px)`, visibility: place ? "visible" : "hidden" }}>
      <Bubble
        ref={box}
        initial={{ opacity: 0, scale: 0.92, ...AWAY[at] }}
        animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, transition: { duration: 0.1 } }}
        transition={{ duration: 0.16, ease: EASE }}
        className="relative block w-max max-w-[18rem] rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
      >
        <span
          className={cn("absolute h-2 w-2 rotate-45 bg-inherit", at === "right" ? "-left-1 top-1/2 -mt-1" : at === "top" ? "-bottom-1 -ml-1" : "-top-1 -ml-1")}
          style={at === "right" ? undefined : { left: place?.arrow }}
        />
        {children}
      </Bubble>
    </span>
  );
};

export const Tooltip = ({ content, side = "bottom", disabled = false, children }: TooltipProps) => {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const shown = open && !disabled;

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setOpen((was) => {
      if (was) lastClosed = Date.now();
      return false;
    });
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!shown) return undefined;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("blur", close);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("blur", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [shown, close]);

  const own = children.props;
  const childRef = own.ref;
  const attach = useCallback(
    (node: HTMLElement | null) => {
      setTrigger(node);
      assign(childRef, node);
    },
    [childRef]
  );
  // The child keeps its own handlers.
  const chain = <E,>(name: string, mine: (event: E) => void) => (event: E) => {
    const theirs = own[name];
    if (typeof theirs === "function") theirs(event);
    mine(event);
  };

  return (
    <>
      {React.cloneElement(children, {
        ref: attach,
        onPointerEnter: chain("onPointerEnter", (event: React.PointerEvent) => {
          if (event.pointerType === "touch") return;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setOpen(true), Date.now() - lastClosed < WARM ? 0 : DELAY);
        }),
        onPointerLeave: chain("onPointerLeave", close),
        onPointerDown: chain("onPointerDown", close),
        onFocus: chain("onFocus", (event: React.FocusEvent<HTMLElement>) => {
          if (event.target.matches(":focus-visible")) setOpen(true);
        }),
        onBlur: chain("onBlur", close),
      })}
      {trigger && createPortal(<AnimatePresence>{shown && <Label key="label" trigger={trigger} side={side}>{content}</Label>}</AnimatePresence>, document.body)}
    </>
  );
};

export default Tooltip;
