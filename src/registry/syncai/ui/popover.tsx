"use client";

import * as React from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * Popover — the system's origin-anchored, focus-scoped micro-surface. Follows
 * the Figma "Popover" spec (node 166:5690): when a user clicks a specific
 * element, a small panel floats in place around it to surface supplementary
 * information or a dedicated set of actions, without interrupting the user's
 * primary workflow. As a context-relative container, Popover keeps to
 * trigger-in-place, focus-scoped, dismiss-on-outside-click behavior, making
 * it well suited to secondary forms or settings that don't warrant a full
 * Dialog.
 *
 * Built on Radix `Popover` (unified `radix-ui` package) for focus handling,
 * dismiss-on-outside-interaction, and portal rendering. Colors come from the
 * shared --popover/--popover-foreground/--border tokens, so PopoverContent
 * automatically follows the docs' forced `.light`/`.dark` scoping without any
 * `dark:` variants — as long as it stays inside that scope (Radix portals to
 * `document.body` by default; pass `container` to keep content inside a
 * themed ancestor when needed).
 * ------------------------------------------------------------------------- */

function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverPortal({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Portal>) {
  return <PopoverPrimitive.Portal data-slot="popover-portal" {...props} />;
}

function PopoverClose({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Close>) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export interface PopoverContentProps extends React.ComponentProps<typeof PopoverPrimitive.Content> {
  /** Portal mount node for the popover surface (defaults to `document.body`). */
  container?: HTMLElement | null;
  /** Renders a small triangle pointing back at the trigger. */
  showArrow?: boolean;
}

function PopoverContent({
  className,
  align = "center",
  side = "bottom",
  sideOffset = 8,
  container,
  showArrow = false,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPortal container={container}>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        side={side}
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 rounded-xl border border-input bg-popover p-4 text-popover-foreground shadow-e2 outline-none data-[state=closed]:animate-out data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className,
        )}
        {...props}
      >
        {children}
        {showArrow ? (
          <PopoverPrimitive.Arrow
            data-slot="popover-arrow"
            className="fill-popover stroke-input"
            width={14}
            height={7}
            strokeWidth={1}
          />
        ) : null}
      </PopoverPrimitive.Content>
    </PopoverPortal>
  );
}

export { Popover, PopoverTrigger, PopoverAnchor, PopoverPortal, PopoverContent, PopoverClose };
