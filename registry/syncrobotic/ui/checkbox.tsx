// @syncrobotic/checkbox v0.85.0 · update: npx shadcn add @syncrobotic/checkbox --overwrite
"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { Check, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A box that is checked, unchecked or indeterminate, for a choice that applies when the form is saved. A 20 px box
 * inside a 44 px hit area: wrap it with its label so the whole row is tappable.
 */
export function Checkbox({
  className,
  onCheckedChange,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  // A mark that leaves keeps its shape: a select-all going from some to none fades its dash, not a check. State set
  // during render, so the React Compiler sees it; an uncontrolled box never becomes indeterminate by a click.
  const [dash, setDash] = React.useState(props.checked === "indeterminate" || props.defaultChecked === "indeterminate")
  if (props.checked === "indeterminate" && !dash) setDash(true)
  if (props.checked === true && dash) setDash(false)
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-5 shrink-0 items-center justify-center rounded-2xs bg-card ring-1 ring-input transition-colors duration-(--motion-fast) ease-(--ease-standard) ring-inset",
        // The 20 px box answers a 44 px touch (--h-md, so it follows density) even without a label row around it.
        "after:absolute after:top-1/2 after:left-1/2 after:size-(--h-md) after:-translate-x-1/2 after:-translate-y-1/2 after:content-['']",
        "data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:ring-primary",
        "data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground data-[state=indeterminate]:ring-primary",
        // Disabled: never faded. The box keeps its edge (the grey label says it is off limits); when checked, grey instead of the primary, so on and off stay readable in glare.
        "disabled:cursor-not-allowed aria-invalid:ring-danger disabled:data-[state=checked]:bg-muted-foreground disabled:data-[state=checked]:text-background disabled:data-[state=checked]:ring-muted-foreground disabled:data-[state=indeterminate]:bg-muted-foreground disabled:data-[state=indeterminate]:text-background disabled:data-[state=indeterminate]:ring-muted-foreground",
        className,
      )}
      {...props}
      onCheckedChange={(c) => {
        // An uncontrolled box checked from its indeterminate default clears the dash here, since no prop says so.
        if (c === true) setDash(false)
        onCheckedChange?.(c)
      }}
    >
      {/* Always mounted, so the mark fades in when checked and out when unchecked (an enter has an exit). */}
      <CheckboxPrimitive.Indicator
        forceMount
        data-dash={dash || undefined}
        className="group flex items-center justify-center transition-opacity duration-(--motion-base) ease-(--ease-standard) data-[state=unchecked]:opacity-0 data-[state=unchecked]:duration-(--motion-fast) data-[state=unchecked]:ease-(--ease-exit)"
      >
        <Check
          aria-hidden="true"
          className="size-4 group-data-[state=indeterminate]:hidden group-data-[dash]:group-data-[state=unchecked]:hidden"
          strokeWidth={2}
        />
        <Minus
          aria-hidden="true"
          className="hidden size-4 group-data-[state=indeterminate]:block group-data-[dash]:group-data-[state=unchecked]:block"
          strokeWidth={2}
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
