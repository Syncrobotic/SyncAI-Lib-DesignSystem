"use client";

import { m, useReducedMotion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

import { slideUp, staggerContainer } from "@/lib/motion";

interface StaggerProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Reveal once when scrolled into view instead of animating on mount. */
  whileInView?: boolean;
}

/**
 * Container that staggers the enter animation of its `<StaggerItem>`
 * children. Falls back to a plain `<div>` when the user prefers reduced
 * motion.
 *
 * @example
 * <Stagger>
 *   <StaggerItem><Card /></StaggerItem>
 *   <StaggerItem><Card /></StaggerItem>
 * </Stagger>
 */
export function Stagger({ children, className, style, whileInView = false }: StaggerProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  const viewportProps = whileInView
    ? { whileInView: "visible", viewport: { once: true, margin: "-60px" } }
    : { animate: "visible" };

  return (
    <m.div className={className} style={style} initial="hidden" variants={staggerContainer} {...viewportProps}>
      {children}
    </m.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/** Child of `<Stagger>` — animates via the parent's stagger orchestration. */
export function StaggerItem({ children, className, style }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <m.div className={className} style={style} variants={slideUp}>
      {children}
    </m.div>
  );
}
