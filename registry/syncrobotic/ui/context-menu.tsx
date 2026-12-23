// @syncrobotic/context-menu v0.85.0 · update: npx shadcn add @syncrobotic/context-menu --overwrite
"use client"

import * as React from "react"
import { ContextMenu as ContextPrimitive, DropdownMenu as DropdownPrimitive, Slot } from "radix-ui"
import { Check, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { getLastInput, trackInputModality } from "@/registry/syncrobotic/lib/input-modality"

/** A point in the viewport (a pointer's clientX and clientY), or a rect such as a selected shape's getBoundingClientRect(). */
export type ContextMenuAnchor = { x: number; y: number } | DOMRect

// The parts render Radix ContextMenu, or, under an anchored root, Radix DropdownMenu: the same menu parts and props.
const parts: Pick<
  typeof ContextPrimitive,
  | "Group"
  | "RadioGroup"
  | "Sub"
  | "Portal"
  | "Content"
  | "Item"
  | "CheckboxItem"
  | "RadioItem"
  | "ItemIndicator"
  | "SubTrigger"
  | "SubContent"
  | "Label"
  | "Separator"
> = ContextPrimitive
const dropdownParts: typeof parts = DropdownPrimitive
// null: opened by right-click; a boolean (modal): opened at an anchor.
const Anchored = React.createContext<boolean | null>(null)
const useParts = () => (React.useContext(Anchored) === null ? parts : dropdownParts)

/**
 * Actions on an item by right-click or long press, styled exactly like the dropdown menu; a shortcut to actions that
 * are also on a visible control. Shift+F10 and the Menu key open it too. Nobody can see a context menu exists, so never
 * put an action only here.
 * With `open`, the caller opens it at `anchor`, no trigger: at the pointer from your own contextmenu handler (or nothing
 * for that event), or at a selected shape's rect on Shift+F10 or the Menu key. Focus returns to what had it on close. With `modal={false}` the menu closes when the page scrolls.
 */
export function ContextMenu({
  open,
  anchor,
  onOpenChange,
  modal = true,
  dir,
  children,
}: React.ComponentProps<typeof ContextPrimitive.Root> & {
  /** Controlled: open at `anchor`. Leave it out for a menu opened by its ContextMenuTrigger. */
  open?: boolean
  /** Where it opens while `open`. It may be left out once closed; the menu stays put while it fades. */
  anchor?: ContextMenuAnchor
}) {
  const [at, setAt] = React.useState(anchor)
  if (anchor && anchor !== at) setAt(anchor)
  const [opened, setOpened] = React.useState(false)
  const shown = open ?? opened
  const change = (o: boolean) => {
    setOpened(o)
    onOpenChange?.(o)
  }
  // A non-modal menu sits at a viewport point, so a scroll would leave it away from what it acts on: it closes, as an
  // OS menu does. A modal menu locks the scroll.
  React.useEffect(() => {
    if (modal || !shown) return
    const onScroll = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest("[role=menu]"))) change(false)
    }
    addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => removeEventListener("scroll", onScroll, { capture: true })
  })
  if (open === undefined)
    return (
      <ContextPrimitive.Root open={opened} onOpenChange={change} modal={modal} dir={dir}>
        {children}
      </ContextPrimitive.Root>
    )
  const r = at && "width" in at ? at : { x: at?.x ?? 0, y: at?.y ?? 0, width: 0, height: 0 }
  return (
    <DropdownPrimitive.Root open={open} onOpenChange={onOpenChange} modal={modal} dir={dir}>
      <DropdownPrimitive.Trigger asChild>
        {/* The menu's anchor: a box at the point or rect, never seen or focused. */}
        <span
          aria-hidden="true"
          data-slot="context-menu-anchor"
          className="pointer-events-none fixed"
          style={{ left: r.x, top: r.y, width: r.width, height: r.height }}
        />
      </DropdownPrimitive.Trigger>
      <Anchored.Provider value={modal}>{children}</Anchored.Provider>
    </DropdownPrimitive.Root>
  )
}
/**
 * The area that opens the menu. Use `asChild` on the row or card it belongs to; it should be focusable for Shift+F10.
 * Under an anchored root it opens nothing itself and renders its child as it is: the caller opens the menu.
 */
export function ContextMenuTrigger({ asChild, ...props }: React.ComponentProps<typeof ContextPrimitive.Trigger>) {
  if (React.useContext(Anchored) !== null)
    return asChild ? (
      <Slot.Root data-slot="context-menu-trigger" {...props} />
    ) : (
      <span data-slot="context-menu-trigger" {...props} />
    )
  return <ContextPrimitive.Trigger data-slot="context-menu-trigger" asChild={asChild} {...props} />
}
export function ContextMenuGroup(props: React.ComponentProps<typeof ContextPrimitive.Group>) {
  const P = useParts()
  return <P.Group {...props} />
}
export function ContextMenuRadioGroup(props: React.ComponentProps<typeof ContextPrimitive.RadioGroup>) {
  const P = useParts()
  return <P.RadioGroup {...props} />
}
export function ContextMenuSub(props: React.ComponentProps<typeof ContextPrimitive.Sub>) {
  const P = useParts()
  return <P.Sub {...props} />
}

// How the menu was opened: keys or a pointer, the last one used anywhere on the page (the same as DropdownMenu). Opened by
// a right-click, the list shows no ring until a key moves in it; opened with Shift+F10 or the Menu key, the ring is there at once.
trackInputModality()

// The panel: identical to DropdownMenuContent, so the two menus cannot be told apart.
const panel =
  "group/menu z-50 min-w-48 overflow-hidden rounded-md bg-popover p-1 text-popover-foreground shadow-overlay ring-1 ring-border data-[state=open]:animate-appear data-[state=closed]:animate-disappear"

/**
 * Remembers whether the keyboard or the mouse moved last (data-nav), like DropdownMenuContent. It lives inside the portal,
 * which Radix renders only while the menu is open, so each opening starts from how this one was opened.
 */
function useNav(
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>,
  onPointerMove?: React.PointerEventHandler<HTMLDivElement>,
) {
  const [nav, setNav] = React.useState<"key" | "pointer">(getLastInput)
  return {
    "data-nav": nav,
    onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
      setNav("key")
      onKeyDown?.(e)
    },
    onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "mouse") setNav("pointer")
      onPointerMove?.(e)
    },
  }
}

/**
 * Opened at an anchor, focus goes back on close to what had it before opening, not to the hidden anchor; after a press
 * outside it stays where the press put it, as Radix does for a dropdown.
 */
function useFocusReturn(
  modal: boolean | null,
  onOpenAutoFocus?: (e: Event) => void,
  onCloseAutoFocus?: (e: Event) => void,
  onInteractOutside?: React.ComponentProps<typeof ContextPrimitive.Content>["onInteractOutside"],
) {
  const back = React.useRef<Element | null>(null)
  const outside = React.useRef(false)
  // A layout effect runs before Radix moves focus into the menu.
  React.useLayoutEffect(() => {
    back.current = document.activeElement
  }, [])
  // Focus goes back a tick after the close, so a menu opened in that tick (a quick second right-click) already has it.
  const closeAutoFocus = (e: Event) => {
    onCloseAutoFocus?.(e)
    const now = document.activeElement
    if (now?.closest("[role=menu]") && !(e.currentTarget as Node).contains(now)) e.preventDefault()
  }
  if (modal === null) return { onOpenAutoFocus, onCloseAutoFocus: closeAutoFocus, onInteractOutside }
  return {
    "aria-labelledby": undefined,
    align: "start" as const,
    sideOffset: 2,
    // From the keys, the first item takes focus, even when the root mounted with the key press that opened it, before
    // Radix could hear the key.
    onOpenAutoFocus: (e: Event) => {
      onOpenAutoFocus?.(e)
      if (e.defaultPrevented || getLastInput() !== "key") return
      const first = (e.currentTarget as HTMLElement).querySelector<HTMLElement>("[role^=menuitem]:not([data-disabled])")
      if (!first) return
      e.preventDefault()
      first.focus()
    },
    onCloseAutoFocus: (e: Event) => {
      closeAutoFocus(e)
      if (e.defaultPrevented) return
      e.preventDefault()
      if (!outside.current && back.current instanceof HTMLElement) back.current.focus({ preventScroll: true })
    },
    onInteractOutside: (e: Parameters<NonNullable<typeof onInteractOutside>>[0]) => {
      onInteractOutside?.(e)
      const o = e.detail.originalEvent as PointerEvent
      if (!modal || o.button === 2 || (o.button === 0 && o.ctrlKey)) outside.current = true
    },
  }
}

function Panel({
  className,
  onKeyDown,
  onPointerMove,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onInteractOutside,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.Content> & { onOpenAutoFocus?: (e: Event) => void }) {
  const P = useParts()
  const nav = useNav(onKeyDown, onPointerMove)
  const focus = useFocusReturn(React.useContext(Anchored), onOpenAutoFocus, onCloseAutoFocus, onInteractOutside)
  return <P.Content data-slot="context-menu-content" {...nav} {...focus} className={cn(panel, className)} {...props} />
}

function SubPanel({
  className,
  onKeyDown,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.SubContent>) {
  const P = useParts()
  const nav = useNav(onKeyDown, onPointerMove)
  return <P.SubContent data-slot="context-menu-sub-content" {...nav} className={cn(panel, className)} {...props} />
}

/**
 * The list remembers whether the keyboard or the mouse moved last (data-nav): the highlighted item shows a ring only in
 * keyboard use, and keeps the calm fill under the pointer.
 */
export function ContextMenuContent(props: React.ComponentProps<typeof ContextPrimitive.Content>) {
  const P = useParts()
  return (
    <P.Portal>
      <Panel {...props} />
    </P.Portal>
  )
}

/** A submenu's panel. Keep submenus to one level and a few items: a long one is a dialog or a page. */
export function ContextMenuSubContent(props: React.ComponentProps<typeof ContextPrimitive.SubContent>) {
  const P = useParts()
  return (
    <P.Portal>
      <SubPanel {...props} />
    </P.Portal>
  )
}

// The keyboard position is a 2 px ring inside the item, beside the fill: the fill alone is 1.2:1 and cannot be found.
// It shows only in keyboard use (data-nav on the panel), so an item under the pointer keeps the calm fill. Radix moves
// focus to the item on hover too, so the browser's own focus outline is off; this ring replaces it. Same as DropdownMenu.
const item =
  "relative flex h-(--h-md) cursor-pointer select-none items-center gap-2 rounded-sm px-3 text-sm outline-none transition-colors duration-(--motion-fast) ease-(--ease-standard) focus:bg-accent group-data-[nav=key]/menu:focus:outline-solid group-data-[nav=key]/menu:focus:outline-2 group-data-[nav=key]/menu:focus:-outline-offset-2 group-data-[nav=key]/menu:focus:outline-ring data-[disabled]:pointer-events-none data-[disabled]:text-disabled aria-disabled:text-disabled [&_svg]:size-4 [&_svg]:shrink-0"

// In a panel with any tick row, the other rows start their words where the ticked rows do (as macOS menus do); a row
// that leads with an icon keeps it in that slot. A submenu's panel decides by its own rows.
const inset =
  "group-has-[[role=menuitemcheckbox],[role=menuitemradio]]/menu:not-has-[>svg:first-child]:pl-[calc(var(--spacing)*9)]"

/** `tone="danger"` items use danger text; keep them last, after a separator. */
export function ContextMenuItem({
  className,
  tone,
  destructive,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.Item> & {
  /** `neutral` (the default) or `danger`, for an item that deletes or cannot be undone. */
  tone?: "neutral" | "danger"
  /** @deprecated Use `tone="danger"`: tone names a meaning, as on Button. Still works until the next minor release. */
  destructive?: boolean
}) {
  const P = useParts()
  const t = tone ?? (destructive ? "danger" : "neutral")
  return (
    <P.Item
      data-slot="context-menu-item"
      data-tone={t}
      className={cn(item, inset, t === "danger" && "text-danger focus:bg-danger-subtle", className)}
      {...props}
    />
  )
}

/** The tick, in a leading slot the width of an item's icon, so the shortcut column stays free on every row. */
function Tick() {
  const P = useParts()
  return (
    <span className="flex size-4 shrink-0 items-center">
      <P.ItemIndicator>
        <Check aria-hidden="true" />
      </P.ItemIndicator>
    </span>
  )
}

export function ContextMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.CheckboxItem>) {
  const P = useParts()
  return (
    <P.CheckboxItem data-slot="context-menu-checkbox-item" className={cn(item, className)} {...props}>
      <Tick />
      {children}
    </P.CheckboxItem>
  )
}

/** One of a ContextMenuRadioGroup. The chosen one is ticked, like a checkbox item: one mark for "selected" across the kit. */
export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.RadioItem>) {
  const P = useParts()
  return (
    <P.RadioItem data-slot="context-menu-radio-item" className={cn(item, className)} {...props}>
      <Tick />
      {children}
    </P.RadioItem>
  )
}

/** Opens a submenu: → or Enter opens it, ← closes it. It stays filled while its submenu is open. */
export function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ContextPrimitive.SubTrigger>) {
  const P = useParts()
  return (
    <P.SubTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(item, inset, "data-[state=open]:bg-accent", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ml-auto text-muted-foreground" />
    </P.SubTrigger>
  )
}

export function ContextMenuLabel({ className, ...props }: React.ComponentProps<typeof ContextPrimitive.Label>) {
  const P = useParts()
  return <P.Label className={cn("px-3 py-2 text-xs text-muted-foreground", inset, className)} {...props} />
}

export function ContextMenuSeparator({ className, ...props }: React.ComponentProps<typeof ContextPrimitive.Separator>) {
  const P = useParts()
  return <P.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

/** The keys, at the row's end: text ("⌘C") or Kbd caps. One column across item, checkbox and radio rows. */
export function ContextMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("ml-auto flex items-center gap-1 text-xs text-muted-foreground", className)} {...props} />
}
