// @syncrobotic/item-strip v0.85.0 · update: npx shadcn add @syncrobotic/item-strip --overwrite
"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCount } from "@/registry/syncrobotic/lib/format-number"
import { useHotkeys } from "@/registry/syncrobotic/hooks/use-hotkeys"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Kbd } from "@/registry/syncrobotic/ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/syncrobotic/ui/tooltip"

/** Where an item stands: answered and kept, answered but changed from its pre-label, or not looked at yet. */
export type ItemStripState = "done" | "changed" | "untouched"

export type ItemStripItem = {
  key: string
  /** The item in words, for its segment's name and tooltip ("Q4 · Is the door open?", "Detect · forklift"). */
  label: string
  state?: ItemStripState
}

export type ItemStripLabels = {
  /** Names the row of segments. */
  strip: string
  previous: string
  next: string
  /** The line between the arrows: "4 / 12". Put the kind in front where it helps ("Question 4 / 12"). */
  position: (n: string, total: string, item: ItemStripItem) => string
  done: string
  changed: string
  untouched: string
}

export const defaultItemStripLabels: ItemStripLabels = {
  strip: "Items",
  previous: "Previous item",
  next: "Next item",
  position: (n, total) => `${n} / ${total}`,
  done: "Done",
  changed: "Changed",
  untouched: "Not started",
}

// Small fills: warning-mark, not warning, so changed and done differ in lightness as well as hue at 8 px (#672). Done is
// calm, so grey, as a finished Progress: green is a confirmation that comes and goes, never a state.
const fill: Record<ItemStripState, string> = {
  done: "bg-neutral",
  changed: "bg-warning-mark",
  untouched: "bg-track",
}

/**
 * Moving between the items of one task: previous and next around the position in words, and one segment per item in its
 * state's colour, the same height for 2 items or 50. The current item is a taller ink bar; nothing renders for one.
 */
export function ItemStrip({
  items,
  current,
  onCurrentChange,
  keys,
  locale,
  labels,
  className,
}: {
  items: ItemStripItem[]
  /** The current item's key. */
  current: string
  onCurrentChange: (key: string) => void
  /** Page-wide keys for previous and next ({ previous: "ArrowUp", next: "ArrowDown" }): bound while mounted, quiet while
   *  someone types, and shown in the arrows' tooltips. Leave out when the page binds its own. */
  keys?: { previous: string; next: string; previousLabel?: string; nextLabel?: string }
  locale?: string
  labels?: Partial<ItemStripLabels>
  className?: string
}) {
  const l = { ...defaultItemStripLabels, ...labels }
  const count = items.length
  const index = Math.max(
    0,
    items.findIndex((it) => it.key === current),
  )
  // The segment that holds the strip's one Tab stop while focus is in it; outside, the current item holds it.
  const [focus, setFocus] = React.useState<number | null>(null)
  const segments = React.useRef<(HTMLButtonElement | null)[]>([])
  const pick = (i: number) => {
    const it = items[Math.max(0, Math.min(count - 1, i))]
    if (it && it.key !== current) onCurrentChange(it.key)
  }
  useHotkeys(keys ? { [keys.previous]: () => pick(index - 1), [keys.next]: () => pick(index + 1) } : {}, {
    enabled: !!keys && count > 1,
  })
  if (count < 2) return null

  const item = items[index]!
  const name = (it: ItemStripItem) => `${it.label}, ${l[it.state ?? "untouched"]}`
  const arrow = (dir: "previous" | "next") => {
    const at = dir === "previous" ? index === 0 : index === count - 1
    const key = dir === "previous" ? keys?.previous : keys?.next
    const keyLabel = (dir === "previous" ? keys?.previousLabel : keys?.nextLabel) ?? key
    const Icon = dir === "previous" ? ChevronLeft : ChevronRight
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={l[dir]}
            aria-keyshortcuts={key}
            disabled={at}
            onClick={() => pick(dir === "previous" ? index - 1 : index + 1)}
          >
            <Icon aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent className="flex items-center gap-2">
          {l[dir]}
          {keyLabel && <Kbd>{keyLabel}</Kbd>}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <div data-slot="item-strip" className={cn("flex min-w-0 flex-col", className)}>
      <div className="flex items-center gap-1">
        {arrow("previous")}
        <p aria-live="polite" className="min-w-0 flex-1 truncate text-center text-sm font-medium tabular-nums">
          {l.position(formatCount(index + 1, { locale }), formatCount(count, { locale }), item)}
        </p>
        {arrow("next")}
      </div>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys bubbled from the roving-tabindex segments move between them */}
      <div
        role="group"
        aria-label={l.strip}
        className="flex w-full"
        onKeyDown={(e) => {
          const at = focus ?? index
          const to: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: count - 1 }
          const next = to[e.key]
          if (next === undefined) return
          e.preventDefault()
          const i = Math.max(0, Math.min(count - 1, next))
          setFocus(i)
          segments.current[i]?.focus()
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocus(null)
        }}
      >
        {items.map((it, i) => (
          <Tooltip key={it.key}>
            <TooltipTrigger asChild>
              {/* focus-ring: drawn round the bar inside (group-focus-visible), the shape you see. */}
              <button
                ref={(el) => {
                  segments.current[i] = el
                }}
                type="button"
                aria-label={name(it)}
                aria-current={i === index ? "step" : undefined}
                data-state={it.state ?? "untouched"}
                tabIndex={i === (focus ?? index) ? 0 : -1}
                onFocus={() => setFocus(i)}
                onClick={() => pick(i)}
                className="group flex h-6 min-w-0 flex-1 press items-center px-px outline-none"
              >
                <span
                  className={cn(
                    "w-full rounded-xs transition-[height] duration-(--motion-fast) ease-(--ease-standard)",
                    "group-hover:opacity-70 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring",
                    i === index ? "h-3 bg-foreground" : cn("h-2", fill[it.state ?? "untouched"]),
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent>{name(it)}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </div>
  )
}
