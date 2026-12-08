// @syncrobotic/image-grid v0.82.0 · update: npx shadcn add @syncrobotic/image-grid --overwrite
"use client"

import * as React from "react"
import { Check, ChevronLeft, ChevronRight, ImageOff, ZoomIn } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/syncrobotic/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/registry/syncrobotic/ui/dialog"
import { RestrictedPreview } from "@/registry/syncrobotic/ui/restricted-preview"
import { Bone } from "@/registry/syncrobotic/shell/skeleton"

export type ImageGridItem = {
  id: string
  /** The thumbnail. */
  src: string
  /** A larger picture for the lightbox; the thumbnail when left out. */
  fullSrc?: string
  /** What the picture shows, for screen readers, e.g. "Forklift in aisle 3, two people". */
  alt: string
  /** The file name: shown when the picture cannot load, and as the lightbox's title. */
  name: string
  /** One line under the picture in the lightbox: where, when, the labels on it. */
  caption?: React.ReactNode
  /** The viewer must ask to see it (faces, number plates, a restricted tier): shown through RestrictedPreview until they do. */
  restricted?: boolean
  /** Why it is hidden, e.g. "T2 · faces". */
  reason?: string
}

export type ImageGridLabels = {
  /** Read out while the skeleton shows. */
  loading: string
  /** Read before the file name of a picture that could not load. */
  broken: string
  /** The button on a hidden picture. */
  reveal: string
  /** The corner button that opens the lightbox while picking. */
  viewLarger: (name: string) => string
  /** multiple-on-demand: the corner check that picks a picture and starts picking (Space on the tile does the same). */
  pick: (name: string) => string
  /** multiple-on-demand: read out when the first picture is picked, and when the last is cleared. */
  picking: string
  pickingDone: string
  previous: string
  next: string
  close: string
  /** "3 of 24". */
  position: (n: number, total: number) => string
}

const defaultLabels: ImageGridLabels = {
  loading: "Loading pictures",
  broken: "Could not load",
  reveal: "Show picture",
  viewLarger: (name) => `View ${name} larger`,
  pick: (name) => `Pick ${name}`,
  picking: "Picking pictures",
  pickingDone: "Stopped picking",
  previous: "Previous",
  next: "Next",
  close: "Close",
  position: (n, total) => `${n} of ${total}`,
}

/** What `ref` gives you: put focus back on the tile (or the corner button) that last opened a picture through `onOpen`. */
export type ImageGridHandle = {
  /**
   * Call it when your own dialog closes, in its `onCloseAutoFocus` (with `preventDefault()`): focus returns to the control
   * that opened it, or, if that picture is gone, the tile now in its place. Returns false when there is nothing to focus.
   */
  restoreFocus: () => boolean
}

/** What `renderTile` gets beside the item. */
export type ImageGridTileContext = {
  /** Call it when your face's picture fails to load (AnnotatedImage's `onLoadError`): the tile shows the grid's failed state. */
  onError: () => void
}

const aspects = { square: "aspect-square", "4/3": "aspect-4/3", video: "aspect-video" } as const
// Grid: as many columns as fit at the tile's smallest width. Strip: fixed widths, so a row of uploads keeps its rhythm.
const gridSizes = {
  sm: "grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]",
  md: "grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]",
  lg: "grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]",
} as const
const stripSizes = { sm: "w-24", md: "w-36", lg: "w-48" } as const

type ImageGridProps = {
  items: ImageGridItem[]
  /** Names the collection for screen readers, e.g. "Images in Forklift aisles v3". */
  label: string
  /** grid: rows of tiles that fill the width. strip: one row that scrolls sideways and snaps to each tile. */
  layout?: "grid" | "strip"
  /** Every tile keeps this shape before and after its picture loads, so nothing jumps. */
  aspect?: keyof typeof aspects
  /** The smallest a tile gets (grid) or its width (strip): 96, 144 or 192 px. */
  size?: keyof typeof gridSizes
  /** Show skeleton tiles instead of the items. */
  loading?: boolean
  /** How many skeleton tiles; default 8 (grid) or 4 (strip). */
  loadingCount?: number
  /**
   * none: a tile opens the lightbox. single or multiple: a tile is picked, and a corner button opens the lightbox.
   * multiple-on-demand: as none until a corner check picks a tile, then as multiple (Shift for a range) until none is picked.
   */
  selection?: "none" | "single" | "multiple" | "multiple-on-demand"
  /** Picked ids (controlled). */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** Open pictures in a lightbox. On by default. */
  lightbox?: boolean
  /** Called when someone asks to see a hidden picture, e.g. to log the view. */
  onReveal?: (item: ImageGridItem) => void
  /**
   * Opens a picture your way (your own Sheet with its details) in place of the lightbox: a tile, or the corner button
   * while picking, calls it. The grid remembers which: when your dialog closes, call `restoreFocus()` on the grid's `ref`
   * in its `onCloseAutoFocus` (after `preventDefault()`), since a dialog opened without a trigger has nowhere to return to.
   */
  onOpen?: (item: ImageGridItem, index: number) => void
  /**
   * Draws the picture area of a tile your way, e.g. an AnnotatedImage with the boxes on it, filling the tile's aspect box.
   * The grid keeps the button, its name (the item's `alt`), the shape, picking, and the hidden and failed states. No
   * controls inside: the tile is already the button. Call `onError` when your picture fails.
   */
  renderTile?: (item: ImageGridItem, context: ImageGridTileContext) => React.ReactNode
  /** `restoreFocus()`, for a dialog of your own opened from `onOpen`. */
  ref?: React.Ref<ImageGridHandle>
  labels?: Partial<ImageGridLabels>
  className?: string
}

/**
 * Many pictures as a grid or scroll-snap strip: lazy tiles that keep their aspect, loading, hidden and broken states,
 * picking and a lightbox, or your own view (onOpen) and tile (renderTile). With `selection`, many are picked as toggles
 * and one as a radio group; on demand, a corner check (or Space) starts picking. One Tab stop in every mode: arrows, Home,
 * End move, ↑↓ by row; Enter opens, Space picks while picking.
 */
export function ImageGrid({
  items,
  label,
  layout = "grid",
  aspect = "4/3",
  size = "md",
  loading,
  loadingCount,
  selection = "none",
  selected: selectedProp,
  defaultSelected = [],
  onSelectedChange,
  lightbox = true,
  onReveal,
  onOpen,
  renderTile,
  ref,
  labels: labelsProp,
  className,
}: ImageGridProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const [selectedState, setSelectedState] = React.useState(defaultSelected)
  const selected = selectedProp ?? selectedState
  const [broken, setBroken] = React.useState<Set<string>>(() => new Set())
  const [revealed, setRevealed] = React.useState<Set<string>>(() => new Set())
  const [open, setOpen] = React.useState<number | null>(null)
  const last = React.useRef(0)
  const tiles = React.useRef(new Map<string, HTMLLIElement>())
  const focusTile = React.useRef<string | null>(null)
  // The control that last opened a picture through onOpen: the tile, or the corner button while picking.
  const opener = React.useRef<{ id: string; index: number; zoom: boolean } | null>(null)
  // The tile last picked or cleared, where a Shift press starts its range.
  const anchor = React.useRef<string | null>(null)
  // The tile last focused: where Tab enters the grid again.
  const [current, setCurrent] = React.useState<string | null>(null)
  // Space that started picking on keydown: its keyup must not press the tile (now a toggle) again.
  const spaceStarted = React.useRef(false)
  // onOpen replaces the lightbox: the tiles still open a picture, the app decides how.
  const opens = lightbox || !!onOpen
  const single = selection === "single"
  const onDemand = selection === "multiple-on-demand"
  // On demand, the grid picks while anything is picked; with nothing to open, a tile can only pick, so it always does.
  const picking = onDemand ? selected.length > 0 || !opens : selection !== "none"
  // Set during render, not in an effect, so leaving picking is read out only after it was entered.
  const [pickedOnce, setPickedOnce] = React.useState(false)
  if (onDemand && picking && !pickedOnce) setPickedOnce(true)
  const strip = layout === "strip"

  const markBroken = (id: string) => setBroken((s) => (s.has(id) ? s : new Set(s).add(id)))
  const reveal = (item: ImageGridItem, fromTile: boolean) => {
    if (fromTile) focusTile.current = item.id
    setRevealed((s) => new Set(s).add(item.id))
    onReveal?.(item)
  }
  // The reveal button, or the corner check, gives way to the tile; keep focus on the picture the person was on.
  React.useEffect(() => {
    const id = focusTile.current
    if (!id) return
    focusTile.current = null
    tiles.current.get(id)?.querySelector("button")?.focus()
  }, [revealed, selected])

  const commit = (next: string[]) => {
    if (selectedProp === undefined) setSelectedState(next)
    onSelectedChange?.(next)
  }
  const toggle = (id: string) => {
    const on = selected.includes(id)
    // Pick one is a radio group: picking the picked tile again keeps it. Another tile moves the pick.
    if (single && on) return
    anchor.current = id
    commit(single ? [id] : on ? selected.filter((s) => s !== id) : [...selected, id])
  }
  // Shift on demand: pick every shown tile from the anchor to this one, as photo apps do.
  const pickRange = (id: string) => {
    const from = items.findIndex((x) => x.id === anchor.current)
    const to = items.findIndex((x) => x.id === id)
    if (from < 0) return toggle(id)
    const range = items.slice(Math.min(from, to), Math.max(from, to) + 1).filter(shown)
    anchor.current = id
    commit([...selected, ...range.map((x) => x.id).filter((x) => !selected.includes(x))])
  }
  // One Tab stop in every mode: pick one keeps it on the picked tile; the others on the tile last focused; else the first.
  const shown = (item: ImageGridItem) => !item.restricted || revealed.has(item.id)
  const tabStop = (
    (single
      ? items.find((x) => selected.includes(x.id) && shown(x))
      : items.find((x) => x.id === current && shown(x))) ?? items.find(shown)
  )?.id
  const list = React.useRef<HTMLUListElement>(null)
  // The tiles in the first row: the grid's columns come from CSS (auto-fill), so measure them only when ↑↓ is pressed.
  const columns = () => {
    const kids = list.current?.children ?? []
    let n = 1
    while (n < kids.length && (kids[n] as HTMLElement).offsetTop === (kids[0] as HTMLElement).offsetTop) n++
    return n
  }
  const onTileKey = (e: React.KeyboardEvent, i: number, id: string) => {
    const order = items.filter(shown).map((x) => x.id)
    const at = order.indexOf(id)
    // ↑↓ by row; in one row (a strip), the previous or next tile, as radios do.
    const row = (dir: 1 | -1) => {
      const cols = columns()
      if (cols >= items.length) return order[(at + dir + order.length) % order.length]
      let j = i + dir * cols
      while (items[j] && !shown(items[j]!)) j += dir
      return items[j]?.id
    }
    const to =
      e.key === "ArrowRight"
        ? order[(at + 1) % order.length]
        : e.key === "ArrowLeft"
          ? order[(at - 1 + order.length) % order.length]
          : e.key === "ArrowDown"
            ? row(1)
            : e.key === "ArrowUp"
              ? row(-1)
              : e.key === "Home"
                ? order[0]
                : e.key === "End"
                  ? order.at(-1)
                  : undefined
    if (e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End") e.preventDefault()
    if (to !== undefined) {
      // Pick one moves the pick with focus, as radios do.
      if (single && !selected.includes(to)) toggle(to)
      tiles.current.get(to)?.querySelector<HTMLElement>("[data-slot=image-grid-item]")?.focus()
    } else if (e.key === "Enter" && picking && opens) {
      // While picking, Enter opens, as the corner button does; Space picks.
      e.preventDefault()
      show(i)
    } else if (e.key === " " && onDemand && !picking) {
      // On demand, Space picks this tile and starts picking, as its corner check does.
      e.preventDefault()
      spaceStarted.current = true
      toggle(id)
    }
  }

  const show = (i: number, zoom = false) => {
    if (onOpen) {
      const item = items[i]
      if (!item) return
      opener.current = { id: item.id, index: i, zoom }
      onOpen(item, i)
      return
    }
    last.current = i
    setOpen(i)
  }

  // A dialog opened without a trigger (Radix) has nowhere to return focus; the grid remembers where it was opened from.
  React.useImperativeHandle(ref, () => ({
    restoreFocus: () => {
      const at = opener.current
      if (!at) return false
      // The picture may be gone (deleted from the Sheet): the tile now in its place, or the last one.
      const id = tiles.current.has(at.id) ? at.id : items[Math.min(at.index, items.length - 1)]?.id
      const tile = id === undefined ? undefined : tiles.current.get(id)
      const target =
        (at.zoom && id === at.id ? tile?.querySelector<HTMLElement>("[data-slot=image-grid-zoom]") : null) ??
        tile?.querySelector<HTMLElement>("[data-slot=image-grid-item]") ??
        tile?.querySelector<HTMLElement>("button")
      if (!target) return false
      target.focus()
      return true
    },
  }))

  const listClass = cn(
    strip ? "flex snap-x snap-mandatory scroll-px-1 gap-2 overflow-x-auto p-1" : cn("grid gap-2", gridSizes[size]),
    className,
  )
  const itemClass = cn(strip && cn("shrink-0 snap-start", stripSizes[size]))

  if (loading) {
    const n = loadingCount ?? (strip ? 4 : 8)
    return (
      <div data-slot="image-grid" aria-busy="true">
        <p role="status" className="sr-only">
          {labels.loading}
        </p>
        <ul aria-label={label} className={listClass}>
          {Array.from({ length: n }, (_, i) => (
            <li key={i} className={itemClass}>
              <Bone className={cn("w-full rounded-sm", aspects[aspect])} />
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div data-slot="image-grid">
      {onDemand && (
        <p aria-live="polite" className="sr-only">
          {picking ? labels.picking : pickedOnce ? labels.pickingDone : ""}
        </p>
      )}
      <ul ref={list} role={single ? "radiogroup" : undefined} aria-label={label} className={listClass}>
        {items.map((item, i) => {
          const isSelected = selected.includes(item.id)
          const isBroken = broken.has(item.id)
          const hidden = !!item.restricted && !revealed.has(item.id)
          const interactive = picking || opens
          const face = (
            <span
              className={cn(
                "block w-full overflow-hidden rounded-sm bg-muted",
                aspects[aspect],
                item.restricted && "animate-fade-in",
              )}
            >
              {isBroken ? (
                <Broken name={item.name} label={labels.broken} />
              ) : renderTile ? (
                // The face fills the aspect box; the grid keeps the shape and the failed state.
                <span className="block size-full [&>*]:size-full">
                  {renderTile(item, { onError: () => markBroken(item.id) })}
                </span>
              ) : (
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onError={() => markBroken(item.id)}
                  // A picture that failed before React attached onError (server-rendered) is caught here.
                  ref={(img) => {
                    if (img?.complete && img.naturalWidth === 0 && img.currentSrc) markBroken(item.id)
                  }}
                  className="size-full object-cover"
                />
              )}
            </span>
          )
          return (
            <li
              key={item.id}
              ref={(el) => {
                if (el) tiles.current.set(item.id, el)
                else tiles.current.delete(item.id)
              }}
              role={single ? "none" : undefined}
              className={cn(itemClass, "group/tile")}
            >
              {/* The corner controls sit on the tile, not the cell, so a cell padded for its focus ring moves nothing. */}
              <div className="relative">
                <RestrictedPreview
                  restricted={hidden}
                  reason={item.reason}
                  label={labels.reveal}
                  data-slot="image-grid-reveal"
                  onReveal={() => reveal(item, true)}
                  className={cn("w-full", aspects[aspect])}
                >
                  {interactive ? (
                    <button
                      data-slot="image-grid-item"
                      type="button"
                      role={single ? "radio" : undefined}
                      aria-checked={single ? isSelected : undefined}
                      aria-pressed={picking && !single ? isSelected : undefined}
                      aria-haspopup={picking ? undefined : "dialog"}
                      tabIndex={item.id === tabStop ? 0 : -1}
                      onFocus={() => setCurrent(item.id)}
                      onKeyDown={(e) => onTileKey(e, i, item.id)}
                      onKeyUp={(e) => {
                        if (e.key === " " && spaceStarted.current) {
                          spaceStarted.current = false
                          e.preventDefault()
                        }
                      }}
                      onClick={(e) =>
                        !picking ? show(i) : onDemand && e.shiftKey ? pickRange(item.id) : toggle(item.id)
                      }
                      className="relative block w-full press rounded-sm"
                      // A face of your own may hold more words than the picture's; the tile is named by its alt either way.
                      aria-label={renderTile && !isBroken ? item.alt : undefined}
                    >
                      {face}
                      {picking && <Picked on={isSelected} round={single} />}
                    </button>
                  ) : (
                    face
                  )}
                  {picking && opens && (
                    <button
                      type="button"
                      data-slot="image-grid-zoom"
                      aria-label={labels.viewLarger(item.name)}
                      aria-haspopup="dialog"
                      // Not a Tab stop: Enter on the tile opens.
                      tabIndex={-1}
                      onClick={() => show(i, true)}
                      className={cn(
                        "absolute top-0 right-0 flex size-(--h-md) press items-center justify-center rounded-sm text-foreground",
                        // On a small tile the plate sits in the corner of its 44 px target, so it covers less of the picture.
                        size === "sm" && "items-start justify-end p-2",
                      )}
                    >
                      {/* A small plate under the icon, so it reads on any picture without covering the corner. */}
                      <span
                        className={cn(
                          "flex items-center justify-center bg-card ring-1 ring-border",
                          size === "sm" ? "size-6 rounded-2xs" : "size-8 rounded-xs",
                        )}
                      >
                        <ZoomIn aria-hidden="true" className="size-4" />
                      </span>
                    </button>
                  )}
                  {onDemand && !picking && (
                    <button
                      type="button"
                      data-slot="image-grid-pick"
                      aria-label={labels.pick(item.name)}
                      aria-pressed={false}
                      // Not a Tab stop: Space on the tile picks.
                      tabIndex={-1}
                      onClick={() => {
                        // The check leaves once picking starts; focus goes to the tile, now a pressed toggle.
                        focusTile.current = item.id
                        toggle(item.id)
                      }}
                      className={cn(
                        // 36 px with a mouse, 44 on touch; the box sits where the picked mark will, 8 px in.
                        "absolute top-0 left-0 flex size-(--h-sm) press items-start justify-start rounded-sm p-2",
                        "transition-opacity duration-(--motion-fast) ease-(--ease-standard) motion-reduce:transition-none",
                        // Out of sight only with a mouse and no touch screen, and only until the tile is hovered or focused.
                        "[@media(pointer:fine)_and_(not_(any-pointer:coarse))]:not-group-hover/tile:not-group-focus-within/tile:opacity-0",
                      )}
                    >
                      {/* The unpicked mark's empty box, filled with the card so it reads on dark pictures; no check until picked. */}
                      <span
                        aria-hidden="true"
                        className="block size-6 rounded-2xs bg-card ring-2 ring-card outline-1 outline-foreground ring-inset"
                      />
                    </button>
                  )}
                </RestrictedPreview>
              </div>
            </li>
          )
        })}
      </ul>

      {lightbox && !onOpen && (
        <Lightbox
          items={items}
          index={open}
          onIndexChange={show}
          onClose={() => setOpen(null)}
          // Back to the tile of the picture last shown, which may not be the one that opened it.
          onCloseAutoFocus={(e) => {
            e.preventDefault()
            const item = items[last.current]
            if (item) tiles.current.get(item.id)?.querySelector("button")?.focus()
          }}
          broken={broken}
          onBroken={markBroken}
          revealed={revealed}
          onReveal={(item) => reveal(item, false)}
          labels={labels}
        />
      )}
    </div>
  )
}

/** A picture that could not load: the image-off icon and the file name, in the tile's shape. */
function Broken({ name, label, large }: { name: string; label: string; large?: boolean }) {
  return (
    <span
      className={cn(
        "flex size-full flex-col items-center justify-center gap-2 p-2 text-center text-muted-foreground",
        large ? "text-sm" : "text-xs",
      )}
    >
      <ImageOff aria-hidden="true" className={large ? "size-6" : "size-5"} />
      <span className="line-clamp-2 break-all">
        <span className="sr-only">{label}: </span>
        {name}
      </span>
    </span>
  )
}

/**
 * Picked: a ring in the focus ink with a card-coloured line inside it, so it shows on light and dark pictures, and a mark:
 * a box with a check when many can be picked, a round radio with a dot when only one can.
 */
function Picked({ on, round }: { on: boolean; round?: boolean }) {
  const swap = "transition-opacity duration-(--motion-fast) ease-(--ease-standard)"
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 rounded-sm ring-4 ring-ring ring-inset",
          swap,
          on ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-1 rounded-xs ring-2 ring-card ring-inset",
          swap,
          on ? "opacity-100" : "opacity-0",
        )}
      />
      {round ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-2 left-2 flex size-6 items-center justify-center rounded-full",
            "transition-colors duration-(--motion-fast) ease-(--ease-standard)",
            on ? "bg-primary ring-1 ring-card" : "ring-2 ring-card outline-1 outline-foreground ring-inset",
          )}
        >
          <span className={cn("size-2 rounded-full bg-primary-foreground", swap, on ? "opacity-100" : "opacity-0")} />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-2 left-2 flex size-6 items-center justify-center rounded-2xs ring-1",
            "transition-colors duration-(--motion-fast) ease-(--ease-standard)",
            // Not picked: an empty box, a card-coloured line with a foreground edge, so it reads on light and dark pictures
            // without becoming a solid square.
            on
              ? "bg-primary text-primary-foreground ring-card"
              : "text-transparent ring-2 ring-card outline-1 outline-foreground ring-inset",
          )}
        >
          <Check className="size-4" />
        </span>
      )}
    </>
  )
}

function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  onCloseAutoFocus,
  broken,
  onBroken,
  revealed,
  onReveal,
  labels,
}: {
  items: ImageGridItem[]
  index: number | null
  onIndexChange: (i: number) => void
  onClose: () => void
  onCloseAutoFocus: (e: Event) => void
  broken: Set<string>
  onBroken: (id: string) => void
  revealed: Set<string>
  onReveal: (item: ImageGridItem) => void
  labels: ImageGridLabels
}) {
  const content = React.useRef<HTMLDivElement>(null)
  // Keep the last picture while the dialog fades out, instead of an empty frame.
  // State set during render rather than a ref, so the React Compiler can see what the markup depends on.
  const [shown, setShown] = React.useState(index ?? 0)
  if (index !== null && index !== shown) setShown(index)
  const i = index ?? shown
  const item = items[i]
  const total = items.length
  const go = (to: number) => to >= 0 && to < total && onIndexChange(to)

  // ← and → move between pictures; not while typing (a caption field inside the dialog keeps its arrows).
  React.useEffect(() => {
    if (index === null) return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, select, [contenteditable='true']")) return
      if (e.key === "ArrowLeft") {
        e.preventDefault()
        go(index - 1)
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        go(index + 1)
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  })

  // Reaching either end disables that button; focus moves to the dialog instead of falling out of it.
  React.useEffect(() => {
    const a = document.activeElement as HTMLButtonElement | null
    if (index !== null && (!a || a === document.body || a.disabled)) content.current?.focus()
  }, [index])

  if (!item) return null
  const hidden = !!item.restricted && !revealed.has(item.id)
  return (
    <Dialog open={index !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        ref={content}
        closeLabel={labels.close}
        onCloseAutoFocus={onCloseAutoFocus}
        className="max-w-4xl gap-3 max-sm:p-4"
      >
        <div className="flex min-w-0 flex-col gap-1 pr-8">
          <DialogTitle className="truncate">{item.name}</DialogTitle>
          <DialogDescription className="tabular-nums">{labels.position(i + 1, total)}</DialogDescription>
        </div>
        {/* Moving with the arrows changes the title without moving focus, so say where we are. */}
        <p aria-live="polite" className="sr-only">
          {index !== null ? `${item.name}, ${labels.position(i + 1, total)}` : ""}
        </p>
        <div className="flex aspect-4/3 max-h-[65dvh] w-full items-center justify-center overflow-hidden rounded-sm bg-muted">
          {hidden ? (
            <RestrictedPreview
              key={item.id}
              restricted
              reason={item.reason}
              label={labels.reveal}
              onReveal={() => onReveal(item)}
              className="size-full"
            >
              {null}
            </RestrictedPreview>
          ) : broken.has(item.id) ? (
            <Broken name={item.name} label={labels.broken} large />
          ) : (
            <img
              key={item.id}
              src={item.fullSrc ?? item.src}
              alt={item.alt}
              decoding="async"
              onError={() => onBroken(item.id)}
              className="size-full animate-fade-in object-contain"
            />
          )}
        </div>
        {item.caption && <p className="text-sm text-muted-foreground">{item.caption}</p>}
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" onClick={() => go(i - 1)} disabled={i === 0}>
            <ChevronLeft aria-hidden="true" />
            {labels.previous}
          </Button>
          <Button variant="outline" onClick={() => go(i + 1)} disabled={i === total - 1}>
            {labels.next}
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
