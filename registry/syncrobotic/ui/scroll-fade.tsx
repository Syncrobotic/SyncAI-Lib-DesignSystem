// @syncrobotic/scroll-area v0.79.0 · update: npx shadcn add @syncrobotic/scroll-area --overwrite
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * A box that scrolls top to bottom with the browser's own scrollbar, fading an edge while content is hidden past it. Unlike
 * `ScrollArea` it needs no set height: as a flex child (`min-h-0 flex-1`) it fills what a column with only a max height
 * leaves, as in a bottom sheet or a dialog. A Tab stop while it scrolls and holds no control, so the keyboard can scroll it.
 */
export function ScrollFade({
  className,
  style,
  fadeSize = "1.5rem",
  ...props
}: React.ComponentProps<"div"> & {
  /** How far each fade runs (a CSS length, default `"1.5rem"`): one row's height fades a whole tall row. */
  fadeSize?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const edges = useHiddenEdges(ref, "y")
  // A Tab stop only when nothing inside takes focus: a control inside already lets the keyboard scroll it, and a sheet or
  // dialog should open on its first field, not on the box around it.
  const [hasControl, setHasControl] = React.useState(false)
  React.useLayoutEffect(() => {
    const found = !!ref.current?.querySelector(
      "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1']), [contenteditable=true]",
    )
    setHasControl((h) => (h === found ? h : found))
  })
  return (
    <div
      ref={ref}
      data-slot="scroll-fade"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region is a Tab stop so the keyboard can scroll it (WCAG 2.1.1)
      tabIndex={(edges.start || edges.end) && !hasControl ? 0 : undefined}
      style={
        {
          "--fade-start": edges.start ? fadeSize : "0rem",
          "--fade-end": edges.end ? fadeSize : "0rem",
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
        // Only while an edge hides content: a mask clips everything to the box, shadows included. Off while focused
        // from the keyboard, so the focus ring is whole.
        (edges.start || edges.end) &&
          "[mask-image:linear-gradient(to_bottom,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] focus-visible:[mask-image:none]",
        className,
      )}
      {...props}
    />
  )
}

/** Which ends of the viewport still hide content along `axis` (null: not watched). */
export function useHiddenEdges(ref: React.RefObject<HTMLDivElement | null>, axis: "x" | "y" | null) {
  const [edges, setEdges] = React.useState({ start: false, end: false })
  React.useEffect(() => {
    const el = ref.current
    if (!el || !axis) return
    const update = () => {
      const pos = axis === "x" ? el.scrollLeft : el.scrollTop
      const max = axis === "x" ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
      const start = pos > 1
      const end = pos < max - 1
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
    }
    update()
    el.addEventListener("scroll", update, { passive: true })
    const ro = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(update)
    ro?.observe(el)
    for (const child of el.children) ro?.observe(child)
    return () => {
      el.removeEventListener("scroll", update)
      ro?.disconnect()
    }
  }, [ref, axis])
  return edges
}
