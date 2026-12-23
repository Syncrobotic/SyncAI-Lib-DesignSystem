// @syncrobotic/dropdown-menu v0.85.0 · update: npx shadcn add @syncrobotic/dropdown-menu --overwrite
"use client"

import * as React from "react"
import { DropdownMenu as MenuPrimitive } from "radix-ui"
import { Check, ChevronRight, Ellipsis } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/syncrobotic/ui/button"
import { getLastInput, trackInputModality } from "@/registry/syncrobotic/lib/input-modality"

/**
 * A menu of actions on an item, opened from a button; destructive actions last. ↑↓ move, Enter runs, Escape closes and
 * returns focus to the button. To pick a value, use a Select.
 */
export const DropdownMenu = MenuPrimitive.Root
/** The button that opens the menu. With `asChild`, a kit child (Button) keeps its own data-slot. */
export function DropdownMenuTrigger(props: React.ComponentProps<typeof MenuPrimitive.Trigger>) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

export type DropdownMenuMoreLabels = {
  /** A toolbar's or a card's own menu. */
  more: string
  /** A row's menu, named after the row so a screen reader tells one row's ⋯ from the next. */
  moreFor: (name: string) => string
}

export const defaultDropdownMenuMoreLabels: DropdownMenuMoreLabels = {
  more: "More actions",
  moreFor: (name) => `More actions for ${name}`,
}

/**
 * The ⋯ button for a menu of more actions, a ghost icon button. In a row give `name` ("More actions for Patrol dog 7F3A");
 * a view-settings menu takes `aria-label="View options"`. `size="icon-sm"` in a row or toolbar; the default 44 by a field.
 */
export function DropdownMenuMoreTrigger({
  name,
  labels,
  size = "icon",
  ...props
}: Omit<React.ComponentProps<"button">, "children"> & {
  /** What the row is: a robot's name, a person's name or email. Leave it out in a toolbar. */
  name?: string
  size?: "icon" | "icon-sm"
  /** The words it says, to translate them. An `aria-label` wins over them. */
  labels?: Partial<DropdownMenuMoreLabels>
}) {
  const l = { ...defaultDropdownMenuMoreLabels, ...labels }
  return (
    <MenuPrimitive.Trigger asChild>
      <Button
        data-slot="dropdown-menu-more"
        variant="ghost"
        size={size}
        aria-label={name === undefined ? l.more : l.moreFor(name)}
        {...props}
      >
        <Ellipsis aria-hidden="true" />
      </Button>
    </MenuPrimitive.Trigger>
  )
}
export const DropdownMenuGroup = MenuPrimitive.Group
/** One of several, like a segmented control folded into a menu: a check beside the chosen item. */
export const DropdownMenuRadioGroup = MenuPrimitive.RadioGroup
export const DropdownMenuSub = MenuPrimitive.Sub

// How the list was opened: keys or a pointer, the last one used anywhere on the page. Opened by a click, the list shows no
// ring until a key moves in it; opened from the keyboard, the ring is there at once.
trackInputModality()

const panel =
  "group/menu z-50 min-w-48 overflow-hidden rounded-md bg-popover p-1 text-popover-foreground shadow-overlay ring-1 ring-border data-[state=closed]:animate-disappear data-[state=open]:animate-appear"

/**
 * The list remembers whether the keyboard or the mouse moved last (data-nav): the highlighted item shows a ring only in
 * keyboard use, and keeps the calm fill under the pointer.
 */
export function DropdownMenuContent({
  className,
  sideOffset = 4,
  onKeyDown,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Content>) {
  const [nav, setNav] = React.useState<"key" | "pointer">(getLastInput)
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        data-slot="dropdown-menu-content"
        data-nav={nav}
        sideOffset={sideOffset}
        onKeyDown={(e) => {
          setNav("key")
          onKeyDown?.(e)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setNav("pointer")
          onPointerMove?.(e)
        }}
        className={cn(panel, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  )
}

// The keyboard position is a 2 px ring inside the item, beside the fill: the fill alone is 1.2:1 and cannot be found.
// It shows only in keyboard use (data-nav on the content), so an item under the pointer keeps the calm fill. Radix moves
// focus to the item on hover too, so the browser's own focus outline is off; this ring replaces it.
const item =
  "relative flex h-(--h-md) cursor-pointer select-none items-center gap-2 rounded-sm px-3 text-sm outline-none transition-colors duration-(--motion-fast) ease-(--ease-standard) focus:bg-accent group-data-[nav=key]/menu:focus:outline-solid group-data-[nav=key]/menu:focus:outline-2 group-data-[nav=key]/menu:focus:-outline-offset-2 group-data-[nav=key]/menu:focus:outline-ring data-[disabled]:pointer-events-none data-[disabled]:text-disabled aria-disabled:text-disabled [&_svg]:size-4 [&_svg]:shrink-0"

// In a panel with any tick row, the other rows start their words where the ticked rows do (as macOS menus do); a row
// that leads with an icon keeps it in that slot. A submenu's panel decides by its own rows.
const inset =
  "group-has-[[role=menuitemcheckbox],[role=menuitemradio]]/menu:not-has-[>svg:first-child]:pl-[calc(var(--spacing)*9)]"

/** `tone="danger"` items use danger text; keep them last, after a separator. */
export function DropdownMenuItem({
  className,
  tone,
  destructive,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Item> & {
  /** `neutral` (the default) or `danger`, for an item that deletes or cannot be undone. */
  tone?: "neutral" | "danger"
  /** @deprecated Use `tone="danger"`: tone names a meaning, as on Button. Still works until the next minor release. */
  destructive?: boolean
}) {
  const t = tone ?? (destructive ? "danger" : "neutral")
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-tone={t}
      className={cn(item, inset, t === "danger" && "text-danger focus:bg-danger-subtle", className)}
      {...props}
    />
  )
}

/** The tick, in a leading slot the width of an item's icon, so the shortcut column stays free on every row. */
function Tick() {
  return (
    <span className="flex size-4 shrink-0 items-center">
      <MenuPrimitive.ItemIndicator>
        <Check aria-hidden="true" />
      </MenuPrimitive.ItemIndicator>
    </span>
  )
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem data-slot="dropdown-menu-checkbox-item" className={cn(item, className)} {...props}>
      <Tick />
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

export function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.RadioItem>) {
  return (
    <MenuPrimitive.RadioItem data-slot="dropdown-menu-radio-item" className={cn(item, className)} {...props}>
      <Tick />
      {children}
    </MenuPrimitive.RadioItem>
  )
}

/** Opens a submenu to the side (flipping at the viewport's edge): → or Enter opens it, ← closes it. It stays filled while open. */
export function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.SubTrigger>) {
  return (
    <MenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(item, inset, "data-[state=open]:bg-accent", className)}
      {...props}
    >
      {children}
      <ChevronRight aria-hidden="true" className="ml-auto text-muted-foreground" />
    </MenuPrimitive.SubTrigger>
  )
}

/** A submenu's panel. Keep submenus to one level and a few items: a long one is a dialog or a page. */
export function DropdownMenuSubContent({
  className,
  onKeyDown,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.SubContent>) {
  const [nav, setNav] = React.useState<"key" | "pointer">(getLastInput)
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        data-nav={nav}
        onKeyDown={(e) => {
          setNav("key")
          onKeyDown?.(e)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setNav("pointer")
          onPointerMove?.(e)
        }}
        className={cn(panel, className)}
        {...props}
      />
    </MenuPrimitive.Portal>
  )
}

export function DropdownMenuLabel({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label className={cn("px-3 py-2 text-xs text-muted-foreground", inset, className)} {...props} />
}

export function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}

/** The keys, at the row's end: text ("⌘C") or Kbd caps. One column across item, checkbox and radio rows. */
export function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("ml-auto flex items-center gap-1 text-xs text-muted-foreground", className)} {...props} />
}
