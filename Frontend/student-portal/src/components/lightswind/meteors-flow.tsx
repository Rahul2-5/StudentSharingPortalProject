// Lightswind UI "Meteors Flow". The drawing is the original's. Adapted for the portal: brand
// colours on a dark panel in both themes, fewer meteors on narrow screens, and density that
// eases to its new value instead of jumping. prefers-reduced-motion gets one still frame.
import React, { useEffect, useRef } from "react";
import { cn } from "@/components/lib/utils";

export interface MeteorsFlowProps {
  className?: string;
  style?: React.CSSProperties;
  wispDensity?: number;
  dpr?: number;
  mouseSmoothTime?: number;
  mouseTiltStrength?: number;
  horizontalBeamOffset?: number;
  verticalBeamOffset?: number;
  flowSpeed?: number;
  verticalSizing?: number;
  horizontalSizing?: number;
  fogIntensity?: number;
  fogScale?: number;
  wispSpeed?: number;
  wispIntensity?: number;
  flowStrength?: number;
  decay?: number;
  falloffStart?: number;
  fogFallSpeed?: number;
  color?: string;
  /** Hot edge of each meteor and the landing point. */
  lightColor?: string;
  coreColor?: string;
  glowIntensity?: number;
  pulseSpeed?: number;
}

const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n));

// A stable set of lanes keeps changing density or resizing from restarting the shower.
const noise = (i: number) => {
  const n = Math.sin(i * 153.147 + 12.7) * 43758.5453;
  return n - Math.floor(n);
};
const lanes = Array.from({ length: 112 }, (_, i) => ({
  side: (i % 2 ? -1 : 1) * Math.pow(noise(i + 7), 1.3),
  phase: noise(i + 116),
  speed: .6 + noise(i + 232) * .82,
  reach: .12 + noise(i + 340) * .29,
  weight: .25 + .75 * noise(i + 456) ** 2,
  depth: noise(i + 570),
}));

export function MeteorsFlow({ className, style, ...settings }: MeteorsFlowProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const current = useRef(settings);
  const invalidate = useRef<() => void>(null);
  useEffect(() => { current.current = settings; invalidate.current?.(); });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const surface = canvas.parentElement?.parentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, clock = 0, target = 0, tilt = 0, density = -1, visible = true;
    let width = 0, height = 0, ratio = 0;
    const wake = () => { if (visible && !frame) frame = requestAnimationFrame(draw); };
    const move = (e: PointerEvent) => {
      if (reduced.matches || current.current.mouseTiltStrength === 0) return;
      const box = canvas.getBoundingClientRect();
      target = clamp((e.clientX - box.left) / Math.max(1, box.width)) * 2 - 1;
      wake();
    };
    const leave = () => { target = 0; wake(); };
    const resize = () => { width = canvas.clientWidth; height = canvas.clientHeight; wake(); };

    // Keep the hue as the gradient fades. A transparent black stop leaves grey halos.
    const transparent = (color: string) => {
      ctx.fillStyle = color;
      const value = ctx.fillStyle;
      return value.startsWith("#") ? value.slice(0, 7) + "00" : "transparent";
    };
    // Draw one soft elliptical light without a full-canvas blur pass.
    const glow = (x: number, y: number, rx: number, ry: number, color: string, alpha: number) => {
      if (rx <= 0 || ry <= 0 || alpha <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, transparent(color));
      ctx.fillStyle = gradient;
      ctx.globalAlpha = clamp(alpha);
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    };

    function draw(now: number) {
      frame = 0;
      if (!canvas || !ctx || !visible || !width || !height) return;
      const {
        color = "#818cf8", lightColor: light = "#c4b5fd", coreColor: core = "#f5f3ff", dpr, flowSpeed = .45, wispSpeed = 22, wispDensity = 1.6, wispIntensity = 8,
        glowIntensity = 1, flowStrength = 1, decay = 1, falloffStart = .12, pulseSpeed = 1,
        fogIntensity = .65, fogScale = .35, fogFallSpeed = 1, mouseSmoothTime = .18, mouseTiltStrength = .03,
        horizontalBeamOffset = .32, verticalBeamOffset = 0, horizontalSizing = 1, verticalSizing = 1,
      } = current.current;
      const scale = clamp(dpr ?? window.devicePixelRatio, .5, 1.5);
      if (ratio !== scale || canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
        ratio = scale;
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        ctx.setTransform(scale, 0, 0, scale, 0, 0);
      }
      const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!reduced.matches) clock += dt * flowSpeed;
      tilt += (target - tilt) * (reduced.matches ? 1 : 1 - Math.exp(-dt / Math.max(.01, mouseSmoothTime)));
      const wanted = wispDensity * clamp(width / 900, .45, 1);
      density = density < 0 || reduced.matches ? wanted : density + (wanted - density) * (1 - Math.exp(-dt * 2.5));
      const landing = height * clamp(.5 + verticalBeamOffset, .03, .97);
      const center = width * clamp(.5 + horizontalBeamOffset * .69, .08, .92);
      const span = Math.min(width * .46, height * .85) * horizontalSizing;
      const travel = landing * clamp(verticalSizing, .02, 2);
      const radius = Math.min(width * .46, height * .65);
      const shift = tilt * width * mouseTiltStrength;
      const pulse = 1 + .09 * Math.cos(clock * 6 * pulseSpeed);
      const energy = glowIntensity * pulse * flowStrength;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;

      // A soft atmosphere and thin, foreshortened ripples around the landing point.
      glow(center, landing, radius * 1.16, radius * .31, color, energy * .32);
      for (let i = 0; i < 4; i++) {
        const wave = (i + clock * 1.8 + 4000) % 4 / 4;
        ctx.beginPath();
        ctx.ellipse(center, landing, radius * wave, radius * wave * .18, 0, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.35 - wave;
        ctx.globalAlpha = clamp((1 - wave) ** 2 * energy * .8);
        ctx.stroke();
        glow(center + shift * .16, landing - travel * (.16 + i * .081 + .045 * Math.sin(clock * fogFallSpeed + i)),
          radius * (.55 + i * .16) * fogScale, travel * .44, color, fogIntensity * energy * .12);
      }
      ctx.globalAlpha = 1;
      const clear = transparent(color);
      const count = Math.round(clamp(density * 32, 0, lanes.length));
      for (let i = 0; i < count; i++) {
        const lane = lanes[i];
        const time = lane.phase + clock * (wispSpeed / 22) * lane.speed;
        const head = (time - Math.floor(time)) * 1.16;
        const tail = Math.max(0, head - lane.reach / Math.max(.25, decay));
        const end = Math.min(1, head);
        const length = end - tail;
        if (length <= 0) continue;
        const startX = span * lane.side + shift;
        const finishX = lane.side * radius * .26;
        const bend = (lane.depth - .5) * span * .31 + shift * .36;
        const x = (t: number) => center + startX * (1 - t) ** 2 + 2 * bend * t * (1 - t) + finishX * t * t;
        const y = (t: number) => landing - travel * (1 - t) * (.76 + .24 * lane.depth);
        const endX = x(end), endY = y(end);
        const strength = clamp(Math.min(1, head / Math.max(.02, falloffStart)) *
          Math.min(1, (1.16 - head) / .16) * lane.weight * wispIntensity * .125 * flowStrength);
        const streak = ctx.createLinearGradient(x(tail), y(tail), endX, endY);
        streak.addColorStop(0, clear);
        streak.addColorStop(.68, color);
        streak.addColorStop(.95, i % 3 ? light : color);
        streak.addColorStop(1, core);
        // Restrict the quadratic to the moving tail/head interval using its tangent.
        const tangent = (bend - startX) * (1 - tail) + (finishX - bend) * tail;
        ctx.beginPath();
        ctx.moveTo(x(tail), y(tail));
        ctx.quadraticCurveTo(x(tail) + tangent * length, (y(tail) + endY) / 2, endX, endY);
        ctx.strokeStyle = streak;
        ctx.lineWidth = 2 + 6 * lane.weight;
        ctx.globalAlpha = clamp(strength * .13 * glowIntensity);
        ctx.stroke();
        ctx.globalAlpha = strength;
        ctx.lineWidth = .45 + lane.weight * 1.95;
        ctx.stroke();
        const r = 1 + lane.weight * 1.4;
        glow(endX, endY, r * 4, r * 4, color, strength * glowIntensity * .72);
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(endX, endY, r, 0, 2 * Math.PI);
        ctx.fill();
        if (head > 1) {
          const impact = (head - 1) / .16;
          glow(endX, endY, 12 + 44 * impact, 6, light, (1 - impact) * energy);
          ctx.fillStyle = color;
          for (let j = 1; j <= 5; j++) {
            const dx = (noise(i * 17 + j) - .5) * 118;
            const dy = (18 + 58 * noise(i + j)) * impact * (1 - impact);
            ctx.fillRect(endX + dx * impact, endY - dy, 1.6, 1.6);
          }
        }
      }
      glow(center, landing, radius * .92, 1.8, color, energy);
      glow(center, landing, radius * .5, 10, color, energy * .8);
      glow(center, landing, radius * .28, 5, light, energy);
      glow(center, landing, radius * .18, 2, core, energy);
      ctx.globalAlpha = 1;
      if (!reduced.matches && (flowSpeed !== 0 || Math.abs(target - tilt) > .001)) wake();
    }

    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { last = 0; wake(); }
    });
    size.observe(canvas);
    view.observe(canvas);
    surface?.addEventListener("pointermove", move);
    surface?.addEventListener("pointerleave", leave);
    surface?.addEventListener("pointercancel", leave);
    reduced.addEventListener("change", leave);
    invalidate.current = wake;
    resize();
    return () => {
      invalidate.current = null;
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      reduced.removeEventListener("change", leave);
      surface?.removeEventListener("pointermove", move);
      surface?.removeEventListener("pointerleave", leave);
      surface?.removeEventListener("pointercancel", leave);
    };
  }, []);

  return (
    <div className={cn("pointer-events-none relative h-full w-full overflow-hidden", className)} style={style} aria-hidden>
      <canvas ref={ref} className="block size-full" />
    </div>
  );
}

export default MeteorsFlow;
