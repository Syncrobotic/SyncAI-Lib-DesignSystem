"use client";

import { m, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { slideUp, staggerContainer } from "@/lib/motion";

interface StaggerProps {
  children: ReactNode;
  className?: string;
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
export function Stagger({ children, className, whileInView = false }: StaggerProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const viewportProps = whileInView
    ? { whileInView: "visible", viewport: { once: true, margin: "-60px" } }
    : { animate: "visible" };

  return (
    <m.div className={className} initial="hidden" variants={staggerContainer} {...viewportProps}>
      {children}
    </m.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

/** Child of `<Stagger>` — animates via the parent's stagger orchestration. */
export function StaggerItem({ children, className }: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <m.div className={className} variants={slideUp}>
      {children}
    </m.div>
  );
}
