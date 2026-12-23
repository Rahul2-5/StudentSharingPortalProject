// Lightswind UI "Stacked Toasts": messages that lie in a neat pile, fan out and stop their timers
// under the pointer, and can be swiped away. Changed for the portal: it shows the messages of
// react-hot-toast, so every toast.success and toast.error keeps working; long messages wrap
// instead of being cut off; keyboard focus fans it out too, and goes back when a message is closed.
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { AlertCircle, Check, Info, Loader2, X } from "lucide-react";
import toast, { resolveValue, useToaster, type Toast } from "react-hot-toast";
import { cn } from "@/components/lib/utils";
import { GLIDE } from "@/utils/motion";

const DURATION = 4000;
const GAP = 10;
const PEEK = 10;
// How many lie in the pile. The rest wait underneath, unseen.
const VISIBLE = 3;

const TONES = {
  success: { icon: Check, chip: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300", bar: "bg-emerald-500" },
  error: { icon: AlertCircle, chip: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300", bar: "bg-rose-500" },
  loading: { icon: Loader2, chip: "bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200", bar: "" },
  info: { icon: Info, chip: "bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-200", bar: "bg-brand-500" },
};

const Item = motion.li;

interface ItemProps {
  item: Toast;
  index: number;
  expanded: boolean;
  /** Where it goes once the pile is fanned out. */
  offset: number;
  frontHeight: number;
  height: number;
  onHeight: (id: string, height: number) => void;
  onClose: (id: string) => void;
}

const ToastItem = ({ item, index, expanded, offset, frontHeight, height, onHeight, onClose }: ItemProps) => {
  const content = useRef<HTMLDivElement>(null);
  const tone = TONES[item.type as keyof typeof TONES] || TONES.info;
  const Icon = tone.icon;
  const behind = !expanded && index > 0;
  const hidden = !expanded && index >= VISIBLE;
  const timed = item.type !== "loading" && item.duration !== Infinity;

  useLayoutEffect(() => {
    const node = content.current;
    if (!node) return undefined;
    const measure = () => onHeight(item.id, node.offsetHeight + 2);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [item.id, onHeight]);

  const handleDragEnd = (_: unknown, { offset: moved, velocity }: PanInfo) => {
    if (Math.abs(moved.x) > 90 || Math.abs(velocity.x) > 600) onClose(item.id);
  };

  return (
    <Item
      initial={{ opacity: 0, y: -32, scale: 0.94 }}
      animate={{ opacity: hidden ? 0 : 1, y: expanded ? offset : index * PEEK, scale: expanded ? 1 : 1 - index * 0.05 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
      transition={GLIDE}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.6}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      // A card in the pile is as tall as the front one, so nothing sticks out around it.
      style={{ zIndex: 50 - index, height: behind ? frontHeight : height || undefined }}
      className={cn(
        "absolute inset-x-0 top-0 origin-bottom touch-pan-y overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_40px_-18px_rgb(15_23_42/45%)] dark:shadow-[0_18px_40px_-14px_rgb(0_0_0/80%)]",
        hidden ? "pointer-events-none" : "pointer-events-auto"
      )}
    >
      <div ref={content} className={cn("flex items-start gap-3 py-3 pl-3.5 pr-2 transition-opacity duration-150", behind && "opacity-0")}>
        <span className={cn("mt-px flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]", tone.chip)} aria-hidden="true">
          <Icon size={16} className={item.type === "loading" ? "animate-spin" : undefined} />
        </span>
        <div {...item.ariaProps} className="min-w-0 flex-1 self-center text-sm font-semibold leading-snug text-slate-900 [overflow-wrap:anywhere] dark:text-white">
          {resolveValue(item.message, item)}
        </div>
        <button
          type="button"
          onClick={() => onClose(item.id)}
          aria-label="Close message"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-[var(--surface-muted)] hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      {timed && !behind && (
        <span
          aria-hidden="true"
          className={cn("toast-timer absolute bottom-0 left-0 h-0.5 w-full origin-left", tone.bar)}
          style={{ animationDuration: `${item.duration ?? DURATION}ms`, animationPlayState: expanded ? "paused" : "running" }}
        />
      )}
    </Item>
  );
};

/** Put it on the page once, in place of react-hot-toast's own Toaster. */
export const StackedToasts = ({ className }: { className?: string }) => {
  const { toasts, handlers } = useToaster({ duration: DURATION });
  const { startPause, endPause } = handlers;
  const [over, setOver] = useState(false);
  const [focused, setFocused] = useState(false);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const cameFrom = useRef<HTMLElement | null>(null);
  const root = useRef<HTMLElement>(null);

  const shown = toasts.filter((item) => item.visible);
  const count = shown.length;
  const expanded = count > 0 && (over || focused);

  // Both handlers are new on every render. Calling them here uses the ones that know about the pause.
  useEffect(() => {
    if (expanded) startPause();
    else endPause();
  }, [expanded]);

  // The last message can go while the pointer is still there, and then no leave event comes.
  if (count === 0 && (over || focused)) {
    setOver(false);
    setFocused(false);
  }

  const onHeight = useCallback((id: string, height: number) => {
    setHeights((was) => (was[id] === height ? was : { ...was, [id]: height }));
  }, []);

  const close = (id: string) => {
    const inside = root.current?.contains(document.activeElement);
    toast.dismiss(id);
    if (inside && cameFrom.current?.isConnected) cameFrom.current.focus();
  };

  // Browsers send no blur event when the focused button leaves the page along with its message.
  const checkFocus = () => {
    if (!root.current?.contains(document.activeElement)) setFocused(false);
  };

  const heightOf = (item: Toast) => heights[item.id] || 56;
  let next = 0;
  const offsets = shown.map((item) => {
    const at = next;
    next += heightOf(item) + GAP;
    return at;
  });
  const front = shown[0] ? heightOf(shown[0]) : 0;

  return (
    // A named region, so screen readers can find the messages from anywhere on the page.
    <section
      ref={root}
      aria-label="Messages"
      onPointerEnter={(event) => event.pointerType === "mouse" && setOver(true)}
      onPointerLeave={() => setOver(false)}
      onFocus={(event) => {
        const from = event.relatedTarget as HTMLElement | null;
        if (from && !event.currentTarget.contains(from)) cameFrom.current = from;
        setFocused(true);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      className={cn("fixed right-3 top-3 z-[100] w-[380px] max-w-[calc(100vw-1.5rem)]", count === 0 && "pointer-events-none", className)}
      // Stays above whatever moves while the page changes.
      style={{ viewTransitionName: count > 0 ? "toasts" : undefined, height: count === 0 ? 0 : expanded ? next - GAP : front + (Math.min(count, VISIBLE) - 1) * PEEK }}
    >
      <ol>
        <AnimatePresence onExitComplete={checkFocus}>
          {shown.map((item, index) => (
            <ToastItem
              key={item.id}
              item={item}
              index={index}
              expanded={expanded}
              offset={offsets[index]}
              frontHeight={front}
              height={heights[item.id]}
              onHeight={onHeight}
              onClose={close}
            />
          ))}
        </AnimatePresence>
      </ol>
    </section>
  );
};

export default StackedToasts;
