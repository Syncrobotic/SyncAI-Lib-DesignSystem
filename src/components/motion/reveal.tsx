"use client";

import { m, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { slideUp } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Delay before the reveal starts, in seconds. */
  delay?: number;
}

/**
 * Reveals its children with a slide-up + fade-in once they scroll into view.
 * Falls back to a plain `<div>` when the user prefers reduced motion.
 *
 * @example
 * <Reveal delay={0.1}>
 *   <Card />
 * </Reveal>
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-60px" }}
      variants={slideUp}
      transition={{ delay }}
    >
      {children}
    </m.div>
  );
}
