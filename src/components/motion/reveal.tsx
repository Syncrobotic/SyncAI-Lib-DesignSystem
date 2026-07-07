"use client";

import { m } from "framer-motion";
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
 * Reduced-motion is honored by the app-level `<MotionConfig reducedMotion="user">`
 * (transforms are dropped, opacity kept) — the element type stays consistent
 * between server and client so there is no hydration mismatch.
 *
 * @example
 * <Reveal delay={0.1}>
 *   <Card />
 * </Reveal>
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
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
