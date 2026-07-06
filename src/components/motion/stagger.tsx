"use client";

import { m } from "framer-motion";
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
 * Container that staggers the enter animation of its `<StaggerItem>` children.
 * Reduced-motion is honored by the app-level `<MotionConfig reducedMotion="user">`
 * (transforms dropped, opacity kept) — the element type stays consistent between
 * server and client so there is no hydration mismatch.
 *
 * @example
 * <Stagger>
 *   <StaggerItem><Card /></StaggerItem>
 *   <StaggerItem><Card /></StaggerItem>
 * </Stagger>
 */
export function Stagger({ children, className, style, whileInView = false }: StaggerProps) {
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
  return (
    <m.div className={className} style={style} variants={slideUp}>
      {children}
    </m.div>
  );
}
