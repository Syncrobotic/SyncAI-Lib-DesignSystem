import type { Variants } from "framer-motion";

/**
 * Motion tokens — single source of truth for framer-motion animations.
 *
 * These mirror the CSS custom properties defined in `src/app/globals.css`
 * (`--duration-*`, `--easing-*`) and documented on the Motion foundation
 * page (`src/app/foundations/motion/page.tsx`). Keep both in sync: CSS
 * tokens drive CSS-based transitions/animations, this file drives
 * framer-motion (JS-driven) animations.
 */
export const EASING = {
  /** cubic-bezier(0.4, 0, 0.2, 1) — system default, natural accel + decel. */
  standard: [0.4, 0, 0.2, 1],
  /** cubic-bezier(0, 0, 0.2, 1) — enter transitions, quick in / slow settle. */
  decelerate: [0, 0, 0.2, 1],
  /** cubic-bezier(0.4, 0, 1, 1) — exit transitions, slow start / quick out. */
  accelerate: [0.4, 0, 1, 1],
} as const;

/** Seconds, mirroring --duration-100/200/300/500. */
export const DURATION = {
  fast: 0.1,
  base: 0.2,
  moderate: 0.3,
  slow: 0.5,
} as const;

/** Fade in place — no movement. */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.moderate, ease: EASING.standard },
  },
};

/**
 * Standard page/section enter: slide up 24px + fade in.
 *
 * `inherit: true` lets a component-level `transition` prop (e.g. a
 * per-instance `{ delay }` from `<Reveal delay={...} />`) shallow-merge
 * with this variant's own duration/ease instead of being ignored.
 */
export const slideUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, ease: EASING.decelerate, inherit: true },
  },
};

/** Dialog/popover enter: scale up from 95% + fade in. */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.slow, ease: EASING.decelerate },
  },
};

/** Dialog/popover exit: scale down to 90% + fade out. */
export const scaleDownFadeOut: Variants = {
  visible: { opacity: 1, scale: 1 },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: { duration: DURATION.fast, ease: EASING.accelerate },
  },
};

/** Toast/panel exit: slide down + fade out. */
export const slideDownFadeOut: Variants = {
  visible: { opacity: 1, y: 0 },
  exit: {
    opacity: 0,
    y: 16,
    transition: { duration: DURATION.fast, ease: EASING.accelerate },
  },
};

/** Container for staggered children — pair with <Stagger>/<StaggerItem>. */
export const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: DURATION.fast, delayChildren: DURATION.fast },
  },
};
