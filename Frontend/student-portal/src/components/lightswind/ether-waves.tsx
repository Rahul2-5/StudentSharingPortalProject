// Lightswind UI "Ether Waves": ribbons of fine threads that drift like silk and part around the
// pointer. The waves are the original's. Changed for the portal: colours are given as RGB, so it
// needs no theme watcher; it listens on the whole panel, because text and folders lie on top of the
// canvas; it paints less, about 30 times a second; and it stands still on a computer that can't
// keep up.
import React, { useEffect, useRef } from "react";
import { cn } from "@/components/lib/utils";

type Rgb = [number, number, number];

export interface EtherWavesProps {
  ribbons?: number;
  threads?: number;
  /** Vertical swing of the waves. */
  amplitude?: number;
  /** Width of each ribbon. */
  spread?: number;
  /** 0 keeps the waves still. */
  speed?: number;
  opacity?: number;
  /** Threads blend from the first colour to the second across each ribbon. */
  from?: Rgb;
  to?: Rgb;
  /** How strong the waves are at the left edge, where the text usually is. */
  left?: number;
  className?: string;
}

const STEP = 9;
const FRAME = 30;
// Average time between frames, in milliseconds, above which the waves stop.
const TOO_SLOW = 34;
// Frames to wait before judging that, because a page that has just opened is busy anyway.
const SETTLE = 45;

/** Each ribbon gets its own lane, phase and tempo so the composition never looks mirrored. */
const ribbonSeed = (k: number, total: number) => {
  const f = (k * 0.61803398875) % 1;
  return {
    lane: total === 1 ? 0.5 : 0.22 + (0.56 * k) / Math.max(1, total - 1),
    phase: f * Math.PI * 2,
    tempo: 0.75 + 0.5 * ((k * 0.37) % 1),
    dir: k % 2 === 0 ? 1 : -1,
  };
};

/** Fills its nearest positioned parent. Put it first and keep the content above it. */
export const EtherWaves = ({
  ribbons = 2,
  threads = 34,
  amplitude = 1,
  spread = 1,
  speed = 1,
  opacity = 0.5,
  from = [129, 140, 248],
  to = [196, 181, 253],
  left = 1,
  className,
}: EtherWavesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colors = [...from, ...to].join();

  useEffect(() => {
    const canvas = canvasRef.current;
    const panel = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !panel || !ctx) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const [r1, g1, b1, r2, g2, b2] = colors.split(",").map(Number);

    let w = 1;
    let h = 1;
    let dpr = 1;
    let clock = 2;
    let last = performance.now();
    let seen = last;
    let raf = 0;
    let onScreen = true;
    let pace = 16;
    let frames = 0;
    let tired = false;
    let edges: CanvasGradient | null = null;
    let wave = new Float32Array(0);
    let twist = new Float32Array(0);
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, s: 0, ts: 0 };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / STEP) + 1;
      if (wave.length < cols) {
        wave = new Float32Array(cols);
        twist = new Float32Array(cols);
      }
      const radius = Math.max(80, h * 0.2);
      const push = ptr.s * radius * 0.45;
      ctx.lineWidth = 1;
      ctx.lineJoin = "round";

      for (let k = 0; k < ribbons; k++) {
        const seed = ribbonSeed(k, ribbons);
        const amp = h * 0.11 * amplitude;
        const width = h * 0.14 * spread;
        const tt = clock * seed.tempo;
        for (let i = 0; i < cols; i++) {
          const X = (i * STEP) / h;
          wave[i] =
            amp *
            (0.62 * Math.sin(X * 2 + tt * 0.8 * seed.dir + seed.phase) +
              0.28 * Math.sin(X * 3.9 - tt * 0.55 + seed.phase * 1.7) +
              0.35 * Math.sin(X * 0.8 + tt * 0.3));
          twist[i] = Math.cos(X * 1.15 + tt * 0.4 + seed.phase * 0.5);
        }
        const cy = h * seed.lane;
        for (let j = 0; j < threads; j++) {
          const m = j / (threads - 1);
          const o = m * 2 - 1;
          const rgb = `${Math.round(r1 + (r2 - r1) * m)},${Math.round(g1 + (g2 - g1) * m)},${Math.round(b1 + (b2 - b1) * m)}`;
          // Silk catches light on its edges.
          ctx.strokeStyle = `rgba(${rgb},${opacity * (0.22 + 0.78 * o * o)})`;
          ctx.beginPath();
          const wobble = j * 0.37 + seed.phase;
          for (let i = 0; i < cols; i++) {
            const x = i * STEP;
            let y = cy + wave[i] + o * width * twist[i] + Math.sin((x / h) * 6 + clock * 0.9 + wobble) * h * 0.0035;
            if (push > 0.5) {
              const dx = x - ptr.x;
              const dy = y - ptr.y;
              const d2 = dx * dx + dy * dy;
              if (d2 < radius * radius * 4) y += (dy / (Math.abs(dy) + 14)) * push * Math.exp(-d2 / (radius * radius));
            }
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      // Fade all the threads out towards both sides at once.
      if (edges) {
        ctx.globalCompositeOperation = "destination-in";
        ctx.fillStyle = edges;
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = "source-over";
      }
    };

    const frame = (now: number) => {
      raf = 0;
      frames += 1;
      if (frames > SETTLE) pace += (Math.min(100, now - seen) - pace) * 0.08;
      seen = now;
      if (pace > TOO_SLOW) tired = true;
      if (tired) return;
      if (now - last < FRAME) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const moving = !reduce.matches && speed > 0;
      if (moving) clock += dt * 0.6 * speed;
      const ease = 1 - Math.exp(-dt * 7);
      ptr.x += (ptr.tx - ptr.x) * ease;
      ptr.y += (ptr.ty - ptr.y) * ease;
      ptr.s += (ptr.ts - ptr.s) * (1 - Math.exp(-dt * 4));
      draw();
      if (moving || Math.abs(ptr.ts - ptr.s) > 0.002) kick();
    };

    function kick() {
      if (raf || tired || !onScreen || document.hidden) return;
      seen = performance.now();
      raf = requestAnimationFrame(frame);
    }

    const onMove = (event: PointerEvent) => {
      if (reduce.matches || !mouse.matches) return;
      const rect = canvas.getBoundingClientRect();
      ptr.tx = event.clientX - rect.left;
      ptr.ty = event.clientY - rect.top;
      if (ptr.s < 0.01) {
        ptr.x = ptr.tx;
        ptr.y = ptr.ty;
      }
      ptr.ts = 1;
      kick();
    };
    const onLeave = () => {
      ptr.ts = 0;
      kick();
    };

    const resize = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      edges = ctx.createLinearGradient(0, 0, w, 0);
      edges.addColorStop(0, "rgb(0 0 0 / 0)");
      edges.addColorStop(0.18, `rgb(0 0 0 / ${left})`);
      edges.addColorStop(0.55, "#000");
      edges.addColorStop(0.82, "#000");
      edges.addColorStop(1, "rgb(0 0 0 / 0)");
      draw();
    });
    const sight = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      kick();
    });

    resize.observe(canvas);
    sight.observe(canvas);
    panel.addEventListener("pointermove", onMove, { passive: true });
    panel.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", kick);
    reduce.addEventListener("change", kick);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      sight.disconnect();
      panel.removeEventListener("pointermove", onMove);
      panel.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", kick);
      reduce.removeEventListener("change", kick);
    };
  }, [ribbons, threads, amplitude, spread, speed, opacity, left, colors]);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 block h-full w-full", className)} />;
};

export default EtherWaves;
