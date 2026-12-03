// @syncrobotic/sortable v0.69.0 · update: npx shadcn add @syncrobotic/sortable --overwrite
"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type Active,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/syncrobotic/ui/dropdown-menu"

type ItemCtx = {
  id: UniqueIdentifier
  attributes: ReturnType<typeof useSortable>["attributes"]
  listeners: ReturnType<typeof useSortable>["listeners"]
  isDragging: boolean
  /** Where the item sits now, from 1, following a drag as it goes. */
  position: number
}
const SortableItemContext = React.createContext<ItemCtx | null>(null)
type ListCtx = {
  ids: UniqueIdentifier[]
  layout: "list" | "grid"
  labels: Required<SortableLabels>
  move: (id: UniqueIdentifier, by: -1 | 1) => void
  /** A new press or key: whatever comes next is not a drag's own click. */
  freshInput: () => void
  /** Whether a drag started since the last press or key; asking clears it, as the click that ends a drag is its last. */
  takeDrag: () => boolean
}
const SortableListContext = React.createContext<ListCtx | null>(null)
// Whether a drag overlay follows the pointer; without one the item itself does.
const OverlayContext = React.createContext(false)
// Where the item dragged without an overlay was let go, so it settles into its place from there instead of jumping.
type Drop = { id: UniqueIdentifier; left: number; top: number }
const DropContext = React.createContext<((id: UniqueIdentifier) => Drop | null) | null>(null)
const noop = () => () => {}

export type SortableLabels = {
  /** On lifting an item: "Picked up Dock A. Position 2 of 5." */
  pickedUp: (name: string, position: number, total: number) => string
  /** On each move. */
  moved: (name: string, position: number, total: number) => string
  /** On dropping it over a place. */
  droppedAt: (name: string, position: number, total: number) => string
  /** On dropping it nowhere. */
  dropped: (name: string) => string
  /** On Escape. */
  cancelled: (name: string) => string
  /** Read when a handle takes focus: how to move with the keyboard. */
  instructions: string
  /** In the menu a click or tap on a handle opens, in a list: one place up. */
  moveUp?: string
  /** One place down, in a list. */
  moveDown?: string
  /** One place back, in a grid. */
  moveEarlier?: string
  /** One place on, in a grid. */
  moveLater?: string
}

export const defaultSortableLabels: SortableLabels = {
  pickedUp: (name, position, total) => `Picked up ${name}. Position ${position} of ${total}.`,
  moved: (name, position, total) => `${name} moved to position ${position} of ${total}.`,
  droppedAt: (name, position, total) => `${name} dropped at position ${position} of ${total}.`,
  dropped: (name) => `${name} dropped.`,
  cancelled: (name) => `Moving ${name} cancelled.`,
  instructions: "To reorder, press Space, move with the arrow keys, press Space again to drop, or Escape to cancel.",
  moveUp: "Move up",
  moveDown: "Move down",
  moveEarlier: "Move earlier",
  moveLater: "Move later",
}

/**
 * A list or grid people reorder by dragging a handle, by touch or by keyboard, with announcements (dnd-kit). Space
 * lifts, arrows move, Space drops, Escape cancels. Each move names the item via `getLabel`. Order is yours:
 * `onValueChange` gets the array. A click or tap on a handle opens Move up and Move down, so no move needs a drag.
 */
export function Sortable<T>({
  value,
  onValueChange,
  getId,
  getLabel,
  layout = "list",
  renderOverlay,
  labels,
  className,
  children,
}: {
  value: T[]
  onValueChange: (next: T[]) => void
  getId: (item: T) => UniqueIdentifier
  getLabel?: (item: T) => string
  layout?: "list" | "grid"
  /** A copy that follows the pointer while the item stays as a faded placeholder. Without it the item itself follows. */
  renderOverlay?: (item: T) => React.ReactNode
  /** What screen readers hear while an item moves, to translate it. */
  labels?: Partial<SortableLabels>
  className?: string
  children: React.ReactNode
}) {
  const l = { ...defaultSortableLabels, ...labels } as Required<SortableLabels>
  const [active, setActive] = React.useState<UniqueIdentifier | null>(null)
  const [said, setSaid] = React.useState("")
  const dragged = React.useRef(false)
  // The place last announced. dnd-kit reports the lifted item over its own place as soon as it is picked up; that is no
  // move, so it is not announced as one (only a return to it after moving away is).
  const lastOver = React.useRef<UniqueIdentifier | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const ids = value.map(getId)
  const nameOf = (id: UniqueIdentifier) => {
    const item = value.find((v) => getId(v) === id)
    return item && getLabel ? getLabel(item) : String(id)
  }
  const freshInput = () => {
    dragged.current = false
  }
  const takeDrag = () => {
    const was = dragged.current
    dragged.current = false
    return was
  }
  const move = (id: UniqueIdentifier, by: -1 | 1) => {
    const from = ids.indexOf(id)
    const to = from + by
    if (from < 0 || to < 0 || to >= ids.length) return
    onValueChange(arrayMove(value, from, to))
    setSaid(l.moved(nameOf(id), to + 1, ids.length))
  }
  const dropped = React.useRef<Drop | null>(null)
  const keepDrop = (a: Active) => {
    const at = a.rect.current.translated
    dropped.current = at ? { id: a.id, left: at.left, top: at.top } : null
  }
  // Read once, by the item that was let go.
  const takeDrop = (id: UniqueIdentifier) => {
    const d = dropped.current
    if (d?.id !== id) return null
    dropped.current = null
    return d
  }
  const onDragEnd = (e: DragEndEvent) => {
    keepDrop(e.active)
    setActive(null)
    if (!e.over || e.active.id === e.over.id) return
    onValueChange(arrayMove(value, ids.indexOf(e.active.id), ids.indexOf(e.over.id)))
  }
  const activeItem = active !== null ? value.find((v) => getId(v) === active) : undefined
  // The overlay is position: fixed. Rendered in place, any transformed ancestor (an entrance animation, a sheet) becomes
  // its containing block and it drifts away from the pointer, so it lives on <body>.
  const mounted = React.useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
  const overlay = (
    <DragOverlay dropAnimation={{ duration: 200, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
      {activeItem !== undefined && renderOverlay ? (
        <div className="rounded-sm shadow-float">{renderOverlay(activeItem)}</div>
      ) : null}
    </DragOverlay>
  )
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(e) => {
        dragged.current = true
        setActive(e.active.id)
      }}
      onDragEnd={onDragEnd}
      onDragCancel={(e) => {
        keepDrop(e.active)
        setActive(null)
      }}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) => {
            lastOver.current = active.id
            return l.pickedUp(nameOf(active.id), ids.indexOf(active.id) + 1, ids.length)
          },
          onDragOver: ({ active, over }) => {
            if (!over || over.id === lastOver.current) return undefined
            lastOver.current = over.id
            return l.moved(nameOf(active.id), ids.indexOf(over.id) + 1, ids.length)
          },
          onDragEnd: ({ active, over }) =>
            over ? l.droppedAt(nameOf(active.id), ids.indexOf(over.id) + 1, ids.length) : l.dropped(nameOf(active.id)),
          onDragCancel: ({ active }) => l.cancelled(nameOf(active.id)),
        },
        screenReaderInstructions: { draggable: l.instructions },
      }}
    >
      <SortableListContext.Provider value={{ ids, layout, labels: l, move, freshInput, takeDrag }}>
        <DropContext.Provider value={takeDrop}>
          <OverlayContext.Provider value={!!renderOverlay}>
            <SortableContext
              items={ids}
              strategy={layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy}
            >
              <ul
                data-slot="sortable"
                className={cn(
                  layout === "grid" ? "grid grid-cols-2 gap-2 sm:grid-cols-3" : "flex flex-col gap-2",
                  className,
                )}
              >
                {children}
              </ul>
            </SortableContext>
          </OverlayContext.Provider>
        </DropContext.Provider>
      </SortableListContext.Provider>
      {/* A move from a handle's menu, read as a drag's moves are. */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {said}
      </div>
      {renderOverlay && mounted ? createPortal(overlay, document.body) : null}
    </DndContext>
  )
}

/** One reorderable entry. Put a SortableHandle inside it; the rest of the row stays clickable. */
export function SortableItem({
  id,
  className,
  children,
}: {
  id: UniqueIdentifier
  className?: string
  children: React.ReactNode
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging, newIndex } = useSortable({ id })
  const overlay = React.useContext(OverlayContext)
  const takeDrop = React.useContext(DropContext)
  const node = React.useRef<HTMLLIElement | null>(null)
  // Dropped without an overlay, dnd-kit puts the item straight into its place. Start it where it was let go and ease it
  // in, at the Move pattern's pace (instant under reduced motion, where the theme sets the tokens to 0).
  React.useLayoutEffect(() => {
    const el = node.current
    if (isDragging || overlay || !el?.animate) return
    const d = takeDrop?.(id)
    if (!d) return
    const now = el.getBoundingClientRect()
    const dx = d.left - now.left
    const dy = d.top - now.top
    if (!dx && !dy) return
    const cs = getComputedStyle(el)
    const time = cs.getPropertyValue("--motion-base").trim()
    const ms = time.endsWith("ms") ? parseFloat(time) : parseFloat(time) * 1000
    el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
      duration: ms || 0,
      easing: cs.getPropertyValue("--ease-standard").trim() || undefined,
    })
  }, [isDragging, overlay, takeDrop, id])
  return (
    <li
      ref={(el) => {
        node.current = el
        setNodeRef(el)
      }}
      data-slot="sortable-item"
      data-dragging={isDragging || undefined}
      // The item under the pointer moves with it, untransitioned; the others glide aside.
      style={{
        transform: CSS.Translate.toString(transform),
        transition: isDragging && !overlay ? undefined : transition,
      }}
      className={cn(
        "relative data-[dragging]:z-10",
        // With an overlay the item stays behind as a faded placeholder; without one it is what you drag, so it lifts.
        overlay
          ? "data-[dragging]:opacity-40"
          : "data-[dragging]:rounded-sm data-[dragging]:bg-card data-[dragging]:shadow-float",
        className,
      )}
    >
      <SortableItemContext.Provider value={{ id, attributes, listeners, isDragging, position: newIndex + 1 }}>
        {children}
      </SortableItemContext.Provider>
    </li>
  )
}

/**
 * The place of the enclosing SortableItem, from 1: a number shown on each item ("1", "Step 2"). It follows a drag as it
 * goes, so the numbers move with the order instead of waiting for the drop.
 */
export function SortablePosition({
  format = (n) => n,
}: {
  /** Writes the number, e.g. (n) => `Step ${n}`. Left out, the bare number. */
  format?: (position: number) => React.ReactNode
}) {
  const position = React.useContext(SortableItemContext)?.position ?? 0
  return <>{format(position)}</>
}

/**
 * The grip people drag or focus to move the item. 44 px on touch. A click or tap with no drag opens a menu that moves it
 * one place, so no move needs a drag (WCAG 2.5.7); the keyboard lifts it with Space.
 */
export function SortableHandle({ label, className }: { label: string; className?: string }) {
  const ctx = React.useContext(SortableItemContext)
  const list = React.useContext(SortableListContext)
  const [open, setOpen] = React.useState(false)
  const handle = (
    <button
      data-slot="sortable-handle"
      type="button"
      aria-label={label}
      {...ctx?.attributes}
      {...ctx?.listeners}
      className={cn(
        // scroll-my-2: focused at the edge of a scrolling list, it is scrolled in with room for its focus ring.
        "flex size-(--h-sm) shrink-0 press cursor-grab touch-none scroll-my-2 items-center justify-center rounded-2xs text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing",
        className,
      )}
      onPointerDown={(e) => {
        list?.freshInput()
        ctx?.listeners?.onPointerDown?.(e)
        // The menu's trigger keeps a press from focusing the button; a mouse press focuses it, as any button's does.
        if (e.pointerType === "mouse") e.currentTarget.focus({ preventScroll: true })
      }}
      onKeyDown={(e) => {
        if (!ctx?.isDragging) list?.freshInput()
        ctx?.listeners?.onKeyDown?.(e)
      }}
      onClick={() => {
        // A drag's own click (a keyboard drop's Space) is no request for the menu.
        if (list && !list.takeDrag()) setOpen(true)
      }}
    >
      <GripVertical aria-hidden="true" className="size-4" />
    </button>
  )
  if (!list || !ctx) return handle
  const at = list.ids.indexOf(ctx.id)
  const grid = list.layout === "grid"
  return (
    // Opened only by the click above: Radix's trigger opens on a press, which is also how a drag starts. Not modal: two
    // actions on one row need not hide the page from screen readers.
    <DropdownMenu modal={false} open={open} onOpenChange={(next) => !next && setOpen(false)}>
      <DropdownMenuTrigger asChild>{handle}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-40">
        <DropdownMenuItem disabled={at <= 0} onSelect={() => list.move(ctx.id, -1)}>
          {grid ? list.labels.moveEarlier : list.labels.moveUp}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={at >= list.ids.length - 1} onSelect={() => list.move(ctx.id, 1)}>
          {grid ? list.labels.moveLater : list.labels.moveDown}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
