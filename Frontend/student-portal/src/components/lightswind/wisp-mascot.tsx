// Lightswind UI "Wisp Mascot" (Pro). The glossy body, the faces and the way it breathes, blinks,
// looks around, startles and dozes off are the original's. Changed for the portal: it wears the
// portal's indigo, or pale paper on an indigo panel; any face can be held, "shy" included; a new
// face opens with a blink and a small hop; it is always hidden from screen readers, because the
// text beside it says the same thing; and it lies still once it has dozed off, so no page keeps
// moving for ever. It holds still for prefers-reduced-motion.
import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/components/lib/utils";

export type WispFace = "idle" | "happy" | "thinking" | "sleepy" | "surprised" | "shy";
/**
 * How it responds to the cursor.
 * - "look": the eyes follow it, and it smiles when touched.
 * - "lean": the whole body leans towards it.
 * - "shy": it looks away, and squeezes its eyes shut when the cursor comes close.
 */
export type WispCursor = "look" | "lean" | "shy" | "none";

export interface WispMascotProps extends Omit<React.SVGAttributes<SVGSVGElement>, "color"> {
  /** Width and height in pixels. The body is 60% of it, the rest is room to move. */
  size?: number;
  /** "idle" lets it react on its own. Any other face is held. */
  mood?: WispFace;
  /** "auto" is indigo, lighter in dark mode. "paper" is for a panel that is indigo in both. */
  tone?: "auto" | "paper";
  cursor?: WispCursor;
  /** Seconds without a moving cursor before it dozes off. */
  sleepAfter?: number;
  /** Squish and cheer when pressed. */
  interactive?: boolean;
}

const TONES = {
  auto: {
    body: "fill-brand-600 dark:fill-brand-300",
    eye: "fill-white dark:fill-brand-950",
    line: "stroke-white dark:stroke-brand-950",
    shadow: "fill-brand-950/20 dark:fill-black/40",
  },
  paper: { body: "fill-brand-100", eye: "fill-brand-950", line: "stroke-brand-950", shadow: "fill-black/25" },
};

// Body geometry (viewBox 0 0 120 120). The ground line sits at y = 104.
const CX = 60;
const CY = 66;
const R = 36;
const GROUND = 104;

/** How long it goes on breathing after it has dozed off, in seconds. */
const LAST_BREATHS = 6;

/** How hard it hops when its face changes. */
const HOP: Partial<Record<WispFace, number>> = { happy: 2.2, surprised: 1.6 };

export function WispMascot({
  size = 160,
  mood = "idle",
  tone = "auto",
  cursor = "look",
  sleepAfter = 14,
  interactive = true,
  className,
  ...rest
}: WispMascotProps) {
  const uid = React.useId().replace(/:/g, "");
  const still = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const rigRef = useRef<SVGGElement>(null);
  const eyesRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const moodRef = useRef<WispFace>(mood);
  const cheerTimer = useRef(0);
  const wakeRef = useRef<(() => void) | null>(null);
  const kickRef = useRef<((v: number) => void) | null>(null);
  const [cheer, setCheer] = useState(false);
  const [reaction, setReaction] = useState<WispFace | null>(null);

  const shown: WispFace = cheer ? "happy" : mood === "idle" && reaction ? reaction : mood;

  useEffect(() => {
    moodRef.current = mood;
    wakeRef.current?.();
  }, [mood]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || still) return undefined;

    let raf = 0;
    let visible = true;
    let last = performance.now();
    let t = 0;
    // Pointer, relative to the body's centre: direction, distance in px and in body widths.
    let dirX = 0, dirY = 0, distPx = Infinity, distW = Infinity, hasPointer = false;
    let lastPX = 0, lastPY = 0, lastPT = 0, speed = 0;
    let lastMove = 0, surpriseUntil = 0, wasAsleep = false;
    // Eyes, body offset and tilt, squash spring, blink.
    let lx = 0, ly = 0, bx = 0, by = 0, rot = 0;
    let sq = 0, sv = 0;
    let blink = 0, nextBlink = 1.5 + Math.random() * 3;
    let face: WispFace | null = null;
    let lastShown = moodRef.current;

    const start = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (cursor === "none" || !visible) return;
      const b = svg.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
      distPx = Math.hypot(dx, dy);
      distW = distPx / (b.width || 1);
      dirX = dx / (distPx || 1);
      dirY = dy / (distPx || 1);
      // Cursor speed in px/s, smoothed, to catch a quick flick.
      const now = performance.now();
      if (lastPT) {
        const v = (Math.hypot(e.clientX - lastPX, e.clientY - lastPY) / Math.max(1, now - lastPT)) * 1000;
        speed = speed * 0.6 + v * 0.4;
      }
      lastPX = e.clientX;
      lastPY = e.clientY;
      lastPT = now;
      hasPointer = true;
      lastMove = t;
      start();
    };
    const onLeave = () => {
      hasPointer = false;
      distPx = distW = Infinity;
    };
    kickRef.current = (v) => {
      sv -= v;
      start();
    };
    wakeRef.current = () => {
      lastMove = t;
      start();
    };

    const setFace = (next: WispFace | null) => {
      if (next !== face) {
        face = next;
        setReaction(next);
      }
    };

    function frame(now: number) {
      raf = 0;
      // While a page is still loading, a frame can carry a time from before it was asked for.
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      t += dt;
      const m = moodRef.current;
      const pull = Math.min(1, distPx / 260); // how far the eyes reach towards the pointer
      const reach = Math.min(1, distPx / 320); // how far the body leans
      const near = hasPointer && distW < 1.1;
      const over = hasPointer && distW < 0.32;

      if (m === "idle") {
        const asleep = t - lastMove > sleepAfter;
        if (speed > 2600 && hasPointer && distW < 4) surpriseUntil = t + 0.8;
        if (wasAsleep && !asleep) surpriseUntil = t + 0.7; // woken up
        wasAsleep = asleep;
        setFace(
          cursor === "shy" && near ? "shy"
          : t < surpriseUntil ? "surprised"
          : over && cursor !== "shy" ? "happy"
          : asleep ? "sleepy"
          : null
        );
      } else setFace(null);
      speed *= Math.pow(0.02, dt); // decays when the pointer stops

      const current = face ?? m;
      if (current !== lastShown) {
        lastShown = current;
        blink = 0.5; // starts shut and opens
        sv -= HOP[current] ?? 0;
      }

      // Eye target.
      let ex = 0, ey = 0;
      if (current === "thinking") {
        ex = 2.6;
        ey = -3.6;
      } else if (current === "sleepy") {
        ey = 1.5;
      } else if (hasPointer && t - lastMove < 2.5) {
        ex = dirX * 4.2 * pull;
        ey = dirY * 3.4 * pull;
        if (cursor === "shy") { // looks away
          ex = -ex;
          ey = -ey * 0.6;
        }
      } else {
        // Nothing to look at: let the eyes wander.
        ex = Math.sin(t * 0.37) * 3 + Math.sin(t * 0.13) * 1.2;
        ey = Math.sin(t * 0.23) * 1.6;
      }
      lx += (ex - lx) * Math.min(1, dt * 9);
      ly += (ey - ly) * Math.min(1, dt * 9);

      // Body offset and tilt.
      let gx = 0, gy = 0, gr = 0, duck = 0;
      if (cursor === "lean" && hasPointer && current !== "sleepy") {
        gx = dirX * 7 * reach;
        gy = dirY * 2.5 * reach;
        gr = dirX * 9 * reach;
        if (near) duck = -0.03; // stretches up a little when you are close
      } else if (cursor === "shy" && near) {
        const fear = 1 - Math.min(1, distW / 1.1);
        gx = -dirX * 12 * fear;
        gr = -dirX * 6 * fear;
        duck = 0.1 * fear;
      }
      const ease = Math.min(1, dt * (cursor === "shy" ? 7 : 4));
      bx += (gx - bx) * ease;
      by += (gy - by) * ease;
      rot += (gr - rot) * ease;

      // Squash spring: breathing (plus ducking) sets the rest point, a hop kicks it.
      const sleepy = current === "sleepy";
      const breathe = Math.sin(t * (sleepy ? 1.2 : 2.1)) * (sleepy ? 0.035 : 0.022) + duck;
      sv += (-(sq - breathe) * 170 - sv * 11) * dt;
      sq += sv * dt;

      // Blink, but not while smiling, sleeping or squeezing its eyes shut.
      if (current !== "sleepy" && current !== "happy" && current !== "shy") {
        nextBlink -= dt;
        if (nextBlink <= 0) {
          blink = 1;
          nextBlink = Math.random() < 0.2 ? 0.22 : 2.4 + Math.random() * 3.6;
        }
      }
      blink = Math.max(0, blink - dt * 7);
      const lid = blink > 0 ? 1 - Math.sin(blink * Math.PI) * 0.92 : 1;

      rigRef.current?.setAttribute(
        "transform",
        `translate(${bx.toFixed(2)} ${by.toFixed(2)}) rotate(${rot.toFixed(2)} ${CX} ${GROUND}) translate(${CX} ${GROUND}) scale(${(1 + sq).toFixed(4)} ${(1 - sq).toFixed(4)}) translate(${-CX} ${-GROUND})`
      );
      eyesRef.current?.setAttribute(
        "transform",
        `translate(${lx.toFixed(2)} ${ly.toFixed(2)}) translate(0 ${CY - 4}) scale(1 ${lid.toFixed(3)}) translate(0 ${-(CY - 4)})`
      );
      shadowRef.current?.setAttribute("rx", (27 * (1 + sq * 1.4)).toFixed(2));
      shadowRef.current?.setAttribute("cx", (CX + bx).toFixed(2));

      // Thinking means something is still going on. Every other face comes to rest.
      const resting = m !== "thinking" && t - lastMove > sleepAfter + LAST_BREATHS;
      if (visible && !resting) raf = requestAnimationFrame(frame);
    }

    // Moves only while it can be seen: on the screen, in a tab that is open.
    let onScreen = true;
    const onVisibility = () => {
      visible = onScreen && !document.hidden;
      if (visible) start();
      else stop();
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      onVisibility();
    });
    io.observe(svg);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    start();
    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      kickRef.current = null;
      wakeRef.current = null;
      setReaction(null);
    };
  }, [cursor, sleepAfter, still]);

  useEffect(() => () => window.clearTimeout(cheerTimer.current), []);

  const onPress = () => {
    if (!interactive) return;
    kickRef.current?.(2.6);
    setCheer(true);
    window.clearTimeout(cheerTimer.current);
    cheerTimer.current = window.setTimeout(() => setCheer(false), 1100);
  };

  const look = TONES[tone];
  const wide = shown === "surprised";

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      aria-hidden="true"
      data-wisp={shown}
      onPointerDown={onPress}
      className={cn("shrink-0 select-none overflow-visible", !interactive && "pointer-events-none", className)}
      {...rest}
    >
      <defs>
        <radialGradient id={`${uid}-lit`} cx="34%" cy="26%" r="78%">
          <stop offset="0" stopColor="#fff" stopOpacity=".42" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".06" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-shade`} cx="36%" cy="28%" r="78%">
          <stop offset=".3" stopColor="#1e1b4b" stopOpacity="0" />
          <stop offset=".7" stopColor="#1e1b4b" stopOpacity=".12" />
          <stop offset="1" stopColor="#1e1b4b" stopOpacity=".42" />
        </radialGradient>
        <linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".16" />
        </linearGradient>
        <radialGradient id={`${uid}-gloss`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse ref={shadowRef} cx={CX} cy={GROUND + 4} rx={27} ry={3.6} className={look.shadow} />

      <g ref={rigRef}>
        {/* Light from the top left, shade in deep indigo: the same on both body colours. */}
        <circle cx={CX} cy={CY} r={R} className={look.body} />
        <circle cx={CX} cy={CY} r={R} fill={`url(#${uid}-lit)`} pointerEvents="none" />
        <circle cx={CX} cy={CY} r={R} fill={`url(#${uid}-shade)`} pointerEvents="none" />
        <circle cx={CX} cy={CY} r={R - 0.6} fill="none" stroke={`url(#${uid}-rim)`} strokeWidth={1.2} pointerEvents="none" />
        <ellipse cx={47} cy={44} rx={11} ry={6} transform="rotate(-28 47 44)" fill={`url(#${uid}-gloss)`} opacity={0.75} pointerEvents="none" />
        <ellipse cx={76} cy={92} rx={9} ry={3} transform="rotate(-30 76 92)" fill="#fff" opacity={0.1} pointerEvents="none" />

        <g ref={eyesRef}>
          {shown === "happy" ? (
            <g fill="none" strokeWidth={3.2} strokeLinecap="round" className={look.line}>
              <path d="M44 64 Q49 57 54 64" />
              <path d="M66 64 Q71 57 76 64" />
            </g>
          ) : shown === "shy" ? (
            <g fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className={look.line}>
              <path d="M45 58 L52 62 L45 66" />
              <path d="M75 58 L68 62 L75 66" />
            </g>
          ) : shown === "sleepy" ? (
            <g fill="none" strokeWidth={3} strokeLinecap="round" className={look.line}>
              <path d="M44 63 Q49 67 54 63" />
              <path d="M66 63 Q71 67 76 63" />
            </g>
          ) : (
            <g className={look.eye}>
              <ellipse cx={49} cy={62} rx={wide ? 5.6 : 4.6} ry={wide ? 8.4 : 7} />
              <ellipse cx={71} cy={62} rx={wide ? 5.6 : 4.6} ry={wide ? 8.4 : 7} />
            </g>
          )}
        </g>

        {(shown === "happy" || shown === "shy") && (
          <g opacity={0.35} className={look.eye}>
            <ellipse cx={41} cy={73} rx={4} ry={2.2} />
            <ellipse cx={79} cy={73} rx={4} ry={2.2} />
          </g>
        )}
      </g>

      {shown === "thinking" && (
        <g className={look.body}>
          <circle cx={94} cy={36} r={2.2} className="wisp-dot" />
          <circle cx={101} cy={28} r={3} className="wisp-dot [animation-delay:0.2s]" />
          <circle cx={110} cy={18} r={3.8} className="wisp-dot [animation-delay:0.4s]" />
        </g>
      )}
      {shown === "sleepy" && (
        <text x={92} y={30} fontSize={13} fontWeight={600} className={cn(look.body, "wisp-z font-display")}>
          z
        </text>
      )}
    </svg>
  );
}

export default WispMascot;
