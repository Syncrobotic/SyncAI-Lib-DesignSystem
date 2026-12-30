// @syncrobotic/reveal v0.85.0 · update: npx shadcn add @syncrobotic/reveal --overwrite
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * A part that folds open and shut instead of appearing at full height, and a box whose height follows its content
 * smoothly, so nothing on the page jumps. Reveal is the first: an error under a form, the checklist under "only these",
 * a reason under a thumbs-down. It keeps what it last showed while it folds shut, so a caller can write
 * `<Reveal open={!!error}>{error && <Alert/>}</Reveal>`, and it is inert while shut. Spacing above it belongs inside
 * the children (`pt-2`), so a shut part takes no space at all.
 */
export function Reveal({
  open,
  className,
  children,
}: {
  open: boolean
  className?: string
  children?: React.ReactNode
}) {
  // State set during render, not a ref, so the React Compiler sees what the markup depends on.
  const [last, setLast] = React.useState(children)
  if (open && last !== children) setLast(children)
  return (
    <div
      data-slot="reveal"
      data-state={open ? "open" : "closed"}
      inert={!open || undefined}
      aria-hidden={open ? undefined : true}
      className={cn(
        "grid transition-[grid-template-rows,opacity]",
        open
          ? "grid-rows-[1fr] duration-(--motion-base) ease-(--ease-standard)"
          : "grid-rows-[0fr] opacity-0 duration-(--motion-fast) ease-(--ease-exit)",
        className,
      )}
    >
      {/* Clip, not hidden: a 12 px margin lets focus rings and a 44 px touch target show past the edge (a 20 px checkbox
      at the edge reaches 12 px out), and a clipped box never scrolls, so a field focused while it unfolds stays in place.
      Shut, the margin shows nothing: the part is transparent. min-w-0: a long unbreakable line truncates inside, instead
      of widening the reveal past its container. */}
      <div className="min-h-0 min-w-0 overflow-clip [overflow-clip-margin:12px]">{open ? children : last}</div>
    </div>
  )
}

/**
 * A box whose height follows its content smoothly: a list that shows all or fewer, a wrapping row that gains chips, a
 * step or page swapped for a taller one. It measures the content and moves its own height to match, so nothing below
 * it jumps. For a part that is simply there or not, use Reveal.
 */
export function AnimatedHeight({ className, children }: { className?: string; children?: React.ReactNode }) {
  const outer = React.useRef<HTMLDivElement>(null)
  const inner = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    const box = outer.current
    const content = inner.current
    if (!box || !content) return
    let height = content.offsetHeight
    let width = content.offsetWidth
    // Written straight to the element inside the observer, before paint: a React state update could land a frame late
    // and let the new content spill out of the old height for that frame.
    const observer = new ResizeObserver(() => {
      const next = content.offsetHeight
      const resized = content.offsetWidth !== width
      width = content.offsetWidth
      if (next === height) return
      const previous = height
      height = next
      // A window being resized reflows the content; following it at once reads better than a lagging box.
      if (resized) {
        box.style.height = ""
        delete box.dataset.moving
        return
      }
      // At rest the box is auto and already the new height, so it starts from the content's last height; mid-move it
      // starts from wherever it is.
      const from = box.style.height ? box.getBoundingClientRect().height : previous
      box.dataset.moving = ""
      box.style.height = `${from}px`
      // Read once so the browser takes the old height as the start of the transition.
      void box.offsetHeight
      box.style.height = `${next}px`
    })
    observer.observe(content)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={outer}
      data-slot="animated-height"
      // Clipped only while it moves, so focus rings at the edges show the rest of the time.
      className="transition-[height] duration-(--motion-base) ease-(--ease-standard) data-moving:overflow-hidden"
      onTransitionEnd={(e) => {
        if (e.target !== e.currentTarget) return
        // Back to auto, so later content that grows without a transition is never cut off.
        e.currentTarget.style.height = ""
        delete e.currentTarget.dataset.moving
      }}
    >
      <div ref={inner} className={className}>
        {children}
      </div>
    </div>
  )
}
