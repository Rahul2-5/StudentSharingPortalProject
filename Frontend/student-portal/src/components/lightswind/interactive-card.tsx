// Lightswind UI "Interactive Card": a surface that leans towards the pointer and lights up under it.
// Changed for the portal: only what sits in `CardTilt` leans, so text and buttons stay
// still and easy to read; and nothing follows a finger, or anyone who asked for less motion.
import React, { createContext, useContext, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import { cn } from "@/components/lib/utils";

interface Pointer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

const PointerContext = createContext<Pointer | null>(null);

const REST = 0.5;
const SPRING = { stiffness: 260, damping: 24 };

export interface InteractiveCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "article" | "div";
}

/** Tells everything inside where the pointer is, from 0 to 1 across the card. */
export const InteractiveCard = ({ as: Tag = "div", children, ...props }: InteractiveCardProps) => {
  const reduce = useReducedMotion();
  const x = useMotionValue(REST);
  const y = useMotionValue(REST);
  const pointer = useRef<Pointer>({ x, y }).current;

  return (
    <PointerContext.Provider value={reduce ? null : pointer}>
      <Tag
        {...props}
        onPointerMove={(event: React.PointerEvent<HTMLElement>) => {
          if (event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          x.set((event.clientX - box.left) / box.width);
          y.set((event.clientY - box.top) / box.height);
        }}
        onPointerLeave={() => {
          x.set(REST);
          y.set(REST);
        }}
      >
        {children}
      </Tag>
    </PointerContext.Provider>
  );
};

const Leaning = motion.span;

/** The part that leans. `degrees` is how far it turns at the card's edge. */
export const CardTilt = ({ degrees = 10, className, children }: { degrees?: number; className?: string; children: React.ReactNode }) => {
  const pointer = useContext(PointerContext);
  const still = useMotionValue(REST);
  const x = useSpring(pointer?.x || still, SPRING);
  const y = useSpring(pointer?.y || still, SPRING);
  const rotateY = useTransform(x, [0, 1], [-degrees, degrees]);
  const rotateX = useTransform(y, [0, 1], [degrees, -degrees]);
  const style: MotionStyle | undefined = pointer ? { rotateX, rotateY, transformPerspective: 500 } : undefined;
  return <Leaning className={className} style={style}>{children}</Leaning>;
};

/** A soft light under the pointer. The card around it must be a `group`. */
export const CardLight = ({ className }: { className?: string }) => {
  const pointer = useContext(PointerContext);
  const still = useMotionValue(REST);
  const left = useTransform(pointer?.x || still, (value) => `${value * 100}%`);
  const top = useTransform(pointer?.y || still, (value) => `${value * 100}%`);
  const background = useMotionTemplate`radial-gradient(180px circle at ${left} ${top}, rgb(255 255 255 / 85%), transparent)`;
  if (!pointer) return null;
  return <Leaning aria-hidden="true" className={cn("pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100", className)} style={{ background }} />;
};

export default InteractiveCard;
