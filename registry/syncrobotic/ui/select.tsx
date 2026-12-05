// @syncrobotic/select v0.73.0 · update: npx shadcn add @syncrobotic/select --overwrite
"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useField } from "@/registry/syncrobotic/ui/field"
import { getLastInput, trackInputModality } from "@/registry/syncrobotic/lib/input-modality"

/**
 * Pick one from a longer list. It opens on click, Enter or Space, and typing jumps to an option; inside a Field the
 * trigger takes the field's label and note. For a few options a RadioGroup shows them all at once.
 */
export const Select = SelectPrimitive.Root
export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

/** Inside a Field, the trigger takes the field's id, note and error, so `<Field label><Select>…</Select></Field>` just works. */
export function SelectTrigger({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Trigger>) {
  const field = useField()
  return (
    <SelectPrimitive.Trigger
      id={field?.id}
      aria-describedby={field?.describedBy}
      aria-invalid={field?.invalid}
      data-slot="select-trigger"
      className={cn(
        "flex h-(--h-md) w-full items-center justify-between gap-2 rounded-sm bg-card px-3 text-base ring-1 ring-input ring-inset on-surface:bg-muted on-surface:ring-0",
        "transition-shadow duration-(--motion-fast) ease-(--ease-standard)",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:ring-border aria-invalid:ring-2 aria-invalid:ring-danger data-[placeholder]:text-muted-foreground",
        "[&>span]:truncate",
        // The chevron turns while the list is open, like every disclosure in the kit.
        "[&[data-state=open]>svg]:rotate-180",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--motion-base) ease-(--ease-standard)"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

// How the list was opened: keys or a pointer, the last one used anywhere on the page. Opened by a click, the list shows no
// ring until a key moves in it; opened from the keyboard, the ring is there at once.
trackInputModality()

/**
 * The list remembers whether the keyboard or the mouse moved last (data-nav): the focused option shows a ring only in
 * keyboard use, and keeps the calm fill under the pointer.
 */
export function SelectContent({
  className,
  children,
  position = "popper",
  onKeyDown,
  onPointerMove,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  const [nav, setNav] = React.useState<"key" | "pointer">(getLastInput)
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-nav={nav}
        position={position}
        onKeyDown={(e) => {
          setNav("key")
          onKeyDown?.(e)
        }}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setNav("pointer")
          onPointerMove?.(e)
        }}
        className={cn(
          "group/select relative z-50 max-h-(--radix-select-content-available-height) min-w-32 overflow-hidden rounded-md bg-popover text-popover-foreground shadow-overlay ring-1 ring-border data-[state=closed]:animate-disappear data-[state=open]:animate-appear",
          position === "popper" && "w-(--radix-select-trigger-width)",
          className,
        )}
        sideOffset={4}
        {...props}
      >
        <SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Label>) {
  return <SelectPrimitive.Label className={cn("px-3 py-2 text-xs text-muted-foreground", className)} {...props} />
}

export function SelectItem({ className, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        // In keyboard use the focused option carries a 2 px ring inside it beside the fill (the fill alone is 1.2:1);
        // under the pointer the fill is enough. Radix focuses the option on hover too, so the browser outline is off.
        "relative flex h-(--h-md) w-full cursor-pointer items-center gap-2 rounded-sm pr-8 pl-3 text-sm outline-none select-none",
        "group-data-[nav=key]/select:focus:outline-2 group-data-[nav=key]/select:focus:-outline-offset-2 group-data-[nav=key]/select:focus:outline-ring group-data-[nav=key]/select:focus:outline-solid",
        "transition-colors duration-(--motion-fast) ease-(--ease-standard) focus:bg-accent data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <span className="absolute right-3 flex items-center">
        <SelectPrimitive.ItemIndicator>
          <Check aria-hidden="true" className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

export function SelectSeparator({ className, ...props }: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  return <SelectPrimitive.Separator className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
}
