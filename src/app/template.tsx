/**
 * Route-level page transition.
 *
 * `template.tsx` re-mounts on every navigation (unlike `layout.tsx`), so the
 * CSS `.animate-page-enter` keyframe (see `globals.css`) replays on each
 * route change. This is a pure CSS animation (not framer-motion) — it
 * respects `@media (prefers-reduced-motion: reduce)` directly and doesn't
 * need `"use client"`.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-enter">{children}</div>;
}
