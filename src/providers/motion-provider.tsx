"use client";

import { domMax, LazyMotion, MotionConfig } from "framer-motion";

/**
 * App-wide framer-motion configuration.
 *
 * `LazyMotion` + the lightweight `m` component (used everywhere instead of
 * the full `motion`) defers framer's animation feature bundle out of the
 * initial JS: `m` ships a tiny core and the `domMax` feature set loads
 * lazily. `strict` makes any stray `motion.*` usage throw, enforcing the `m`
 * convention across the codebase (see `src/components/motion/*`).
 *
 * `reducedMotion="user"` makes every framer component honor the OS-level
 * `prefers-reduced-motion` setting automatically. This complements (not
 * replaces) the CSS `@media (prefers-reduced-motion: reduce)` reset in
 * `globals.css`, which only neutralizes CSS-based animations/transitions
 * such as `.animate-page-enter`.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
